import fs from "fs";
import path from "path";
import crypto from "crypto";
import { readMemoryFile, writeMemoryFile } from "./seoMemory";

const SEO_IMAGES_DIR = path.join(process.cwd(), "data", "seo-images");
const POOL_FILE = "fpt_image_pool.json";

export interface FptImagePoolItem {
  url: string;
  sourceUrl: string;
  filename: string;
  tags: string[];
  bytes: number;
  fetchedAt: string;
}

interface FptImagePoolStore {
  lastSyncedAt: string;
  items: FptImagePoolItem[];
}

function ensureImagesDir(): void {
  if (!fs.existsSync(SEO_IMAGES_DIR)) {
    fs.mkdirSync(SEO_IMAGES_DIR, { recursive: true });
  }
}

function inferTagsFromUrl(url: string): string[] {
  const lower = url.toLowerCase();
  const tags: string[] = [];
  if (lower.includes("wifi7") || lower.includes("wifi-7") || lower.includes("speedx")) {
    tags.push("wifi", "wifi7", "modem", "cong-nghe");
  }
  if (lower.includes("wifi6") || lower.includes("wifi-6") || lower.includes("modem")) {
    tags.push("wifi", "wifi6", "modem", "cong-nghe");
  }
  if (lower.includes("camera") || lower.includes("eyes3") || lower.includes("iq4") || lower.includes("iq3")) {
    tags.push("camera", "an-ninh", "ai");
  }
  if (lower.includes("vvip") || lower.includes("play") || lower.includes("epl")) {
    tags.push("combo", "fpt-play", "ngoai-hang-anh", "truyen-hinh");
  }
  if (lower.includes("giga") || lower.includes("sky") || lower.includes("meta") || lower.includes("internet") || lower.includes("f-game") || lower.includes("fgame")) {
    tags.push("internet", "lap-mang", "cap-quang");
  }
  if (lower.includes("f-game") || lower.includes("fgame") || lower.includes("gaming")) {
    tags.push("game", "f-game");
  }
  return Array.from(new Set(tags));
}

function isGoodBannerCandidate(url: string): boolean {
  const lower = url.toLowerCase();
  if (!/\.(jpg|jpeg|png|webp)(\?|$)/i.test(lower)) return false;
  const blocked = [
    "icon",
    "logo",
    "favicon",
    "message-add",
    "play-circle",
    "wifi-square",
    "avatar",
    "_mobile",
    "card_mobile",
    "hero_m",
    "375x236",
    "-150.",
    "sprite",
    "black-friday",
    "sale",
    "voucher",
    "minigame",
    "tuyen-dung",
    "popup",
    "qr",
    "app-store",
    "google-play",
    "iphone",
    "samsung",
  ];
  if (blocked.some((b) => lower.includes(b))) return false;
  // Require at least 1 explicit FPT Telecom product/service keyword in URL so off-topic promos are never cached
  return inferTagsFromUrl(url).length > 0;
}

/**
 * Chủ động thu thập và lưu cache các ảnh banner/sản phẩm chính thức từ trang chủ https://fpt.vn/
 * về thư mục local `data/seo-images/` để phục vụ nhanh qua `/api/seo-images/[filename]`.
 */
