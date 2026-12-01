interface CachedSource {
  snippets: string[];
  expiresAt: number;
}

const sourceCache = new Map<string, CachedSource>();
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;

const FPT_PUBLIC_SOURCES = [
  { name: "FPT Telecom Tin tức", url: "https://fpt.vn/tin-tuc" },
  { name: "FPT Internet", url: "https://fpt.vn/san-pham/internet-fpt" },
  { name: "FPT Camera", url: "https://fpt.vn/san-pham/fpt-camera" },
  { name: "FPT Play", url: "https://fpt.vn/san-pham/truyen-hinh-fpt-play" },
];

function extractCleanSnippets(html: string): string[] {
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");

  const results: string[] = [];
  const seen = new Set<string>();
  const tagRegex = /<(h1|h2|h3|p|li)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(cleaned)) !== null) {
    const text = match[2]
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/\s+/g, " ")
      .trim();

    if (text.length < 30 || text.length > 260) continue;
    // Strip external phone numbers/emails so GoFPT.vn locked NAP is never polluted
    if (/1900\s*6600|0\d{9}|\+84|@fpt\./i.test(text)) continue;

    const key = text.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      results.push(text);
      if (results.length >= 25) break;
    }
  }
  return results;
}

async function fetchSourceSnippets(url: string): Promise<string[]> {
  const cached = sourceCache.get(url);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.snippets;
  }

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; GoFPT-Content-Research/1.0)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!res.ok) return [];
    const html = await res.text();
    const snippets = extractCleanSnippets(html);
    sourceCache.set(url, { snippets, expiresAt: Date.now() + CACHE_TTL_MS });
    return snippets;
  } catch {
    return [];
  }
}

/**
 * Tham khảo thông tin mới nhất từ nhiều trang công khai chính thức của FPT (fpt.vn)
 * để làm giàu kiến thức cho bài viết tin tức/hướng dẫn.
 */
export async function fetchFptReferenceContext(keyword: string): Promise<string> {
  const tokens = keyword
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const settled = await Promise.allSettled(
    FPT_PUBLIC_SOURCES.map(async (src) => ({
      name: src.name,
      snippets: await fetchSourceSnippets(src.url),
    }))
  );

  const ranked: { score: number; source: string; text: string }[] = [];
  for (const item of settled) {
    if (item.status !== "fulfilled") continue;
    for (const snippet of item.value.snippets) {
      const lower = snippet.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (lower.includes(tok)) score += 1;
      }
      if (score > 0 || ranked.length < 6) {
        ranked.push({ score, source: item.value.name, text: snippet });
      }
    }
  }

  if (ranked.length === 0) return "";

  ranked.sort((a, b) => b.score - a.score);
  const selected = ranked.slice(0, 6);
  const block = selected
    .map((r) => `- [${r.source}] ${r.text}`)
    .join("\n")
    .slice(0, 1200);

  return block;
}
