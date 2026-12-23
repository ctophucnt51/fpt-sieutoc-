import { readMemoryFile, writeMemoryFile } from "./seoMemory";

export const GSC_DAILY_FILE = "gsc-daily.json";

export interface GscDailyRow {
  date: string; // YYYY-MM-DD (GSC reporting date)
  clicks: number;
  impressions: number;
  ctr: number; // Percentage 0..100
  position: number;
  dataState?: "final" | "all";
  fetchedAt: string;
  schemaVersion: 2;
}

export interface GscPeriodWindow {
  days: 7 | 28 | 90;
  startDate: string;
  endDate: string;
  clicks: number;
  impressions: number;
  ctr: number; // Percentage 0..100 computed from sum(clicks) / sum(impressions)
  avgPosition: number | null; // Impression-weighted average position
  daysWithData: number;
  missingDays: number;
  hasData: boolean;
}

export interface GscPeriodComparison extends GscPeriodWindow {
  previous: GscPeriodWindow;
}

export interface LegacyPerformanceRow {
  date: string;
  clicks: number | null;
  impressions: number | null;
  avgPosition: number | null;
  organicSessions?: number;
  organicLeads?: number;
  schemaVersion?: 1 | 2;
}

export interface LegacyMigrationPlanItem {
  date: string;
  legacyClicks: number | null;
  legacyImpressions: number | null;
  classification: "schema_v2" | "legacy_rolling_window_untrusted";
  action: "keep" | "preserve_as_legacy_needs_gsc_backfill";
}

export interface LegacyMigrationPlan {
  dryRun: true;
  totalRows: number;
  legacyRowsCount: number;
  v2RowsCount: number;
  note: string;
  backupRequired: string[];
  rollbackNote: string;
  items: LegacyMigrationPlanItem[];
}

function addDaysYmd(ymd: string, delta: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

/**
 * Idempotent merge by YYYY-MM-DD. Newer rows update same-day records when Google finalizes late data.
 */
export function mergeGscDailyRows(
  existing: GscDailyRow[],
  incoming: GscDailyRow[]
): GscDailyRow[] {
  const byDate = new Map<string, GscDailyRow>();
  for (const row of existing) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(row.date)) {
      byDate.set(row.date, row);
    }
  }
  for (const row of incoming) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date)) continue;
    const prev = byDate.get(row.date);
    const shouldReplace =
      !prev ||
      row.dataState === "final" ||
      prev.dataState !== "final" ||
      row.fetchedAt >= prev.fetchedAt;
    if (shouldReplace) {
      byDate.set(row.date, {
        date: row.date,
        clicks: Math.max(0, Number(row.clicks) || 0),
        impressions: Math.max(0, Number(row.impressions) || 0),
        ctr:
          (Number(row.impressions) || 0) > 0
            ? Number((((Number(row.clicks) || 0) / (Number(row.impressions) || 0)) * 100).toFixed(2))
            : 0,
        position: Math.max(0, Number((Number(row.position) || 0).toFixed(2))),
        dataState: row.dataState || "final",
        fetchedAt: row.fetchedAt,
        schemaVersion: 2,
      });
    }
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Exact property-level range aggregation from daily rows (never sums rolling windows or query rows).
 */
export function aggregateGscRange(
  rows: GscDailyRow[],
  endDate: string,
  days: 7 | 28 | 90
): GscPeriodWindow {
  const startDate = addDaysYmd(endDate, -(days - 1));
  const inRange = rows.filter((r) => r.date >= startDate && r.date <= endDate);
  const daysWithData = inRange.length;
  const missingDays = Math.max(0, days - daysWithData);

  let clicks = 0;
  let impressions = 0;
  let weightedPosSum = 0;

  for (const r of inRange) {
    const imp = Math.max(0, Number(r.impressions) || 0);
    clicks += Math.max(0, Number(r.clicks) || 0);
    impressions += imp;
    if (imp > 0 && Number(r.position) > 0) {
      weightedPosSum += Number(r.position) * imp;
    }
  }

  return {
    days,
    startDate,
    endDate,
    clicks,
    impressions,
    ctr: impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
    avgPosition: impressions > 0 ? Number((weightedPosSum / impressions).toFixed(1)) : null,
    daysWithData,
    missingDays,
    hasData: daysWithData > 0,
  };
}

export function buildGscPeriodComparisons(
  rows: GscDailyRow[],
  endDate: string
): { d7: GscPeriodComparison; d28: GscPeriodComparison; d90: GscPeriodComparison } {
  const build = (days: 7 | 28 | 90): GscPeriodComparison => {
    const cur = aggregateGscRange(rows, endDate, days);
    const prevEnd = addDaysYmd(cur.startDate, -1);
    const previous = aggregateGscRange(rows, prevEnd, days);
    return { ...cur, previous };
  };
  return { d7: build(7), d28: build(28), d90: build(90) };
}

/**
 * Dry-run migration planner for legacy performance.json (never overwrites or fabricates daily GSC data).
 */
export function planLegacyPerformanceMigration(
  legacyRows: LegacyPerformanceRow[]
): LegacyMigrationPlan {
  const items: LegacyMigrationPlanItem[] = legacyRows.map((row) => {
    const isV2 = row.schemaVersion === 2;
    return {
      date: row.date,
      legacyClicks: row.clicks,
      legacyImpressions: row.impressions,
      classification: isV2 ? "schema_v2" : "legacy_rolling_window_untrusted",
      action: isV2 ? "keep" : "preserve_as_legacy_needs_gsc_backfill",
    };
  });
  const v2RowsCount = items.filter((i) => i.classification === "schema_v2").length;
  return {
    dryRun: true,
    totalRows: items.length,
    legacyRowsCount: items.length - v2RowsCount,
    v2RowsCount,
    note: "Không suy diễn dữ liệu từng ngày từ rolling window 7 ngày cũ. Phải backfill từ GSC API dimensions=['date'] vào gsc-daily.json và giữ nguyên bản sao performance.json gốc.",
    backupRequired: [
      "data/seo-memory/performance.json",
      "data/seo-memory/growth-snapshots.json",
      "data/seoConfig.json",
    ],
    rollbackNote: "Khôi phục gsc-daily.json (hoặc xóa file mới) và giữ nguyên bản sao performance.json legacy ban đầu.",
    items,
  };
}

export function readGscDailyRows(): GscDailyRow[] {
  return readMemoryFile<GscDailyRow[]>(GSC_DAILY_FILE, []);
}

export function upsertGscDailyRows(incoming: GscDailyRow[]): GscDailyRow[] {
  const merged = mergeGscDailyRows(readGscDailyRows(), incoming);
  writeMemoryFile(GSC_DAILY_FILE, merged.slice(-400));
  return merged;
}
