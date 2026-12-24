export interface PageAuditResult {
  route: string;
  name: string;
  status: number;
  score: number;
  title: string;
  titleLength: number;
  description: string;
  descriptionLength: number;
  h1Count: number;
  imagesWithoutAlt: number;
  hasOgTags: boolean;
  hasCanonical: boolean;
  googleAdsSafe: boolean;
  internalLinks?: string[];
  issues: string[];
}

export const AUDITED_ROUTES: { route: string; name: string }[] = [
  { route: "/", name: "Trang chủ" },
  { route: "/fpt-can-tho", name: "FPT Cần Thơ" },
  { route: "/fpt-soc-trang", name: "FPT Sóc Trăng" },
  { route: "/fpt-hau-giang", name: "FPT Hậu Giang" },
  { route: "/lap-mang-fpt", name: "Internet Wi-Fi 6" },
  { route: "/combo-ngoai-hang-anh", name: "Combo Ngoại Hạng Anh" },
  { route: "/truyen-hinh-fpt", name: "Truyền Hình FPT" },
  { route: "/camera-fpt", name: "Camera FPT AI" },
  { route: "/wifi-6", name: "Công Nghệ Wi-Fi 6" },
  { route: "/bang-gia", name: "Bảng Giá Cước" },
  { route: "/khuyen-mai", name: "Ưu Đãi & Khuyến Mãi" },
  { route: "/quy-trinh-lap-dat", name: "Quy Trình Lắp Đặt" },
  { route: "/hoi-dap", name: "Câu Hỏi Thường Gặp" },
  { route: "/tin-tuc", name: "Tin Tức Viễn Thông" },
  { route: "/chinh-sach-bao-mat", name: "Chính Sách Bảo Mật" },
  { route: "/dieu-khoan", name: "Điều Khoản Dịch Vụ" },
];

export const PROHIBITED_ADS_PATTERNS = [
  /4\.9\/5/i,
  /100K\+\s*KH/i,
  /300\s*KH\s*đầu\s*tiên/i,
  /đơn\s*giản\s*nhất\s*thị\s*trường/i,
  /tuyệt\s*đối/i,
  /bảo\s*hành\s*(?:thiết\s*bị\s*)?trọn\s*đời/i,
  /số\s*1\b/i,
  /tốt\s*nhất/i,
  /duy\s*nhất/i,
  /ưu\s*đãi\s*sốc/i,
  /giảm\s*99%/i,
  /100%\s+(?:cáp|tốc|miễn|bảo|chính|tại|không)/i,
  // Chính sách Dịch vụ hỗ trợ kỹ thuật của bên thứ ba cho người tiêu dùng
  /hỗ\s*trợ\s*kỹ\s*thuật/i,
  /bảo\s*trì/i,
  /xử\s*lý\s*sự\s*cố/i,
  /khắc\s*phục\s*sự\s*cố/i,
  /sửa\s*chữa/i,
  /tổng\s*đài\s*kỹ\s*thuật/i,
  /chăm\s*sóc\s*khách\s*hàng|\bcskh\b/i,
];

export const AI_SLOP_PATTERNS: { regex: RegExp; label: string }[] = [
  { regex: /trong\s+(thời\s*đại|kỷ\s*nguyên)\s*(công\s*nghệ\s*)?(4\.0|số)/i, label: "trong thời đại/kỷ nguyên 4.0/số" },
  { regex: /đóng\s*vai\s*trò\s*(vô\s*cùng\s*)?(quan\s*trọng|thiết\s*yếu)/i, label: "đóng vai trò quan trọng/thiết yếu" },
  { regex: /không\s*thể\s*phủ\s*nhận\s*rằng/i, label: "không thể phủ nhận rằng" },
  { regex: /còn\s*chần\s*chừ\s*gì\s*nữa/i, label: "còn chần chừ gì nữa" },
  { regex: /hy\s*vọng\s*bài\s*viết\s*(trên|này)\s*(đã|sẽ)/i, label: "hy vọng bài viết trên..." },
  { regex: /với\s*những\s*ưu\s*điểm\s*vượt\s*trội/i, label: "với những ưu điểm vượt trội" },
  { regex: /trải\s*nghiệm\s*đỉnh\s*cao/i, label: "trải nghiệm đỉnh cao" },
  { regex: /nâng\s*tầm\s*cuộc\s*sống/i, label: "nâng tầm cuộc sống" },
  { regex: /một\s*cách\s*hoàn\s*hảo/i, label: "một cách hoàn hảo" },
  { regex: /đột\s*phá\s*vượt\s*bậc/i, label: "đột phá vượt bậc" },
  { regex: /hãy\s*để\s*chúng\s*tôi\s*đồng\s*hành/i, label: "hãy để chúng tôi đồng hành" },
];

