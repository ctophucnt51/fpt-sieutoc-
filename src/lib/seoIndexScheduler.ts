import fs from "fs";
import path from "path";
import { readMemoryFile, SEO_MEMORY_DIR, writeMemoryFile, type GscInspectionUsageSource, type SeoApiUsageStore, type SeoInventoryItem } from "./seoMemory";
import { getSeoInventory, inspectSeoInventory } from "./seoTechnical";
import { getSeoConfig } from "./seoStorage";
import { isEligibleSeoInventoryItem, PRIORITY_INDEX_ORDER } from "./seoCadence";

export const INDEX_SYNC_STATE_FILE = "index-sync-state.json";
export const INDEX_SYNC_LOCK_FILE = "index-sync.lock";
export const DEFAULT_AUTO_BATCH_SIZE = 8;
export const DEFAULT_DAILY_INSPECTION_LIMIT = 120;
export const MANUAL_RESERVE_QUOTA = 20;
const STALE_LOCK_MS = 10 * 60 * 1000;
const INDEX_SCHEDULER_INTERVAL_MS = 20 * 60 * 1000;
const INDEX_SCHEDULER_BOOT_DELAY_MS = 45 * 1000;

export interface IndexSyncState {
  dayKey: string;
  completedRoutes: string[];
  failedRoutes: { route: string; message: string; at: string }[];
  batchesToday: number;
  lastBatchAt?: string;
  lastStatus: "idle" | "running" | "completed_day" | "partial" | "quota_reserved" | "stopped_auth" | "stopped_rate_limit" | "disabled" | "busy" | "error";
  stopReason?: string;
  totalInSitemap: number;
  checkedTodayCount: number;
  remainingTodayCount: number;
  coveragePercent: number;
}

export interface IndexSyncBatchResult {
  success: boolean;
  source: "scheduler" | "cron" | "manual" | "daily_cycle";
  batchRoutes: string[];
  succeededCount: number;
  warnings: string[];
  state: IndexSyncState;
}

export function vnDayKey(now = Date.now()): string {
  return new Date(now + 7 * 3_600_000).toISOString().slice(0, 10);
}

export function getIndexSyncState(now = Date.now()): IndexSyncState {
  const dayKey = vnDayKey(now);
  const stored = readMemoryFile<Partial<IndexSyncState>>(INDEX_SYNC_STATE_FILE, {});
  const inventory = getSeoInventory().filter(isEligibleSeoInventoryItem);
  const totalInSitemap = inventory.length;
  const sitemapSet = new Set(inventory.map((i) => i.route));

  if (stored.dayKey !== dayKey) {
    return {
      dayKey,
      completedRoutes: [],
      failedRoutes: [],
      batchesToday: 0,
      lastBatchAt: stored.lastBatchAt,
      lastStatus: "idle",
      totalInSitemap,
      checkedTodayCount: 0,
      remainingTodayCount: totalInSitemap,
      coveragePercent: 0,
    };
  }

  const completedRoutes = Array.from(new Set((stored.completedRoutes || []).filter((r) => sitemapSet.has(r))));
  const remainingTodayCount = Math.max(0, totalInSitemap - completedRoutes.length);
  const coveragePercent = totalInSitemap > 0 ? Math.round((completedRoutes.length / totalInSitemap) * 1000) / 10 : 100;

  return {
    dayKey,
    completedRoutes,
    failedRoutes: (stored.failedRoutes || []).slice(0, 30),
    batchesToday: stored.batchesToday || 0,
    lastBatchAt: stored.lastBatchAt,
    lastStatus: stored.lastStatus || "idle",
    stopReason: stored.stopReason,
    totalInSitemap,
    checkedTodayCount: completedRoutes.length,
    remainingTodayCount,
    coveragePercent,
  };
}

/**
 * Pure selector for the next daily sweep batch.
 * Prevents starvation at 200 / 500 / 1,000+ URLs:
 * 0) unchecked (new URLs) -> 1) lost index -> 2) api error -> 3) stale >=7d (PASS or NEUTRAL)
 * -> 4) non-PASS <7d (oldest first) -> 5) fresh PASS <7d (oldest first).
 */
