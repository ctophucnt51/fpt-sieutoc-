import type { GscCacheData, SeoConfigData } from "./seoStorage";
import { supportedRoute } from "./seoPages";
import { isTechnicalGscQuery } from "./gscQueryClassifier";

const day = 86400000;
export const observedDays = [7, 14, 28] as const;
export function normalized(q: string) {
  return q.toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
}

// Suggestions only. Never publish based on a guessed URL.
export function suggestedRoute(query: string) {
  const q = normalized(query);
  if (/\b(camera|cam fpt|giam sat)\b/.test(q)) return "/camera-fpt";
  if (/ngoai hang|premier league|\bepl\b/.test(q)) return "/combo-ngoai-hang-anh";
  if (/truyen hinh|fpt play/.test(q)) return "/truyen-hinh-fpt";
  if (/quy trinh|thu tuc/.test(q)) return "/quy-trinh-lap-dat";
  if (/can tho/.test(q)) return "/fpt-can-tho";
  if (/soc trang/.test(q)) return "/fpt-soc-trang";
  if (/hau giang/.test(q)) return "/fpt-hau-giang";
  if (/bang gia|gia cuoc|bao gia/.test(q)) return "/bang-gia";
  if (/khuyen mai|uu dai/.test(q)) return "/khuyen-mai";
  if (/wi ?fi 6/.test(q)) return "/wifi-6";
  if (/lap mang|lap wi ?fi|dang ky internet/.test(q)) return "/lap-mang-fpt";
  return "";
}

export function routeOf(page: string) {
  try {
    const url = new URL(page);
    if (url.origin === "https://gofpt.vn" && !url.search && !url.hash)
      return url.pathname.replace(/\/$/, "") || "/";
  } catch {}
  return "";
}

export function rankedPage(cache: GscCacheData, query: string) {
  return cache.queryPages?.filter(r => r.query.toLowerCase() === query.toLowerCase() && routeOf(r.page))
    .sort((a,b) => b.impressions - a.impressions || b.clicks - a.clicks)[0];
}

export function candidates(seo: SeoConfigData, now = Date.now()) {
  const cache = seo.gscCache;
  if (!cache || !(Math.abs(now - Date.parse(cache.fetchedAt)) < 2 * day)) return [];
  return cache.topQueries.flatMap(({query}) => {
    if (isTechnicalGscQuery(query)) return [];
    const row = rankedPage(cache, query);
    if (!row || row.impressions < 30 || row.position < 4 || row.position > 15) return [];
    const route = routeOf(row.page);
    const prior = seo.pageMetaOverrides[route];
    const expected = suggestedRoute(query);
    if (expected && expected !== "/lap-mang-fpt" && route !== expected) return [];
    if (route.startsWith("/fpt-") && route !== expected) return [];
    if (!supportedRoute(route) || (prior && !(now - Date.parse(prior.updatedAt) >= 31 * day))) return [];
    return [{ ...row, route }];
  }).sort((a,b) => b.impressions - a.impressions);
}

export const serviceLinks: Record<string, string> = {
  "/lap-mang-fpt": "Đăng ký lắp mạng FPT Wi-Fi 6",
  "/bang-gia": "Bảng giá cước Internet FPT",
  "/combo-ngoai-hang-anh": "Combo Internet và Ngoại hạng Anh",
  "/camera-fpt": "Camera FPT và lưu trữ Cloud",
  "/fpt-can-tho": "Lắp mạng FPT Cần Thơ",
  "/fpt-soc-trang": "Lắp mạng FPT Sóc Trăng",
  "/fpt-hau-giang": "Lắp mạng FPT Hậu Giang",
  "/truyen-hinh-fpt": "Truyền hình FPT Play",
  "/wifi-6": "Wi-Fi 6 FPT",
  "/khuyen-mai": "Khuyến mãi FPT",
  "/quy-trinh-lap-dat": "Quy trình lắp đặt FPT",
};

export function relatedServices(title: string) {
  const local = normalized(title).match(/can tho|soc trang|hau giang/)?.[0];
  const product = suggestedRoute(normalized(title).replace(/can tho|soc trang|hau giang/g, ""));
  return Array.from(new Set([product, suggestedRoute(local || ""), "/bang-gia", "/lap-mang-fpt"]))
    .filter(route => !!serviceLinks[route]);
}
