import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prepareLeadSync } from "@/lib/leadStorage";
import { reconcileMissingOutbox } from "@/lib/notificationOutbox";
import { getDynamicConfig } from "@/lib/configStorage";
import { withWriter } from "@/lib/fileTransaction";
import { verifyAdminAuth } from "@/lib/adminAuth";
import crypto from "crypto";
import { exec, execFile } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";

const execPromise = promisify(exec);
const execFilePromise = promisify(execFile);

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

// Hàm dọn dẹp các tiến trình git treo hoặc tiến trình con mồ côi để giải phóng Process trên cPanel
async function cleanupStaleProcesses(): Promise<{ killedCount: number; message: string }> {
  let killed = 0;
  const currentPid = process.pid;

  // 1. Quét và diệt các tiến trình git hoặc git-remote bị treo từ các lần trước
  const staleGitPatterns = [
    "git fetch",
    "git-remote",
    "git index-pack",
    "git unpack-objects",
    "git gc",
    "git prune",
  ];
  for (const pattern of staleGitPatterns) {
    try {
      await execPromise(`pkill -9 -f "${pattern}" 2>/dev/null || true`);
    } catch {}
  }

  // 2. Thu gom rác bộ nhớ Node.js nếu V8 expose gc
  if (typeof (global as any).gc === "function") {
    try {
      (global as any).gc();
    } catch {}
  }

  // 3. Quét các tiến trình mồ côi (orphan / defunct / zombie) thuộc quyền người dùng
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

        // Nếu tiến trình là Zombie (Z) hoặc tiến trình git/sh mồ côi (ppid === 1) không phải process hiện tại
        if (pid && pid !== currentPid && pid !== process.ppid) {
          if (stat.includes("Z") || (ppid === 1 && (comm.includes("git") || comm.includes("sh")))) {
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
    message: "Đã dọn dẹp tiến trình treo thành công.",
  };
}

// Tự động giữ rule RewriteRule chống lỗi 403 LiteSpeed/Passenger trên / và /*/
function ensurePassengerRootHtaccess(rootDir: string): boolean {
  try {
    const htaccessPath = path.join(rootDir, ".htaccess");
    if (!fs.existsSync(htaccessPath)) return false;
    const content = fs.readFileSync(htaccessPath, "utf8");
    if (!content.includes("CLOUDLINUX PASSENGER CONFIGURATION")) return false;
    if (content.includes("__passenger_dispatch__")) return false;

    const snippet = [
      "",
      "# Fix LiteSpeed/Passenger 403 on root and trailing-slash URIs behind proxy",
      "RewriteEngine On",
      "RewriteRule ^(|.*/)$ /__passenger_dispatch__ [L]",
      "",
    ].join("\n");
    fs.writeFileSync(htaccessPath, content.trimEnd() + "\n" + snippet, "utf8");
    return true;
  } catch (err) {
    console.error("Không thể cập nhật .htaccess chống 403:", err);
    return false;
  }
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

// POST: Thực hiện đồng bộ kéo code mới nhất từ GitHub VÀ tự động giải phóng tiến trình
export async function POST(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json(
      { success: false, message: "Không có quyền truy cập." },
      { status: 401 }
    );
  }

  // Kiểm tra hành động yêu cầu (cleanup | rollback | sync mặc định)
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
  const persistentDataDir = path.join(rootDir, "data");
  const seedDataDir = path.join(rootDir, "src", "data");
  const backupDir = path.join(rootDir, "tmp", `sync_backup_${Date.now()}`);

  try {
    // BƯỚC 1: Dọn dẹp tiến trình treo & rác trước khi bắt đầu để hạ mức Processes
    await cleanupStaleProcesses();

    // BƯỚC 2: Sao lưu an toàn toàn bộ dữ liệu đang chạy trước khi kéo Git
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Flush durable inbox & reconcile any pending outbox entries before taking a consistent full snapshot.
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

    // Snapshot ALL runtime files under data/ consistently while holding the primary leads writer lock.
    await withWriter(path.join(persistentDataDir, "leads.json"), () => {
      copyDirFiltered(persistentDataDir, snapshotDataDir);
      // Mirror top-level key files directly in backupDir for backward-compatible restore loop
      for (const file of ["siteConfig.json", "leads.json", "articles.json", "seoConfig.json", "traffic-stats.json"]) {
        const snap = path.join(snapshotDataDir, file);
        if (fs.existsSync(snap)) {
          fs.copyFileSync(snap, path.join(backupDir, file));
        }
      }
    });
    fs.writeFileSync(path.join(backupDir, "BACKUP_SHA256SUMS"), checksumLines.join("\n") + "\n", { mode: 0o600 });

    const persistentSeoMemoryDir = path.join(persistentDataDir, "seo-memory");
    const backupSeoMemoryDir = path.join(backupDir, "seo-memory");
    if (fs.existsSync(persistentSeoMemoryDir)) {
      fs.cpSync(persistentSeoMemoryDir, backupSeoMemoryDir, { recursive: true });
    }

    // BƯỚC 3: Chạy Git reset (đồng bộ mới nhất hoặc rollback về phiên bản trước)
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
      // Nếu lỗi do hosting cPanel bị kịch trần 100 tiến trình (EAGAIN / fork retry)
      const isProcessLimit =
        gitErr?.message?.includes("Resource temporarily unavailable") ||
        gitErr?.message?.includes("fork: retry") ||
        gitErr?.message?.includes("EAGAIN");

      if (isProcessLimit) {
        // Cố gắng giải phóng cưỡng chế một lần nữa
        await cleanupStaleProcesses();
        throw new Error(
          "Hosting cPanel của bạn đang bị đầy tiến trình (Processes đạt 99/100). Hệ thống đã tự động dọn dẹp các tiến trình treo. Vui lòng thử bấm Đồng Bộ lại hoặc bấm 'Giải Phóng Processes' trên thanh công cụ!"
        );
      }
      throw gitErr;
    }

    // BƯỚC 4: Giải phóng tiến trình phụ & bảo vệ .htaccess chống lỗi 403 ngay sau khi Git hoàn thành
    await cleanupStaleProcesses();
    ensurePassengerRootHtaccess(rootDir);

    // Tạo file restart.txt bằng fs nội bộ của Node.js (không fork thêm tiến trình shell)
    try {
      const tmpDir = path.join(rootDir, "tmp");
      if (!fs.existsSync(tmpDir)) {
        fs.mkdirSync(tmpDir, { recursive: true });
      }
      fs.writeFileSync(path.join(tmpDir, "restart.txt"), Date.now().toString());
    } catch (touchErr) {
      console.error("Không thể ghi file restart.txt:", touchErr);
    }

    // Không ghi đè dữ liệu phát sinh trong lúc Git chạy.
    if (!fs.existsSync(persistentDataDir)) {
      fs.mkdirSync(persistentDataDir, { recursive: true });
    }

    for (const file of backedUpFiles) {
      const backupPath = path.join(backupDir, file);
      const persistentPath = path.join(persistentDataDir, file);
      const seedPath = path.join(seedDataDir, file);

      if (file === "leads.json") {
        // A missing live store is an incident. Do not silently seed stale data.
        if (!fs.existsSync(persistentPath)) throw new Error("Thiếu kho đăng ký sau đồng bộ.");
        continue;
      }
      if (file !== "articles.json" && fs.existsSync(persistentPath)) continue;
      if (fs.existsSync(backupPath)) {
        try {
          // Xử lý riêng bài viết: Hợp nhất (Merge) bài viết từ code mới kéo về để không làm mất bài viết mới xuất bản
          if (file === "articles.json") {
            try {
              const backupRaw = fs.readFileSync(fs.existsSync(persistentPath) ? persistentPath : backupPath, "utf8");
              const backupArticles = JSON.parse(backupRaw);
              if (!Array.isArray(backupArticles)) throw new Error("Invalid articles");
              const merged = [...backupArticles];
              if (fs.existsSync(seedPath)) {
                const seedRaw = fs.readFileSync(seedPath, "utf8");
                const seedArticles = JSON.parse(seedRaw);
                if (Array.isArray(seedArticles)) {
                  for (const sa of seedArticles) {
                    if (!merged.some((a: any) => a.id === sa.id || a.slug === sa.slug)) {
                      merged.unshift(sa);
                    }
                  }
                }
              }
              if (merged.length !== backupArticles.length) fs.writeFileSync(persistentPath, JSON.stringify(merged, null, 2), "utf8");
              continue;
            } catch (mergeErr) {
              throw mergeErr;
            }
          }

          fs.copyFileSync(backupPath, persistentPath, fs.constants.COPYFILE_EXCL);
        } catch (restoreErr) {
          console.error(`Lỗi khi khôi phục dữ liệu ${file}:`, restoreErr);
        }
      }
    }

    // Khôi phục lại thư mục data/seo-memory
    if (!fs.existsSync(persistentSeoMemoryDir) && fs.existsSync(backupSeoMemoryDir)) {
      try {
        fs.cpSync(backupSeoMemoryDir, persistentSeoMemoryDir, { recursive: true });
      } catch (e) {
        console.error("Lỗi khi khôi phục seo-memory:", e);
      }
    }

    // Dọn dẹp thư mục tạm
    try {
      fs.rmSync(backupDir, { recursive: true, force: true });
    } catch {}

    revalidatePath("/", "layout");

    // Lấy thông tin commit sau khi cập nhật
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
        "Đồng bộ mã nguồn từ GitHub thành công! Đã tự động dọn dẹp & giải phóng bảng tiến trình trên máy chủ.",
      commit: latestCommit,
      output: stdout || stderr,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: `Lỗi trong quá trình đồng bộ: ${error?.message || "Không xác định"}`,
      },
      { status: 500 }
    );
  }
}
