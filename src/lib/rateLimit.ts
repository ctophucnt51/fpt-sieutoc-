import fs from "fs";
import path from "path";
import { withWriter, writeAtomic } from "./fileTransaction";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

function getRateLimitFile(): string {
  return path.join(process.cwd(), "data", "rate-limits.json");
}

function readMap(file: string): Record<string, number[]> {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return {};
    // Corrupt cache should not lock out genuine leads — log and start clean on next atomic write.
    console.warn("Rate limit store unreadable; resetting cache");
    return {};
  }
}

/**
 * Cross-process sliding-window rate limiter shared across all Passenger workers via data/rate-limits.json.
 * Protected by the owner-verified POSIX lock in fileTransaction.ts.
 */
export async function checkCrossProcessRateLimit(
  ip: string,
  options?: { windowMs?: number; maxRequests?: number }
): Promise<{ allowed: boolean; count: number; retryAfterSeconds?: number }> {
  const windowMs = options?.windowMs ?? RATE_LIMIT_WINDOW_MS;
  const maxRequests = options?.maxRequests ?? MAX_REQUESTS_PER_WINDOW;
  const key = (ip || "unknown").trim().slice(0, 128);
  const file = getRateLimitFile();
  const now = Date.now();

  try {
    return await withWriter(file, () => {
      const store = readMap(file);
      // Prune expired keys opportunistically so the file stays tiny
      for (const k of Object.keys(store)) {
        const list = Array.isArray(store[k]) ? store[k].filter((t) => typeof t === "number" && now - t < windowMs) : [];
        if (list.length === 0) delete store[k];
        else store[k] = list;
      }

      const valid = store[key] || [];
      if (valid.length >= maxRequests) {
        const oldest = Math.min(...valid);
        const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
        return { allowed: false, count: valid.length, retryAfterSeconds };
      }

      valid.push(now);
      store[key] = valid;
      writeAtomic(file, JSON.stringify(store));
      return { allowed: true, count: valid.length };
    });
  } catch (err) {
    // Rate-limit store failure must not silently lose genuine leads; saveLead() enforces durability fail-closed.
    console.warn("Cross-process rate limit degraded:", (err as Error)?.message);
    return { allowed: true, count: 0 };
  }
}
