import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prepareLeadSync } from "@/lib/leadStorage";
import { reconcileMissingOutbox } from "@/lib/notificationOutbox";
import { getDynamicConfig } from "@/lib/configStorage";
import { withWriter, writeAtomic } from "@/lib/fileTransaction";
import { verifyAdminAuth } from "@/lib/adminAuth";
import crypto from "crypto";
import os from "os";
import { exec, execFile } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";

const execPromise = promisify(exec);
const execFilePromise = promisify(execFile);

const MAX_KEPT_BACKUPS = 3;

function isPidAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "EPERM") return true;
    if (code === "ESRCH") return false;
    return true;
  }
}

/**
 * Acquire an async-safe owner-verified lock to prevent double-clicking "Đồng Bộ GitHub"
 * from running two concurrent git resets. Never steals a live owner's lock by age.
 */
function acquireSyncLock(lockFile: string): string | null {
  fs.mkdirSync(path.dirname(lockFile), { recursive: true });
  const token = crypto.randomUUID();
  const owner = JSON.stringify({
    pid: process.pid,
    hostname: os.hostname(),
    token,
    createdAt: Date.now(),
  });
  const tmp = `${lockFile}.${token}.tmp`;

  const tryLink = (): boolean => {
    const fd = fs.openSync(tmp, "wx", 0o600);
    try {
      try {
        fs.writeFileSync(fd, owner);
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
      fs.linkSync(tmp, lockFile);
      return true;
    } finally {
      try {
        fs.unlinkSync(tmp);
      } catch {}
    }
  };

  try {
    tryLink();
    return token;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
    try {
      const existing = JSON.parse(fs.readFileSync(lockFile, "utf8"));
      if (
        existing?.hostname === os.hostname() &&
        typeof existing?.pid === "number" &&
        !isPidAlive(existing.pid)
      ) {
        fs.unlinkSync(lockFile);
        tryLink();
        return token;
      }
    } catch {
      return null;
    }
    return null;
  }
}

function releaseSyncLock(lockFile: string, token: string): void {
  try {
    const existing = JSON.parse(fs.readFileSync(lockFile, "utf8"));
    if (existing?.token === token) {
      fs.unlinkSync(lockFile);
    }
  } catch {}
}

function getBackupBaseDir(rootDir: string): string {
  const outsideDir = path.join(os.homedir(), "gofpt-backups");
  try {
    fs.mkdirSync(outsideDir, { recursive: true, mode: 0o700 });
    return outsideDir;
  } catch {
    const fallback = path.join(rootDir, "tmp", "sync-backups");
    fs.mkdirSync(fallback, { recursive: true, mode: 0o700 });
    return fallback;
  }
}

function pruneOldBackups(baseDir: string, keep = MAX_KEPT_BACKUPS): void {
  try {
    const dirs = fs
      .readdirSync(baseDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name.startsWith("sync_"))
      .map((d) => d.name)
      .sort()
      .reverse();
    for (const old of dirs.slice(keep)) {
      try {
        fs.rmSync(path.join(baseDir, old), { recursive: true, force: true });
      } catch {}
    }
  } catch {}
}

function mergeArticleLists(target: any[], incoming: any[]): { merged: any[]; added: number } {
  const merged = [...target];
  let added = 0;
  for (const item of incoming) {
    if (!item || typeof item !== "object") continue;
    const exists = merged.some(
      (a: any) =>
        (item.id && a.id === item.id) || (item.slug && a.slug === item.slug)
    );
    if (!exists) {
      merged.unshift(item);
      added++;
    }
  }
  return { merged, added };
}

// Helper chạy lệnh git tối ưu: tắt tự động gc nền, giới hạn 1 thread để không làm phình process table
async function runGit(args: string[], cwd: string): Promise<{ stdout: string; stderr: string }> {
  const optimizedArgs = [
    "-c", "gc.auto=0",
    "-c", "pack.threads=1",
    "-c", "core.preloadindex=false",
    ...args,
  ];

  return execFilePromise("git", optimizedArgs, {
    cwd,
    timeout: 35000,
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: "0",
      PATH: `/usr/local/bin:/usr/bin:/bin:${process.env.PATH || ""}`,
    },
  });
}