export interface QaCheckResult {
  passed: boolean;
  googleAdsSafe: boolean;
  violations: string[];
}

/**
 * Allows the owner-confirmed "Cloud trọn đời" phrase strictly for the gifted Camera
 * while still blocking all other unauthorized "trọn đời" claims.
 */
export function hasUnauthorizedLifetimeClaim(text: string): boolean {
  const stripped = text.replace(
    /(?:miễn\s*phí\s+)?cloud\s+trọn\s*đời(?:\s+(?:cho\s+camera\s+được\s+tặng|xem\s+lại\s+video\s+chuyển\s+động|7\s*ngày\s+chuyển\s+động|để\s+xem\s+lại\s+video\s+chuyển\s+động))?/gi,
    ""
  );
  return /trọn\s*đời/i.test(stripped);
}

/**
 * QA & Safety Gate: kiểm tra nội dung văn bản hoặc bài viết trước khi duyệt xuất bản
 */
export function runQaSafetyCheck(input: {
  title?: string;
  description?: string;
  contentHtml?: string;
}): QaCheckResult {
  const combined = [input.title || "", input.description || "", input.contentHtml || ""].join("\n");
  const violations: string[] = [];
  let googleAdsSafe = true;

  for (const pattern of PROHIBITED_ADS_PATTERNS) {
    if (pattern.test(combined)) {
      googleAdsSafe = false;
      violations.push(`Vi phạm chính sách Google Ads: chứa cụm từ cấm (${pattern.source}).`);
    }
  }

  if (hasUnauthorizedLifetimeClaim(combined)) {
    googleAdsSafe = false;
    violations.push("Vi phạm chính sách Google Ads: chứa cam kết 'trọn đời' ngoài phạm vi Cloud cho Camera được tặng.");
  }

  if (/hotro@lapmangfpt-sieutoc\.vn|118\s*Đường\s*30\/4/i.test(combined)) {
    violations.push("Phát hiện thông tin liên hệ cũ (email hoặc địa chỉ sai quy chuẩn cố định).");
  }

  if (input.contentHtml) {
    const aiSlopHits = AI_SLOP_PATTERNS.filter((p) => p.regex.test(combined)).map((p) => p.label);
    if (aiSlopHits.length > 0) {
      violations.push(`Phát hiện văn phong AI rập khuôn (${aiSlopHits.join(", ")}).`);
    }
  }

  return {
    passed: violations.length === 0,
    googleAdsSafe,
    violations,
  };
}

export interface PrePublishGateResult {
  passed: boolean;
  shouldSaveAsDraftOnly: boolean;
  checks: {
    searchIntent: { passed: boolean; note: string };
    duplicateTopic: { passed: boolean; note: string };
    internalLinkRelevance: { passed: boolean; note: string };
    metadata: { passed: boolean; note: string };
    googleAdsCompliance: { passed: boolean; note: string };
    contentQuality: { passed: boolean; note: string };
  };
  violations: string[];
  warnings: string[];
}

function normalizeTokens(s: string): Set<string> {
  const stop = new Set(["fpt", "la", "va", "cua", "cho", "tai", "voi", "nhung", "cac", "mot", "huong", "dan", "cach", "lap", "mang"]);
  return new Set(
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !stop.has(t))
  );
}

/**
 * 6-stage Pre-Publish Content Gate (SEO 3.3D): prevents duplicate intent, forced/irrelevant links,
 * doubled brand suffixes, broken sanitize artifacts, policy violations, and unstructured drafts.
 */
