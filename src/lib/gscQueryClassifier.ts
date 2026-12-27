import type { GscQueryRow } from "./seoStorage";

export type GscQueryCategory =
  | "lead"
  | "product_research"
  | "support"
  | "brand"
  | "technical"
  | "unclassified";

export type GscQueryFilterMode = "business" | "all" | GscQueryCategory;

export interface GscQueryClassification {
  category: GscQueryCategory;
  label: string;
  isTechnical: boolean;
  isBusiness: boolean;
  signals: string[];
}

export interface GscClassifiedQueryRow extends GscQueryRow {
  classification: GscQueryClassification;
}

export interface GscQueryGroupStats {
  queryCount: number;
  clicks: number;
  impressions: number;
  ctr: number;
  avgPosition: number | null;
}

export interface GscQueryBreakdown {
  totalReturnedQueries: number;
  business: GscQueryGroupStats;
  technical: GscQueryGroupStats;
  byCategory: Record<GscQueryCategory, number>;
}

export const GSC_QUERY_CATEGORY_META: Record<
  GscQueryCategory,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
  }
> = {
  lead: {
    label: "Khách hàng tiềm năng",
    shortLabel: "Tiềm năng",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  product_research: {
    label: "Tìm hiểu sản phẩm",
    shortLabel: "Tìm hiểu SP",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  support: {
    label: "Hỗ trợ kỹ thuật",
    shortLabel: "Hỗ trợ KT",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  brand: {
    label: "Thương hiệu",
    shortLabel: "Thương hiệu",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
  },
  technical: {
    label: "Truy vấn kỹ thuật",
    shortLabel: "Kỹ thuật",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  unclassified: {
    label: "Chưa phân loại",
    shortLabel: "Chưa phân loại",
    badgeClass: "bg-slate-50 text-slate-600 border-slate-200",
  },
};

function normalizeVietnamese(input: string): string {
  return String(input || "")
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[-–—]+/g, " ")
    .replace(/\s+/g, " ");
}

/**
 * Nhận diện các dấu hiệu truy vấn kỹ thuật (toán tử tìm kiếm, chuỗi loại trừ nhiều domain, URL).
 * Lưu ý: Không mặc định kết luận mọi truy vấn kỹ thuật là bot — có thể đến từ thao tác
 * kiểm tra SERP/SEO của quản trị viên, đối thủ hoặc công cụ kiểm thử.
 */
export function detectTechnicalQuerySignals(rawQuery: string): string[] {
  const q = String(rawQuery || "").trim();
  if (!q) return [];

  const signals: string[] = [];

  if (/(?:^|[\s("'])-site:\S*/i.test(q)) {
    signals.push("Toán tử -site:");
  }
  if (/(?:^|[\s("'])site:\S*/i.test(q)) {
    signals.push("Toán tử site:");
  }
  if (/(?:^|[\s("'])(?:-?inurl|allinurl):\S*/i.test(q)) {
    signals.push("Toán tử inurl:");
  }
  if (/(?:^|[\s("'])(?:-?intitle|allintitle):\S*/i.test(q)) {
    signals.push("Toán tử intitle:");
  }
  if (
    /(?:^|[\s("'])(?:-?(?:intext|allintext|filetype|ext|cache|related|info|link|inanchor|allinanchor)):\S*/i.test(
      q
    ) ||
    /\bAROUND\(\d+\)/i.test(q)
  ) {
    signals.push("Toán tử tìm kiếm nâng cao");
  }

  // Đếm các mục loại trừ domain: -site:example.com hoặc -example.com / -sub.example.vn
  const excludedSiteMatches = q.match(/(?:^|[\s("'])-site:[^\s)"']+/gi) || [];
  const excludedDomainMatches =
    q.match(/(?:^|[\s("'])-(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?=$|[\s)"'/])/gi) || [];
  const totalDomainExclusions = excludedSiteMatches.length + excludedDomainMatches.length;

  if (totalDomainExclusions >= 2) {
    signals.push(`Chuỗi loại trừ nhiều domain (${totalDomainExclusions})`);
  } else if (excludedDomainMatches.length === 1) {
    signals.push("Loại trừ domain");
  }

  // Chuỗi nhiều toán tử loại trừ liên tiếp (vd: -abc -def -ghi), không tính dấu gạch nối giữa từ (wi-fi, f-game)
  const negativeTokens = q.match(/(?:^|\s)-[a-z0-9._:/-]+/gi) || [];
  if (negativeTokens.length >= 3 && !signals.some((s) => s.startsWith("Chuỗi loại trừ"))) {
    signals.push(`Chuỗi loại trừ nhiều điều kiện (${negativeTokens.length})`);
  }

  if (/https?:\/\/\S+/i.test(q)) {
    signals.push("Truy vấn dạng URL");
  }

  return signals;
}

export function isTechnicalGscQuery(query: string): boolean {
  return detectTechnicalQuerySignals(query).length > 0;
}

const SUPPORT_PATTERNS: RegExp[] = [
  /\b(doi mat khau|doi pass|doi ten wi ?fi|reset modem|khoi dong lai modem|cau hinh modem|mo port|nat port|doi kenh wi ?fi|kich song)\b/,
  /\b(mat mang|mat ket noi|rot mang|khong vao duoc|loi mang|den do|den pon|den los|sua mang|bao hong|bao loi|xu ly su co|khac phuc su co|ho tro ky thuat|bao tri)\b/,
  /\b(1900 ?6600|hi fpt|tong dai bao hong|cskh|cham soc khach hang|thanh toan cuoc|dong tien mang|tra cuu hop dong|chuyen dia diem|tam ngung|huy hop dong|gia han|kiem tra toc do|speedtest)\b/,
  /\b(mang cham|wi ?fi cham|wi ?fi yeu|giat lag|ping cao)\b/,
];

const LEAD_PATTERNS: RegExp[] = [
  /\b(lap mang|lap dat|lap wi ?fi|lap internet|lap camera|keo mang|keo cap|dang ky|hoa mang|mua camera|dat lich|tu van lap)\b/,
  /\b(bang gia|gia cuoc|bao gia|gia lap|bao nhieu tien|khuyen mai|uu dai|tra truoc|mien phi lap|195k|220k|195\.?000|220\.?000)\b/,
  /\b(combo ngoai hang anh|combo giga|combo sky|combo meta|goi sky|goi giga|goi meta|goi f ?game|goi cuoc|goi internet|goi mang|goi wi ?fi)\b/,
];

const LOCAL_AREA_RE =
  /\b(can tho|ninh kieu|cai rang|binh thuy|o mon|thot not|phong dien|co do|thoi lai|vinh thanh|soc trang|vinh chau|nga nam|ke sach|hau giang|vi thanh|nga bay|long my|phung hiep|hung phu|cai khe|tan an|an binh|long tuyen)\b/;

const SERVICE_RE = /\b(mang|wi ?fi|internet|camera|cap quang|truyen hinh|combo)\b/;

const PRODUCT_RESEARCH_PATTERNS: RegExp[] = [
  /\b(wi ?fi 6|wifi6|camera fpt|camera ai|play 4|iq 4s|cloud camera|luu tru cloud|fpt play|truyen hinh fpt|ngoai hang anh|premier league|epl|fpt play box|smart tv|xem bong da)\b/,
  /\b(so sanh|danh gia|review|co tot khong|co nen|toc do|bang thong|modem|cap quang|quy trinh|thu tuc|la gi|nhu the nao|thong so|tinh nang|dat modem|quan cafe|nha tro|nha nhieu tang|chung cu)\b/,
];

const BRAND_PATTERNS: RegExp[] = [
  /\b(gofpt|gofpt\.vn|fpt sieu toc|phucnt51|0878 ?800 ?400|0878800400|phan van tri)\b/,
  /\b(fpt telecom|fpt can tho|fpt soc trang|fpt hau giang|dai ly fpt|van phong fpt|chi nhanh fpt|fpt)\b/,
];

export function classifyGscQuery(rawQuery: string): GscQueryClassification {
  const technicalSignals = detectTechnicalQuerySignals(rawQuery);
  if (technicalSignals.length > 0) {
    return {
      category: "technical",
      label: GSC_QUERY_CATEGORY_META.technical.label,
      isTechnical: true,
      isBusiness: false,
      signals: technicalSignals,
    };
  }

  const norm = normalizeVietnamese(rawQuery);
  if (!norm) {
    return {
      category: "unclassified",
      label: GSC_QUERY_CATEGORY_META.unclassified.label,
      isTechnical: false,
      isBusiness: true,
      signals: [],
    };
  }

  if (SUPPORT_PATTERNS.some((re) => re.test(norm))) {
    return {
      category: "support",
      label: GSC_QUERY_CATEGORY_META.support.label,
      isTechnical: false,
      isBusiness: true,
      signals: [],
    };
  }

  if (
    LEAD_PATTERNS.some((re) => re.test(norm)) ||
    (LOCAL_AREA_RE.test(norm) && SERVICE_RE.test(norm))
  ) {
    return {
      category: "lead",
      label: GSC_QUERY_CATEGORY_META.lead.label,
      isTechnical: false,
      isBusiness: true,
      signals: [],
    };
  }

  if (PRODUCT_RESEARCH_PATTERNS.some((re) => re.test(norm))) {
    return {
      category: "product_research",
      label: GSC_QUERY_CATEGORY_META.product_research.label,
      isTechnical: false,
      isBusiness: true,
      signals: [],
    };
  }

  if (BRAND_PATTERNS.some((re) => re.test(norm))) {
    return {
      category: "brand",
      label: GSC_QUERY_CATEGORY_META.brand.label,
      isTechnical: false,
      isBusiness: true,
      signals: [],
    };
  }

  return {
    category: "unclassified",
    label: GSC_QUERY_CATEGORY_META.unclassified.label,
    isTechnical: false,
    isBusiness: true,
    signals: [],
  };
}

function summarizeGroup(rows: GscQueryRow[]): GscQueryGroupStats {
  const queryCount = rows.length;
  let clicks = 0;
  let impressions = 0;
  let weightedPosSum = 0;
  let fallbackPosSum = 0;
  let fallbackPosCount = 0;

  for (const r of rows) {
    const c = Number(r.clicks) || 0;
    const imp = Number(r.impressions) || 0;
    const pos = Number(r.position) || 0;
    clicks += c;
    impressions += imp;
    if (imp > 0 && pos > 0) {
      weightedPosSum += pos * imp;
    }
    if (pos > 0) {
      fallbackPosSum += pos;
      fallbackPosCount++;
    }
  }

  const ctr = impressions > 0 ? Math.round((clicks / impressions) * 1000) / 10 : 0;
  const avgPosition =
    impressions > 0 && weightedPosSum > 0
      ? Math.round((weightedPosSum / impressions) * 10) / 10
      : fallbackPosCount > 0
      ? Math.round((fallbackPosSum / fallbackPosCount) * 10) / 10
      : null;

  return {
    queryCount,
    clicks,
    impressions,
    ctr,
    avgPosition,
  };
}

export function classifyAndSummarizeGscQueries(rows: GscQueryRow[]): {
  classifiedRows: GscClassifiedQueryRow[];
  breakdown: GscQueryBreakdown;
} {
  const byCategory: Record<GscQueryCategory, number> = {
    lead: 0,
    product_research: 0,
    support: 0,
    brand: 0,
    technical: 0,
    unclassified: 0,
  };

  const businessRows: GscQueryRow[] = [];
  const technicalRows: GscQueryRow[] = [];

  const classifiedRows: GscClassifiedQueryRow[] = rows.map((row) => {
    const classification = classifyGscQuery(row.query);
    byCategory[classification.category]++;
    if (classification.isTechnical) {
      technicalRows.push(row);
    } else {
      businessRows.push(row);
    }
    return {
      ...row,
      classification,
    };
  });

  return {
    classifiedRows,
    breakdown: {
      totalReturnedQueries: rows.length,
      business: summarizeGroup(businessRows),
      technical: summarizeGroup(technicalRows),
      byCategory,
    },
  };
}
