import type { Article } from "@/types/article";
import { DUPLICATE_ARTICLE_REDIRECTS, REDIRECTED_ARTICLE_SLUGS } from "@/config/seoRedirects";
import { normalizeBaseSlug, normalizeViDedupText } from "@/lib/articleStorage";
import type { SeoInventoryItem, SeoKeywordMapItem } from "@/lib/seoMemory";
import type { WatchlistKeyword } from "@/lib/seoStorage";

export type CadenceTier = "recovery" | "balanced" | "scale";

export interface AutoPublishCadenceResult {
  allowed: boolean;
  tier: CadenceTier;
  maxPer7Days: number;
  minHoursBetween: number;
  publishedLast7d: number;
  hoursSinceLast: number | null;
  indexedCount: number;
  checkedCount: number;
  totalCount: number;
  nextEligibleAt: string | null;
  reason: string;
}

const HOUR_MS = 60 * 60 * 1000;
const WEEK_MS = 7 * 24 * HOUR_MS;

/**
 * Tần suất tự xuất bản thích ứng theo tỷ lệ Google Index thực tế.
 * Giữ auto-publish luôn BẬT, nhưng tự giãn nhịp để tránh nghẽn index khi site còn mới.
 */
export function evaluateAutoPublishCadence(params: {
  articles: Pick<Article, "published" | "createdAt">[];
  inventory: Pick<SeoInventoryItem, "googleIndex">[];
  now?: number;
}): AutoPublishCadenceResult {
  const now = params.now ?? Date.now();
  const totalCount = params.inventory.length;
  const checkedCount = params.inventory.filter((i) => Boolean(i.googleIndex?.verdict)).length;
  const indexedCount = params.inventory.filter((i) => i.googleIndex?.verdict === "PASS").length;
  const indexedRatio = totalCount > 0 ? indexedCount / totalCount : 0;

  let tier: CadenceTier = "recovery";
  let maxPer7Days = 2;
  let minHoursBetween = 72;

  if (checkedCount >= 5 && indexedRatio >= 0.6) {
    tier = "scale";
    maxPer7Days = 5;
    minHoursBetween = 24;
  } else if (checkedCount >= 5 && indexedRatio >= 0.3) {
    tier = "balanced";
    maxPer7Days = 3;
    minHoursBetween = 48;
  }

  const publishedTimestamps = params.articles
    .filter((a) => a.published)
    .map((a) => Date.parse(a.createdAt))
    .filter((ts) => Number.isFinite(ts) && ts <= now + HOUR_MS)
    .sort((a, b) => b - a);

  const recent7d = publishedTimestamps.filter((ts) => now - ts < WEEK_MS);
  const publishedLast7d = recent7d.length;
  const latestTs = publishedTimestamps[0] ?? null;
  const hoursSinceLast = latestTs !== null ? (now - latestTs) / HOUR_MS : null;

  const indexLabel = totalCount > 0 ? `${indexedCount}/${totalCount} URL đã index` : "chưa có dữ liệu index";
  const tierLabel =
    tier === "recovery"
      ? `Ưu tiên Index (${maxPer7Days} bài/7 ngày · ${minHoursBetween}h/bài)`
      : tier === "balanced"
      ? `Tăng trưởng cân bằng (${maxPer7Days} bài/7 ngày · ${minHoursBetween}h/bài)`
      : `Mở rộng (${maxPer7Days} bài/7 ngày · ${minHoursBetween}h/bài)`;

  if (publishedLast7d >= maxPer7Days) {
    const oldestInWindow = recent7d[recent7d.length - 1];
    const nextEligibleAt = new Date(oldestInWindow + WEEK_MS).toISOString();
    return {
      allowed: false,
      tier,
      maxPer7Days,
      minHoursBetween,
      publishedLast7d,
      hoursSinceLast,
      indexedCount,
      checkedCount,
      totalCount,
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
      maxPer7Days,
      minHoursBetween,
      publishedLast7d,
      hoursSinceLast,
      indexedCount,
      checkedCount,
      totalCount,
      nextEligibleAt,
      reason: `Nhịp tự xuất bản ${tierLabel} [${indexLabel}]: bài gần nhất cách đây ${Math.floor(hoursSinceLast)}h (còn ~${remainHours}h nữa tới lượt tiếp theo).`,
    };
  }

  return {
    allowed: true,
    tier,
    maxPer7Days,
    minHoursBetween,
    publishedLast7d,
    hoursSinceLast,
    indexedCount,
    checkedCount,
    totalCount,
    nextEligibleAt: null,
    reason: `Đủ điều kiện tự xuất bản — ${tierLabel} [${indexLabel}].`,
  };
}

