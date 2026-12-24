import type { Article } from "@/types/article";
import { isSimilarArticleTopic } from "@/lib/articleStorage";
import {
  evaluateAutoPublishCadence,
  isEligibleSeoInventoryItem,
  PRIORITY_INDEX_ORDER,
} from "@/lib/seoCadence";
import { detailedIndexState, detailedStatusLabels, type DetailedIndexState } from "@/lib/seoIndexReport";
import {
  readMemoryFile,
  writeMemoryFile,
  type SeoInventoryItem,
} from "@/lib/seoMemory";
import type { GscCacheData } from "@/lib/seoStorage";
import { getSeoInventory } from "@/lib/seoTechnical";
import { getAllArticles } from "@/lib/articleStorage";
import { buildGscPeriodComparisons, readGscDailyRows } from "@/lib/gscDailyStore";

export const MANUAL_QUEUE_FILE = "manual-index-queue.json";
export const RECOVERY_PROPOSALS_FILE = "recovery-proposals.json";
export const TELEGRAM_ALERTS_FILE = "telegram-index-alerts.json";

const DAY_MS = 86_400_000;
const P0_ROUTES = PRIORITY_INDEX_ORDER.slice(0, 10);
const P1_ROUTES = PRIORITY_INDEX_ORDER.slice(10, 14);

export interface ManualIndexRequestMark {
  requestedAt: string;
  note?: string;
}

export interface ManualIndexQueueItem {
  route: string;
  url: string;
  title: string;
  priority: "P0" | "P1" | "P2";
  orderIndex: number;
  googleState: DetailedIndexState;
  googleStateLabel: string;
  daysUnindexed: number | null;
  reason: string;
  action: string;
  requestedAt: string | null;
  gscInspectUrl: string;
}

export function buildGscInspectLink(siteUrl: string, targetUrl: string): string {
  const resource = encodeURIComponent(siteUrl || "https://gofpt.vn/");
  const id = encodeURIComponent(targetUrl);
  return `https://search.google.com/search-console/inspect?resource_id=${resource}&id=${id}`;
}

export function markManualIndexRequested(
  route: string,
  note?: string,
  now = Date.now()
): Record<string, ManualIndexRequestMark> {
  const marks = readMemoryFile<Record<string, ManualIndexRequestMark>>(MANUAL_QUEUE_FILE, {});
  marks[route] = {
    requestedAt: new Date(now).toISOString(),
    ...(note ? { note: note.slice(0, 200) } : {}),
  };
  writeMemoryFile(MANUAL_QUEUE_FILE, marks);
  return marks;
}