export function selectNextIndexSyncBatch(params: {
  inventory: SeoInventoryItem[];
  completedRoutesToday: string[];
  batchSize?: number;
  now?: number;
}): string[] {
  const now = params.now ?? Date.now();
  const STALE_MS = 7 * 24 * 60 * 60 * 1000;
  const batchSize = Math.max(1, Math.min(12, params.batchSize ?? DEFAULT_AUTO_BATCH_SIZE));
  const doneSet = new Set(params.completedRoutesToday);
  const eligible = params.inventory.filter((item) => isEligibleSeoInventoryItem(item) && !doneSet.has(item.route));

  const priorityIdx = (route: string) => {
    const idx = PRIORITY_INDEX_ORDER.indexOf(route);
    return idx === -1 ? 999 : idx;
  };

  const rank = (item: SeoInventoryItem) => {
    const g = item.googleIndex;
    const lost = Boolean(g && (g.lastIndexedAt || g.previousVerdict === "PASS") && g.verdict !== "PASS");
    if (!g && !item.googleIndexError) return 0; // brand new / unchecked
    if (lost) return 1;
    if (item.googleIndexError) return 2;
    const ts = Date.parse(g?.checkedAt || "");
    const stale = !Number.isFinite(ts) || now - ts >= STALE_MS;
    if (stale) return 3; // guarantees PASS URLs are rechecked even when NEUTRAL > 100
    if (g?.verdict !== "PASS") return 4;
    return 5;
  };

  return eligible
    .sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      if (ra === 0 || ra === 3) {
        const pa = priorityIdx(a.route);
        const pb = priorityIdx(b.route);
        if (pa !== pb) return pa - pb;
      }
      const ta = a.googleIndex?.checkedAt || "";
      const tb = b.googleIndex?.checkedAt || "";
      return ta.localeCompare(tb) || a.route.localeCompare(b.route);
    })
    .slice(0, batchSize)
    .map((i) => i.route);
}

function getQuotaRemaining(now = Date.now()): { used: number; limit: number; remaining: number } {
  const dayKey = vnDayKey(now);
  const usage = readMemoryFile<SeoApiUsageStore | null>("api_usage.json", null);
  const limit = usage?.dailyLimits?.gsc_inspection ?? DEFAULT_DAILY_INSPECTION_LIMIT;
  const used = usage && usage.dayKey === dayKey ? usage.dailyCounts?.gsc_inspection ?? 0 : 0;
  return { used, limit, remaining: Math.max(0, limit - used) };
}

function acquireLock(source: string, now = Date.now()): boolean {
  const g = globalThis as typeof globalThis & { __fptIndexSyncRunning?: boolean };
  if (g.__fptIndexSyncRunning) return false;
  if (!fs.existsSync(SEO_MEMORY_DIR)) fs.mkdirSync(SEO_MEMORY_DIR, { recursive: true });
  const lockPath = path.join(SEO_MEMORY_DIR, INDEX_SYNC_LOCK_FILE);
  const payload = JSON.stringify({ pid: process.pid, source, at: now });

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      // Exclusive atomic creation prevents dual-cron race conditions
      fs.writeFileSync(lockPath, payload, { encoding: "utf8", flag: "wx" });
      g.__fptIndexSyncRunning = true;
      return true;
    } catch (err: any) {
      if (err?.code !== "EEXIST" || attempt === 1) return false;
      try {
        const info = JSON.parse(fs.readFileSync(lockPath, "utf8")) as { pid?: number; at?: number };
        const age = now - (info.at || 0);
        let alive = false;
        if (typeof info.pid === "number" && info.pid > 0) {
          try {
            process.kill(info.pid, 0);
            alive = true;
          } catch {
            alive = false;
          }
        }
        if (alive && age < STALE_LOCK_MS) return false;
        fs.rmSync(lockPath, { force: true });
      } catch {
        fs.rmSync(lockPath, { force: true });
      }
    }
  }
  return false;
}

function releaseLock(): void {
  const g = globalThis as typeof globalThis & { __fptIndexSyncRunning?: boolean };
  g.__fptIndexSyncRunning = false;
  try {
    fs.rmSync(path.join(SEO_MEMORY_DIR, INDEX_SYNC_LOCK_FILE), { force: true });
  } catch {
    // ignore
  }
}

/**
 * Runs ONE lightweight Google URL Inspection sweep batch.
 * - Does NOT draft articles.
 * - Does NOT send Telegram reports.
 * - Reserves MANUAL_RESERVE_QUOTA calls/day for owner manual checks.
 * - Stops gracefully on HTTP 401/403/429 or auth error without overwriting valid results.
 */
