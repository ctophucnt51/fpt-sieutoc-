import { revalidatePath } from "next/cache";
import { applyKeywordRepairsToLists, evaluateAutoPublishCadence, getPriorityUnindexedRoutes } from "./seoCadence";
import { getIndexSyncState, runAutoIndexSyncBatch } from "./seoIndexScheduler";
import {
  buildManualIndexQueue,
  buildTelegramSeoDigest,
  refreshRecoveryProposals,
} from "./seoRecovery";
import { getGrowthDashboardData, recordGrowthSnapshotIfDue } from "./seoGrowth";
import { relatedServices, serviceLinks, candidates, rankedPage, routeOf, suggestedRoute } from "./seoTargets";
import { isTechnicalGscQuery } from "./gscQueryClassifier";
import { defaultCopy, validMeta } from "./seoPages";
import { measureChanges } from "./seoMeasure";
import { getDailySeoReportState } from "./seoDailyReport";
import { getGoogleSitemapStatus, syncGoogleSitemap } from "./seoIndexing";
import { auditSeoBatch, getSeoInventory, getSeoInventoryWithLinkIssues } from "./seoTechnical";
import { getSeoRunLog } from "./seoRun";
import { AUDITED_ROUTES, runQaSafetyCheck } from "./seoAuditor";
import {
  evaluateDraftForRecovery,
  listRejectedAiDrafts,
  saveRejectedAiDraft,
} from "./seoDraftRecovery";
import {
  getAllArticles,
  saveAllArticles,
  Article,
  findSimilarArticle,
  isSimilarArticleTopic,
  normalizeBaseSlug,
  normalizeViDedupText,
} from "./articleStorage";
import { getSeoConfig, saveSeoConfig } from "./seoStorage";
import { readTrafficStore } from "./trafficStorage";
import { getAllLeads } from "./leadStorage";
import { sendSeoReportAlert } from "./telegram";
import {
  fetchGscAnalytics,
} from "./googleSearchConsole";
import { readGscDailyRows, upsertGscDailyRows } from "./gscDailyStore";
import { checkKeywordSerp } from "./serpChecker";
import { runPageSpeedCheck } from "./pageSpeedClient";
import { fetchGa4OrganicSummary } from "./ga4Client";
import { pingIndexNow } from "./indexNow";
import { syncFptVnImagePool } from "./fptImageFetcher";
import {
  generateMetaOptimizationProposal,
  generateSeoArticleDraft,
  isAiConfigured,
  isGeminiConfigured,
  pickThumbnail,
  researchSeoKeywords,
} from "./seoAiEngine";
import {
  initializeSeoMemory,
  readMemoryFile,
  writeMemoryFile,
  enqueueSeoTask,
  checkAndIncrementApiUsage,
  SeoInventoryItem,
  SeoKeywordMapItem,
  SeoBaselineRecord,
  SeoCompetitorRecord,
  FptProductKnowledge,
  SeoTaskItem,
  SeoApprovalItem,
  SeoChangeRecord,
  SeoPerformanceEntry,
  SeoLessonEntry,
  SeoApiUsageStore,
} from "./seoMemory";

export interface AgentStatusSpec {
  id: string;
  name: string;
  role: string;
  scope: string;
  permissions: string;
  status: "ready" | "active" | "waiting_config";
  lastRunAt?: string;
}

export interface OrganicConversionSummary {
  totalLeads: number;
  organicLeads: number;
  googleAdsLeads: number;
  byLandingPage: { path: string; totalLeads: number; organicLeads: number }[];
  topKeywords: { keyword: string; count: number }[];
}

export function getAgentRoster(): AgentStatusSpec[] {
  const seo = getSeoConfig();
  const hasGsc = Boolean(seo.gscSettings?.connected);
  const hasSerper = Boolean(seo.serperSettings?.connected);
  const hasAi = isAiConfigured();

  return [
    {
      id: "agent-master",
      name: "SEO Master Agent",
      role: "Điều phối 8 bước: Collect → Analyze → Prioritize → Plan → Execute → Validate → Measure → Learn",
      scope: "data/seo-memory/* & Task Queue",
      permissions: "Read/Write Memory, Auto-Pilot Publish & Dispatch Tasks",
      status: "active",
    },
    {
      id: "agent-technical",
      name: "Technical SEO Agent",
      role: "Audit Canonical, Robots, Sitemap, HTTP Status & Core Web Vitals tự động mỗi 24h",
      scope: "Routes SSG/Static, sitemap.ts, robots.ts",
      permissions: "Auto-Audit Routes & PageSpeed, Propose fixes via Approval Center",
      status: "active",
    },
    {
      id: "agent-research",
      name: "Keyword & Competitor Research Agent",
      role: "Quét Top 3 đối thủ Cần Thơ/Sóc Trăng/Hậu Giang & tự mở rộng Keyword Mapping từ GSC",
      scope: "GSC Queries, Serper.dev SERP, keywords.json",
      permissions: "Read/Write keywords.json & competitors.json (Untrusted HTML/Snippet guard)",
      status: hasSerper || hasGsc ? "active" : "waiting_config",
    },
    {
      id: "agent-content",
      name: "Content SEO Agent",
      role: "Tự động viết bài chuẩn Clean Editorial + tạo ảnh bìa AI phù hợp nội dung",
      scope: "articles.json (Draft / Auto-Publish QA Gate)",
      permissions: "Tạo bản nháp & ảnh AI (Cấm tự bịa giá/khuyến mãi)",
      status: hasAi ? "active" : "waiting_config",
    },
    {
      id: "agent-onpage",
      name: "Onpage Optimization Agent",
      role: "Tối ưu Title, Meta Description, Schema & Internal Links cho trang CTR thấp",
      scope: "pageMetaOverrides (seoConfig.json)",
      permissions: "Áp dụng qua QA Gate + Snapshot Rollback + IndexNow Ping",
      status: hasGsc || hasAi ? "active" : "waiting_config",
    },
    {
      id: "agent-local",
      name: "Authority & Local SEO Agent",
      role: "Kiểm tra nhất quán NAP (Số 10 Phan Văn Trị, 0878 800 400), Local SEO & IndexNow Ping",
      scope: "LocalBusiness Schema, Cụm bài ĐBSCL & IndexNow API",
      permissions: "Audit NAP & Ping IndexNow khi xuất bản (Cấm spam backlink)",
      status: "active",
    },
    {
      id: "agent-analytics",
      name: "Analytics Agent",
      role: "Tổng hợp GSC + GA4 + Traffic Organic + Lead chuyển đổi ẩn danh (không PII)",
      scope: "GSC API, GA4 API, traffic-stats.json, leads.json (ẩn danh)",
      permissions: "Read-only Analytics & Learn Loop (Cấm xuất SĐT/tên khách vào log/LLM)",
      status: "active",
    },
    {
      id: "agent-qa",
      name: "QA & Safety Agent",
      role: "Cổng kiểm duyệt chính sách Google Ads, kiểm tra NAP & Rollback Gate",
      scope: "Mọi đề xuất trước khi vào Production",
      permissions: "Quyền VETO từ chối mọi nội dung vi phạm Google Ads hoặc sai NAP",
      status: "active",
    },
  ];
}

