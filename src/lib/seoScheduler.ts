import { seoReportClock, sendDailySeoReport, SEO_REPORT_HOUR_VN } from "@/lib/seoDailyReport";
import { getSeoRunLog, runLoggedSeoJob, SeoRunBusyError } from "@/lib/seoRun";
import { getAllArticles } from "@/lib/articleStorage";
import { isAiConfigured } from "@/lib/seoAiEngine";
import { evaluateAutoPublishCadence } from "@/lib/seoCadence";
import { readMemoryFile, SeoInventoryItem, writeMemoryFile } from "@/lib/seoMemory";
import { dispatchTelegramSeoSummary, runSeoMasterCycleAsync } from "@/lib/seoOrchestrator";
import { getSeoConfig } from "@/lib/seoStorage";

interface SchedulerState {
  lastAttemptDate?: string;
  lastAttemptAt?: string;
  lastStatus?: "success" | "skipped" | "error";
  lastSummary?: string;
  reportWarnings?: string[];
}

const STATE_FILE = "scheduler-state.json";
const CHECK_INTERVAL_MS = 10 * 60 * 1000; // Check every 10 minutes
const BOOT_DELAY_MS = 20 * 1000; // Wait 20s after server boot
export async function runDailyAutoPublishIfDue(): Promise<void> {
  const g = globalThis as typeof globalThis & { __fptSeoTickRunning?: boolean };
  if (g.__fptSeoTickRunning || getSeoRunLog().running) return;

  const { date: dateKey, hour } = seoReportClock();
  if (hour < SEO_REPORT_HOUR_VN) return;

  const seo = getSeoConfig();
  const autoPilot = seo.autoPilotSettings;
  const state = readMemoryFile<SchedulerState>(STATE_FILE, {});
  if (state.lastAttemptDate === dateKey) {
    const warnings = state.reportWarnings || (state.lastStatus === "success" ? [] : ["Chu kỳ SEO chưa hoàn tất."]);
    await sendDailySeoReport(() => dispatchTelegramSeoSummary(warnings));
    return;
  }

  const cadence = evaluateAutoPublishCadence({
    articles: getAllArticles(false),
    inventory: readMemoryFile<SeoInventoryItem[]>("inventory.json", []),
  });
  const monitorOnly = !autoPilot?.enabled || !autoPilot.autoApproveArticles || !isAiConfigured() || !cadence.allowed;
  const cadenceHoldReason =
    autoPilot?.enabled && autoPilot.autoApproveArticles && isAiConfigured() && !cadence.allowed
      ? cadence.reason
      : undefined;

  g.__fptSeoTickRunning = true;
  writeMemoryFile<SchedulerState>(STATE_FILE, {
    lastAttemptDate: dateKey,
    lastAttemptAt: new Date().toISOString(),
    lastStatus: "skipped",
    lastSummary: "Đang chạy chu kỳ SEO...",
  });

  try {
    const cycleResult = await runLoggedSeoJob("scheduler", () =>
      runSeoMasterCycleAsync({ collectLive: true, monitorOnly, cadenceHoldReason })
    );
    writeMemoryFile<SchedulerState>(STATE_FILE, {
      lastAttemptDate: dateKey,
      lastAttemptAt: new Date().toISOString(),
      lastStatus: "success",
      lastSummary: cycleResult.summary,
      reportWarnings: cycleResult.sourceWarnings,
    });
  } catch (err) {
    if (err instanceof SeoRunBusyError) return;
    writeMemoryFile<SchedulerState>(STATE_FILE, {
      lastAttemptDate: dateKey,
      lastAttemptAt: new Date().toISOString(),
      lastStatus: "error",
      lastSummary: err instanceof Error ? err.message : "Unknown scheduler error",
      reportWarnings: ["Chu kỳ SEO hôm nay gặp lỗi. Xem nhật ký Admin để kiểm tra."],
    });
  } finally {
    g.__fptSeoTickRunning = false;
  }

  const completed = readMemoryFile<SchedulerState>(STATE_FILE, {});
  await sendDailySeoReport(() => dispatchTelegramSeoSummary(completed.reportWarnings));
}

export function startSeoDailyScheduler(): void {
  const g = globalThis as typeof globalThis & { __fptSeoSchedulerStarted?: boolean };
  if (g.__fptSeoSchedulerStarted) return;
  g.__fptSeoSchedulerStarted = true;

  setTimeout(() => {
    void runDailyAutoPublishIfDue().catch(() => console.error("Không thể chạy lịch SEO hằng ngày."));
  }, BOOT_DELAY_MS);

  const timer = setInterval(() => {
    void runDailyAutoPublishIfDue().catch(() => console.error("Không thể chạy lịch SEO hằng ngày."));
  }, CHECK_INTERVAL_MS);

  if (typeof timer.unref === "function") {
    timer.unref();
  }
}