export async function syncFptVnImagePool(forceRefresh = false): Promise<FptImagePoolItem[]> {
  ensureImagesDir();
  const store = readMemoryFile<FptImagePoolStore>(POOL_FILE, { lastSyncedAt: "", items: [] });
  const cacheAgeMs = store.lastSyncedAt ? Date.now() - new Date(store.lastSyncedAt).getTime() : Infinity;

  // Use cached pool if synced within 24h, files still exist, and URLs pass strict topic filter
  if (!forceRefresh && cacheAgeMs < 24 * 60 * 60 * 1000 && store.items.length >= 2) {
    const valid = store.items.filter(
      (it) =>
        isGoodBannerCandidate(it.sourceUrl || it.url) &&
        fs.existsSync(path.join(SEO_IMAGES_DIR, it.filename))
    );
    if (valid.length >= 2) return valid;
  }

  try {
    const targetPages = forceRefresh
      ? [
          "https://fpt.vn/",
          "https://fpt.vn/vi/khach-hang-ca-nhan/san-pham-dich-vu/internet-fpt",
          "https://fpt.vn/vi/khach-hang-ca-nhan/san-pham-dich-vu/camera-fpt",
        ]
      : ["https://fpt.vn/"];

    const htmlParts = await Promise.all(
      targetPages.map(async (pageUrl) => {
        try {
          const res = await fetch(pageUrl, {
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
              Accept: "text/html,application/xhtml+xml",
            },
            signal: AbortSignal.timeout(8000),
          });
          return res.ok ? await res.text() : "";
        } catch {
          return "";
        }
      })
    );

    const html = htmlParts.join("\n");
    if (!html.trim()) return store.items;

    const matches = html.match(/https?:\/\/[^"' \t\r\n<>\\]+\.(?:jpg|jpeg|png|webp)/gi) || [];
    const uniqueUrls = Array.from(new Set(matches))
      .filter((u) => u.includes("fpt.vn"))
      .filter(isGoodBannerCandidate);

    // Prioritize desktop hero/card/tech/camera/combo images
    const prioritized = uniqueUrls.sort((a, b) => {
      const score = (u: string) => {
        let s = 0;
        if (u.includes("hero_desktop") || u.includes("hero_d") || u.includes("1920x")) s += 5;
        if (u.includes("card_desktop")) s += 4;
        if (u.includes("wifi7") || u.includes("camera") || u.includes("vvip")) s += 3;
        return s;
      };
      return score(b) - score(a);
    });

    const downloaded: FptImagePoolItem[] = [];
    for (const srcUrl of prioritized.slice(0, 40)) {
      try {
        const hash = crypto.createHash("md5").update(srcUrl).digest("hex").slice(0, 10);
        const extMatch = srcUrl.match(/\.(jpg|jpeg|png|webp)/i);
        const ext = (extMatch?.[1] || "webp").toLowerCase();
        const filename = `fptvn-${hash}.${ext}`;
        const localPath = path.join(SEO_IMAGES_DIR, filename);

        let bytes = 0;
        if (fs.existsSync(localPath)) {
          bytes = fs.statSync(localPath).size;
        } else {
          const imgRes = await fetch(srcUrl, { signal: AbortSignal.timeout(8000) });
          if (!imgRes.ok) continue;
          const buf = Buffer.from(await imgRes.arrayBuffer());
          if (buf.length < 15000) continue; // skip tiny icons < 15KB
          fs.writeFileSync(localPath, buf);
          bytes = buf.length;
        }

        if (bytes >= 15000) {
          downloaded.push({
            url: `/api/seo-images/${filename}`,
            sourceUrl: srcUrl,
            filename,
            tags: inferTagsFromUrl(srcUrl),
            bytes,
            fetchedAt: new Date().toISOString(),
          });
        }
      } catch {
        // skip individual broken image URL
      }
      if (downloaded.length >= 24) break;
    }

    if (downloaded.length > 0) {
      writeMemoryFile<FptImagePoolStore>(POOL_FILE, {
        lastSyncedAt: new Date().toISOString(),
        items: downloaded,
      });
      return downloaded;
    }
  } catch {
    // network error -> return existing cached pool
  }

  return store.items;
}

const LOCAL_CURATED_POOL: { url: string; tags: string[] }[] = [
  // Only high-resolution (>= 800px) landscape/square assets so article covers never look pixelated or cropped
  { url: "/images/banners/fpt-official-banner.jpg", tags: ["internet", "lap-mang", "wifi", "wifi6", "modem", "cap-quang", "cong-nghe"] },
  { url: "/images/banners/fpt-award-banner.jpg", tags: ["internet", "lap-mang", "wifi", "wifi6", "modem", "game", "f-game", "cong-nghe"] },
  { url: "/images/products/camera-fpt-ai.png", tags: ["camera", "an-ninh", "ai"] },
  { url: "/images/banners/combo-epl-official.jpg", tags: ["combo", "ngoai-hang-anh", "epl", "fpt-play", "truyen-hinh"] },
  { url: "/images/banners/combo-vvip-official.jpg", tags: ["combo", "truyen-hinh", "fpt-play", "vvip"] },
  { url: "/images/banners/ngoai-hang-anh-vong-12-fpt-play.jpg", tags: ["ngoai-hang-anh", "epl", "fpt-play"] },
];

/**
 * Chọn ảnh bìa khớp chủ đề và CHƯA từng được bài viết nào sử dụng:
 * 1) Ưu tiên ảnh chính thức lấy từ fpt.vn (nếu hết ảnh chưa dùng trong cache sẽ tự động vào fpt.vn lấy mới).
 * 2) Tiếp theo kiểm tra kho ảnh local chuẩn HD chưa được dùng.
 * 3) Trả về null nếu không còn ảnh chưa dùng để tầng trên chuyển sang công cụ tự tạo ảnh.
 */
export async function pickDiverseFptVnCover(params: {
  keyword: string;
  title?: string;
  category?: string;
  usedUrls?: string[];
}): Promise<{ url: string; source: "fpt-vn-official" | "local-curated" } | null> {
  const usedSet = new Set((params.usedUrls || []).filter(Boolean));
  const text = `${params.keyword} ${params.title || ""} ${params.category || ""}`.toLowerCase();

  const desiredTags: string[] = [];
  if (text.includes("game") || text.includes("f-game") || text.includes("ping") || text.includes("livestream")) {
    desiredTags.push("game", "f-game", "wifi", "cong-nghe");
  }
  if (text.includes("modem") || text.includes("wifi 7") || text.includes("wi-fi 7") || text.includes("công nghệ")) {
    desiredTags.push("modem", "wifi6", "wifi", "cong-nghe");
  } else if (text.includes("wifi") || text.includes("wi-fi") || text.includes("tốc độ") || text.includes("hi fpt") || text.includes("mật khẩu")) {
    desiredTags.push("wifi", "wifi6", "modem", "cong-nghe");
  }
  if (text.includes("camera") || text.includes("an ninh") || text.includes("cloud")) {
    desiredTags.push("camera", "an-ninh", "ai");
  }
  if (text.includes("ngoại hạng") || text.includes("epl") || text.includes("truyền hình") || text.includes("fpt play")) {
    desiredTags.push("combo", "fpt-play", "ngoai-hang-anh", "vvip", "truyen-hinh");
  }
  if (desiredTags.length === 0) {
    desiredTags.push("internet", "lap-mang", "cap-quang", "wifi");
  }

  const pickBestUnused = (
    items: { url: string; tags: string[]; source: "fpt-vn-official" | "local-curated" }[]
  ) => {
    const scored = items
      .filter((c) => !usedSet.has(c.url))
      .map((c) => {
        let matchedCount = 0;
        for (const tag of desiredTags) {
          if (c.tags.includes(tag)) matchedCount += 1;
        }
        const score = matchedCount * 20 + Math.random() * 2;
        return { url: c.url, score, matchedCount, source: c.source };
      })
      .filter((c) => c.matchedCount > 0)
      .sort((a, b) => b.score - a.score);

    return scored[0] ? { url: scored[0].url, source: scored[0].source } : null;
  };

  // 1a. Ưu tiên ảnh chưa dùng từ cache fpt.vn
  const cachedFptPool = await syncFptVnImagePool(false);
  const fromCachedFpt = pickBestUnused(
    cachedFptPool.map((item) => ({ url: item.url, tags: item.tags, source: "fpt-vn-official" as const }))
  );
  if (fromCachedFpt) return fromCachedFpt;

  // 1b. Nếu thiếu -> chủ động vào fpt.vn lấy ảnh mới (force refresh)
  const freshFptPool = await syncFptVnImagePool(true);
  const fromFreshFpt = pickBestUnused(
    freshFptPool.map((item) => ({ url: item.url, tags: item.tags, source: "fpt-vn-official" as const }))
  );
  if (fromFreshFpt) return fromFreshFpt;

  // 2. Nếu fpt.vn chưa có ảnh mới khớp chủ đề -> kiểm tra kho ảnh local chuẩn HD chưa từng dùng
  const fromLocal = pickBestUnused(
    LOCAL_CURATED_POOL.map((item) => ({ url: item.url, tags: item.tags, source: "local-curated" as const }))
  );
  if (fromLocal) return fromLocal;

  // 3. Không còn ảnh chưa dùng -> trả về null để dùng công cụ tự tạo ảnh
  return null;
}