export function buildManualIndexQueue(params: {
  inventory: SeoInventoryItem[];
  articles?: Pick<Article, "slug" | "createdAt">[];
  marks?: Record<string, ManualIndexRequestMark>;
  siteUrl?: string;
  now?: number;
}): ManualIndexQueueItem[] {
  const now = params.now ?? Date.now();
  const siteUrl = params.siteUrl || "https://gofpt.vn/";
  const marks = params.marks ?? readMemoryFile<Record<string, ManualIndexRequestMark>>(MANUAL_QUEUE_FILE, {});
  const articleDate = new Map(
    (params.articles || []).map((a) => [`/tin-tuc/${a.slug}`, Date.parse(a.createdAt)])
  );

  const items: ManualIndexQueueItem[] = [];
  for (const item of params.inventory) {
    if (!isEligibleSeoInventoryItem(item)) continue;
    const g = item.googleIndex;
    // Exclude already PASS URLs and intentional noindex pages
    if (g?.verdict === "PASS") continue;
    if (g?.indexingState === "BLOCKED_BY_META_TAG" || g?.indexingState === "BLOCKED_BY_HTTP_HEADER") continue;

    const state = detailedIndexState(item, now);
    const p0Idx = P0_ROUTES.indexOf(item.route);
    const p1Idx = P1_ROUTES.indexOf(item.route);
    const priority: "P0" | "P1" | "P2" = p0Idx !== -1 ? "P0" : p1Idx !== -1 ? "P1" : "P2";
    const orderIndex = p0Idx !== -1 ? p0Idx : p1Idx !== -1 ? 100 + p1Idx : 1000;

    const createdTs = articleDate.get(item.route);
    const refTs =
      Number.isFinite(createdTs) ? createdTs!
        : g?.lastIndexedAt ? Date.parse(g.lastIndexedAt)
        : g?.checkedAt ? Date.parse(g.checkedAt)
        : NaN;
    const daysUnindexed = Number.isFinite(refTs) ? Math.max(0, Math.floor((now - refTs) / DAY_MS)) : null;

    let reason = g?.coverage || (item.googleIndexError ? `Lỗi API: ${item.googleIndexError.message}` : "Chưa có kết quả từ Search Console.");
    let action = "Mở Search Console → dán URL → bấm “Yêu cầu lập chỉ mục”.";
    if (state === "lost") {
      action = "Kiểm tra lại HTTP, canonical và nội dung trùng ngay rồi yêu cầu lập chỉ mục lại.";
    } else if (state === "technical_error") {
      action = "Sửa lỗi tải trang / HTTP trước khi gửi yêu cầu lập chỉ mục.";
    } else if (state === "crawled_not_indexed") {
      action = "Bổ sung liên kết nội bộ từ trang đã index và làm giàu nội dung trước khi yêu cầu lại.";
    } else if (state === "excluded") {
      action = "Đối chiếu canonical / robots.txt / nội dung trùng trước khi yêu cầu index.";
    } else if (state === "api_error") {
      action = "Bấm “Kiểm tra lại” hoặc mở trực tiếp Search Console để xem trạng thái thật.";
    }

    items.push({
      route: item.route,
      url: item.url,
      title: item.title || item.route,
      priority,
      orderIndex,
      googleState: state,
      googleStateLabel: detailedStatusLabels[state],
      daysUnindexed,
      reason,
      action,
      requestedAt: marks[item.route]?.requestedAt ?? null,
      gscInspectUrl: buildGscInspectLink(siteUrl, item.url),
    });
  }

  return items.sort((a, b) => {
    if (a.orderIndex !== b.orderIndex) return a.orderIndex - b.orderIndex;
    const lostDiff = Number(b.googleState === "lost") - Number(a.googleState === "lost");
    if (lostDiff !== 0) return lostDiff;
    return (b.daysUnindexed ?? 0) - (a.daysUnindexed ?? 0) || a.route.localeCompare(b.route);
  });
}

// ─── Content Recovery Agent (7 / 14 / 30 days) ───────────────────────────────

export type RecoveryStage = "7d_technical" | "14d_content" | "30d_decision";
export type RecoveryProposalStatus = "pending" | "approved" | "dismissed";

export interface ContentRecoveryProposal {
  id: string;
  route: string;
  slug: string;
  title: string;
  stage: RecoveryStage;
  daysUnindexed: number;
  wordCount: number;
  findings: string[];
  recommendation: string;
  actionType: "check_technical" | "enrich_content" | "rewrite_or_consolidate";
  duplicateCandidate?: { slug: string; title: string };
  status: RecoveryProposalStatus;
  createdAt: string;
  decidedAt?: string;
}