export function getAnonymizedConversionSummary(): OrganicConversionSummary {
  const leads = getAllLeads();
  let organicLeads = 0;
  let googleAdsLeads = 0;
  const pageMap = new Map<string, { totalLeads: number; organicLeads: number }>();
  const kwMap = new Map<string, number>();

  for (const lead of leads) {
    const src = (lead.utm_source || "").toLowerCase();
    const med = (lead.utm_medium || "").toLowerCase();
    const isOrganic = med === "organic" || (src === "google" && med !== "cpc" && !lead.gclid);
    const isAds = Boolean(lead.gclid) || med === "cpc" || med === "ppc";

    if (isOrganic) organicLeads++;
    if (isAds) googleAdsLeads++;

    const path = (lead.landingPage || "/").split("?")[0] || "/";
    const curr = pageMap.get(path) || { totalLeads: 0, organicLeads: 0 };
    curr.totalLeads += 1;
    if (isOrganic) curr.organicLeads += 1;
    pageMap.set(path, curr);

    if (lead.utm_term) {
      const kw = lead.utm_term.trim();
      kwMap.set(kw, (kwMap.get(kw) || 0) + 1);
    }
  }

  return {
    totalLeads: leads.length,
    organicLeads,
    googleAdsLeads,
    byLandingPage: Array.from(pageMap.entries())
      .map(([path, v]) => ({ path, ...v }))
      .sort((a, b) => b.totalLeads - a.totalLeads)
      .slice(0, 15),
    topKeywords: Array.from(kwMap.entries())
      .map(([keyword, count]) => ({ keyword, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15),
  };
}

/**
 * Reconcile & auto-resolve any pending / in_progress / awaiting_approval tasks
 * whose completion conditions are already satisfied, and prune excess old history.
 */
export function reconcileSeoTaskQueue(extraResolvedKeys?: Set<string>): number {
  const tasks = readMemoryFile<SeoTaskItem[]>("tasks.json", []);
  if (tasks.length === 0) return 0;

  const seo = getSeoConfig();
  const articles = getAllArticles(false);
  const publishedArticles = articles.filter((a) => a.published);
  const approvals = readMemoryFile<SeoApprovalItem[]>("approvals.json", []);
  const inventory = readMemoryFile<SeoInventoryItem[]>("inventory.json", []);
  const invByRoute = new Map(inventory.map((i) => [i.route, i]));

  const failingQaTargets = new Set<string>();
  for (const art of articles) {
    const qa = runQaSafetyCheck({
      title: art.title,
      description: art.excerpt,
      contentHtml: art.content,
    });
    if (!qa.passed) {
      failingQaTargets.add(`/tin-tuc/${art.slug}`);
    }
  }

  const coreRoutes = Object.keys(serviceLinks);
  const verifiedKeywords = new Set(inventory.flatMap(page => {
    const meta = seo.pageMetaOverrides[page.route];
    return meta?.updatedAt && page.verifiedMetaAt === meta.updatedAt
      ? [page.route + ":" + String(meta.keywords || "").toLowerCase()] : [];
  }));

  const topQueryByName = new Map(
    (seo.gscCache?.topQueries || []).map((q) => [q.query.toLowerCase(), q])
  );

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const STALE_QUICK_WIN_MS = 7 * 24 * 60 * 60 * 1000;
  const STALE_ORPHAN_APPROVAL_MS = 3 * 24 * 60 * 60 * 1000;

  let resolvedCount = 0;
  let modified = false;

  for (const t of tasks) {
    const isActive =
      t.status === "pending" || t.status === "in_progress" || t.status === "awaiting_approval";
    if (!isActive) continue;

    // 1. Check linked approval status first (covers awaiting_approval and article_draft)
    const linkedApproval = approvals.find((a) => a.taskId === t.id);
    if (linkedApproval) {
      if (linkedApproval.status === "approved") {
        t.status = "completed";
        t.updatedAt = nowIso;
        resolvedCount++;
        modified = true;
        continue;
      }
      if (linkedApproval.status === "rejected") {
        t.status = "rejected_by_qa";
        t.updatedAt = nowIso;
        resolvedCount++;
        modified = true;
        continue;
      }
    } else if (t.status === "awaiting_approval") {
      const ageMs = nowMs - new Date(t.updatedAt || t.createdAt).getTime();
      if (ageMs > STALE_ORPHAN_APPROVAL_MS) {
        t.status = "completed";
        t.updatedAt = nowIso;
        resolvedCount++;
        modified = true;
        continue;
      }
    }

    let shouldComplete = Boolean(extraResolvedKeys?.has(t.dedupKey));

    if (!shouldComplete && t.dedupKey === "config-gsc-connection") {
      shouldComplete = Boolean(seo.gscSettings?.connected);
    } else if (!shouldComplete && t.dedupKey === "config-serper-connection") {
      shouldComplete = Boolean(seo.serperSettings?.connected);
    } else if (!shouldComplete && t.dedupKey.startsWith("qa-fix-")) {
      shouldComplete = !t.targetUrl || !failingQaTargets.has(t.targetUrl);
    } else if (!shouldComplete && t.dedupKey.startsWith("local-seo-")) {
      const slugHint = t.dedupKey.slice("local-seo-".length);
      shouldComplete = publishedArticles.some(
        (a) =>
          a.slug.includes(slugHint) ||
          `/tin-tuc/${a.slug}` === t.targetUrl ||
          isSimilarArticleTopic(slugHint.replace(/-/g, " "), a.title, a.slug)
      );
    } else if (!shouldComplete && t.dedupKey.startsWith("content-pillar-")) {
      const slugHint = t.dedupKey.slice("content-pillar-".length);
      shouldComplete = publishedArticles.some(
        (a) =>
          a.slug.replace(/wi-fi/g, "wifi").includes(slugHint) ||
          `/tin-tuc/${a.slug}` === t.targetUrl ||
          isSimilarArticleTopic(slugHint.replace(/-/g, " "), a.title, a.slug)
      );
    } else if (!shouldComplete && t.dedupKey.startsWith("ai-kw-")) {
      const kw = t.dedupKey.slice("ai-kw-".length).trim().toLowerCase();
      shouldComplete =
        isTechnicalGscQuery(kw) ||
        publishedArticles.some((a) => isSimilarArticleTopic(kw, a.title, a.slug));
    } else if (!shouldComplete && t.dedupKey.startsWith("tech-audit-")) {
      const route = t.dedupKey.slice("tech-audit-".length);
      const invItem = invByRoute.get(route);
      if (
        invItem &&
        typeof invItem.score === "number" &&
        invItem.score >= 80 &&
        invItem.hasCanonical &&
        invItem.googleAdsSafe
      ) {
        shouldComplete = true;
      }
    } else if (!shouldComplete && t.dedupKey.startsWith("internal-link-")) {
      const artId = t.dedupKey.slice("internal-link-".length);
      const art = publishedArticles.find((a) => a.id === artId);
      if (!art) {
        shouldComplete = true;
      } else {
        const presentLinks = coreRoutes.filter(
          (r) => art.content.includes(`href="${r}"`) || art.content.includes(`href='${r}'`)
        );
        shouldComplete = presentLinks.length >= 2;
      }
    } else if (!shouldComplete && t.dedupKey.startsWith("quick-win-")) {
      const kw = t.dedupKey.slice("quick-win-".length).trim().toLowerCase();
      const gscRow = topQueryByName.get(kw);
      const ageMs = nowMs - new Date(t.createdAt).getTime();
      if (
        isTechnicalGscQuery(kw) ||
        verifiedKeywords.has(t.targetUrl + ":" + kw) ||
        (gscRow && gscRow.position < 4) ||
        (!gscRow && ageMs > 24 * 60 * 60 * 1000) ||
        ageMs > STALE_QUICK_WIN_MS
      ) {
        shouldComplete = true;
      }
    }

    if (shouldComplete) {
      t.status = "completed";
      t.updatedAt = nowIso;
      resolvedCount++;
      modified = true;
    }
  }

  // Keep all active tasks + up to 30 most recent completed/rejected tasks so queue stays tidy
  const active = tasks.filter(
    (t) => t.status === "pending" || t.status === "in_progress" || t.status === "awaiting_approval"
  );
  const finished = tasks
    .filter(
      (t) => t.status !== "pending" && t.status !== "in_progress" && t.status !== "awaiting_approval"
    )
    .slice(0, 30);

  if (modified || active.length + finished.length !== tasks.length) {
    writeMemoryFile("tasks.json", [...active, ...finished]);
  }

  return resolvedCount;
}

/**
 * Chu trình SEO Master Agent: Collect -> Analyze -> Prioritize -> Plan -> Validate
 */
export function runSeoMasterCycle(): {
  newTasksAdded: number;
  newApprovalsAdded: number;
  autoResolvedCount: number;
  summary: string;
} {
  initializeSeoMemory();
  const seo = getSeoConfig();
  const articles = getAllArticles(false);
  const traffic = readTrafficStore();
  const conversions = getAnonymizedConversionSummary();

  const inventory = getSeoInventory();
  writeMemoryFile("inventory.json", inventory);

  // Update competitors.json from watchlist Serper results
  const competitors: SeoCompetitorRecord[] = (seo.watchlistKeywords || [])
    .filter((kw) => kw.topCompetitors && kw.topCompetitors.length > 0)
    .map((kw) => ({
      keyword: kw.keyword,
      checkedAt: kw.serpCheckedAt || new Date().toISOString(),
      topDomains: (kw.topCompetitors || []).map((c) => ({
        position: c.position,
        domain: c.domain,
        title: c.title,
        link: c.link,
      })),
    }));
  if (competitors.length > 0) {
    writeMemoryFile("competitors.json", competitors);
  }

  // Update baseline & performance
  const organicSessions = Object.values(traffic.daily || {}).reduce(
    (sum, d) => sum + (d.sources?.["Google Search"] || 0),
    0
  );

  const existingBaseline = readMemoryFile<SeoBaselineRecord | null>("baseline.json", null);
  if (!existingBaseline) {
    writeMemoryFile<SeoBaselineRecord>("baseline.json", {
      capturedAt: new Date().toISOString(),
      totalOrganicClicks28d: seo.gscCache?.totals.clicks ?? 0,
      totalOrganicImpressions28d: seo.gscCache?.totals.impressions ?? 0,
      avgPosition28d: seo.gscCache?.totals.position ?? null,
      totalOrganicLeads30d: conversions.organicLeads,
      mobilePageSpeedScore: null,
      desktopPageSpeedScore: null,
    });
  }

  const today = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const gscDailyRows = readGscDailyRows();
  const todayGscRow = gscDailyRows.find((r) => r.date === today) || null;
  const perfList = readMemoryFile<SeoPerformanceEntry[]>("performance.json", []);
  const todayEntry: SeoPerformanceEntry = {
    date: today,
    // Store single-day GSC metrics ONLY — never copy rolling 7d/28d totals into a daily row!
    clicks: todayGscRow ? todayGscRow.clicks : null,
    impressions: todayGscRow ? todayGscRow.impressions : null,
    avgPosition: todayGscRow && todayGscRow.impressions > 0 ? todayGscRow.position : null,
    organicSessions,
    organicLeads: conversions.organicLeads,
    schemaVersion: 2,
    gscSource: todayGscRow ? "gsc_daily" : "unfinalized",
    gscWindow: seo.gscCache ? `${seo.gscCache.dateRange}:${seo.gscCache.startDate}..${seo.gscCache.endDate}` : undefined,
  };
  const filteredPerf = perfList.filter((p) => p.date !== today);
  writeMemoryFile("performance.json", [todayEntry, ...filteredPerf].slice(0, 90));

  // 2. ANALYZE & PRIORITIZE & PLAN
  let newTasksAdded = 0;
  let newApprovalsAdded = 0;
  const resolvedDedupKeys = new Set<string>();

  if (!seo.gscSettings?.connected) {
    const res = enqueueSeoTask({
      dedupKey: "config-gsc-connection",
      title: "Kết nối Google Search Console API để đồng bộ dữ liệu thứ hạng thực",
      ownerAgent: "Analytics Agent",
      priority: "P0",
      evidence: "gscSettings.connected = false trong seoConfig.json",
      estimatedCost: "0đ (Miễn phí Google API)",
      acceptanceCriteria: "GSC trả về dữ liệu clicks/impressions/queries hợp lệ",
    });
    if (res.added) newTasksAdded++;
  } else {
    resolvedDedupKeys.add("config-gsc-connection");
  }

  if (!seo.serperSettings?.connected) {
    const res = enqueueSeoTask({
      dedupKey: "config-serper-connection",
      title: "Kết nối Serper.dev API để theo dõi Top 3 đối thủ tại Cần Thơ",
      ownerAgent: "Keyword & Competitor Research Agent",
      priority: "P1",
      evidence: "serperSettings.connected = false trong seoConfig.json",
      estimatedCost: "0đ (Gói Free 2.500 queries)",
      acceptanceCriteria: "Kiểm tra được Top 30 SERP & Top 3 đối thủ cho từ khóa mục tiêu",
    });
    if (res.added) newTasksAdded++;
  } else {
    resolvedDedupKeys.add("config-serper-connection");
  }

  // Check Content Pillar gaps (Hướng dẫn kỹ thuật, So sánh gói, Giải pháp đối tượng, Camera AI, Ngoại Hạng Anh)
  const contentPillars = [
    {
      slugHint: "dat-modem-wifi-6-nha-nhieu-tang",
      keyword: "cách đặt modem Wi-Fi 6 nhà nhiều tầng không giật lag",
      categoryLabel: "Hướng dẫn kỹ thuật",
    },
    {
      slugHint: "nen-chon-goi-giga-hay-sky-fpt",
      keyword: "so sánh gói Giga và Sky FPT nên chọn gói nào",
      categoryLabel: "Tư vấn chọn gói",
    },
    {
      slugHint: "xem-ngoai-hang-anh-fpt-play-smart-tv",
      keyword: "cách xem Ngoại Hạng Anh trên Smart TV không cần Box",
      categoryLabel: "Hướng dẫn FPT Play",
    },
    {
      slugHint: "giai-phap-wifi-quan-cafe-nha-tro",
      keyword: "lắp mạng Wi-Fi FPT cho quán cafe phòng trọ chịu tải cao",
      categoryLabel: "Giải pháp kinh doanh",
    },
    {
      slugHint: "tra-truoc-6-thang-hay-12-thang-fpt",
      keyword: "lắp mạng FPT nên trả từng tháng hay trả trước 6 12 tháng",
      categoryLabel: "Kinh nghiệm đăng ký",
    },
    {
      slugHint: "camera-fpt-ai-luu-tru-cloud",
      keyword: "đánh giá Camera FPT AI và gói lưu trữ Cloud 7 ngày",
      categoryLabel: "Sản phẩm Camera AI",
    },
    {
      slugHint: "doi-mat-khau-wifi-fpt-app-hi-fpt",
      keyword: "cách đổi mật khẩu Wi-Fi FPT trên ứng dụng Hi FPT",
      categoryLabel: "Hướng dẫn sử dụng",
    },
    {
      slugHint: "goi-f-game-choi-game-livestream-fpt",
      keyword: "gói cước F-Game FPT giảm ping chơi game và livestream",
      categoryLabel: "Gói cước chuyên dụng",
    },
    { slugHint: "khao-sat-ha-tang-truoc-khi-thue-nha", keyword: "kiểm tra hạ tầng cáp quang trước khi thuê nhà tại Cần Thơ", categoryLabel: "Kinh nghiệm đăng ký" },
    { slugHint: "di-day-mang-am-tuong-nha-moi", keyword: "chuẩn bị đường dây mạng âm tường khi xây nhà mới", categoryLabel: "Kinh nghiệm lắp đặt" },
    { slugHint: "bang-thong-hop-truc-tuyen-gia-dinh", keyword: "chọn băng thông cho gia đình họp trực tuyến và học online cùng lúc", categoryLabel: "Tư vấn chọn gói" },
    { slugHint: "chon-vi-tri-camera-cong-nguoc-sang", keyword: "chọn vị trí camera cổng nhà tránh ngược sáng", categoryLabel: "Camera gia đình" },
    { slugHint: "lap-internet-chung-cu-ban-quan-ly", keyword: "lắp internet tại chung cư cần chuẩn bị gì với ban quản lý", categoryLabel: "Kinh nghiệm đăng ký" },
  ];

  const approvals = readMemoryFile<SeoApprovalItem[]>("approvals.json", []);
  const activeArticleDrafts = approvals
    .filter(
      (a) =>
        a.type === "article_draft" &&
        (a.status === "pending" || a.status === "approved") &&
        a.afterProposal?.title
    )
    .map((a) => ({
      title: String(a.afterProposal.title || ""),
      slug: String(a.afterProposal.slug || ""),
    }));

  // Auto-clean exact duplicate articles (same normalized title or base slug) keeping highest views / newest
  const seenTitleKeys = new Map<string, Article>();
  const seenBaseSlugs = new Map<string, Article>();
  let removedDupes = 0;
  const dedupedArticles: Article[] = [];
  const sortedForDedup = [...articles].sort(
    (a, b) => (b.views || 0) - (a.views || 0) || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  for (const art of sortedForDedup) {
    const tKey = normalizeViDedupText(art.title);
    const sKey = normalizeBaseSlug(art.slug);
    if ((tKey && seenTitleKeys.has(tKey)) || (sKey && seenBaseSlugs.has(sKey))) {
      removedDupes++;
      continue;
    }
    if (tKey) seenTitleKeys.set(tKey, art);
    if (sKey) seenBaseSlugs.set(sKey, art);
    dedupedArticles.push(art);
  }
  if (removedDupes > 0) {
    dedupedArticles.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    saveAllArticles(dedupedArticles);
    articles.splice(0, articles.length, ...dedupedArticles);
  }

  // Auto-repair stale keyword mappings & province cannibalization (e.g. "lắp mạng fpt cần thơ" -> /fpt-can-tho)
  const kwMapList = readMemoryFile<SeoKeywordMapItem[]>("keywords.json", []);
  const seoForRepair = getSeoConfig();
  const repairRes = applyKeywordRepairsToLists({
    keywords: kwMapList,
    watchlist: seoForRepair.watchlistKeywords || [],
    articles,
  });
  if (repairRes.keywordsChanged > 0) {
    writeMemoryFile("keywords.json", kwMapList);
  }
  if (repairRes.watchlistChanged > 0) {
    saveSeoConfig(seoForRepair);
  }

  let pillarQueuedThisCycle = 0;
  for (const pillar of contentPillars) {
    const covered =
      articles.some(
        (a) =>
          a.slug.replace(/wi-fi/g, "wifi").includes(pillar.slugHint) ||
          isSimilarArticleTopic(pillar.keyword, a.title, a.slug)
      ) ||
      activeArticleDrafts.some(
        (d) =>
          d.slug.replace(/wi-fi/g, "wifi").includes(pillar.slugHint) ||
          isSimilarArticleTopic(pillar.keyword, d.title, d.slug)
      );
    if (!covered) {
      if (seo.autoPilotSettings?.enabled && pillarQueuedThisCycle >= 1) {
        continue;
      }
      const res = enqueueSeoTask({
        dedupKey: `content-pillar-${pillar.slugHint}`,
        title: `Viết bài Content (${pillar.categoryLabel}) cho từ khóa "${pillar.keyword}"`,
        ownerAgent: "Content SEO Agent",
        priority: "P1",
        evidence: `Chưa có bài Content chuyên sâu chủ đề "${pillar.categoryLabel}" trong articles.json`,
        estimatedCost: "0đ (Antigravity Agent)",
        acceptanceCriteria: "Bài viết tự nhiên, tham khảo chuẩn FPT, đạt QA Google Ads & NAP",
        targetUrl: `/tin-tuc/${pillar.slugHint}`,
      });
      if (res.added) newTasksAdded++;
      pillarQueuedThisCycle++;
    } else {
      resolvedDedupKeys.add(`content-pillar-${pillar.slugHint}`);
    }
  }

  // Check Local SEO gaps (Theo đơn vị hành chính 2 cấp sau sáp nhập 07/2025: 31 Phường & 72 Xã thuộc TP. Cần Thơ)
  const localAreas = [
    { slugHint: "ninh-kieu", name: "Phường Ninh Kiều, TP. Cần Thơ" },
    { slugHint: "cai-rang", name: "Phường Cái Răng, TP. Cần Thơ" },
    { slugHint: "binh-thuy", name: "Phường Bình Thủy, TP. Cần Thơ" },
    { slugHint: "o-mon", name: "Phường Ô Môn, TP. Cần Thơ" },
    { slugHint: "thot-not", name: "Phường Thốt Nốt, TP. Cần Thơ" },
    { slugHint: "phong-dien", name: "Xã Phong Điền, TP. Cần Thơ" },
    { slugHint: "soc-trang", name: "Phường Sóc Trăng, TP. Cần Thơ" },
    { slugHint: "vi-thanh", name: "Phường Vị Thanh, TP. Cần Thơ" },
  ];

  let localQueuedThisCycle = 0;
  for (const area of localAreas) {
    const areaShort = area.name.toLowerCase().split(",")[0];
    const covered =
      articles.some(
        (a) =>
          a.slug.includes(area.slugHint) ||
          a.title.toLowerCase().includes(areaShort) ||
          isSimilarArticleTopic(area.name, a.title, a.slug)
      ) ||
      activeArticleDrafts.some(
        (d) =>
          d.slug.includes(area.slugHint) ||
          d.title.toLowerCase().includes(areaShort) ||
          isSimilarArticleTopic(area.name, d.title, d.slug)
      );
    if (!covered) {
      if (seo.autoPilotSettings?.enabled && localQueuedThisCycle >= 1) {
        continue;
      }
      const res = enqueueSeoTask({
        dedupKey: `local-seo-${area.slugHint}`,
        title: `Viết bài Local SEO chuẩn Clean Editorial cho khu vực ${area.name}`,
        ownerAgent: "Content SEO Agent",
        priority: "P1",
        evidence: `Chưa có bài viết chuyên sâu cho khu vực ${area.name} trong articles.json`,
        estimatedCost: "0đ (Antigravity Agent)",
        acceptanceCriteria: `Bài viết đạt QA Google Ads Safe, có FAQ & Canonical`,
        targetUrl: `/tin-tuc/lap-mang-fpt-${area.slugHint}`,
      });
      if (res.added) newTasksAdded++;
      localQueuedThisCycle++;
    } else {
      resolvedDedupKeys.add(`local-seo-${area.slugHint}`);
    }
  }

  // QA Audit existing articles
  const failingQaTargets = new Set<string>();
  for (const art of articles) {
    const qa = runQaSafetyCheck({
      title: art.title,
      description: art.excerpt,
      contentHtml: art.content,
    });
    if (!qa.passed) {
      failingQaTargets.add(`/tin-tuc/${art.slug}`);
      const res = enqueueSeoTask({
        dedupKey: `qa-fix-${art.id}`,
        title: `Sửa vi phạm Google Ads / NAP trong bài "${art.title}"`,
        ownerAgent: "QA & Safety Agent",
        priority: "P0",
        evidence: qa.violations.join("; "),
        estimatedCost: "0đ",
        acceptanceCriteria: "runQaSafetyCheck trả về passed: true",
        targetUrl: `/tin-tuc/${art.slug}`,
      });
      if (res.added) newTasksAdded++;
    } else {
      resolvedDedupKeys.add(`qa-fix-${art.id}`);
    }
  }

  // Use the same page-level evidence for the queue and for publication.
  {
    let quickWinQueued = 0;
    for (const q of candidates(seo)) {
      if (quickWinQueued >= 2) break;
      const res = enqueueSeoTask({
        targetUrl: q.route,
        dedupKey: `quick-win-${q.query.toLowerCase()}`,
        title: `Tối ưu từ khóa Quick-Win "${q.query}" (đang Top ${q.position.toFixed(1)})`,
        ownerAgent: "Onpage Optimization Agent",
        priority: "P1",
        evidence: `${q.impressions} impressions, ${q.clicks} clicks, CTR ${q.ctr.toFixed(1)}% · ${q.route}`,
        estimatedCost: "0đ",
        acceptanceCriteria: "Cải thiện vị trí vào Top 1-3 hoặc CTR tăng >= 20%",
      });
      if (res.added) newTasksAdded++;
      quickWinQueued++;
    }
  }

  // Auto-resolve any pending/awaiting tasks whose condition is now satisfied
  const autoResolvedCount = reconcileSeoTaskQueue(resolvedDedupKeys);

  // Ensure approvals file exists
  writeMemoryFile("approvals.json", approvals);

  return {
    newTasksAdded,
    newApprovalsAdded,
    autoResolvedCount,
    summary: `Đã đồng bộ ${inventory.length} URL vào bộ nhớ, phát hiện ${newTasksAdded} nhiệm vụ mới, tự động hoàn tất ${autoResolvedCount} nhiệm vụ đã xử lý.`,
  };
}

/**
 * Research & Keyword Spy Agent: Chủ động tìm từ khóa mới chưa phủ, thêm vào Mapping + Watchlist + Task Queue.
 */
export async function runKeywordResearchNow(maxToEnqueue = 3): Promise<{
  success: boolean;
  addedCount: number;
  keywords: string[];
  message: string;
}> {
  if (!isAiConfigured()) {
    return { success: false, addedCount: 0, keywords: [], message: "Chưa cấu hình AI API Key." };
  }

  const kwList = readMemoryFile<SeoKeywordMapItem[]>("keywords.json", []);
  const articles = getAllArticles(false);
  const approvals = readMemoryFile<SeoApprovalItem[]>("approvals.json", []);
  const activeDrafts = approvals
    .filter(
      (a) =>
        a.type === "article_draft" &&
        (a.status === "pending" || a.status === "approved") &&
        a.afterProposal?.title
    )
    .map((a) => ({
      title: String(a.afterProposal.title || ""),
      slug: String(a.afterProposal.slug || ""),
    }));
  const competitors = readMemoryFile<SeoCompetitorRecord[]>("competitors.json", []);
  const compTitles = competitors.flatMap((c) => c.topDomains.map((d) => d.title));

  const res = await researchSeoKeywords({
    existingKeywords: kwList.map((k) => k.keyword),
    existingTitles: [...articles.map((a) => a.title), ...activeDrafts.map((d) => d.title)],
    competitorSnippets: compTitles,
  });

  if (!res.success || !res.suggestions || res.suggestions.length === 0) {
    return {
      success: false,
      addedCount: 0,
      keywords: [],
      message: res.error || "Không tìm thấy từ khóa mới phù hợp.",
    };
  }

  const seo = getSeoConfig();
  const addedKeywords: string[] = [];

  for (const s of res.suggestions) {
    if (addedKeywords.length >= maxToEnqueue) break;
    if (isTechnicalGscQuery(s.keyword)) continue;
    if (kwList.some((k) => k.keyword.toLowerCase() === s.keyword.toLowerCase())) continue;
    if (findSimilarArticle(s.keyword, articles) || findSimilarArticle(s.keyword, activeDrafts)) {
      continue;
    }

    kwList.unshift({
      id: `kw_ai_${Date.now()}_${addedKeywords.length}`,
      keyword: s.keyword,
      targetUrl: s.targetUrl,
      intent: s.intent,
      priority: s.priority,
      currentPosition: null,
      lastCheckedAt: new Date().toISOString(),
    });

    if (!(seo.watchlistKeywords || []).some((w) => w.keyword.toLowerCase() === s.keyword.toLowerCase())) {
      seo.watchlistKeywords.push({
        id: `wl_${Date.now()}_${addedKeywords.length}`,
        keyword: s.keyword,
        targetUrl: s.targetUrl,
        lastPosition: null,
        previousPosition: null,
        clicks: 0,
        impressions: 0,
        ctr: 0,
      });
    }

    enqueueSeoTask({
      dedupKey: `ai-kw-${s.keyword.toLowerCase()}`,
      title:
        s.intent === "local" && s.areaName && s.areaName !== "Toàn quốc"
          ? `Viết bài SEO cho từ khóa "${s.keyword}" tại khu vực ${s.areaName}`
          : `Viết bài Content (${s.intent}) cho từ khóa "${s.keyword}"`,
      ownerAgent: "Content SEO Agent",
      priority: s.priority,
      evidence: s.rationale || "Đề xuất bởi Research & Keyword Spy Agent",
      estimatedCost: "0đ (AI Agent)",
      acceptanceCriteria: "Bài viết đạt QA Google Ads, có ảnh bìa AI & Internal Link",
      targetUrl: s.targetUrl,
    });

    addedKeywords.push(s.keyword);
  }

  if (addedKeywords.length > 0) {
    writeMemoryFile("keywords.json", kwList);
    saveSeoConfig(seo);
  }

  return {
    success: addedKeywords.length > 0,
    addedCount: addedKeywords.length,
    keywords: addedKeywords,
    message:
      addedKeywords.length > 0
        ? `Keyword Spy Agent đã tìm & thêm ${addedKeywords.length} từ khóa mới: ${addedKeywords.join(", ")}`
        : `AI trả ${res.suggestions.length} từ khóa nhưng đều bị lọc trùng với bài viết/bản nháp/Mapping.`,
  };
}

/**
 * Internal Link Agent (`seo-internal-link`): Kiểm tra & bổ sung liên kết nội bộ về các trang dịch vụ chính.
 */
export function runInternalLinkAuditAndFix(autoApply = false): {
  checkedCount: number;
  fixedCount: number;
  flaggedCount: number;
  message: string;
} {
  const articles = getAllArticles(true);
  const coreRoutes = Object.keys(serviceLinks);
  let fixedCount = 0;
  let flaggedCount = 0;
  let articlesModified = false;
  const changes = readMemoryFile<SeoChangeRecord[]>("changes.json", []);

  for (const art of articles) {
    if (!art.published) continue;
    const presentLinks = coreRoutes.filter((r) => art.content.includes(`href="${r}"`) || art.content.includes(`href='${r}'`));
    if (presentLinks.length >= 2) continue;

    if (autoApply) {
      const missing = relatedServices(art.title).filter(r => !presentLinks.includes(r)).slice(0, 2 - presentLinks.length);
      const linkItems = missing
        .map((r) => `<li><a href="${r}" class="text-fpt-orange font-semibold hover:underline">${serviceLinks[r] || r}</a></li>`)
        .join("");

      const linkBlock = `\n<div class="not-prose my-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm">\n  <p class="font-bold text-slate-900 mb-1.5">Xem thêm dịch vụ FPT Telecom liên quan:</p>\n  <ul class="list-disc pl-5 space-y-1">${linkItems}</ul>\n</div>\n`;
      const updatedContent = `${art.content}${linkBlock}`;
      const qa = runQaSafetyCheck({ title: art.title, description: art.excerpt, contentHtml: updatedContent });
      if (qa.passed) {
        changes.unshift({
          id: `chg_il_${Date.now()}_${fixedCount}`,
          target: `/tin-tuc/${art.slug}`,
          changeType: "internal_link",
          beforeSnapshot: { contentLength: art.content.length },
          afterSnapshot: { addedLinks: missing },
          appliedBy: "Internal Link Agent",
          appliedAt: new Date().toISOString(),
        });
        art.content = updatedContent;
        art.updatedAt = new Date().toISOString();
        articlesModified = true;
        fixedCount++;
      }
    } else {
      enqueueSeoTask({
        dedupKey: `internal-link-${art.id}`,
        title: `Bổ sung liên kết nội bộ cho bài "${art.title}"`,
        ownerAgent: "Onpage Optimization Agent",
        priority: "P2",
        evidence: `Mới có ${presentLinks.length}/2 internal link tới trang dịch vụ đích`,
        estimatedCost: "0đ",
        acceptanceCriteria: "Có tối thiểu 2 internal links tự nhiên tới trang gói cước",
        targetUrl: `/tin-tuc/${art.slug}`,
      });
      flaggedCount++;
    }
  }

  if (articlesModified) {
    saveAllArticles(articles);
    writeMemoryFile("changes.json", changes.slice(0, 100));
  }

  return {
    checkedCount: articles.filter((a) => a.published).length,
    fixedCount,
    flaggedCount,
    message: autoApply
      ? `Internal Link Agent đã kiểm tra ${articles.filter((a) => a.published).length} bài và tự động bổ sung liên kết cho ${fixedCount} bài.`
      : `Đã kiểm tra ${articles.filter((a) => a.published).length} bài, phát hiện ${flaggedCount} bài thiếu internal link.`,
  };
}

/**
 * Thông báo URL qua IndexNow và gửi sitemap qua Search Console.
 */
export async function notifySearchEnginesOnPublish(urls: string[]): Promise<{
  indexNowSubmitted: number;
  googleSitemapSubmitted: boolean;
  notes: string[];
}> {
  const publicRoutes = new Set(getSeoInventory().map(item => item.route));
  const eligible = urls.filter(url => publicRoutes.has(url));
  const [google, indexNow] = await Promise.all([
    syncGoogleSitemap(),
    eligible.length ? pingIndexNow(eligible) : Promise.resolve({ submittedCount: 0, error: undefined }),
  ]);
  return {
    indexNowSubmitted: indexNow.submittedCount,
    googleSitemapSubmitted: google.status === "accepted",
    notes: [google.message, indexNow.error].filter((message): message is string => Boolean(message)),
  };
}

/**
 * Full Autonomous SEO Master Cycle:
 * Collect (GSC/Serper/GA4/Technical/Keywords) -> Analyze -> Execute AI (Onpage + Content + Image) -> Auto-Approve & IndexNow -> Measure & Learn.
 */
export async function runSeoMasterCycleAsync(options?: {
  collectLive?: boolean;
  runAi?: boolean;
  monitorOnly?: boolean;
  cadenceHoldReason?: string;
}): Promise<{
  newTasksAdded: number;
  newApprovalsAdded: number;
  autoApprovedCount: number;
  autoResolvedCount: number;
  gscSynced: boolean;
  serpCheckedCount: number;
  technicalAuditedCount: number;
  googleInspectedCount: number;
  sourceWarnings: string[];
  indexNowSubmitted: number;
  newLessonsCount: number;
  summary: string;
}> {
  const collectLive = options?.collectLive !== false;
  const runAi = options?.runAi !== false && !options?.monitorOnly;
  let gscSynced = false;
  let serpCheckedCount = 0;
  let technicalAuditedCount = 0;
  let googleInspectedCount = 0;
  const sourceWarnings: string[] = [];
  let autoApprovedCount = 0;
  let indexNowSubmitted = 0;

  // 1. LIVE COLLECT (GSC + Serper + GA4 + Technical Audit + Keyword Discovery)
  if (collectLive) {
    const seo = getSeoConfig();
    const gscFetchedAt = seo.gscCache?.fetchedAt ? new Date(seo.gscCache.fetchedAt).getTime() : 0;
    const sixHoursMs = 6 * 60 * 60 * 1000;
    if (
      seo.gscSettings?.connected &&
      seo.gscSettings.serviceAccountEmail &&
      seo.gscSettings.privateKey &&
      Date.now() - gscFetchedAt > sixHoursMs
    ) {
      const budget = checkAndIncrementApiUsage("gsc");
      if (budget.allowed) {
        try {
          const gscData = await fetchGscAnalytics({
            siteUrl: seo.gscSettings.siteUrl,
            serviceAccountEmail: seo.gscSettings.serviceAccountEmail,
            privateKey: seo.gscSettings.privateKey,
            dateRange: "28d",
          });
          if (gscData.topQueries.length && !gscData.queryPages?.length) {
            sourceWarnings.push("GSC thiếu dữ liệu theo từ khóa và URL. Tạm dừng tự tối ưu tiêu đề.");
          }
          if (gscData.dailyRows && gscData.dailyRows.length > 0) {
            upsertGscDailyRows(gscData.dailyRows);
          }
          seo.gscCache = gscData;
          saveSeoConfig(seo);
          gscSynced = true;
        } catch {
          sourceWarnings.push("Không đồng bộ được dữ liệu hiệu suất Search Console.");
        }
      }
    }

    // Serper SERP check (up to 2 watchlist keywords per cycle, 24h cache)
    if (seo.serperSettings?.connected && seo.serperSettings.apiKey) {
      const dayMs = 24 * 60 * 60 * 1000;
      for (const kw of seo.watchlistKeywords || []) {
        if (serpCheckedCount >= 2) break;
        const checkedAt = kw.serpCheckedAt ? new Date(kw.serpCheckedAt).getTime() : 0;
        if (Date.now() - checkedAt < dayMs) continue;
        const budget = checkAndIncrementApiUsage("serper");
        if (!budget.allowed) break;
        try {
          const res = await checkKeywordSerp({
            keyword: kw.keyword,
            apiKey: seo.serperSettings.apiKey,
            targetDomain: "gofpt.vn",
          });
          kw.serpPreviousPosition = kw.serpPosition ?? null;
          kw.serpPosition = res.ourPosition;
          kw.serpMatchedUrl = res.ourMatchedUrl;
          kw.topCompetitors = res.topCompetitors;
          kw.serpCheckedAt = res.checkedAt;
          serpCheckedCount++;
        } catch {
          if (!sourceWarnings.includes("Không lấy được thứ hạng từ Serper.")) {
            sourceWarnings.push("Không lấy được thứ hạng từ Serper.");
          }
        }
      }
      if (serpCheckedCount > 0) {
        saveSeoConfig(seo);
      }
    }

    // Research Agent: Auto-discover unmapped GSC queries into keywords.json (max 3/cycle)
    if (seo.gscCache?.topQueries && seo.gscCache.topQueries.length > 0) {
      const kwList = readMemoryFile<SeoKeywordMapItem[]>("keywords.json", []);
      let addedKw = 0;
      let changed = false;
      for (const q of seo.gscCache.topQueries) {
        if (isTechnicalGscQuery(q.query)) continue;
        if (q.impressions < 30) continue;
        const row = rankedPage(seo.gscCache, q.query);
        const targetUrl = row ? routeOf(row.page) : suggestedRoute(q.query);
        if (!targetUrl) continue;
        const existing = kwList.find(k => k.keyword.toLowerCase() === q.query.toLowerCase());
        if (existing && !existing.id.startsWith("kw_gsc_")) continue;
        if (!existing && addedKw >= 3) continue;
        const entry: SeoKeywordMapItem = existing || {
          id: `kw_gsc_${Date.now()}_${addedKw++}`, keyword: q.query,
          targetUrl, currentPosition: null,
          intent: /giá|đăng ký/.test(q.query) ? "transactional" : "local",
          priority: q.impressions >= 100 ? "P0" : "P1",
        };
        if (row) entry.targetUrl = targetUrl;
        entry.currentPosition = row?.position ?? q.position;
        entry.lastCheckedAt = seo.gscCache.fetchedAt;
        if (!existing) kwList.push(entry);
        changed = true;
      }
      if (changed) {
        writeMemoryFile("keywords.json", kwList);
      }
    }

    // Analytics Agent: GA4 sync (12h cache when ga4Cache already exists)
    const ga4PropertyId = (seo.ga4PropertyId || process.env.GA4_PROPERTY_ID || "").trim();
    const lastGa4At =
      seo.ga4Cache && seo.autoPilotSettings?.lastGa4SyncAt
        ? new Date(seo.autoPilotSettings.lastGa4SyncAt).getTime()
        : 0;
    if (
      ga4PropertyId &&
      seo.gscSettings?.serviceAccountEmail &&
      seo.gscSettings?.privateKey &&
      Date.now() - lastGa4At > 12 * 60 * 60 * 1000
    ) {
      try {
        const ga4Res = await fetchGa4OrganicSummary({
          propertyId: ga4PropertyId,
          serviceAccountEmail: seo.gscSettings.serviceAccountEmail,
          privateKey: seo.gscSettings.privateKey,
        });
        const latestSeo = getSeoConfig();
        if (!ga4Res.error) {
          latestSeo.ga4Cache = {
            propertyId: ga4Res.propertyId,
            sessions: ga4Res.sessions,
            organicSessions: ga4Res.organicSessions,
            conversions: ga4Res.conversions,
            fetchedAt: ga4Res.fetchedAt,
          };
        }
        if (latestSeo.autoPilotSettings) {
          latestSeo.autoPilotSettings.lastGa4SyncAt = new Date().toISOString();
        }
        saveSeoConfig(latestSeo);
      } catch {
        sourceWarnings.push("Không đồng bộ được dữ liệu GA4.");
      }
    }

    const audit = await auditSeoBatch(process.env.INTERNAL_ORIGIN || "https://gofpt.vn");
    technicalAuditedCount = audit.audited;
    if (audit.mismatches.length) sourceWarnings.push("HTML chưa khớp SEO đã duyệt: " + audit.mismatches.join(", "));
    if (audit.unavailable) sourceWarnings.push(`Audit không tải được ${audit.unavailable} URL.`);
    try {
      const syncBatch = await runAutoIndexSyncBatch({ source: "daily_cycle", batchSize: 8 });
      googleInspectedCount = syncBatch.succeededCount;
      if (syncBatch.warnings.length && syncBatch.state.lastStatus !== "busy" && syncBatch.state.lastStatus !== "disabled") {
        sourceWarnings.push(...syncBatch.warnings);
      }
    } catch (err) {
      const reason = err instanceof Error && /^(URL Inspection|Đã đạt giới hạn|Search Console chưa)/.test(err.message)
        ? err.message : "Kiểm tra kết nối, quyền truy cập và xác thực Search Console.";
      sourceWarnings.push(reason);
    }

    // Keep the slower PageSpeed check on its existing daily interval.
    const lastTechAt = Date.parse(seo.autoPilotSettings?.lastTechnicalAuditAt || "") || 0;
    if (!options?.monitorOnly && Date.now() - lastTechAt > 86400_000) {
      if (process.env.PAGESPEED_API_KEY) {
        try {
          const psi = await runPageSpeedCheck("https://gofpt.vn/", "mobile");
          if (psi.performanceScore !== null) {
            const baseline = readMemoryFile<SeoBaselineRecord | null>("baseline.json", null);
            if (baseline) {
              baseline.mobilePageSpeedScore = psi.performanceScore;
              writeMemoryFile("baseline.json", baseline);
            }
          }
        } catch {
          // non-blocking
        }
      }

      const latestSeo = getSeoConfig();
      if (latestSeo.autoPilotSettings) {
        latestSeo.autoPilotSettings.lastTechnicalAuditAt = new Date().toISOString();
        saveSeoConfig(latestSeo);
      }
    }

    // Image Pool Sync: Cập nhật kho ảnh từ fpt.vn (cache 24h)
    try {
      if (!options?.monitorOnly) await syncFptVnImagePool(false);
    } catch {
      // non-blocking
    }
  }

  // 2. ANALYZE & AUTO-RESOLVE
  const syncRes = runSeoMasterCycle();
  let newApprovalsAdded = syncRes.newApprovalsAdded;

  // 3. AI EXECUTE (Onpage Optimization Agent + Content SEO Agent with AI Image Gen)
  const seoAfterSync = getSeoConfig();
  const autoPilot = seoAfterSync.autoPilotSettings || {
    enabled: true,
    autoApproveMeta: false,
    autoApproveArticles: false,
    autoGenerateImages: true,
    maxArticlesPerCycle: 1,
  };

  let draftedCount = 0;
  let contentErrorNote = "";
  const articleRoutes: string[] = [];
  let duplicateCount = 0;
  const maxArticles = Math.max(0, Math.min(2, autoPilot.maxArticlesPerCycle ?? 1));
  if (runAi && isAiConfigured()) {
    const approvals = readMemoryFile<SeoApprovalItem[]>("approvals.json", []);
    const competitors = readMemoryFile<SeoCompetitorRecord[]>("competitors.json", []);
    const measured = readMemoryFile<SeoLessonEntry[]>("lessons.json", []).filter(l => l.id.startsWith("gsc_"));
    const lessons = measured.slice(0, 4).map(l => l.lesson);

    // 3a. Onpage Optimization Agent: Up to 2 Quick-Win Meta proposals mapped to real routes
    let metaProposalsCreated = 0;
    for (const targetQuery of candidates(seoAfterSync)) {
      if (metaProposalsCreated >= 2) break;
      const targetRoute = targetQuery.route;
      const alreadyPending = approvals.some(
        (a) => a.status === "pending" && a.type === "meta_override" && a.target === targetRoute
      );
      if (alreadyPending) continue;

      const comp = competitors.find((c) =>
        c.keyword.toLowerCase().includes(targetQuery.query.toLowerCase()) ||
        targetQuery.query.toLowerCase().includes(c.keyword.toLowerCase())
      );
      const competitorTitles = (comp?.topDomains || []).map((d) => d.title).slice(0, 3);

      const currentMeta = seoAfterSync.pageMetaOverrides[targetRoute];
      const copy = validMeta(targetRoute, currentMeta) ? currentMeta : defaultCopy(targetRoute);
      const aiMeta = await generateMetaOptimizationProposal({
        route: targetRoute,
        query: targetQuery.query,
        position: targetQuery.position,
        impressions: targetQuery.impressions,
        ctr: targetQuery.ctr,
        currentTitle: copy.title,
        currentDesc: copy.description,
        competitorTitles,
        lessons: measured.filter(l => l.lesson.startsWith(targetRoute + " · ")).slice(0, 3).map(l => l.lesson),
      });
      if (aiMeta.success && aiMeta.title && aiMeta.description &&
          validMeta(targetRoute, { route: targetRoute, title: aiMeta.title, description: aiMeta.description }) &&
          (copy.title !== aiMeta.title || copy.description !== aiMeta.description)) {
        approvals.unshift({
          id: `app_ai_meta_${Date.now()}_${metaProposalsCreated}`,
          type: "meta_override",
          target: targetRoute,
          proposedBy: "Onpage Optimization Agent",
          summary: `AI tối ưu CTR cho "${targetQuery.query}" (Top ${targetQuery.position.toFixed(1)}): ${aiMeta.rationale || ""}`,
          beforeSnapshot: currentMeta || null,
          afterProposal: {
            title: aiMeta.title,
            description: aiMeta.description,
            keywords: targetQuery.query,
            evidencePage: targetQuery.page,
          },
          qaPassed: true,
          status: "pending",
          createdAt: new Date().toISOString(),
        });
        newApprovalsAdded++;
        metaProposalsCreated++;
      }
    }

    // 3b. Content SEO Agent: Auto-draft 1 pending Content task (if none pending, run Keyword Spy first)
    if (maxArticles > 0) {
      let tasks = readMemoryFile<SeoTaskItem[]>("tasks.json", []);
      let pendingContentTasks = tasks.filter(
        (t) => t.status === "pending" && t.ownerAgent === "Content SEO Agent"
      );

      if (pendingContentTasks.length === 0 && autoPilot.enabled) {
        const research = await runKeywordResearchNow(maxArticles);
        if (!research.addedCount) contentErrorNote = research.message;
        tasks = readMemoryFile<SeoTaskItem[]>("tasks.json", []);
        pendingContentTasks = tasks.filter(
          (t) => t.status === "pending" && t.ownerAgent === "Content SEO Agent"
        );
      }

      const knowledge = readMemoryFile<FptProductKnowledge | null>("fpt_knowledge.json", null);
      let tasksModifiedInDrafting = false;
      let rejectedByQaCount = 0;

      const tryDraftTask = async (task: SeoTaskItem): Promise<boolean> => {
        const areaMatch = task.title.match(/khu vực\s+(.+)$/i);
        const isTopicalContent =
          task.dedupKey.startsWith("content-pillar-") || !areaMatch;
        const areaName = isTopicalContent
          ? "Toàn quốc"
          : areaMatch
          ? areaMatch[1].trim()
          : "TP. Cần Thơ";
        const kwMatch = task.title.match(/từ khóa\s+"([^"]+)"/i);
        const keyword = kwMatch
          ? kwMatch[1].trim()
          : `lắp mạng fpt ${areaName.split(",")[0].replace(/^(Phường|Xã|Quận|Huyện|Thành phố|TP\.|Tỉnh)\s+/i, "").trim().toLowerCase()}`;

        if (isTechnicalGscQuery(keyword)) {
          task.status = "completed";
          task.updatedAt = new Date().toISOString();
          tasksModifiedInDrafting = true;
          return false;
        }

        const alreadyDrafted = approvals.some(
          (a) =>
            a.type === "article_draft" &&
            (a.status === "pending" || a.status === "approved") &&
            a.taskId === task.id
        );
        if (alreadyDrafted) return false;

        const currentArticles = getAllArticles(false);
        const activeDrafts = approvals
          .filter(
            (a) =>
              a.type === "article_draft" &&
              (a.status === "pending" || a.status === "approved") &&
              a.afterProposal?.title
          )
          .map((a) => ({
            title: String(a.afterProposal.title || ""),
            slug: String(a.afterProposal.slug || ""),
          }));
        const existingSimilar =
          findSimilarArticle(keyword, currentArticles) ||
          findSimilarArticle(keyword, activeDrafts);
        if (existingSimilar) {
          duplicateCount++;
          task.status = "completed";
          task.updatedAt = new Date().toISOString();
          tasksModifiedInDrafting = true;
          return false;
        }

        const draftRes = await generateSeoArticleDraft({
          keyword,
          areaName,
          knowledge,
          lessons,
          generateImage: autoPilot.autoGenerateImages !== false,
          isTopicalContent,
          existingTitles: [
            ...currentArticles.map((a) => a.title),
            ...activeDrafts.map((d) => d.title),
          ],
        });

        if (draftRes.success && draftRes.article) {
          const dupAfterGen =
            findSimilarArticle(draftRes.article.title, currentArticles, draftRes.article.slug) ||
            findSimilarArticle(draftRes.article.title, activeDrafts, draftRes.article.slug);
          if (dupAfterGen) {
            duplicateCount++;
            task.status = "completed";
            task.updatedAt = new Date().toISOString();
            tasksModifiedInDrafting = true;
            return false;
          }

          approvals.unshift({
            id: `app_art_${Date.now()}_${draftedCount}`,
            taskId: task.id,
            type: "article_draft",
            target: `/tin-tuc/${draftRes.article.slug}`,
            proposedBy: "Content SEO Agent",
            summary: `AI tự soạn bài "${draftRes.article.title}" (${areaName}) — Ảnh: ${draftRes.article.imageGeneratedBy || "fallback"}`,
            beforeSnapshot: null,
            afterProposal: draftRes.article,
            qaPassed: true,
            qaNotes: "Đạt chuẩn Google Ads & NAP",
            status: "pending",
            createdAt: new Date().toISOString(),
          });
          task.status = "awaiting_approval";
          task.updatedAt = new Date().toISOString();
          tasksModifiedInDrafting = true;
          newApprovalsAdded++;
          draftedCount++;
          return true;
        }

        // SEO 3.3.1: Save full rejected AI draft to private recovery store (deduplicated on retry)
        // and never auto-regenerate or push to Auto-Pilot approval queue.
        if (draftRes.rejectedDraft) {
          rejectedByQaCount++;
          const saved = saveRejectedAiDraft({
            title: draftRes.rejectedDraft.title,
            slug: draftRes.rejectedDraft.slug,
            excerpt: draftRes.rejectedDraft.excerpt,
            content: draftRes.rejectedDraft.content,
            category: draftRes.rejectedDraft.category,
            categoryName: draftRes.rejectedDraft.categoryName,
            thumbnail: draftRes.rejectedDraft.thumbnail,
            keyword,
            areaName,
            isTopicalContent,
            targetUrl: task.targetUrl,
            aiModel: draftRes.aiModel,
            taskId: task.id,
            taskTitle: task.title,
            existingTitles: currentArticles.map((a) => a.title),
          });
          contentErrorNote = `Bản nháp bị từ chối QA đã được lưu vào "Bản nháp cần xử lý" (${saved.draft.id}).`;
        } else if (draftRes.error) {
          contentErrorNote = `Content Agent lỗi: ${draftRes.error}`;
        }

        // Đóng task ở trạng thái rejected_by_qa để không tồn pending hoặc lặp vô hạn
        task.status = "rejected_by_qa";
        if (draftRes.error) {
          task.evidence = `${task.evidence ? `${task.evidence} | ` : ""}QA Gate: ${draftRes.error}`.slice(0, 500);
        }
        task.updatedAt = new Date().toISOString();
        tasksModifiedInDrafting = true;
        return false;
      };

      for (const task of pendingContentTasks) {
        if (draftedCount >= maxArticles || rejectedByQaCount > 0) break;
        await tryDraftTask(task);
      }

      // SEO 3.3.1: Do NOT auto-regenerate another AI article when QA rejected a draft.

      if (tasksModifiedInDrafting) {
        writeMemoryFile("tasks.json", tasks);
      }
    }

    if (newApprovalsAdded > 0) {
      writeMemoryFile("approvals.json", approvals.slice(0, 100));
    }
  }

  // 4. AUTO-PILOT APPROVE & PUBLISH + INDEXNOW PING
  const publishedUrls: string[] = [];
  let googleSitemapSubmitted = false;
  if (!options?.monitorOnly && autoPilot.enabled) {
    const pendingApprovals = readMemoryFile<SeoApprovalItem[]>("approvals.json", []).filter(
      (a) => a.status === "pending" && a.qaPassed && a.autoPilotEligible !== false
    );
    for (const item of pendingApprovals) {
      const shouldApprove =
        (item.type === "meta_override" && autoPilot.autoApproveMeta) ||
        (item.type === "article_draft" && autoPilot.autoApproveArticles);
      if (!shouldApprove) continue;
      const candidateKeyword = String(item.afterProposal?.keywords || item.afterProposal?.keyword || "");
      if (candidateKeyword && isTechnicalGscQuery(candidateKeyword)) continue;
      if (item.type === "meta_override") {
        const evidence = candidates(getSeoConfig()).find(row => row.route === item.target &&
          row.page === item.afterProposal?.evidencePage && row.query === item.afterProposal?.keywords);
        if (!evidence || Date.now() - Date.parse(item.createdAt) > 2 * 86400000) continue;
      }

      const res = decideSeoApproval(item.id, "approve", "SEO Master Auto-Pilot");
      if (!res.success && item.type === "article_draft") contentErrorNote = res.message;
      if (res.success) {
        if (item.type === "article_draft" && res.updatedRoute) articleRoutes.push(res.updatedRoute);
        autoApprovedCount++;
        if (res.updatedRoute) publishedUrls.push(res.updatedRoute);
        if (item.taskId) {
          const tasks = readMemoryFile<SeoTaskItem[]>("tasks.json", []);
          const linked = tasks.find((t) => t.id === item.taskId);
          if (linked) {
            linked.status = "completed";
            linked.updatedAt = new Date().toISOString();
            writeMemoryFile("tasks.json", tasks);
          }
        }
      }
    }

    if (publishedUrls.length > 0) {
      const notifyRes = await notifySearchEnginesOnPublish(publishedUrls);
      indexNowSubmitted = notifyRes.indexNowSubmitted;
      googleSitemapSubmitted = notifyRes.googleSitemapSubmitted;
      sourceWarnings.push(...notifyRes.notes);
    }
  }
  if (collectLive && publishedUrls.length === 0) {
    const sitemapResult = await syncGoogleSitemap();
    googleSitemapSubmitted = sitemapResult.status === "accepted";
    if (sitemapResult.status === "error" && sitemapResult.message) sourceWarnings.push(sitemapResult.message);

    // Push up to 10 highest-priority unindexed URLs to IndexNow once per VN day (Google does not support IndexNow).
    const todayKey = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
    const priorityState = readMemoryFile<{ date?: string }>("indexnow-priority.json", {});
    if (priorityState.date !== todayKey) {
      const priorityRoutes = getPriorityUnindexedRoutes(
        readMemoryFile<SeoInventoryItem[]>("inventory.json", []),
        10
      );
      if (priorityRoutes.length > 0) {
        const idxRes = await pingIndexNow(priorityRoutes);
        if (idxRes.success) {
          indexNowSubmitted += idxRes.submittedCount;
          writeMemoryFile("indexnow-priority.json", { date: todayKey, urls: priorityRoutes });
        }
      }
    }
  }

  let publication = options?.cadenceHoldReason
    ? options.cadenceHoldReason
    : options?.monitorOnly
    ? "Chỉ theo dõi, không xuất bản."
    : "";
  if (articleRoutes.length) {
    publication = "Đã xuất bản " + articleRoutes.length + " bài: " + articleRoutes.join(", ");
  } else if (runAi) {
    const reason = !isAiConfigured() ? "Máy chủ chưa cấu hình khóa AI."
      : !maxArticles ? "Giới hạn bài mỗi chu trình đang bằng 0."
      : !autoPilot.enabled || !autoPilot.autoApproveArticles ? "Tự duyệt bài đang tắt. Kiểm tra hàng chờ duyệt."
      : contentErrorNote || "Không còn nhiệm vụ viết bài phù hợp.";
    publication = "Chưa xuất bản bài mới. " + (duplicateCount ? "Bỏ qua " + duplicateCount + " chủ đề trùng. " : "") + reason;
    sourceWarnings.push(publication);
  }

  // 4b. Internal Link Agent: Tự động kiểm tra & bổ sung internal links cho bài đã xuất bản
  const ilRes = runInternalLinkAuditAndFix(!options?.monitorOnly && Boolean(autoPilot.enabled));

  // 5. MEASURE & LEARN LOOP
  let newLessonsCount = 0;
  if (collectLive && !options?.monitorOnly) {
    try {
      newLessonsCount = await measureChanges(sourceWarnings);
    } catch {
      sourceWarnings.push("Chưa đo được hiệu quả SEO. Kiểm tra dữ liệu thay đổi và Search Console.");
    }
  }

  // 6. FINAL TASK QUEUE RECONCILIATION (ensure tasks completed in Steps 3-4b don't stay pending)
  reconcileSeoTaskQueue();
  try {
    refreshRecoveryProposals();
    recordGrowthSnapshotIfDue();
  } catch {
    // non-fatal analytics/recovery refresh
  }

  return {
    ...syncRes,
    newApprovalsAdded,
    autoApprovedCount,
    gscSynced,
    serpCheckedCount,
    technicalAuditedCount,
    googleInspectedCount,
    sourceWarnings,
    indexNowSubmitted,
    newLessonsCount,
    summary: `${publication} ${syncRes.summary}${gscSynced ? " Đã đồng bộ GSC." : ""}${
      serpCheckedCount > 0 ? ` Check ${serpCheckedCount} từ khóa SERP.` : ""
    }${technicalAuditedCount > 0 ? ` Audit kỹ thuật ${technicalAuditedCount} trang.` : ""}${
      newApprovalsAdded > 0 ? ` AI tạo ${newApprovalsAdded} đề xuất.` : ""
    }${autoApprovedCount > 0 ? ` Auto-Pilot đã duyệt ${autoApprovedCount} mục.` : ""}${
      ilRes.fixedCount > 0 ? ` Bổ sung Internal Link cho ${ilRes.fixedCount} bài.` : ""
    }${indexNowSubmitted > 0 ? ` Đã gửi ${indexNowSubmitted} URL tới IndexNow.` : ""}${
      googleSitemapSubmitted ? " Đã gửi Sitemap lên Google." : ""
    }${
      newLessonsCount > 0 ? ` Rút ra ${newLessonsCount} bài học mới.` : ""
    }`,
  };
}

export function getFullSeoIntelligenceState() {
  initializeSeoMemory();
  reconcileSeoTaskQueue();
  const seo = getSeoConfig();
  const inventory = getSeoInventoryWithLinkIssues();
  const articles = getAllArticles(false);
  return {
    inventory,
    cadence: evaluateAutoPublishCadence({ articles, inventory }),
    indexSync: getIndexSyncState(),
    manualIndexQueue: buildManualIndexQueue({
      inventory,
      articles,
      siteUrl: seo.gscSettings?.siteUrl || "https://gofpt.vn/",
    }),
    recoveryProposals: readMemoryFile("recovery-proposals.json", []),
    growthDashboard: getGrowthDashboardData(),
    seoRunLog: getSeoRunLog(),
    dailySeoReport: getDailySeoReportState(),
    googleSitemap: getGoogleSitemapStatus(),
    keywords: readMemoryFile<SeoKeywordMapItem[]>("keywords.json", []),
    baseline: readMemoryFile<SeoBaselineRecord | null>("baseline.json", null),
    competitors: readMemoryFile<SeoCompetitorRecord[]>("competitors.json", []),
    fptKnowledge: readMemoryFile<FptProductKnowledge | null>("fpt_knowledge.json", null),
    tasks: readMemoryFile<SeoTaskItem[]>("tasks.json", []),
    approvals: readMemoryFile<SeoApprovalItem[]>("approvals.json", []),
    rejectedDrafts: listRejectedAiDrafts(),
    changes: readMemoryFile<SeoChangeRecord[]>("changes.json", []),
    performance: readMemoryFile<SeoPerformanceEntry[]>("performance.json", []),
    lessons: readMemoryFile<SeoLessonEntry[]>("lessons.json", []),
    apiUsage: readMemoryFile<SeoApiUsageStore | null>("api_usage.json", null),
    agents: getAgentRoster(),
    conversions: getAnonymizedConversionSummary(),
    connections: {
      gscConnected: Boolean(seo.gscSettings?.connected),
      inspectionReady: process.env.SEO_INDEXING_DISABLED !== "1" && Boolean(seo.gscSettings?.connected &&
        seo.gscSettings.siteUrl?.trim() && seo.gscSettings.serviceAccountEmail && seo.gscSettings.privateKey),
      serperConnected: Boolean(seo.serperSettings?.connected),
      ga4Configured: Boolean(seo.ga4PropertyId || process.env.GA4_PROPERTY_ID || process.env.NEXT_PUBLIC_GA4_ID),
      geminiConfigured: isGeminiConfigured(),
      aiConfigured: isAiConfigured(),
    },
    ga4PropertyId: seo.ga4PropertyId || process.env.GA4_PROPERTY_ID || "",
    ga4Cache: seo.ga4Cache || null,
    gscServiceAccountEmail: seo.gscSettings?.serviceAccountEmail || "",
    autoPilotSettings: seo.autoPilotSettings,
  };
}

export function decideSeoApproval(
  approvalId: string,
  decision: "approve" | "reject",
  appliedBy = "Admin Approval"
): { success: boolean; message: string; updatedRoute?: string } {
  const approvals = readMemoryFile<SeoApprovalItem[]>("approvals.json", []);
  const item = approvals.find((a) => a.id === approvalId);
  if (!item) {
    return { success: false, message: "Không tìm thấy đề xuất cần duyệt." };
  }
  if (item.status !== "pending") {
    return { success: false, message: "Đề xuất này đã được xử lý trước đó." };
  }

  if (decision === "reject") {
    item.status = "rejected";
    item.decidedAt = new Date().toISOString();
    writeMemoryFile("approvals.json", approvals);
    reconcileSeoTaskQueue();
    return { success: true, message: "Đã từ chối đề xuất." };
  }

  // Re-validate with QA Gate before applying
  let updatedRoute: string | undefined;
  if (item.type === "meta_override") {
    const proposal = item.afterProposal || {};
    if (!validMeta(item.target, { ...proposal, route: item.target })) {
      return { success: false, message: "URL hoặc nội dung SEO không hợp lệ. Kiểm tra tiêu đề, mô tả và chính sách." };
    }
    const qa = runQaSafetyCheck({
      title: proposal.title,
      description: proposal.description,
    });
    if (!qa.passed) {
      item.status = "rejected";
      item.qaPassed = false;
      item.qaNotes = qa.violations.join(" ");
      item.decidedAt = new Date().toISOString();
      writeMemoryFile("approvals.json", approvals);
      reconcileSeoTaskQueue();
      return {
        success: false,
        message: `QA & Safety Agent chặn duyệt: ${qa.violations.join(" ")}`,
      };
    }

    const seo = getSeoConfig();
    const beforeSnapshot = seo.pageMetaOverrides[item.target] || null;
    seo.pageMetaOverrides[item.target] = {
      route: item.target,
      title: proposal.title || "",
      description: proposal.description || "",
      keywords: proposal.keywords || "",
      updatedAt: new Date().toISOString(),
    };
    saveSeoConfig(seo);
    refreshPage(item.target);
    updatedRoute = item.target;

    const changes = readMemoryFile<SeoChangeRecord[]>("changes.json", []);
    changes.unshift({
      id: `chg_${Date.now()}`,
      approvalId: item.id,
      target: item.target,
      changeType: "meta_override",
      beforeSnapshot,
      afterSnapshot: seo.pageMetaOverrides[item.target],
      evidencePage: proposal.evidencePage,
      appliedBy,
      appliedAt: new Date().toISOString(),
    });
    writeMemoryFile("changes.json", changes.slice(0, 100));
  } else if (item.type === "article_draft") {
    const draft = item.afterProposal || {};
    const evaluation = evaluateDraftForRecovery({
      title: String(draft.title || ""),
      excerpt: String(draft.excerpt || ""),
      content: String(draft.content || ""),
      keyword: String(draft.keyword || draft.title || ""),
      excludeSlug: String(draft.slug || ""),
    });
    if (!evaluation.passed || evaluation.hasBlockingPolicyViolation) {
      const reasons = evaluation.issues.map((i) => i.message).join(" ");
      item.status = "rejected";
      item.qaPassed = false;
      item.qaNotes = reasons;
      item.decidedAt = new Date().toISOString();
      writeMemoryFile("approvals.json", approvals);
      reconcileSeoTaskQueue();
      return {
        success: false,
        message: `QA & Safety Agent chặn xuất bản: ${reasons}`,
      };
    }

    const articles = getAllArticles(true);
    const dupArticle = findSimilarArticle(
      String(draft.title || ""),
      articles,
      String(draft.slug || "")
    );
    if (dupArticle) {
      item.status = "rejected";
      item.qaPassed = false;
      item.qaNotes = `Bị chặn do trùng lặp tiêu đề/chủ đề với bài viết đã xuất bản: "${dupArticle.title}".`;
      item.decidedAt = new Date().toISOString();
      writeMemoryFile("approvals.json", approvals);
      reconcileSeoTaskQueue();
      return {
        success: false,
        message: `Chặn xuất bản bài trùng lặp với "${dupArticle.title}".`,
      };
    }

    const nowIso = new Date().toISOString();
    const newArticle: Article = {
      id: `art-ai-${Date.now()}`,
      slug: String(draft.slug || `bai-viet-seo-${Date.now()}`),
      title: String(draft.title || ""),
      excerpt: String(draft.excerpt || ""),
      content: String(draft.content || ""),
      category: draft.category || "huong-dan",
      categoryName: draft.categoryName || "Hướng Dẫn Kỹ Thuật",
      thumbnail: draft.thumbnail || pickThumbnail(String(draft.title || draft.slug || ""), draft.category),
      author: "FPT Telecom Cần Thơ",
      published: true,
      featured: true,
      views: 1,
      readTimeMinutes: 4,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const filtered = articles
      .filter((a) => a.slug !== newArticle.slug)
      .map((a) => ({ ...a, featured: false }));
    if (!saveAllArticles([newArticle, ...filtered])) {
      return { success: false, message: "Không lưu được bài viết. Vui lòng thử lại." };
    }
    updatedRoute = `/tin-tuc/${newArticle.slug}`;

    const changes = readMemoryFile<SeoChangeRecord[]>("changes.json", []);
    changes.unshift({
      id: `chg_${Date.now()}`,
      approvalId: item.id,
      target: `/tin-tuc/${newArticle.slug}`,
      changeType: "article_draft",
      beforeSnapshot: null,
      afterSnapshot: { id: newArticle.id, slug: newArticle.slug, title: newArticle.title },
      appliedBy,
      appliedAt: nowIso,
    });
    writeMemoryFile("changes.json", changes.slice(0, 100));
  }

  item.status = "approved";
  item.decidedAt = new Date().toISOString();
  writeMemoryFile("approvals.json", approvals);
  reconcileSeoTaskQueue();
  return { success: true, message: "Đã phê duyệt và lưu lịch sử thay đổi.", updatedRoute };
}

export function rollbackSeoChange(changeId: string): { success: boolean; message: string } {
  const changes = readMemoryFile<SeoChangeRecord[]>("changes.json", []);
  const chg = changes.find((c) => c.id === changeId);
  if (!chg) {
    return { success: false, message: "Không tìm thấy bản ghi thay đổi." };
  }
  if (chg.rolledBack) {
    return { success: false, message: "Thay đổi này đã được khôi phục trước đó." };
  }

  if (chg.changeType === "meta_override") {
    const seo = getSeoConfig();
    if (seo.pageMetaOverrides[chg.target]?.updatedAt !== chg.afterSnapshot?.updatedAt) {
      return { success: false, message: "Trang đã có thay đổi khác. Hãy kiểm tra bản SEO mới nhất trước khi hoàn tác." };
    }
    if (chg.beforeSnapshot) {
      seo.pageMetaOverrides[chg.target] = chg.beforeSnapshot;
    } else {
      delete seo.pageMetaOverrides[chg.target];
    }
    saveSeoConfig(seo);
    refreshPage(chg.target);
  } else if (chg.changeType === "article_draft") {
    const slug = chg.afterSnapshot?.slug || chg.target.replace(/^\/tin-tuc\//, "");
    const articles = getAllArticles(true);
    saveAllArticles(articles.filter((a) => a.slug !== slug));
  }

  chg.rolledBack = true;
  chg.rolledBackAt = new Date().toISOString();
  writeMemoryFile("changes.json", changes);

  return { success: true, message: `Đã khôi phục thành công cấu hình trước đó cho ${chg.target}!` };
}

export async function dispatchTelegramSeoSummary(warnings: string[] = []): Promise<boolean> {
  const state = getFullSeoIntelligenceState();
  const seo = getSeoConfig();
  const digest = buildTelegramSeoDigest({
    inventory: state.inventory,
    articles: getAllArticles(false),
    gscCache: seo.gscCache || null,
    keywordsCount: state.keywords.length,
    organicLeads: state.conversions.organicLeads,
    totalLeads: state.conversions.totalLeads,
    warnings,
    persistAlerts: true,
  });

  return sendSeoReportAlert({
    summaryTitle: digest.summaryTitle,
    totalClicks: digest.totalClicks,
    totalImpressions: digest.totalImpressions,
    avgPosition: digest.avgPosition,
    highlights: digest.highlights,
    actionItems: digest.actionItems,
  });
}

// Scheduler runs outside the Next request context. Layout ISR (60s) is the fallback.
function refreshPage(route: string) {
  try { revalidatePath(route); } catch { /* background scheduler */ }
}
