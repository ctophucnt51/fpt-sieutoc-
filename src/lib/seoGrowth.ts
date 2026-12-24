import type { Article } from "@/types/article";
import { evaluateAutoPublishCadence, isEligibleSeoInventoryItem, PRIORITY_INDEX_ORDER } from "@/lib/seoCadence";
import { readMemoryFile, writeMemoryFile, type SeoInventoryItem } from "@/lib/seoMemory";
import type { GscCacheData } from "@/lib/seoStorage";
import { getSeoInventory } from "@/lib/seoTechnical";
import { getAllArticles } from "@/lib/articleStorage";
import { getSeoConfig } from "@/lib/seoStorage";
import { getAllLeads } from "@/lib/leadStorage";
import { readTrafficStore } from "@/lib/trafficStorage";
import { buildGscPeriodComparisons, readGscDailyRows, type GscPeriodComparison } from "@/lib/gscDailyStore";

export const GROWTH_SNAPSHOTS_FILE = "growth-snapshots.json";
const PROVINCE_ROUTES = new Set(["/fpt-can-tho", "/fpt-soc-trang", "/fpt-hau-giang"]);
const CORE_ROUTES = new Set(PRIORITY_INDEX_ORDER.filter((r) => !PROVINCE_ROUTES.has(r)));

export interface GroupIndexStats {
  total: number;
  checked: number;
  indexed: number;
  ratePct: number | null;
}

export interface SeoGrowthSnapshot {
  date: string; // VN YYYY-MM-DD
  capturedAt: string;
  sitemapTotal: number;
  checkedCount: number;
  indexedCount: number;
  coveragePct: number;
  indexedRatePct: number | null;
  clicks: number | null;
  impressions: number | null;
  ctr: number | null;
  avgPosition: number | null;
  gscWindow?: string | null;
  organicSessions: number;
  organicLeads: number;
  conversionRatePct: number | null;
  newArticles7d: number;
  groups: {
    core: GroupIndexStats;
    province: GroupIndexStats;
    article: GroupIndexStats;
  };
}

function vnDate(now = Date.now()): string {
  return new Date(now + 7 * 3_600_000).toISOString().slice(0, 10);
}

function groupStats(items: SeoInventoryItem[]): GroupIndexStats {
  const total = items.length;
  const checkedItems = items.filter((i) => {
    const v = i.googleIndex?.verdict;
    return v === "PASS" || v === "NEUTRAL" || v === "FAIL";
  });
  const checked = checkedItems.length;
  const indexed = checkedItems.filter((i) => i.googleIndex?.verdict === "PASS").length;
  return {
    total,
    checked,
    indexed,
    ratePct: checked > 0 ? Math.round((indexed / checked) * 1000) / 10 : null,
  };
}

export function buildGrowthSnapshot(params: {
  inventory: SeoInventoryItem[];
  articles: Article[];
  gscCache: GscCacheData | null;
  organicSessions: number;
  organicLeads: number;
  now?: number;
}): SeoGrowthSnapshot {
  const now = params.now ?? Date.now();
  const eligible = params.inventory.filter(isEligibleSeoInventoryItem);
  const cadence = evaluateAutoPublishCadence({
    articles: params.articles,
    inventory: eligible,
    now,
  });

  const core = groupStats(eligible.filter((i) => CORE_ROUTES.has(i.route)));
  const province = groupStats(eligible.filter((i) => PROVINCE_ROUTES.has(i.route)));
  const article = groupStats(eligible.filter((i) => i.route.startsWith("/tin-tuc/")));

  const clicks = params.gscCache ? params.gscCache.totals.clicks : null;
  const impressions = params.gscCache ? params.gscCache.totals.impressions : null;
  // gscCache.totals.ctr is already stored as a percentage (0..100) by googleSearchConsole.ts
  const ctr = params.gscCache ? Math.round(params.gscCache.totals.ctr * 10) / 10 : null;
  const avgPosition = params.gscCache?.totals.position
    ? Math.round(params.gscCache.totals.position * 10) / 10
    : null;
  const gscWindow = params.gscCache
    ? `${params.gscCache.dateRange}:${params.gscCache.startDate}..${params.gscCache.endDate}`
    : null;
  const conversionRatePct =
    params.organicSessions > 0
      ? Math.round((params.organicLeads / params.organicSessions) * 1000) / 10
      : null;

  return {
    date: vnDate(now),
    capturedAt: new Date(now).toISOString(),
    sitemapTotal: cadence.totalCount,
    checkedCount: cadence.checkedCount,
    indexedCount: cadence.indexedCount,
    coveragePct: Math.round(cadence.coverageRatio * 1000) / 10,
    indexedRatePct: cadence.siteIndexedRate !== null ? Math.round(cadence.siteIndexedRate * 1000) / 10 : null,
    clicks,
    impressions,
    ctr,
    avgPosition,
    gscWindow,
    organicSessions: params.organicSessions,
    organicLeads: params.organicLeads,
    conversionRatePct,
    newArticles7d: cadence.publishedLast7d,
    groups: { core, province, article },
  };
}

/**
 * Records or updates TODAY's real snapshot (never fabricates historical records).
 */
