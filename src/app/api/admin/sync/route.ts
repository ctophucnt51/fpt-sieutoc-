import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminAuth } from "@/lib/adminAuth";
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

    const dataFiles = ["siteConfig.json", "leads.json", "articles.json", "seoConfig.json", "traffic-stats.json"];
    const backedUpFiles: string[] = [];

    for (const file of dataFiles) {
      const persistentPath = path.join(persistentDataDir, file);
      const seedPath = path.join(seedDataDir, file);
      const backupPath = path.join(backupDir, file);

      const sourcePath = fs.existsSync(persistentPath)
        ? persistentPath
        : fs.existsSync(seedPath)
        ? seedPath
        : null;

      if (sourcePath) {
        try {
          fs.copyFileSync(sourcePath, backupPath);
          backedUpFiles.push(file);
        } catch (e) {
          console.error(`Không thể sao lưu ${file}:`, e);
        }
      }
    }

    // Sao lưu thư mục data/seo-memory nếu tồn tại
    const persistentSeoMemoryDir = path.join(persistentDataDir, "seo-memory");
    const backupSeoMemoryDir = path.join(backupDir, "seo-memory");
    if (fs.existsSync(persistentSeoMemoryDir)) {
      try {
        fs.cpSync(persistentSeoMemoryDir, backupSeoMemoryDir, { recursive: true });
      } catch (e) {
        console.error("Không thể sao lưu seo-memory:", e);
      }
    }

    // BƯỚC 3: Chạy Git reset (đồng bộ mới nhất hoặc rollback về phiên bản trước)
    let stdout = "";
    let stderr = "";
    try {
      if (action === "rollback") {
        const resetRes = await runGit(["reset", "--hard", targetCommit], rootDir);
        stdout += resetRes.stdout;
        stderr += resetRes.stderr;
      } else {
        const fetchRes = await runGit(["fetch", "origin", "main"], rootDir);
        stdout += fetchRes.stdout + "\n";
        stderr += fetchRes.stderr + "\n";

        const resetRes = await runGit(["reset", "--hard", "origin/main"], rootDir);
        stdout += resetRes.stdout;
        stderr += resetRes.stderr;
      }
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

    // BƯỚC 5: Khôi phục lại 100% dữ liệu đã sao lưu vào thư mục persistent data/ và src/data/
    if (!fs.existsSync(persistentDataDir)) {
      fs.mkdirSync(persistentDataDir, { recursive: true });
    }

    for (const file of backedUpFiles) {
      const backupPath = path.join(backupDir, file);
      const persistentPath = path.join(persistentDataDir, file);
      const seedPath = path.join(seedDataDir, file);

      if (fs.existsSync(backupPath)) {
        try {
          // Xử lý riêng bài viết: Hợp nhất (Merge) bài viết từ code mới kéo về để không làm mất bài viết mới xuất bản
          if (file === "articles.json") {
            try {
              const backupRaw = fs.readFileSync(backupPath, "utf8");
              const backupArticles = JSON.parse(backupRaw);
              let merged = Array.isArray(backupArticles) ? [...backupArticles] : [];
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
              fs.writeFileSync(persistentPath, JSON.stringify(merged, null, 2), "utf8");
              continue;
            } catch (mergeErr) {
              console.error("Lỗi hợp nhất articles.json:", mergeErr);
            }
          }

          fs.copyFileSync(backupPath, persistentPath);
        } catch (restoreErr) {
          console.error(`Lỗi khi khôi phục dữ liệu ${file}:`, restoreErr);
        }
      }
    }

    // Khôi phục lại thư mục data/seo-memory
    if (fs.existsSync(backupSeoMemoryDir)) {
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
