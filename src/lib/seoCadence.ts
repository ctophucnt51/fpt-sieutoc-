import type { Article } from "@/types/article";
import { DUPLICATE_ARTICLE_REDIRECTS, REDIRECTED_ARTICLE_SLUGS } from "@/config/seoRedirects";
import { normalizeBaseSlug, normalizeViDedupText } from "@/lib/articleStorage";
import type { SeoInventoryItem, SeoKeywordMapItem } from "@/lib/seoMemory";
import type { WatchlistKeyword } from "@/lib/seoStorage";

export type CadenceTier = "recovery" | "balanced" | "scale";

export interface ArticleCohortStats {
  days: 7 | 14 | 30;
  total: number;
  indexed: number;
  unindexed: number;
  unchecked: number;
  indexRatePct: number | null;
}

export interface AutoPublishCadenceResult {
  allowed: boolean;
  tier: CadenceTier;
  tierLabel: string;
  maxPer7Days: number;
  minHoursBetween: number;
  publishedLast7d: number;
  hoursSinceLast: number | null;
  indexedCount: number;
  checkedCount: number;
  uncheckedCount: number;
  staleCount: number;
  apiErrorCount: number;
  totalCount: number;
  coverageRatio: number;
  siteIndexedRate: number | null;
  articleTotal: number;
  articleChecked: number;
  articleIndexed: number;
  articleIndexedRate: number | null;
  dataReliable: boolean;
  upgradeCondition: string;
  cohorts: ArticleCohortStats[];
  nextEligibleAt: string | null;
  reason: string;
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;
const EXCLUDED_LEGAL_ROUTES = new Set(["/chinh-sach-bao-mat", "/dieu-khoan", "/cam-on", "/tao-qr"]);

export function isEligibleSeoInventoryItem(
  item: Pick<SeoInventoryItem, "route" | "indexable">
): boolean {
  if (!item.route || item.indexable === false) return false;
  if (EXCLUDED_LEGAL_ROUTES.has(item.route)) return false;
  if (item.route.startsWith("/tin-tuc/") && REDIRECTED_ARTICLE_SLUGS.has(item.route.slice("/tin-tuc/".length))) {
    return false;
  }
  return true;
}

/**
 * Tần suất tự xuất bản thích ứng theo tỷ lệ Google Index thực tế.
 * Giữ auto-publish luôn BẬT, giữ đúng ngưỡng 2/3/5 bài mỗi 7 ngày và 72/48/24 giờ.
 * Không coi URL chưa kiểm tra hoặc lỗi API là thất bại Index; không tăng tốc khi dữ liệu thiếu/cũ.
 */
export function evaluateAutoPublishCadence(params: {
  articles: Pick<Article, "published" | "createdAt" | "slug">[];
  inventory: Pick<SeoInventoryItem, "route" | "indexable" | "googleIndex" | "googleIndexError">[];
  now?: number;
}): AutoPublishCadenceResult {
  const now = params.now ?? Date.now();
  const eligible = params.inventory.filter(isEligibleSeoInventoryItem);
  const totalCount = eligible.length;

  const isValidVerdict = (v?: string) => v === "PASS" || v === "NEUTRAL" || v === "FAIL";
  const checkedItems = eligible.filter((i) => isValidVerdict(i.googleIndex?.verdict));
  const checkedCount = checkedItems.length;
  const uncheckedCount = Math.max(0, totalCount - checkedCount);
  const indexedCount = checkedItems.filter((i) => i.googleIndex?.verdict === "PASS").length;
  const apiErrorCount = eligible.filter((i) => Boolean(i.googleIndexError)).length;
  const staleCount = checkedItems.filter((i) => {
    const ts = Date.parse(i.googleIndex?.checkedAt || "");
    return !Number.isFinite(ts) || now - ts >= WEEK_MS;
  }).length;

  const coverageRatio = totalCount > 0 ? checkedCount / totalCount : 0;
  const siteIndexedRate = checkedCount > 0 ? indexedCount / checkedCount : null;
  const staleRatio = checkedCount > 0 ? staleCount / checkedCount : 1;

  // Separate article-only index rate
  const articleInv = eligible.filter((i) => i.route.startsWith("/tin-tuc/"));
  const articleCheckedItems = articleInv.filter((i) => isValidVerdict(i.googleIndex?.verdict));
  const articleTotal = articleInv.length;
  const articleChecked = articleCheckedItems.length;
  const articleIndexed = articleCheckedItems.filter((i) => i.googleIndex?.verdict === "PASS").length;
  const articleIndexedRate = articleChecked > 0 ? articleIndexed / articleChecked : null;

  // Data reliability gate: require at least 5 checked URLs, >=50% sitemap coverage, and <50% stale
  const dataReliable = checkedCount >= 5 && coverageRatio >= 0.5 && staleRatio < 0.5;

  let tier: CadenceTier = "recovery";
  let maxPer7Days = 2;
  let minHoursBetween = 72;

  if (dataReliable && siteIndexedRate !== null) {
    if (siteIndexedRate >= 0.6) {
      tier = "scale";
      maxPer7Days = 5;
      minHoursBetween = 24;
    } else if (siteIndexedRate >= 0.3) {
      tier = "balanced";
      maxPer7Days = 3;
      minHoursBetween = 48;
    }
  }

  const tierLabel =
    tier === "recovery"
      ? `Ưu tiên Index (${maxPer7Days} bài/7 ngày · ${minHoursBetween}h/bài)`
      : tier === "balanced"
      ? `Tăng trưởng cân bằng (${maxPer7Days} bài/7 ngày · ${minHoursBetween}h/bài)`
      : `Mở rộng (${maxPer7Days} bài/7 ngày · ${minHoursBetween}h/bài)`;

  let upgradeCondition: string;
  if (!dataReliable) {
    const missing = [];
    if (checkedCount < 5) missing.push(`kiểm tra ≥ 5 URL (hiện ${checkedCount})`);
    if (coverageRatio < 0.5) missing.push(`độ phủ kiểm tra ≥ 50% sitemap (hiện ${Math.round(coverageRatio * 100)}%)`);
    if (staleRatio >= 0.5 && checkedCount > 0) missing.push(`dưới 50% dữ liệu cũ ≥ 7 ngày (hiện ${Math.round(staleRatio * 100)}%)`);
    upgradeCondition = `Cần ${missing.join(", ")} trước khi xét tăng tốc xuất bản.`;
  } else if (tier === "recovery") {
    upgradeCondition = `Cần tỷ lệ Index trên URL đã có kết luận đạt ≥ 30% (hiện ${Math.round((siteIndexedRate ?? 0) * 100)}%, ${indexedCount}/${checkedCount} URL) để mở mức 3 bài/7 ngày (48h/bài).`;
  } else if (tier === "balanced") {
    upgradeCondition = `Cần tỷ lệ Index trên URL đã có kết luận đạt ≥ 60% (hiện ${Math.round((siteIndexedRate ?? 0) * 100)}%, ${indexedCount}/${checkedCount} URL) để mở mức 5 bài/7 ngày (24h/bài).`;
  } else {
    upgradeCondition = `Đang ở chế độ cao nhất (5 bài/7 ngày · 24h/bài). Duy trì tỷ lệ Index ≥ 60% và dữ liệu mới.`;
  }

  // Cohort tracking for newly published articles (7 / 14 / 30 days)
  const invBySlug = new Map(articleInv.map((i) => [i.route.slice("/tin-tuc/".length), i]));
  const publishedArticles = params.articles.filter(
    (a) => a.published && !REDIRECTED_ARTICLE_SLUGS.has(a.slug || "")
  );
  const cohorts: ArticleCohortStats[] = ([7, 14, 30] as const).map((days) => {
    const items = publishedArticles.filter((a) => {
      const ts = Date.parse(a.createdAt);
      return Number.isFinite(ts) && ts <= now + HOUR_MS && now - ts <= days * DAY_MS;
    });
    let indexed = 0;
    let unindexed = 0;
    let unchecked = 0;
    for (const a of items) {
      const inv = a.slug ? invBySlug.get(a.slug) : undefined;
      const v = inv?.googleIndex?.verdict;
      if (v === "PASS") indexed++;
      else if (v === "NEUTRAL" || v === "FAIL") unindexed++;
      else unchecked++;
    }
    const known = indexed + unindexed;
    return {
      days,
      total: items.length,
      indexed,
      unindexed,
      unchecked,
      indexRatePct: known > 0 ? Math.round((indexed / known) * 1000) / 10 : null,
    };
  });

  const publishedTimestamps = publishedArticles
    .map((a) => Date.parse(a.createdAt))
    .filter((ts) => Number.isFinite(ts) && ts <= now + HOUR_MS)
    .sort((a, b) => b - a);

  const recent7d = publishedTimestamps.filter((ts) => now - ts < WEEK_MS);
  const publishedLast7d = recent7d.length;
  const latestTs = publishedTimestamps[0] ?? null;
  const hoursSinceLast = latestTs !== null ? (now - latestTs) / HOUR_MS : null;

  const rateText =
    siteIndexedRate !== null
      ? `${indexedCount}/${checkedCount} URL đã kiểm tra (${Math.round(siteIndexedRate * 100)}%)`
      : "chưa có dữ liệu Index hợp lệ";
  const reliabilityNote = dataReliable ? "" : " · dữ liệu chưa đủ độ phủ/mới, giữ mức an toàn";
  const indexLabel = `${rateText}${uncheckedCount ? ` · ${uncheckedCount} chưa kiểm tra` : ""}${reliabilityNote}`;

  if (publishedLast7d >= maxPer7Days) {
    const oldestInWindow = recent7d[recent7d.length - 1];
    const nextByWeek = oldestInWindow + WEEK_MS;
    const nextByGap = latestTs !== null ? latestTs + minHoursBetween * HOUR_MS : nextByWeek;
    const nextEligibleAt = new Date(Math.max(nextByWeek, nextByGap)).toISOString();
    return {
      allowed: false,
      tier,
      tierLabel,
      maxPer7Days,
      minHoursBetween,
      publishedLast7d,
      hoursSinceLast,
      indexedCount,
      checkedCount,
      uncheckedCount,
      staleCount,
      apiErrorCount,
      totalCount,
      coverageRatio,
      siteIndexedRate,
      articleTotal,
      articleChecked,
      articleIndexed,
      articleIndexedRate,
      dataReliable,
      upgradeCondition,
      cohorts,
      nextEligibleAt,
      reason: `Nhịp tự xuất bản ${tierLabel} [${indexLabel}]: đã đăng ${publishedLast7d}/${maxPer7Days} bài trong 7 ngày qua, tạm nghỉ viết mới để Google lập chỉ mục.`,
    };
  }

  if (hoursSinceLast !== null && hoursSinceLast < minHoursBetween && latestTs !== null) {
    const nextEligibleAt = new Date(latestTs + minHoursBetween * HOUR_MS).toISOString();
    const remainHours = Math.max(1, Math.ceil(minHoursBetween - hoursSinceLast));
    return {
      allowed: false,
      tier,
      tierLabel,
      maxPer7Days,
      minHoursBetween,
      publishedLast7d,
      hoursSinceLast,
      indexedCount,
      checkedCount,
      uncheckedCount,
      staleCount,
      apiErrorCount,
      totalCount,
      coverageRatio,
      siteIndexedRate,
      articleTotal,
      articleChecked,
      articleIndexed,
      articleIndexedRate,
      dataReliable,
      upgradeCondition,
      cohorts,
      nextEligibleAt,
      reason: `Nhịp tự xuất bản ${tierLabel} [${indexLabel}]: bài gần nhất cách đây ${Math.floor(hoursSinceLast)}h (còn ~${remainHours}h nữa tới lượt tiếp theo).`,
    };
  }

  return {
    allowed: true,
    tier,
    tierLabel,
    maxPer7Days,
    minHoursBetween,
    publishedLast7d,
    hoursSinceLast,
    indexedCount,
    checkedCount,
    uncheckedCount,
    staleCount,
    apiErrorCount,
    totalCount,
    coverageRatio,
    siteIndexedRate,
    articleTotal,
    articleChecked,
    articleIndexed,
    articleIndexedRate,
    dataReliable,
    upgradeCondition,
    cohorts,
    nextEligibleAt: null,
    reason: `Đủ điều kiện tự xuất bản — ${tierLabel} [${indexLabel}].`,
  };
}

const KNOWN_AREA_MARKERS = [
  "ninh kieu", "cai rang", "binh thuy", "o mon", "thot not", "phong dien",
  "nhon ai", "thoi lai", "dong thuan", "co do", "vinh thanh", "thanh loc",
  "cai khe", "tan an", "an binh", "hung phu", "long tuyen", "thoi an dong",
  "phuoc thoi", "thoi long", "thuan hung", "tan loc", "vi thanh", "nga bay",
  "long my", "phung hiep", "vinh chau", "nga nam", "ke sach",
];

const PROVINCE_HUBS: { phrase: string; route: string }[] = [
  { phrase: "can tho", route: "/fpt-can-tho" },
  { phrase: "soc trang", route: "/fpt-soc-trang" },
  { phrase: "hau giang", route: "/fpt-hau-giang" },
];

const MATCH_STOPWORDS = new Set([
  "fpt", "telecom", "lap", "mang", "internet", "wifi", "6", "va", "cho", "tai", "o",
  "cach", "huong", "dan", "chi", "tiet", "nhanh", "chong", "moi", "nhat", "don", "gian",
  "2025", "2026", "2027", "tp", "phuong", "xa", "tinh", "can", "tho", "hieu", "qua",
  "thuc", "te", "bai", "viet", "tin", "tuc",
]);

function matchTokens(text: string): Set<string> {
  const norm = normalizeViDedupText(text);
  return new Set(norm.split(" ").filter((t) => t.length >= 2 && !MATCH_STOPWORDS.has(t)));
}

function areaMarkersOf(text: string): string[] {
  const norm = ` ${normalizeViDedupText(text)} `;
  return KNOWN_AREA_MARKERS.filter((m) => norm.includes(` ${m} `));
}

function bestMatchingArticle(
  keyword: string,
  brokenSlug: string,
  published: Pick<Article, "slug" | "title">[]
): Pick<Article, "slug" | "title"> | null {
  const brokenBase = normalizeBaseSlug(brokenSlug);
  if (brokenBase) {
    const exact = published.find((a) => normalizeBaseSlug(a.slug) === brokenBase);
    if (exact) return exact;
  }

  const queryText = brokenSlug ? `${keyword} ${brokenSlug.replace(/-/g, " ")}` : keyword;
  const queryAreas = areaMarkersOf(queryText);
  const qTokens = matchTokens(brokenSlug ? brokenSlug.replace(/-/g, " ") : keyword);
  const kwTokens = matchTokens(keyword);
  const targetTokens = qTokens.size >= 2 ? qTokens : kwTokens;
  if (targetTokens.size < 2) return null;

  let best: { article: Pick<Article, "slug" | "title">; score: number } | null = null;
  for (const art of published) {
    const artAreas = areaMarkersOf(`${art.title} ${art.slug.replace(/-/g, " ")}`);
    if (queryAreas.length > 0) {
      if (artAreas.length === 0 || !queryAreas.every((a) => artAreas.includes(a))) continue;
    }

    const aTokens = matchTokens(`${art.title} ${art.slug.replace(/-/g, " ")}`);
    if (aTokens.size === 0) continue;

    let overlap = 0;
    targetTokens.forEach((t) => {
      if (aTokens.has(t)) overlap++;
    });
    if (overlap < Math.min(2, targetTokens.size)) continue;

    const containment = overlap / targetTokens.size;
    const union = new Set(Array.from(targetTokens).concat(Array.from(aTokens))).size;
    const jaccard = union > 0 ? overlap / union : 0;

    if (containment < 0.7 || (overlap < 3 && jaccard < 0.5)) continue;

    const score = containment * 0.7 + jaccard * 0.3;
    if (!best || score > best.score) best = { article: art, score };
  }

  return best ? best.article : null;
}

export interface KeywordRepairChange {
  keyword: string;
  from: string;
  to: string;
  reason: string;
}

export function computeKeywordMappingRepairs(
  items: { keyword: string; targetUrl: string }[],
  articles: Pick<Article, "slug" | "title" | "published">[]
): { updates: Map<number, string>; changes: KeywordRepairChange[] } {
  const published = articles.filter((a) => a.published && !REDIRECTED_ARTICLE_SLUGS.has(a.slug));
  const existingSlugs = new Set(published.map((a) => a.slug));
  const updates = new Map<number, string>();
  const changes: KeywordRepairChange[] = [];

  for (let i = 0; i < items.length; i++) {
    const kw = String(items[i].keyword || "").trim();
    const current = String(items[i].targetUrl || "").trim();
    if (!kw) continue;

    const normKw = ` ${normalizeViDedupText(kw)} `;
    const areas = areaMarkersOf(kw);

    if (current.startsWith("/tin-tuc/")) {
      const cleanPath = current.split(/[?#]/)[0];
      const redirectRule = DUPLICATE_ARTICLE_REDIRECTS.find((r) => r.source === cleanPath);
      if (redirectRule) {
        updates.set(i, redirectRule.destination);
        changes.push({ keyword: kw, from: current, to: redirectRule.destination, reason: "Chuyển từ bài trùng 301 về trang chuẩn" });
        continue;
      }
      const slug = cleanPath.slice("/tin-tuc/".length);
      if (!existingSlugs.has(slug)) {
        const matched = bestMatchingArticle(kw, slug, published);
        if (matched && `/tin-tuc/${matched.slug}` !== current) {
          const to = `/tin-tuc/${matched.slug}`;
          updates.set(i, to);
          changes.push({ keyword: kw, from: current, to, reason: "Sửa slug lệch về bài đã xuất bản" });
          continue;
        }
      }
      continue;
    }

    if (current === "/" || current === "/lap-mang-fpt") {
      const subAreas = areas.filter((a) => a !== "soc trang" && a !== "hau giang" && a !== "can tho");
      if (subAreas.length === 0) {
        const isServiceSpecific = /\b(camera|ngoai hang|premier league|epl|truyen hinh|fpt play|wifi 6|bang gia|gia cuoc)\b/.test(normKw);
        if (!isServiceSpecific) {
          const hub = PROVINCE_HUBS.find((p) => normKw.includes(` ${p.phrase} `));
          if (hub && hub.route !== current) {
            updates.set(i, hub.route);
            changes.push({ keyword: kw, from: current, to: hub.route, reason: "Tránh ăn thịt từ khóa với trang tỉnh" });
            continue;
          }
        }
      }
      if (subAreas.length > 0) {
        const matched = bestMatchingArticle(kw, "", published);
        if (matched) {
          const to = `/tin-tuc/${matched.slug}`;
          updates.set(i, to);
          changes.push({ keyword: kw, from: current, to, reason: "Gán về đúng bài viết khu vực" });
          continue;
        }
      }
    }
  }

  return { updates, changes };
}

export function applyKeywordRepairsToLists(params: {
  keywords: SeoKeywordMapItem[];
  watchlist: WatchlistKeyword[];
  articles: Pick<Article, "slug" | "title" | "published">[];
}): {
  keywordsChanged: number;
  watchlistChanged: number;
  changes: KeywordRepairChange[];
} {
  const kwPlan = computeKeywordMappingRepairs(params.keywords, params.articles);
  kwPlan.updates.forEach((url, idx) => {
    params.keywords[idx].targetUrl = url;
  });

  const wlPlan = computeKeywordMappingRepairs(params.watchlist, params.articles);
  wlPlan.updates.forEach((url, idx) => {
    params.watchlist[idx].targetUrl = url;
  });

  return {
    keywordsChanged: kwPlan.updates.size,
    watchlistChanged: wlPlan.updates.size,
    changes: [...kwPlan.changes, ...wlPlan.changes],
  };
}

export const PRIORITY_INDEX_ORDER = [
  "/",
  "/lap-mang-fpt",
  "/fpt-can-tho",
  "/fpt-soc-trang",
  "/fpt-hau-giang",
  "/bang-gia",
  "/combo-ngoai-hang-anh",
  "/camera-fpt",
  "/wifi-6",
  "/truyen-hinh-fpt",
  "/khuyen-mai",
  "/quy-trinh-lap-dat",
  "/hoi-dap",
  "/tin-tuc",
];

export function getPriorityUnindexedRoutes(
  inventory: Pick<SeoInventoryItem, "route" | "indexable" | "score" | "googleIndex">[],
  limit = 10
): string[] {
  const seen = new Set<string>();
  const eligible = inventory.filter((item) => {
    if (!isEligibleSeoInventoryItem(item) || seen.has(item.route)) return false;
    if (item.googleIndex?.verdict === "PASS") return false;
    seen.add(item.route);
    return true;
  });

  const priorityRank = (route: string) => {
    const idx = PRIORITY_INDEX_ORDER.indexOf(route);
    return idx === -1 ? 999 : idx;
  };

  return eligible
    .sort((a, b) => {
      const ra = priorityRank(a.route);
      const rb = priorityRank(b.route);
      if (ra !== rb) return ra - rb;
      return (b.score ?? 0) - (a.score ?? 0);
    })
    .slice(0, limit)
    .map((item) => item.route);
}