export async function runAutoIndexSyncBatch(options?: {
  source?: "scheduler" | "cron" | "manual" | "daily_cycle";
  batchSize?: number;
  reserveManual?: number;
  now?: number;
  inspectChunk?: (routes: string[], warnings: string[]) => Promise<number>;
  onBatchComplete?: (state: IndexSyncState) => void;
}): Promise<IndexSyncBatchResult> {
  const source = options?.source ?? "scheduler";
  const now = options?.now ?? Date.now();
  const reserveManual = options?.reserveManual ?? (source === "manual" ? 0 : MANUAL_RESERVE_QUOTA);
  const warnings: string[] = [];

  if (process.env.SEO_INDEXING_DISABLED === "1") {
    const state = { ...getIndexSyncState(now), lastStatus: "disabled" as const, stopReason: "SEO_INDEXING_DISABLED=1" };
    return { success: false, source, batchRoutes: [], succeededCount: 0, warnings: ["Kiểm tra Google đang tắt ở môi trường này."], state };
  }

  const gsc = getSeoConfig().gscSettings;
  if (!options?.inspectChunk && (!gsc?.connected || !gsc.siteUrl?.trim() || !gsc.serviceAccountEmail || !gsc.privateKey)) {
    const state = { ...getIndexSyncState(now), lastStatus: "disabled" as const, stopReason: "Search Console chưa kết nối." };
    return { success: false, source, batchRoutes: [], succeededCount: 0, warnings: ["Chưa kết nối Search Console."], state };
  }

  if (!acquireLock(source, now)) {
    const state = { ...getIndexSyncState(now), lastStatus: "busy" as const, stopReason: "Một lô kiểm tra Index khác đang chạy." };
    return { success: false, source, batchRoutes: [], succeededCount: 0, warnings: ["Đang có lô kiểm tra Index khác chạy."], state };
  }

  try {
    const currentState = getIndexSyncState(now);
    const inventory = getSeoInventory();

    // Quota protection: reserve room for manual inspections
    const quota = getQuotaRemaining(now);
    const availableForAuto = Math.max(0, quota.remaining - reserveManual);
    if (availableForAuto <= 0) {
      const next: IndexSyncState = {
        ...currentState,
        lastStatus: "quota_reserved",
        stopReason: `Đã chạm ngưỡng dự phòng thủ công (${quota.used}/${quota.limit}, giữ lại ${reserveManual} lượt cho thao tác tay).`,
      };
      writeMemoryFile(INDEX_SYNC_STATE_FILE, next);
      return { success: true, source, batchRoutes: [], succeededCount: 0, warnings: [next.stopReason!], state: next };
    }

    const desiredBatch = Math.min(options?.batchSize ?? DEFAULT_AUTO_BATCH_SIZE, availableForAuto);
    const batchRoutes = selectNextIndexSyncBatch({
      inventory,
      completedRoutesToday: currentState.completedRoutes,
      batchSize: desiredBatch,
      now,
    });

    if (batchRoutes.length === 0) {
      const done: IndexSyncState = {
        ...currentState,
        lastStatus: "completed_day",
        stopReason: "Đã kiểm tra đủ 100% URL trong sitemap hôm nay.",
        remainingTodayCount: 0,
        coveragePercent: 100,
      };
      writeMemoryFile(INDEX_SYNC_STATE_FILE, done);
      options?.onBatchComplete?.(done);
      return { success: true, source, batchRoutes: [], succeededCount: 0, warnings: [], state: done };
    }

    const usageSource: GscInspectionUsageSource =
      source === "cron"
        ? "auto_index_sync_cron"
        : source === "daily_cycle"
        ? "daily_seo_cycle"
        : source === "manual"
        ? "manual_index_sync_batch"
        : "auto_index_sync_scheduler";
    const autoHardCap = reserveManual > 0 ? Math.max(0, quota.limit - reserveManual) : undefined;
    const runChunk = options?.inspectChunk ?? (async (chunk: string[], w: string[]) => {
      return inspectSeoInventory(undefined, chunk.length, w, chunk, {
        source: usageSource,
        maxAllowed: autoHardCap,
      });
    });

    let succeededCount = 0;
    const completedSet = new Set(currentState.completedRoutes);
    const newFailures: { route: string; message: string; at: string }[] = [];
    let stopStatus: IndexSyncState["lastStatus"] | null = null;
    let stopReason: string | undefined;

    for (let i = 0; i < batchRoutes.length; i += 4) {
      const chunk = batchRoutes.slice(i, i + 4);
      try {
        const count = await runChunk(chunk, warnings);
        succeededCount += count;
        if (count === chunk.length) {
          chunk.forEach((r) => completedSet.add(r));
        } else {
          // Inspect refreshed inventory errors to record only succeeded vs failed accurately
          const refreshed = new Map(getSeoInventory().map((it) => [it.route, it]));
          for (const r of chunk) {
            const it = refreshed.get(r);
            if (it?.googleIndexError && (!it.googleIndex?.checkedAt || Date.parse(it.googleIndexError.at) >= now - 1000)) {
              newFailures.push({ route: r, message: it.googleIndexError.message, at: it.googleIndexError.at });
            } else {
              completedSet.add(r);
            }
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Lỗi kiểm tra Search Console.";
        warnings.push(msg);
        if (/HTTP (401|403)|xác thực|chưa cấp quyền/i.test(msg)) {
          stopStatus = "stopped_auth";
          stopReason = msg;
        } else if (/HTTP 429|hạn mức/i.test(msg)) {
          stopStatus = "stopped_rate_limit";
          stopReason = msg;
        } else {
          stopStatus = "error";
          stopReason = msg;
        }
        chunk.forEach((r) => newFailures.push({ route: r, message: msg, at: new Date(now).toISOString() }));
        break;
      }

      if (warnings.some((w) => /HTTP (401|403)/i.test(w))) {
        stopStatus = "stopped_auth";
        stopReason = warnings.find((w) => /HTTP (401|403)/i.test(w));
        break;
      }
      if (warnings.some((w) => /HTTP 429|hạn mức/i.test(w))) {
        stopStatus = "stopped_rate_limit";
        stopReason = warnings.find((w) => /HTTP 429|hạn mức/i.test(w));
        break;
      }
    }

    const totalInSitemap = inventory.filter(isEligibleSeoInventoryItem).length;
    const completedRoutes = Array.from(completedSet);
    const remainingTodayCount = Math.max(0, totalInSitemap - completedRoutes.length);
    const coveragePercent = totalInSitemap > 0 ? Math.round((completedRoutes.length / totalInSitemap) * 1000) / 10 : 100;

    const finalState: IndexSyncState = {
      dayKey: currentState.dayKey,
      completedRoutes,
      failedRoutes: [...newFailures, ...currentState.failedRoutes].slice(0, 30),
      batchesToday: currentState.batchesToday + 1,
      lastBatchAt: new Date(now).toISOString(),
      lastStatus: stopStatus ?? (remainingTodayCount === 0 ? "completed_day" : "partial"),
      stopReason: stopReason ?? (remainingTodayCount === 0 ? "Đã hoàn tất 100% sitemap hôm nay." : undefined),
      totalInSitemap,
      checkedTodayCount: completedRoutes.length,
      remainingTodayCount,
      coveragePercent,
    };
    writeMemoryFile(INDEX_SYNC_STATE_FILE, finalState);
    options?.onBatchComplete?.(finalState);

    return {
      success: stopStatus !== "stopped_auth" && stopStatus !== "error",
      source,
      batchRoutes,
      succeededCount,
      warnings,
      state: finalState,
    };
  } finally {
    releaseLock();
  }
}

export function startSeoIndexScheduler(): void {
  const g = globalThis as typeof globalThis & { __fptIndexSchedulerStarted?: boolean };
  if (g.__fptIndexSchedulerStarted) return;
  g.__fptIndexSchedulerStarted = true;

  const tick = () => {
    void runAutoIndexSyncBatch({ source: "scheduler", batchSize: DEFAULT_AUTO_BATCH_SIZE })
      .catch(() => console.error("Không thể chạy lô đồng bộ Google Index tự động."));
  };

  setTimeout(tick, INDEX_SCHEDULER_BOOT_DELAY_MS);
  const timer = setInterval(tick, INDEX_SCHEDULER_INTERVAL_MS);
  if (typeof timer.unref === "function") timer.unref();
}