// Chỉ dọn zombie / tiến trình git mồ côi (ppid === 1), KHÔNG dùng pkill -9 -f thô bạo
async function cleanupStaleProcesses(): Promise<{ killedCount: number; message: string }> {
  let killed = 0;
  const currentPid = process.pid;

  if (typeof (global as any).gc === "function") {
    try {
      (global as any).gc();
    } catch {}
  }

  try {
    const { stdout } = await execPromise("ps -eo pid,ppid,stat,comm 2>/dev/null || true");
    const lines = stdout.trim().split("\n");
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 4) {
        const pid = parseInt(parts[0], 10);
        const ppid = parseInt(parts[1], 10);
        const stat = parts[2];
        const comm = parts[3];

        // Chỉ xử lý tiến trình git mồ côi (ppid === 1) hoặc zombie, tuyệt đối tránh PID hiện tại/cha
        if (pid && pid !== currentPid && pid !== process.ppid) {
          const isOrphanGit =
            ppid === 1 &&
            (comm === "git" || comm.startsWith("git-remote") || comm === "git-index-pack");
          if (stat.includes("Z") || isOrphanGit) {
            try {
              process.kill(pid, "SIGKILL");
              killed++;
            } catch {}
          }
        }
      }
    }
  } catch {}

  return {
    killedCount: killed,
    message: "Đã dọn dẹp tiến trình git mồ côi thành công.",
  };
}

// Tự động bảo vệ rule RewriteRule chống lỗi 403 LiteSpeed/Passenger ở CẢ public_html/.htaccess lẫn APP_DIR/.htaccess
function ensurePassengerRootHtaccess(rootDir: string): boolean {
  const candidates = [
    path.join(os.homedir(), "public_html", ".htaccess"),
    path.join(rootDir, ".htaccess"),
  ];
  let patchedAny = false;

  for (const htaccessPath of candidates) {
    try {
      if (!fs.existsSync(htaccessPath)) continue;
      const content = fs.readFileSync(htaccessPath, "utf8");
      if (!content.includes("CLOUDLINUX PASSENGER CONFIGURATION")) continue;
      if (content.includes("__passenger_dispatch__")) continue;

      const snippet = [
        "",
        "# Fix LiteSpeed/Passenger 403 on root and trailing-slash URIs behind proxy",
        "RewriteEngine On",
        "RewriteRule ^(|.*/)$ /__passenger_dispatch__ [L]",
        "",
      ].join("\n");
      writeAtomic(htaccessPath, content.trimEnd() + "\n" + snippet);
      patchedAny = true;
    } catch (err) {
      console.error("Không thể cập nhật .htaccess chống 403:", htaccessPath, err);
    }
  }
  return patchedAny;
}

// GET: Lấy thông tin phiên bản commit hiện tại
export async function GET(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json(
      { success: false, message: "Không có quyền truy cập." },
      { status: 401 }
    );
  }

  const rootDir = process.cwd();

  try {
    const { stdout: commitInfo } = await runGit(
      ["log", "-1", '--pretty=format:%h - %s (%cd)', "--date=relative"],
      rootDir
    );
    const { stdout: branch } = await runGit(["rev-parse", "--abbrev-ref", "HEAD"], rootDir);
    const { stdout: logList } = await runGit(
      ["log", "-n", "6", "--pretty=format:%h|%s|%cd", "--date=relative"],
      rootDir
    );

    const recentCommits = logList
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const [hash, subject, relativeDate] = line.split("|");
        return {
          hash: hash?.trim() || "",
          subject: subject?.trim() || "",
          relativeDate: relativeDate?.trim() || "",
        };
      })
      .filter((c) => c.hash);

    return NextResponse.json({
      success: true,
      commit: commitInfo.trim(),
      branch: branch.trim(),
      recentCommits,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: true,
      commit: "Không thể lấy thông tin git (môi trường sản xuất)",
      branch: "main",
      recentCommits: [],
      error: error?.message,
    });
  }
}

