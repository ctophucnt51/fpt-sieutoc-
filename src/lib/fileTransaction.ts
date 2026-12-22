import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";

export interface LockOwner {
  pid: number;
  hostname: string;
  token: string;
  createdAt: number;
}

const HOSTNAME = os.hostname();

function isProcessAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    // EPERM means the PID exists under a different user — treat as ALIVE.
    if (code === "EPERM") return true;
    // Only ESRCH definitively proves the kernel has no process with this PID.
    if (code === "ESRCH") return false;
    // Any unexpected error fails safe: assume alive so we never steal a live lock.
    return true;
  }
}

function readOwner(lockFile: string): LockOwner | null {
  let raw: string;
  try {
    raw = fs.readFileSync(lockFile, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
  try {
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.pid !== "number" ||
      !Number.isInteger(parsed.pid) ||
      parsed.pid <= 0 ||
      typeof parsed?.hostname !== "string" ||
      !parsed.hostname ||
      typeof parsed?.token !== "string" ||
      !parsed.token
    ) {
      return null;
    }
    return parsed as LockOwner;
  } catch {
    return null;
  }
}

function createOwnerLink(lockFile: string, owner: LockOwner): void {
  const tmp = `${lockFile}.${owner.token}.tmp`;
  const fd = fs.openSync(tmp, "wx", 0o600);
  try {
    try {
      fs.writeFileSync(fd, JSON.stringify(owner));
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    // Atomic POSIX create-if-not-exists WITH fully fsync'd owner metadata.
    // Contenders receive EEXIST and can inspect a complete owner record immediately.
    fs.linkSync(tmp, lockFile);
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      /* already cleaned */
    }
  }
}

function releaseOwnerLink(lockFile: string, token: string): void {
  const current = readOwner(lockFile);
  if (current && current.token === token) {
    try {
      fs.unlinkSync(lockFile);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    }
  }
}

function makeOwner(): LockOwner {
  return {
    pid: process.pid,
    hostname: HOSTNAME,
    token: crypto.randomUUID(),
    createdAt: Date.now(),
  };
}

/**
 * Safely reclaim a lock file ONLY when its owner record proves:
 * 1) Same hostname (cannot probe PIDs on other hosts),
 * 2) Kernel reports ESRCH for the owner PID (definitively dead — never age-based!),
 * 3) Token still matches after acquiring the serialized recovery guard.
 */
function tryReclaimDeadOwner(lockFile: string): boolean {
  const suspect = readOwner(lockFile);
  if (!suspect) return false;
  if (suspect.hostname !== HOSTNAME) return false;
  if (isProcessAlive(suspect.pid)) return false;

  const recoverLock = `${lockFile}.recover`;
  const guardOwner = makeOwner();
  try {
    createOwnerLink(recoverLock, guardOwner);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EEXIST") {
      // If a previous reclaimer crashed mid-recovery, recover its guard ONLY if dead.
      const prevGuard = readOwner(recoverLock);
      if (prevGuard && prevGuard.hostname === HOSTNAME && !isProcessAlive(prevGuard.pid)) {
        try {
          const checkAgain = readOwner(recoverLock);
          if (checkAgain && checkAgain.token === prevGuard.token && !isProcessAlive(checkAgain.pid)) {
            fs.unlinkSync(recoverLock);
          }
        } catch {
          /* lost race — retry normally */
        }
      }
      return false;
    }
    return false;
  }

  try {
    const confirmed = readOwner(lockFile);
    if (!confirmed) return true; // already released
    if (confirmed.token !== suspect.token) return false; // someone else already replaced it
    if (confirmed.hostname !== HOSTNAME) return false;
    if (isProcessAlive(confirmed.pid)) return false;
    fs.unlinkSync(lockFile);
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return true;
    return false;
  } finally {
    releaseOwnerLink(recoverLock, guardOwner.token);
  }
}

function assertNoLegacyDirLock(store: string): void {
  const legacyDir = `${store}.lock`;
  try {
    const st = fs.statSync(legacyDir);
    if (st.isDirectory()) {
      const err = new Error(
        `Phát hiện khóa legacy '${legacyDir}' — không tự động xóa theo thời gian; vui lòng xác minh không còn tiến trình ghi và dọn thủ công.`
      ) as NodeJS.ErrnoException;
      err.code = "LEGACY_LOCK_PRESENT";
      throw err;
    }
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return;
    throw err;
  }
}

// All Passenger processes on this host share data/. Never steal a live writer's lock.
export function exclusive<T>(store: string, work: () => T): T {
  fs.mkdirSync(path.dirname(store), { recursive: true });
  assertNoLegacyDirLock(store);
  const lockFile = `${store}.owner.lock`;
  const owner = makeOwner();
  try {
    createOwnerLink(lockFile, owner);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EEXIST") {
      if (tryReclaimDeadOwner(lockFile)) {
        createOwnerLink(lockFile, owner);
      } else {
        throw err;
      }
    } else {
      throw err;
    }
  }
  try {
    return work();
  } finally {
    releaseOwnerLink(lockFile, owner.token);
  }
}

// Retry acquisition only (and dead-owner reclamation). A failed transaction must never be re-run implicitly.
export async function withWriter<T>(store: string, work: () => T): Promise<T> {
  for (let i = 0; ; i++) {
    let entered = false;
    try {
      return exclusive(store, () => {
        entered = true;
        return work();
      });
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (entered || code !== "EEXIST" || i >= 80) throw e;
      await new Promise((resolve) => setTimeout(resolve, 10 + Math.random() * 20));
    }
  }
}

export function writeAtomic(file: string, json: string, createOnly = false) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${crypto.randomUUID()}.tmp`;
  const fd = fs.openSync(tmp, "wx", 0o600);
  try {
    try {
      fs.writeFileSync(fd, json);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    if (createOnly) fs.linkSync(tmp, file);
    else fs.renameSync(tmp, file);
  } finally {
    try {
      fs.unlinkSync(tmp);
    } catch {
      /* already renamed */
    }
  }
}

export const _lockInternals = {
  isProcessAlive,
  readOwner,
  tryReclaimDeadOwner,
};