function stripHtmlWords(html: string): number {
  const text = String(html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return text ? text.split(" ").length : 0;
}

export function analyzeContentRecovery(params: {
  inventory: SeoInventoryItem[];
  articles: Article[];
  existingProposals?: ContentRecoveryProposal[];
  now?: number;
}): ContentRecoveryProposal[] {
  const now = params.now ?? Date.now();
  const invByRoute = new Map(params.inventory.map((i) => [i.route, i]));
  const published = params.articles.filter((a) => a.published);
  const existingMap = new Map(
    (params.existingProposals || []).map((p) => [`${p.slug}:${p.stage}`, p])
  );

  // Count inbound internal links across published articles
  const inboundCount = new Map<string, number>();
  for (const a of published) {
    const matches = String(a.content || "").match(/href=['"](\/tin-tuc\/[^'"#?]+)['"]/g) || [];
    for (const m of matches) {
      const target = m.replace(/^href=['"]/, "").replace(/['"]$/, "");
      inboundCount.set(target, (inboundCount.get(target) || 0) + 1);
    }
  }

  const proposals: ContentRecoveryProposal[] = [];

  for (const art of published) {
    const route = `/tin-tuc/${art.slug}`;
    const inv = invByRoute.get(route);
    if (!inv || !isEligibleSeoInventoryItem(inv)) continue;
    // Skip already indexed articles
    if (inv.googleIndex?.verdict === "PASS") continue;

    const createdTs = Date.parse(art.createdAt);
    if (!Number.isFinite(createdTs)) continue;
    const daysUnindexed = Math.floor((now - createdTs) / DAY_MS);
    if (daysUnindexed < 7) continue;

    const stage: RecoveryStage =
      daysUnindexed >= 30 ? "30d_decision"
        : daysUnindexed >= 14 ? "14d_content"
        : "7d_technical";

    const wordCount = stripHtmlWords(art.content);
    const hasFaq = /hỏi|faq|câu hỏi thường gặp/i.test(art.content || "");
    const h2Count = (String(art.content || "").match(/<h2\b/gi) || []).length;
    const inbound = inboundCount.get(route) || 0;
    const findings: string[] = [];

    if (inv.httpStatus && inv.httpStatus !== 200) findings.push(`HTTP ${inv.httpStatus} (cần HTTP 200).`);
    if (inv.hasCanonical === false) findings.push("Thiếu thẻ canonical tự trỏ.");
    if (inv.googleIndex?.robotsTxtState === "DISALLOWED") findings.push("Bị robots.txt chặn thu thập.");
    if (inv.googleIndex?.indexingState?.startsWith("BLOCKED")) findings.push("Bị noindex chặn lập chỉ mục.");
    if (inv.googleIndex?.googleCanonical && inv.googleIndex.googleCanonical.replace(/\/$/, "") !== inv.url.replace(/\/$/, "")) {
      findings.push(`Google chọn canonical khác: ${inv.googleIndex.googleCanonical}`);
    }
    if (inbound === 0) findings.push("Chưa có bài viết nào liên kết nội bộ tới bài này (mồ côi).");
    if (!inv.googleIndex?.lastCrawlAt) findings.push("Google chưa thu thập dữ liệu (chưa có lastCrawlAt).");

    let duplicateCandidate: { slug: string; title: string } | undefined;
    let actionType: ContentRecoveryProposal["actionType"] = "check_technical";
    let recommendation = "Bổ sung 2–3 liên kết nội bộ từ bài đã được index / trang dịch vụ, xác nhận HTTP 200, canonical và gửi yêu cầu kiểm tra trên GSC.";

    if (daysUnindexed >= 14) {
      if (wordCount < 350) findings.push(`Nội dung còn mỏng (${wordCount} từ, nên bổ sung ≥ 600 từ thực tế).`);
      if (h2Count < 3) findings.push(`Cấu trúc heading ít (${h2Count} thẻ H2).`);
      if (!hasFaq) findings.push("Thiếu mục câu hỏi thường gặp (FAQ) giải đáp ý định tìm kiếm.");

      const dup = published.find(
        (other) => other.slug !== art.slug && isSimilarArticleTopic(art.title, other.title, other.slug, art.slug)
      );
      if (dup) {
        duplicateCandidate = { slug: dup.slug, title: dup.title };
        findings.push(`Có bài chủ đề tương tự: "${dup.title}" (${dup.slug}).`);
      }

      actionType = "enrich_content";
      recommendation = duplicateCandidate
        ? `Cân nhắc hợp nhất ý chính vào "${duplicateCandidate.title}" hoặc viết lại theo góc nhìn riêng rõ ràng hơn.`
        : "Mở rộng nội dung sâu hơn (bảng so sánh, hướng dẫn thực tế, FAQ), tối ưu H2/intent và thêm internal link.";
    }

    if (daysUnindexed >= 30) {
      actionType = "rewrite_or_consolidate";
      recommendation = duplicateCandidate
        ? `Đề xuất Admin duyệt: hợp nhất vào "${duplicateCandidate.title}" và thiết lập redirect 301 thủ công.`
        : "Đề xuất Admin duyệt: viết lại nội dung chất lượng cao (≥ 700 từ, số liệu thật) hoặc gộp vào trang trụ cột phù hợp.";
    }

    const key = `${art.slug}:${stage}`;
    const existing = existingMap.get(key);
    proposals.push({
      id: existing?.id || `rec_${art.slug}_${stage}`,
      route,
      slug: art.slug,
      title: art.title,
      stage,
      daysUnindexed,
      wordCount,
      findings: findings.length ? findings : ["Chưa thấy lỗi kỹ thuật rõ rệt; cần tăng cường tín hiệu phát hiện & liên kết nội bộ."],
      recommendation,
      actionType,
      duplicateCandidate,
      status: existing?.status || "pending",
      createdAt: existing?.createdAt || new Date(now).toISOString(),
      decidedAt: existing?.decidedAt,
    });
  }

  return proposals.sort((a, b) => b.daysUnindexed - a.daysUnindexed || a.route.localeCompare(b.route));
}

export function refreshRecoveryProposals(now = Date.now()): ContentRecoveryProposal[] {
  const existing = readMemoryFile<ContentRecoveryProposal[]>(RECOVERY_PROPOSALS_FILE, []);
  const proposals = analyzeContentRecovery({
    inventory: getSeoInventory(),
    articles: getAllArticles(false),
    existingProposals: existing,
    now,
  });
  writeMemoryFile(RECOVERY_PROPOSALS_FILE, proposals.slice(0, 100));
  return proposals;
}

export function decideRecoveryProposal(
  id: string,
  decision: "approved" | "dismissed"
): { success: boolean; proposals: ContentRecoveryProposal[]; message: string } {
  const list = readMemoryFile<ContentRecoveryProposal[]>(RECOVERY_PROPOSALS_FILE, []);
  const found = list.find((p) => p.id === id);
  if (!found) return { success: false, proposals: list, message: "Không tìm thấy đề xuất phục hồi." };
  found.status = decision;
  found.decidedAt = new Date().toISOString();
  writeMemoryFile(RECOVERY_PROPOSALS_FILE, list);
  return {
    success: true,
    proposals: list,
    message: decision === "approved"
      ? "Đã đánh dấu duyệt đề xuất (chưa tự sửa/xóa bài — chờ biên tập viên thực hiện)."
      : "Đã bỏ qua đề xuất.",
  };
}

// ─── Telegram SEO Intelligence Digest & Deduplicated Alerts ──────────────────

export interface TelegramIndexAlertState {
  seenVerdicts: Record<string, string>; // route -> last recorded verdict ("PASS" | "NEUTRAL" | "FAIL")
  lastAlertedEvents: Record<string, string>; // "<type>:<route>" -> YYYY-MM-DD (VN)
}

export interface IndexDeltaSummary {
  newlyIndexed: string[];
  lostIndex: string[];
  unindexed7d: number;
  unindexed14d: number;
  unindexed30d: number;
  nextAlertState: TelegramIndexAlertState;
}

/**
 * Pure detector for newly-indexed (non-PASS -> PASS) and lost-index (PASS -> NEUTRAL/FAIL) events.
 * - First-ever check (no previous verdict) is NEVER treated as lost index.
 * - API errors (googleIndexError) never trigger false lost-index alerts.
 * - Same event on the same VN day is deduplicated.
 */
export function computeIndexDeltas(params: {
  inventory: SeoInventoryItem[];
  articles: Pick<Article, "slug" | "createdAt" | "published">[];
  previousState: TelegramIndexAlertState;
  now?: number;
}): IndexDeltaSummary {
  const now = params.now ?? Date.now();
  const dayKey = new Date(now + 7 * 3_600_000).toISOString().slice(0, 10);
  const seen = { ...(params.previousState.seenVerdicts || {}) };
  const alerted = { ...(params.previousState.lastAlertedEvents || {}) };

  const newlyIndexed: string[] = [];
  const lostIndex: string[] = [];

  for (const item of params.inventory) {
    if (!isEligibleSeoInventoryItem(item)) continue;
    const g = item.googleIndex;
    if (!g || (g.verdict !== "PASS" && g.verdict !== "NEUTRAL" && g.verdict !== "FAIL")) continue;
    if (item.googleIndexError) continue;

    const prev = seen[item.route];
    const curr = g.verdict;
    const checkedTs = Date.parse(g.checkedAt);
    const within24h = Number.isFinite(checkedTs) && now - checkedTs <= DAY_MS;

    if (prev && prev !== "PASS" && curr === "PASS" && within24h) {
      const k = `new:${item.route}`;
      if (alerted[k] !== dayKey) {
        newlyIndexed.push(item.route);
        alerted[k] = dayKey;
      }
    } else if (prev === "PASS" && (curr === "NEUTRAL" || curr === "FAIL")) {
      const k = `lost:${item.route}`;
      if (alerted[k] !== dayKey) {
        lostIndex.push(item.route);
        alerted[k] = dayKey;
      }
    }
    seen[item.route] = curr;
  }

  const artDates = new Map(
    params.articles.filter((a) => a.published).map((a) => [`/tin-tuc/${a.slug}`, Date.parse(a.createdAt)])
  );
  let unindexed7d = 0;
  let unindexed14d = 0;
  let unindexed30d = 0;

  for (const item of params.inventory) {
    if (!isEligibleSeoInventoryItem(item)) continue;
    if (item.googleIndex?.verdict === "PASS") continue;
    const ts = artDates.get(item.route);
    if (!Number.isFinite(ts)) continue;
    const age = (now - ts!) / DAY_MS;
    if (age >= 7) unindexed7d++;
    if (age >= 14) unindexed14d++;
    if (age >= 30) unindexed30d++;
  }

  return {
    newlyIndexed,
    lostIndex,
    unindexed7d,
    unindexed14d,
    unindexed30d,
    nextAlertState: { seenVerdicts: seen, lastAlertedEvents: alerted },
  };
}

export function buildTelegramSeoDigest(params: {
  inventory: SeoInventoryItem[];
  articles: Article[];
  gscCache: GscCacheData | null;
  keywordsCount: number;
  organicLeads: number;
  totalLeads: number;
  warnings?: string[];
  persistAlerts?: boolean;
  previousAlertState?: TelegramIndexAlertState;
  now?: number;
}) {
  const now = params.now ?? Date.now();
  const prevAlerts =
    params.previousAlertState ??
    readMemoryFile<TelegramIndexAlertState>(TELEGRAM_ALERTS_FILE, {
      seenVerdicts: {},
      lastAlertedEvents: {},
    });

  const cadence = evaluateAutoPublishCadence({
    articles: params.articles,
    inventory: params.inventory,
    now,
  });
  const deltas = computeIndexDeltas({
    inventory: params.inventory,
    articles: params.articles,
    previousState: prevAlerts,
    now,
  });
  if (params.persistAlerts) {
    writeMemoryFile(TELEGRAM_ALERTS_FILE, deltas.nextAlertState);
  }

  const queue = buildManualIndexQueue({ inventory: params.inventory, articles: params.articles, now });
  const p0Pending = queue.filter((q) => q.priority === "P0").slice(0, 5).map((q) => q.route);

  const indexRatePct = cadence.siteIndexedRate !== null ? Math.round(cadence.siteIndexedRate * 1000) / 10 : null;
  const coveragePct = Math.round(cadence.coverageRatio * 1000) / 10;
  const nextPublishText = cadence.allowed
    ? "Có thể đăng ngay"
    : cadence.nextEligibleAt
    ? new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(cadence.nextEligibleAt))
    : "Chờ đủ chu kỳ";

  // Reconcile Telegram GSC numbers from gsc-daily.json (exact property-level totals) with fallback to gscCache
  const gscDailyRows = readGscDailyRows();
  const latestGscDate = gscDailyRows.length > 0 ? gscDailyRows[gscDailyRows.length - 1].date : null;
  const gscPeriods = latestGscDate ? buildGscPeriodComparisons(gscDailyRows, latestGscDate) : null;

  const resolvedClicks = gscPeriods ? gscPeriods.d28.clicks : params.gscCache?.totals.clicks;
  const resolvedImpressions = gscPeriods ? gscPeriods.d28.impressions : params.gscCache?.totals.impressions;
  const resolvedAvgPosition = gscPeriods
    ? (gscPeriods.d28.avgPosition ?? undefined)
    : params.gscCache?.totals.position;

  const highlights: string[] = [
    `Sitemap SEO: ${cadence.totalCount} URL · Đã Index: ${cadence.indexedCount} (${indexRatePct !== null ? `${indexRatePct}%` : "chưa đủ dữ liệu"})`,
    `Độ phủ kiểm tra: ${cadence.checkedCount}/${cadence.totalCount} (${coveragePct}%)${cadence.apiErrorCount ? ` · Lỗi API: ${cadence.apiErrorCount}` : ""}`,
    `Biến động 24h: +${deltas.newlyIndexed.length} mới Index · -${deltas.lostIndex.length} mất Index`,
    `Bài chưa Index: >7d=${deltas.unindexed7d} | >14d=${deltas.unindexed14d} | >30d=${deltas.unindexed30d}`,
    `Xuất bản: ${cadence.publishedLast7d}/${cadence.maxPer7Days} bài/7 ngày · Chế độ: ${cadence.tierLabel}`,
    `Lượt đăng tiếp theo: ${nextPublishText}`,
    `Từ khóa Mapping: ${params.keywordsCount} · Lead Organic: ${params.organicLeads}/${params.totalLeads}`,
  ];

  if (gscPeriods) {
    highlights.push(
      `GSC 7 ngày (${gscPeriods.d7.startDate}..${gscPeriods.d7.endDate}): ${gscPeriods.d7.impressions} imp, TB ${gscPeriods.d7.avgPosition ?? "-"} (7 ngày trước: ${gscPeriods.d7.previous.impressions} imp, TB ${gscPeriods.d7.previous.avgPosition ?? "-"})`
    );
  }

  if (deltas.newlyIndexed.length > 0) {
    highlights.push(`Mới Index: ${deltas.newlyIndexed.slice(0, 5).join(", ")}`);
  }
  if (deltas.lostIndex.length > 0) {
    highlights.push(`MẤT INDEX: ${deltas.lostIndex.slice(0, 5).join(", ")}`);
  }
  if (p0Pending.length > 0) {
    highlights.push(`P0 cần xử lý: ${p0Pending.join(", ")}`);
  }
  for (const w of params.warnings || []) {
    highlights.push(`Cảnh báo: ${w}`);
  }

  const actionItems: string[] = [];
  if (deltas.lostIndex.length > 0) {
    actionItems.push(`Kiểm tra ngay ${deltas.lostIndex.length} URL vừa mất Index (canonical / HTTP / nội dung trùng).`);
  }
  if (p0Pending.length > 0) {
    actionItems.push(`Mở GSC Request Indexing cho ${p0Pending.slice(0, 3).join(", ")}.`);
  }
  if (deltas.unindexed14d > 0) {
    actionItems.push(`Rà soát tab Phục hồi nội dung (${deltas.unindexed14d} bài chưa Index > 14 ngày).`);
  }
  if (actionItems.length === 0) {
    actionItems.push("Duy trì theo dõi Index tự động và chất lượng bài viết mới.");
  }

  return {
    summaryTitle: "Báo Cáo SEO 3.0 — GoFPT.vn",
    totalClicks: resolvedClicks,
    totalImpressions: resolvedImpressions,
    avgPosition: resolvedAvgPosition,
    highlights,
    actionItems,
    deltas,
    cadence,
  };
}
