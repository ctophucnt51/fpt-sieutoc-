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
  /an\s*toàn\s*tuyệt\s*đối/i,
  /bảo\s*mật\s*tuyệt\s*đối/i,
  /tuyệt\s*đối\s*cam\s*kết/i,
  /bảo\s*hành\s*(?:thiết\s*bị\s*)?trọn\s*đời/i,
  /bảo\s*trì\s*trọn\s*đời/i,
  /số\s*1\s*(việt\s*nam|thị\s*trường|thế\s*giới)/i,
  /tốt\s*nhất\s*(thị\s*trường|việt\s*nam)/i,
  /giảm\s*99%/i,
  /100%\s*(không\s*giật|miễn\s*phí\s*mãi)/i,
  // Chính sách Dịch vụ hỗ trợ kỹ thuật của bên thứ ba cho người tiêu dùng
  /hỗ\s*trợ\s*kỹ\s*thuật/i,
  /bảo\s*trì\s*(?:kỹ\s*thuật|tận\s*nơi|suốt\s*quá\s*trình)/i,
  /xử\s*lý\s*sự\s*cố/i,
  /tổng\s*đài\s*kỹ\s*thuật/i,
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
