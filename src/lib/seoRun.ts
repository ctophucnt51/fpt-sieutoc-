import { readMemoryFile, writeMemoryFile } from "./seoMemory";

type RunSource = "cron" | "scheduler" | "manual";

interface SeoRunEntry {
  source: RunSource;
  startedAt: string;
  finishedAt: string;
  status: "success" | "warning" | "error";
  summary: string;
  audited: number;
  inspected: number;
}

interface SeoRunResult {
  summary: string;
  technicalAuditedCount: number;
  googleInspectedCount: number;
  sourceWarnings: string[];
}

const FILE = "run-log.json";
const state = globalThis as typeof globalThis & { gofptSeoRun?: { source: RunSource; startedAt: string } };

export class SeoRunBusyError extends Error {}

export function getSeoRunLog() {
  const entries = readMemoryFile<SeoRunEntry[]>(FILE, []);
  return {
    running: state.gofptSeoRun || null,
    lastScheduledSuccess: entries.find(entry => entry.source !== "manual" && entry.status === "success")?.finishedAt,
    entries: entries.slice(0, 8),
  };
}

function recordRun(entry: SeoRunEntry) {
  writeMemoryFile(FILE, [entry, ...readMemoryFile<SeoRunEntry[]>(FILE, [])].slice(0, 50));
}

export async function runLoggedSeoJob<T extends SeoRunResult>(source: RunSource, run: () => Promise<T>): Promise<T> {
  if (state.gofptSeoRun) throw new SeoRunBusyError("Một chu kỳ SEO đang chạy. Vui lòng thử lại sau.");
  const startedAt = new Date().toISOString();
  state.gofptSeoRun = { source, startedAt };
  try {
    const result = await run();
    recordRun({
      source, startedAt, finishedAt: new Date().toISOString(),
      status: result.sourceWarnings.length ? "warning" : "success",
      summary: [result.summary, ...result.sourceWarnings.filter(w => !result.summary.includes(w))].join(" "),
      audited: result.technicalAuditedCount, inspected: result.googleInspectedCount,
    });
    return result;
  } catch (error) {
    recordRun({
      source, startedAt, finishedAt: new Date().toISOString(), status: "error",
      summary: "Chu kỳ SEO bị gián đoạn. Xem nhật ký máy chủ để kiểm tra.",
      audited: 0, inspected: 0,
    });
    throw error;
  } finally {
    delete state.gofptSeoRun;
  }
}