const KNOWN_AREA_MARKERS = [
  "ninh kieu",
  "cai rang",
  "binh thuy",
  "o mon",
  "thot not",
  "phong dien",
  "nhon ai",
  "thoi lai",
  "dong thuan",
  "co do",
  "vinh thanh",
  "thanh loc",
  "cai khe",
  "tan an",
  "an binh",
  "hung phu",
  "long tuyen",
  "thoi an dong",
  "phuoc thoi",
  "thoi long",
  "thuan hung",
  "tan loc",
  "vi thanh",
  "nga bay",
  "long my",
  "phung hiep",
  "vinh chau",
  "nga nam",
  "ke sach",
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
  return new Set(
    norm
      .split(" ")
      .filter((t) => t.length >= 2 && !MATCH_STOPWORDS.has(t))
  );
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
    // Never cross-map between different wards/communes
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

    // Require strong containment + minimum absolute overlap to avoid wrong matches
    if (containment < 0.7 || (overlap < 3 && jaccard < 0.5)) continue;

    const score = containment * 0.7 + jaccard * 0.3;
    if (!best || score > best.score) {
      best = { article: art, score };
    }
  }

  return best ? best.article : null;
}

export interface KeywordRepairChange {
  keyword: string;
  from: string;
  to: string;
  reason: string;
}

/**
 * Pure repair planner for keyword mappings:
 * 1. Fixes province cannibalization (e.g. "lắp mạng fpt cần thơ" -> "/fpt-can-tho", not "/lap-mang-fpt" or "/").
 * 2. Fixes broken "/tin-tuc/<slug>" URLs by matching the real published article slug when confidence is high.
 * 3. Re-targets generic "/lap-mang-fpt" local ward/commune queries to their published local article when one exists.
 */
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

    // 1. Redirected or broken /tin-tuc/<slug> target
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

    // 2. Generic "/" or "/lap-mang-fpt" mappings that should belong to a province hub or local article
    if (current === "/" || current === "/lap-mang-fpt") {
      const subAreas = areas.filter((a) => a !== "soc trang" && a !== "hau giang" && a !== "can tho");

      // Province-level keywords (no narrower ward/commune) -> authoritative Province Hub first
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

      // Specific ward/commune keywords -> matching local article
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

const PRIORITY_INDEX_ORDER = [
  "/lap-mang-fpt",
  "/bang-gia",
  "/wifi-6",
  "/combo-ngoai-hang-anh",
  "/camera-fpt",
  "/fpt-soc-trang",
  "/fpt-hau-giang",
  "/truyen-hinh-fpt",
  "/khuyen-mai",
  "/quy-trinh-lap-dat",
  "/hoi-dap",
  "/tin-tuc",
  "/fpt-can-tho",
  "/",
];

/**
 * Returns the highest-value unindexed routes (excluding 301-redirected duplicates)
 * for daily IndexNow push and manual GSC Request Indexing checklist.
 */
export function getPriorityUnindexedRoutes(
  inventory: Pick<SeoInventoryItem, "route" | "indexable" | "score" | "googleIndex">[],
  limit = 10
): string[] {
  const seen = new Set<string>();
  const eligible = inventory.filter((item) => {
    if (!item.indexable || !item.route || seen.has(item.route)) return false;
    if (item.googleIndex?.verdict === "PASS") return false;
    if (item.route.startsWith("/tin-tuc/") && REDIRECTED_ARTICLE_SLUGS.has(item.route.slice("/tin-tuc/".length))) {
      return false;
    }
    if (item.route === "/chinh-sach-bao-mat" || item.route === "/dieu-khoan") return false;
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
