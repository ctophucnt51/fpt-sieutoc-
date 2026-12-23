import type { SeoInventoryItem } from "./seoMemory";

export const statusLabels = {
  indexed: "Đã lập chỉ mục",
  excluded: "Bị loại trừ",
  invalid: "Lỗi lập chỉ mục",
  unknown: "Chưa xác định",
  unchecked: "Chưa có kết quả",
};

export const detailedStatusLabels = {
  indexed: "Đã lập chỉ mục",
  discovered_not_indexed: "Đã phát hiện nhưng chưa lập chỉ mục",
  crawled_not_indexed: "Đã thu thập nhưng chưa lập chỉ mục",
  excluded: "Bị loại trừ",
  technical_error: "Lỗi kỹ thuật",
  lost: "Mất chỉ mục",
  unchecked: "Chưa kiểm tra",
  stale: "Dữ liệu quá hạn",
  api_error: "Lỗi kết nối API",
};

export type DetailedIndexState = keyof typeof detailedStatusLabels;

export function indexStatus(verdict?: string): keyof typeof statusLabels {
  switch (verdict) {
    case undefined: return "unchecked";
    case "PASS": return "indexed";
    case "NEUTRAL": return "excluded";
    case "FAIL": return "invalid";
    default: return "unknown";
  }
}

export function indexTime(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(value));
}

export function detailedIndexState(item: SeoInventoryItem, now = Date.now()): DetailedIndexState {
  const g = item.googleIndex;
  const status = indexStatus(g?.verdict);
  const lost = Boolean(g && (g.lastIndexedAt || g.previousVerdict === "PASS") && (status === "excluded" || status === "invalid"));

  if (item.googleIndexError && !g) return "api_error";
  if (lost) return "lost";
  if (!g) return "unchecked";
  if (item.googleIndexError) return "api_error";

  const stale = !Number.isFinite(Date.parse(g.checkedAt)) || now - Date.parse(g.checkedAt) >= 7 * 86400000;
  if (g.robotsTxtState === "DISALLOWED" || g.indexingState?.startsWith("BLOCKED")) return "excluded";
  if (g.pageFetchState && !["SUCCESSFUL", "PAGE_FETCH_STATE_UNSPECIFIED"].includes(g.pageFetchState)) {
    return "technical_error";
  }
  if (status === "invalid") return "technical_error";
  if (status === "indexed") return stale ? "stale" : "indexed";
  if (status === "excluded") {
    if (g.googleCanonical && g.googleCanonical.replace(/\/$/, "") !== item.url.replace(/\/$/, "")) {
      return "excluded";
    }
    const cov = (g.coverage || "").toLowerCase();
    if (cov.includes("đã thu thập") || cov.includes("crawled")) return "crawled_not_indexed";
    if (cov.includes("đã phát hiện") || cov.includes("discovered")) return "discovered_not_indexed";
    return g.lastCrawlAt ? "crawled_not_indexed" : "discovered_not_indexed";
  }
  return stale ? "stale" : "unchecked";
}

function recommendation(item: SeoInventoryItem) {
  const g = item.googleIndex;
  if (item.googleIndexError) return "Kiểm tra kết nối hoặc hạn mức rồi thử lại. Kết quả cũ được giữ nguyên.";
  if (!g) return "Kiểm tra URL với Search Console để lấy kết quả đầu tiên.";
  if (g.robotsTxtState === "DISALLOWED") return "Kiểm tra quy tắc robots.txt đang chặn Googlebot.";
  if (g.indexingState?.startsWith("BLOCKED")) return "Kiểm tra noindex trong HTML và X-Robots-Tag nếu muốn trang xuất hiện trên Google.";
  if (g.pageFetchState && !["SUCCESSFUL", "PAGE_FETCH_STATE_UNSPECIFIED"].includes(g.pageFetchState))
    return "Kiểm tra mã HTTP, chuyển hướng và khả năng Googlebot tải trang.";
  if (g.googleCanonical && g.googleCanonical.replace(/\/$/, "") !== item.url.replace(/\/$/, ""))
    return "Google chọn URL khác. Đối chiếu nội dung trùng, canonical và liên kết nội bộ.";
  if (g.verdict === "PASS") return "Theo dõi lượt hiển thị, CTR và từ khóa dẫn đến trang.";
  if (g.verdict === "NEUTRAL") return g.lastCrawlAt
    ? "Xem lý do loại trừ. Nếu cần giữ trang, rà nội dung trùng và liên kết nội bộ."
    : "Kiểm tra liên kết từ trang liên quan và khả năng Google phát hiện URL.";
  return "Xem chi tiết trong công cụ Kiểm tra URL của Search Console.";
}

export function indexRow(item: SeoInventoryItem, now: number) {
  const g = item.googleIndex;
  const status = indexStatus(g?.verdict);
  const detailedState = detailedIndexState(item, now);
  const stale = !!g && (!Number.isFinite(Date.parse(g.checkedAt)) || now - Date.parse(g.checkedAt) >= 7 * 86400000);
  const lost = (!!g?.lastIndexedAt || g?.previousVerdict === "PASS") && (status === "excluded" || status === "invalid");
  const priority = lost ? 0 : item.googleIndexError ? 1 : { invalid: 2, excluded: 3, unknown: 4, unchecked: 5, indexed: stale ? 6 : 7 }[status];
  return { item, status, detailedState, priority, stale, lost, tip: recommendation(item) };
}

export function indexCsv(rows: ReturnType<typeof indexRow>[]) {
  const cell = (raw = "") => {
    const value = /^[\s\uFEFF]*[=+@-]/.test(raw) ? "'" + raw : raw;
    return '"' + value.replace(/"/g, '""') + '"';
  };
  return "\uFEFF" + [
    ["URL","Tiêu đề","Kết quả gần nhất","Phân loại chi tiết","Verdict","Lý do Google","Kiểm tra (VN)","Google thu thập (VN)","Canonical Google","Canonical khai báo","Robots","Cho phép lập chỉ mục","Tải trang","Lần cuối đã lập chỉ mục (VN)","Verdict trước","Đổi lúc (VN)","Lỗi kiểm tra","Lỗi lúc (VN)","Đề xuất"],
    ...rows.map(({ item, status, detailedState, tip }) => {
      const g = item.googleIndex;
      return [item.url,item.title,statusLabels[status],detailedStatusLabels[detailedState],g?.verdict,g?.coverage,indexTime(g?.checkedAt),
        indexTime(g?.lastCrawlAt),g?.googleCanonical,g?.userCanonical,g?.robotsTxtState,g?.indexingState,
        g?.pageFetchState,indexTime(g?.lastIndexedAt || (status === "indexed" ? g?.checkedAt : undefined)),g?.previousVerdict,indexTime(g?.changedAt),item.googleIndexError?.message,
        indexTime(item.googleIndexError?.at),tip];
    }),
  ].map(row => row.map(cell).join(",")).join("\r\n");
}
