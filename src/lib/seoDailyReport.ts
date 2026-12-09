import { readMemoryFile, writeMemoryFile } from "./seoMemory";

export const SEO_REPORT_HOUR_VN = 8;
const RETRY_DELAY_MS = 10 * 60_000;
const STATE_FILE = "telegram-daily-report.json";

interface ReportState {
  date?: string;
  attemptedAt?: string;
  sentAt?: string;
  status?: "sending" | "sent" | "failed";
}

const runtime = globalThis as typeof globalThis & { gofptDailyReportSending?: boolean };

export function seoReportClock(now = new Date()) {
  const local = new Date(now.getTime() + 7 * 3_600_000);
  return { date: local.toISOString().slice(0, 10), hour: local.getUTCHours() };
}

export function getDailySeoReportState() {
  return readMemoryFile<ReportState>(STATE_FILE, {});
}

export async function sendDailySeoReport(send: () => Promise<boolean>, now = new Date()) {
  const { date, hour } = seoReportClock(now);
  if (hour < SEO_REPORT_HOUR_VN || runtime.gofptDailyReportSending) return false;

  const previous = getDailySeoReportState();
  if (previous.date === date && previous.status === "sent") return false;
  if (previous.date === date && previous.attemptedAt &&
      now.getTime() - Date.parse(previous.attemptedAt) < RETRY_DELAY_MS) return false;

  const attemptedAt = now.toISOString();
  runtime.gofptDailyReportSending = true;
  try {
    writeMemoryFile<ReportState>(STATE_FILE, { date, attemptedAt, status: "sending", sentAt: previous.sentAt });
    const sent = await send().catch(() => false);
    writeMemoryFile<ReportState>(STATE_FILE, {
      date, attemptedAt,
      status: sent ? "sent" : "failed",
      sentAt: sent ? new Date().toISOString() : previous.sentAt,
    });
    return sent;
  } finally {
    delete runtime.gofptDailyReportSending;
  }
}