// POST: Đồng bộ kéo code mới nhất từ GitHub an toàn (khóa chống bấm đúp, giữ backup ngoài web root, merge articles nguyên tử, restart sau cùng)
export async function POST(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json(
      { success: false, message: "Không có quyền truy cập." },
      { status: 401 }
    );
  }

  let action: "sync" | "rollback" | "cleanup" = "sync";
  let targetCommit = "";
  try {
    const body = await request.json().catch(() => ({}));
    if (body?.action === "cleanup") {
      const cleanResult = await cleanupStaleProcesses();
      const htaccessPatched = ensurePassengerRootHtaccess(process.cwd());
      return NextResponse.json({
        success: true,
        message: htaccessPatched
          ? "Đã giải phóng tiến trình treo & tự động khôi phục rule chống 403 trong .htaccess!"
          : "Đã quét và giải phóng thành công các tiến trình treo trên hosting!",
        data: { ...cleanResult, htaccessPatched },
      });
    }
    if (body?.action === "rollback") {
      action = "rollback";
      const rawTarget = typeof body?.targetCommit === "string" ? body.targetCommit.trim() : "";
      if (rawTarget && !/^[a-f0-9]{7,40}$/i.test(rawTarget) && rawTarget !== "HEAD~1") {
        return NextResponse.json(
          { success: false, message: "Mã phiên bản (commit hash) không hợp lệ." },
          { status: 400 }
        );
      }
      targetCommit = rawTarget || "HEAD~1";
    }
  } catch {}

  const rootDir = process.cwd();
  const lockFile = path.join(rootDir, "tmp", "sync.owner.lock");
  const lockToken = acquireSyncLock(lockFile);
  if (!lockToken) {
    return NextResponse.json(
      {
        success: false,
        message: "Đang có tiến trình đồng bộ khác đang chạy. Vui lòng đợi hoàn tất rồi thử lại.",
      },
      { status: 409 }
    );
  }

  const persistentDataDir = path.join(rootDir, "data");
  const seedDataDir = path.join(rootDir, "src", "data");
  const backupBaseDir = getBackupBaseDir(rootDir);
  const backupDir = path.join(backupBaseDir, `sync_${Date.now()}`);

  try {
    // BƯỚC 1: Dọn tiến trình git mồ côi an toàn trước khi chạy
    await cleanupStaleProcesses();

    // BƯỚC 2: Sao lưu đầy đủ & nhất quán toàn bộ data/ + src/data/articles.json RA NGOÀI web root
    fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });

    const syncedLeads = prepareLeadSync();
    const defaultChannel = getDynamicConfig().telegram?.notifyLeadsDirectly ? "telegram" : "worker";
    reconcileMissingOutbox(syncedLeads, defaultChannel);

    const backedUpFiles: string[] = [];
    const checksumLines: string[] = [];
    const snapshotDataDir = path.join(backupDir, "data");
    fs.mkdirSync(snapshotDataDir, { recursive: true, mode: 0o700 });

    const copyDirFiltered = (srcDir: string, dstDir: string, relPrefix = "") => {
      if (!fs.existsSync(srcDir)) return;
      fs.mkdirSync(dstDir, { recursive: true, mode: 0o700 });
      for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
        if (
          entry.name.endsWith(".lock") ||
          entry.name.endsWith(".lock.recover") ||
          entry.name.endsWith(".tmp")
        ) {
          continue;
        }
        const srcPath = path.join(srcDir, entry.name);
        const dstPath = path.join(dstDir, entry.name);
        const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          copyDirFiltered(srcPath, dstPath, relPath);
        } else if (entry.isFile()) {
          const buf = fs.readFileSync(srcPath);
          fs.writeFileSync(dstPath, buf, { mode: 0o600 });
          const hash = crypto.createHash("sha256").update(buf).digest("hex");
          checksumLines.push(`${hash}  data/${relPath}`);
          if (!relPrefix) backedUpFiles.push(entry.name);
        }
      }
    };

    await withWriter(path.join(persistentDataDir, "leads.json"), () => {
      copyDirFiltered(persistentDataDir, snapshotDataDir);
      for (const file of ["siteConfig.json", "leads.json", "articles.json", "seoConfig.json", "traffic-stats.json"]) {
        const snap = path.join(snapshotDataDir, file);
        if (fs.existsSync(snap)) {
          fs.copyFileSync(snap, path.join(backupDir, file));
        }
      }
    });

    // Bảo vệ thêm src/data/articles.json sống trên server (trước khi git reset --hard có thể ghi đè!)
    const seedArticlesPath = path.join(seedDataDir, "articles.json");
    const preSyncSeedArticlesBackup = path.join(backupDir, "src-articles-pre-sync.json");
    if (fs.existsSync(seedArticlesPath)) {
      fs.copyFileSync(seedArticlesPath, preSyncSeedArticlesBackup);
    }

    fs.writeFileSync(path.join(backupDir, "BACKUP_SHA256SUMS"), checksumLines.join("\n") + "\n", { mode: 0o600 });

    const persistentSeoMemoryDir = path.join(persistentDataDir, "seo-memory");
    const backupSeoMemoryDir = path.join(backupDir, "seo-memory");
    if (fs.existsSync(persistentSeoMemoryDir)) {
      fs.cpSync(persistentSeoMemoryDir, backupSeoMemoryDir, { recursive: true });
    }

    // BƯỚC 3: Kéo Git (không chạm thư mục data/)
    let stdout = "";
    let stderr = "";
    try {
      if (action !== "rollback") {
        const fetched = await runGit(["fetch", "origin", "main"], rootDir);
        stdout += fetched.stdout;
        stderr += fetched.stderr;
        targetCommit = "origin/main";
      }
      const revision = (await runGit(["rev-parse", "--verify", targetCommit + "^{commit}"], rootDir)).stdout.trim();
      if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error("Không xác minh được phiên bản.");
      for (const ref of ["HEAD", revision]) {
        const tracked = await runGit(["ls-tree", "--name-only", ref, "--", "data", "tmp"], rootDir);
        if (tracked.stdout.trim()) throw new Error("Phiên bản chứa thư mục dữ liệu đang chạy.");
      }
      const resetRes = await runGit(["reset", "--hard", revision], rootDir);
      stdout += resetRes.stdout;
      stderr += resetRes.stderr;
    } catch (gitErr: any) {
      const isProcessLimit =
        gitErr?.message?.includes("Resource temporarily unavailable") ||
        gitErr?.message?.includes("fork: retry") ||
        gitErr?.message?.includes("EAGAIN");

      if (isProcessLimit) {
        await cleanupStaleProcesses();
        throw new Error(
          "Hosting cPanel của bạn đang bị đầy tiến trình (Processes đạt trần). Đã dọn tiến trình mồ côi, vui lòng thử bấm Đồng Bộ lại."
        );
      }
      throw gitErr;
    }

    // BƯỚC 4: Bảo toàn dữ liệu sống & hợp nhất bài viết NGUYÊN TỬ (chưa restart cho tới khi xong!)
    if (!fs.existsSync(persistentDataDir)) {
      fs.mkdirSync(persistentDataDir, { recursive: true });
    }

    for (const file of backedUpFiles) {
      const backupPath = path.join(backupDir, file);
      const persistentPath = path.join(persistentDataDir, file);

      if (file === "leads.json") {
        if (!fs.existsSync(persistentPath)) throw new Error("Thiếu kho đăng ký sau đồng bộ.");
        continue;
      }
      if (file === "articles.json") continue;
      if (!fs.existsSync(persistentPath) && fs.existsSync(backupPath)) {
        try {
          fs.copyFileSync(backupPath, persistentPath, fs.constants.COPYFILE_EXCL);
        } catch (restoreErr) {
          console.error(`Lỗi khi khôi phục dữ liệu ${file}:`, restoreErr);
        }
      }
    }

    // Hợp nhất bài viết từ: data/articles.json hiện tại + bản backup data/articles.json + src/data/articles.json TRƯỚC sync + src/data/articles.json SAU sync
    const liveArticlesPath = path.join(persistentDataDir, "articles.json");
    let articlePool: any[] = [];
    for (const candidate of [
      liveArticlesPath,
      path.join(backupDir, "articles.json"),
      preSyncSeedArticlesBackup,
      seedArticlesPath,
    ]) {
      if (!fs.existsSync(candidate)) continue;
      try {
        const parsed = JSON.parse(fs.readFileSync(candidate, "utf8"));
        if (Array.isArray(parsed)) {
          articlePool = mergeArticleLists(articlePool, parsed).merged;
        }
      } catch (e) {
        console.warn("Bỏ qua file articles không hợp lệ khi hợp nhất:", candidate);
      }
    }
    if (articlePool.length > 0) {
      let existingLen = -1;
      if (fs.existsSync(liveArticlesPath)) {
        try {
          const cur = JSON.parse(fs.readFileSync(liveArticlesPath, "utf8"));
          if (Array.isArray(cur)) existingLen = cur.length;
        } catch {}
      }
      if (existingLen !== articlePool.length) {
        writeAtomic(liveArticlesPath, JSON.stringify(articlePool, null, 2));
      }
    }

    // Khôi phục thư mục data/seo-memory nếu thiếu
    if (!fs.existsSync(persistentSeoMemoryDir) && fs.existsSync(backupSeoMemoryDir)) {
      try {
        fs.cpSync(backupSeoMemoryDir, persistentSeoMemoryDir, { recursive: true });
      } catch (e) {
        console.error("Lỗi khi khôi phục seo-memory:", e);
      }
    }

    // BƯỚC 5: Bảo vệ cả public_html/.htaccess lẫn APP_DIR/.htaccess chống lỗi 403
    ensurePassengerRootHtaccess(rootDir);

    // BƯỚC 6: Dọn tiến trình mồ côi & chỉ giữ 3 bản backup gần nhất (KHÔNG xóa backup vừa tạo!)
    await cleanupStaleProcesses();
    pruneOldBackups(backupBaseDir, MAX_KEPT_BACKUPS);

    // BƯỚC 7: Chỉ restart Passenger SAU KHI dữ liệu, bài viết và .htaccess đều đã an toàn
    const tmpDir = path.join(rootDir, "tmp");
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }
    fs.writeFileSync(path.join(tmpDir, "restart.txt"), Date.now().toString());

    revalidatePath("/", "layout");

    let latestCommit = "";
    try {
      const { stdout: commitOut } = await runGit(
        ["log", "-1", '--pretty=format:%h - %s (%cd)', "--date=relative"],
        rootDir
      );
      latestCommit = commitOut.trim();
    } catch {
      latestCommit = "Đã cập nhật thành công";
    }

    return NextResponse.json({
      success: true,
      message:
        "Đồng bộ mã nguồn từ GitHub thành công! Đã lưu bản backup an toàn ngoài web root và bảo toàn toàn bộ dữ liệu.",
      commit: latestCommit,
      backupDir,
      output: stdout || stderr,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: `Lỗi trong quá trình đồng bộ: ${error?.message || "Không xác định"}`,
        backupDir,
      },
      { status: 500 }
    );
  } finally {
    releaseSyncLock(lockFile, lockToken);
  }
}