export function runPrePublishContentGate(input: {
  title: string;
  excerpt: string;
  contentHtml: string;
  keyword: string;
  existingTitles?: string[];
  brandName?: string;
}): PrePublishGateResult {
  const title = (input.title || "").trim();
  const excerpt = (input.excerpt || "").trim();
  const html = input.contentHtml || "";
  const kw = (input.keyword || "").toLowerCase();
  const brand = input.brandName || "Lắp Mạng FPT Siêu Tốc";
  const violations: string[] = [];
  const warnings: string[] = [];

  // 1. Search Intent Validation
  const isTvOrEplTopic = /ngoại hạng|premier league|bóng đá|truyền hình|fpt play|v\.?vip|smart tv|play box/i.test(`${title} ${kw}`);
  const isCameraTopic = /camera|cloud|giám sát|an ninh/i.test(`${title} ${kw}`);
  const intentOk = title.length >= 15 && kw.length >= 3;
  const searchIntentNote = intentOk ? "Khớp chủ đề/từ khóa đầu vào." : "Thiếu từ khóa mục tiêu hoặc tiêu đề quá ngắn.";
  if (!intentOk) violations.push(`Search Intent: ${searchIntentNote}`);

  // 2. Duplicate Topic Detection (Jaccard overlap + ward-swap warning)
  let dupPassed = true;
  let dupNote = "Không trùng chủ đề với bài đã có.";
  const curTokens = normalizeTokens(title);
  for (const prev of input.existingTitles || []) {
    if (prev.trim().toLowerCase() === title.toLowerCase()) {
      dupPassed = false;
      dupNote = `Trùng tiêu đề tuyệt đối với bài đã có: "${prev}"`;
      break;
    }
    const prevTokens = normalizeTokens(prev);
    if (curTokens.size >= 3 && prevTokens.size >= 3) {
      let inter = 0;
      Array.from(curTokens).forEach((t) => {
        if (prevTokens.has(t)) inter++;
      });
      const union = curTokens.size + prevTokens.size - inter;
      const jaccard = union > 0 ? inter / union : 0;
      if (jaccard >= 0.72) {
        dupPassed = false;
        dupNote = `Chồng lấn chủ đề quá cao (${Math.round(jaccard * 100)}%) với "${prev}"`;
        break;
      }
      if (jaccard >= 0.55) {
        warnings.push(`Cần rà soát cannibalization (${Math.round(jaccard * 100)}%) với "${prev}".`);
      }
    }
  }
  if (!dupPassed) violations.push(`Duplicate Topic: ${dupNote}`);

  // 3. Internal Link Relevance
  const links: { href: string; anchor: string }[] = [];
  const linkRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let lm: RegExpExecArray | null;
  while ((lm = linkRe.exec(html)) !== null) {
    links.push({
      href: (lm[1] || "").trim().split("#")[0].split("?")[0],
      anchor: (lm[2] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().toLowerCase(),
    });
  }
  let linkPassed = true;
  const linkIssues: string[] = [];
  if (links.some((l) => l.href === "/combo-ngoai-hang-anh") && !isTvOrEplTopic) {
    linkPassed = false;
    linkIssues.push("Chèn /combo-ngoai-hang-anh trong bài không liên quan truyền hình/bóng đá.");
  }
  const lapMangExact = links.filter((l) => l.href === "/lap-mang-fpt" && l.anchor === "lắp mạng fpt").length;
  if (lapMangExact >= 2) {
    warnings.push("Lặp exact-match anchor 'lắp mạng fpt' nhiều lần trong cùng bài.");
  }
  if (isCameraTopic && links.length > 0 && !links.some((l) => l.href === "/camera-fpt")) {
    warnings.push("Bài Camera nên liên kết về /camera-fpt thay vì chỉ trang Internet chung.");
  }
  if (links.some((l) => l.href.startsWith("/tin-tuc/") && l.href.includes("lap-mang-fpt-soc-trang") && !l.href.includes("bang-gia"))) {
    linkPassed = false;
    linkIssues.push("Trỏ tới URL cũ đã redirect 301 (/tin-tuc/lap-mang-fpt-soc-trang).");
  }
  if (!linkPassed) violations.push(...linkIssues.map((x) => `Internal Link: ${x}`));

  // 4. Metadata Validation
  let metaPassed = true;
  const metaIssues: string[] = [];
  const brandCount = title.toLowerCase().split(brand.toLowerCase()).length - 1;
  if (brandCount >= 1) {
    metaPassed = false;
    metaIssues.push(`Tiêu đề gốc đã chứa tên thương hiệu "${brand}" (sẽ bị layout.tsx lặp đôi).`);
  }
  if (/chăm\s*sóc\s*đường\s*truyền\s*qua\s*tổng\s*đài\s*1900\s*6600\s*mạng/i.test(title)) {
    metaPassed = false;
    metaIssues.push("Phát hiện tiêu đề gãy chữ do regex thay thế tự động.");
  }
  if (!excerpt || excerpt.length < 70) {
    warnings.push("Meta description/excerpt ngắn (< 70 ký tự).");
  }
  if (!metaPassed) violations.push(...metaIssues.map((x) => `Metadata: ${x}`));

  // 5. Google Ads Content Compliance
  const safety = runQaSafetyCheck({ title, description: excerpt, contentHtml: html });
  if (!safety.passed) violations.push(...safety.violations);

  // 6. Content Quality Review (structure & grounding, NOT word count alone)
  const hasH2 = /<h2\b/i.test(html);
  const hasBody = /<(p|ul|ol|table)\b/i.test(html);
  const qualityOk = hasH2 && hasBody;
  const qualityNote = qualityOk
    ? "Có cấu trúc heading H2 và nội dung rõ ràng."
    : "Thiếu cấu trúc mục <h2> hoặc nội dung <p>/<ul>/<table>.";
  if (!qualityOk) violations.push(`Content Quality: ${qualityNote}`);

  return {
    passed: violations.length === 0,
    shouldSaveAsDraftOnly: violations.length > 0,
    checks: {
      searchIntent: { passed: intentOk, note: searchIntentNote },
      duplicateTopic: { passed: dupPassed, note: dupNote },
      internalLinkRelevance: { passed: linkPassed, note: linkIssues.join(" ") || "Liên kết nội bộ phù hợp ngữ cảnh." },
      metadata: { passed: metaPassed, note: metaIssues.join(" ") || "Metadata sạch, không lặp thương hiệu." },
      googleAdsCompliance: { passed: safety.passed, note: safety.violations.join(" ") || "Đạt kiểm tra chính sách Google Ads." },
      contentQuality: { passed: qualityOk, note: qualityNote },
    },
    violations,
    warnings,
  };
}

function extractTagContent(html: string, regex: RegExp): string {
  const m = html.match(regex);
  return m?.[1]?.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() || "";
}

export async function auditSingleRoute(
  origin: string,
  routeInfo: { route: string; name: string }
): Promise<PageAuditResult> {
  const url = `${origin.replace(/\/$/, "")}${routeInfo.route}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "FPT-SEO-Auditor/1.0" },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });

    const html = await res.text();
    const title = extractTagContent(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
    const description = extractTagContent(
      html,
      /<meta[^>]+name=["']description["'][^>]+content=["']([\s\S]*?)["'][^>]*>/i
    ) ||
      extractTagContent(
        html,
        /<meta[^>]+content=["']([\s\S]*?)["'][^>]+name=["']description["'][^>]*>/i
      );

    const h1Matches = html.match(/<h1[\s>]/gi) || [];
    const h1Count = h1Matches.length;

    const imgTags = html.match(/<img\b[^>]*>/gi) || [];
    let imagesWithoutAlt = 0;
    for (const img of imgTags) {
      if (!/\balt=/i.test(img)) {
        imagesWithoutAlt++;
      }
    }

    const hasOgTags = /property=["']og:title["']/i.test(html);
    const canonical = (html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/i)?.[0] || "")
      .match(/\bhref=["']([^"']+)["']/i)?.[1];
    const hasCanonical = Boolean(canonical);
    const noindex = /\bnoindex\b/i.test(res.headers.get("x-robots-tag") || "") ||
      /<meta\b(?=[^>]*\bname=["'](?:robots|googlebot)["'])(?=[^>]*\bcontent=["'][^"']*\bnoindex\b)[^>]*>/i.test(html);


    let googleAdsSafe = true;
    const issues: string[] = [];
    let score = 100;

    if (!res.ok) issues.push(`HTTP ${res.status}.`);
    if (res.redirected) issues.push(`URL chuyển hướng đến ${res.url}.`);
    if (!canonical) {
      score -= 15;
      issues.push("Thiếu canonical.");
    } else {
      const expected = new URL(routeInfo.route, origin);
      const target = URL.canParse(canonical, expected) ? new URL(canonical, expected) : null;
      // A local preview can declare the production host as its canonical.
      if (!target || target.pathname !== expected.pathname || target.search || target.hash ||
          ![expected.origin, "https://gofpt.vn"].includes(target.origin)) {
        score -= 15;
        issues.push("Canonical trỏ sang URL khác.");
      }
    }
    if (noindex) {
      score -= 25;
      issues.push("Trang trong sitemap có chỉ thị noindex.");
    }
    if (routeInfo.route.startsWith("/tin-tuc/") &&
        !/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[^<]*"@type"\s*:\s*(?:"NewsArticle"|\[[^\]]*"NewsArticle")/i.test(html)) {
      score -= 10;
      issues.push("Thiếu schema NewsArticle.");
    }

    if (!title) {
      score -= 25;
      issues.push("Thiếu thẻ <title>.");
    } else if (title.length < 25 || title.length > 75) {
      score -= 10;
      issues.push(`Độ dài Title (${title.length} ký tự) chưa tối ưu (nên 30–65 ký tự).`);
    }

    if (!description) {
      score -= 25;
      issues.push("Thiếu thẻ Meta Description.");
    } else if (description.length < 80 || description.length > 175) {
      score -= 10;
      issues.push(`Độ dài Description (${description.length} ký tự) chưa tối ưu (nên 100–165 ký tự).`);
    }

    if (h1Count === 0) {
      score -= 15;
      issues.push("Thiếu thẻ tiêu đề chính <h1>.");
    } else if (h1Count > 1) {
      score -= 8;
      issues.push(`Có ${h1Count} thẻ <h1> (nên chỉ có 1 thẻ <h1> mỗi trang).`);
    }

    if (imagesWithoutAlt > 0) {
      score -= Math.min(15, imagesWithoutAlt * 5);
      issues.push(`Có ${imagesWithoutAlt} hình ảnh thiếu thuộc tính alt.`);
    }

    if (!hasOgTags) {
      score -= 5;
      issues.push("Thiếu thẻ OpenGraph (og:title) cho chia sẻ mạng xã hội.");
    }

    for (const pattern of PROHIBITED_ADS_PATTERNS) {
      if (pattern.test(html)) {
        googleAdsSafe = false;
        score -= 15;
        issues.push(`Phát hiện cụm từ có nguy cơ vi phạm Google Ads (${pattern.source}).`);
      }
    }
    if (hasUnauthorizedLifetimeClaim(html)) {
      googleAdsSafe = false;
      score -= 15;
      issues.push("Phát hiện cam kết 'trọn đời' ngoài phạm vi Cloud cho Camera được tặng.");
    }

    const internalLinks = new Set<string>();
    const pageOrigin = new URL(url).origin;
    for (const match of Array.from(html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi))) {
      if (!URL.canParse(match[1], url)) continue;
      const link = new URL(match[1], url);
      if ([pageOrigin, "https://gofpt.vn"].includes(link.origin) &&
          link.pathname !== routeInfo.route && !link.search) internalLinks.add(link.pathname);
    }

    return {
      route: routeInfo.route,
      name: routeInfo.name,
      status: res.status,
      score: res.ok && !res.redirected ? Math.max(0, score) : 0,
      title,
      titleLength: title.length,
      description,
      descriptionLength: description.length,
      h1Count,
      imagesWithoutAlt,
      hasOgTags,
      hasCanonical,
      googleAdsSafe,
      internalLinks: Array.from(internalLinks),
      issues,
    };
  } catch (err) {
    return {
      route: routeInfo.route,
      name: routeInfo.name,
      status: 0,
      score: 0,
      title: "",
      titleLength: 0,
      description: "",
      descriptionLength: 0,
      h1Count: 0,
      imagesWithoutAlt: 0,
      hasOgTags: false,
      hasCanonical: false,
      googleAdsSafe: false,
      issues: [err instanceof Error ? err.message : "Không thể kiểm tra trang này."],
    };
  }
}