export function recordGrowthSnapshotIfDue(now = Date.now()): SeoGrowthSnapshot {
  const seo = getSeoConfig();
  const traffic = readTrafficStore();
  const leads = getAllLeads();
  const organicLeads = leads.filter((l) => {
    const src = (l.utm_source || "").toLowerCase();
    const med = (l.utm_medium || "").toLowerCase();
    return med === "organic" || (src === "google" && med !== "cpc" && !l.gclid);
  }).length;
  const organicSessions =
    seo.ga4Cache?.organicSessions ??
    Object.values(traffic.daily || {})
      .slice(-30)
      .reduce((acc, d) => acc + (d.sources?.["Google Search"] || d.sources?.organic || 0), 0);

  const snap = buildGrowthSnapshot({
    inventory: getSeoInventory(),
    articles: getAllArticles(false),
    gscCache: seo.gscCache || null,
    organicSessions,
    organicLeads,
    now,
  });

  const existing = readMemoryFile<SeoGrowthSnapshot[]>(GROWTH_SNAPSHOTS_FILE, []);
  const filtered = existing.filter((s) => s.date !== snap.date);
  writeMemoryFile(
    GROWTH_SNAPSHOTS_FILE,
    [snap, ...filtered].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 120)
  );
  return snap;
}

export interface GscDailyCoverageSummary {
  earliestDate: string | null;
  latestDate: string | null;
  totalDaysWithData: number;
  isPartial90d: boolean;
  missing90dDays: number;
}

export interface SeoGrowthDashboardPayload {
  current: SeoGrowthSnapshot;
  snapshots: SeoGrowthSnapshot[];
  collectingHistory: boolean;
  gscPeriods: {
    d7: GscPeriodComparison;
    d28: GscPeriodComparison;
    d90: GscPeriodComparison;
  } | null;
  gscDailyCoverage: GscDailyCoverageSummary;
}

export function getGrowthDashboardData(now = Date.now()): SeoGrowthDashboardPayload {
  const stored = readMemoryFile<SeoGrowthSnapshot[]>(GROWTH_SNAPSHOTS_FILE, []);
  const today = vnDate(now);
  const seo = getSeoConfig();
  const current = buildGrowthSnapshot({
    inventory: getSeoInventory(),
    articles: getAllArticles(false),
    gscCache: seo.gscCache || null,
    organicSessions: stored.find((s) => s.date === today)?.organicSessions ?? seo.ga4Cache?.organicSessions ?? 0,
    organicLeads: getAllLeads().filter((l) => {
      const src = (l.utm_source || "").toLowerCase();
      const med = (l.utm_medium || "").toLowerCase();
      return med === "organic" || (src === "google" && med !== "cpc" && !l.gclid);
    }).length,
    now,
  });

  const all = stored.some((s) => s.date === today)
    ? stored
    : [current, ...stored];

  const sortedAsc = [...all].sort((a, b) => a.date.localeCompare(b.date));

  // Reconciled GSC periods strictly from gsc-daily.json (single-day property totals; zero rolling double-count)
  const dailyRows = readGscDailyRows();
  const earliestDate = dailyRows.length > 0 ? dailyRows[0].date : null;
  const latestDate = dailyRows.length > 0 ? dailyRows[dailyRows.length - 1].date : null;
  const gscPeriods = latestDate ? buildGscPeriodComparisons(dailyRows, latestDate) : null;
  const missing90dDays = gscPeriods ? gscPeriods.d90.missingDays : 90;

  return {
    current,
    snapshots: sortedAsc,
    collectingHistory: sortedAsc.length < 2,
    gscPeriods,
    gscDailyCoverage: {
      earliestDate,
      latestDate,
      totalDaysWithData: dailyRows.length,
      isPartial90d: missing90dDays > 0,
      missing90dDays,
    },
  };
}

export function growthCsv(snapshots: SeoGrowthSnapshot[]): string {
  const cell = (raw: string | number | null | undefined) => {
    const s = raw === null || raw === undefined ? "" : String(raw);
    const safe = /^[\s\uFEFF]*[=+@-]/.test(s) ? "'" + s : s;
    return '"' + safe.replace(/"/g, '""') + '"';
  };
  return (
    "\uFEFF" +
    [
      ["Ngày", "Khung dữ liệu GSC", "Sitemap URL", "Đã kiểm tra", "Đã Index", "Độ phủ (%)", "Tỷ lệ Index (%)", "Clicks (GSC Window)", "Impressions (GSC Window)", "CTR (%)", "Vị trí TB", "Phiên Organic", "Lead Organic", "CVR Organic (%)", "Bài mới 7d", "Core Index", "Tỉnh Index", "Bài viết Index"],
      ...snapshots.map((s) => [
        s.date,
        s.gscWindow || "rolling_cache",
        s.sitemapTotal,
        s.checkedCount,
        s.indexedCount,
        s.coveragePct,
        s.indexedRatePct,
        s.clicks,
        s.impressions,
        s.ctr,
        s.avgPosition,
        s.organicSessions,
        s.organicLeads,
        s.conversionRatePct,
        s.newArticles7d,
        `${s.groups.core.indexed}/${s.groups.core.checked}`,
        `${s.groups.province.indexed}/${s.groups.province.checked}`,
        `${s.groups.article.indexed}/${s.groups.article.checked}`,
      ]),
    ]
      .map((row) => row.map(cell).join(","))
      .join("\r\n")
  );
}
