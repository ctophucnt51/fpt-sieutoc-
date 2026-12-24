import type { Metadata } from "next";
import { siteConfig } from "../config/siteConfig";
import { getSeoConfig, type PageMetaOverride } from "./seoStorage";
import { runQaSafetyCheck } from "./seoAuditor";

const defaults: Record<string, Metadata> = {
  "/": {
    alternates: {
      canonical: "/",
    },
  },
  "/lap-mang-fpt": {
    title: "Đăng Ký Lắp Mạng FPT Gia Đình & Phòng Trọ",
    description:
      "Hướng dẫn đăng ký lắp mạng Internet FPT Wi-Fi 6 theo số người dùng và loại nhà ở, gói từ 195.000đ/tháng (đã gồm 10% VAT). Thủ tục CCCD gọn, khảo sát hạ tầng 0đ.",
    alternates: {
      canonical: "/lap-mang-fpt",
    },
  },
  "/fpt-can-tho": {
    title: "Lắp Mạng FPT Cần Thơ Wi-Fi 6 Từ 195K",
    description:
      "Đăng ký lắp mạng FPT Cần Thơ gói SKY 195K & Combo GIGA 220K (gồm VAT), Modem Wi-Fi 6, tặng 1 Camera AI không cần trả trước. Khảo sát 0đ Ninh Kiều, Cái Răng.",
    alternates: {
      canonical: "/fpt-can-tho",
    },
  },
  "/fpt-soc-trang": {
    title: "Lắp Mạng FPT Sóc Trăng Wi-Fi 6 Từ 195K",
    description:
      "Đăng ký lắp mạng FPT Sóc Trăng gói SKY 195K & Combo GIGA 220K (gồm VAT), Modem Wi-Fi 6, tặng 1 Camera AI không cần trả trước. Khảo sát 0đ toàn khu vực.",
    alternates: {
      canonical: "/fpt-soc-trang",
    },
  },
  "/fpt-hau-giang": {
    title: "Lắp Mạng FPT Hậu Giang Wi-Fi 6 Từ 195K",
    description:
      "Đăng ký lắp mạng FPT Hậu Giang gói SKY 195K & Combo GIGA 220K (gồm VAT), Modem Wi-Fi 6, tặng 1 Camera AI không cần trả trước. Khảo sát 0đ Vị Thanh, Ngã Bảy.",
    alternates: {
      canonical: "/fpt-hau-giang",
    },
  },
  "/camera-fpt": {
    title: "FPT Camera AI Play 4, IQ 4S & Cloud 35K",
    description:
      "FPT Camera AI Play 4 & IQ 4S: tặng 1 Camera kèm lắp đặt & Cloud 7 ngày cho gói SKY 195K, Combo GIGA 220K (không cần trả trước); mua thêm 400K, Cloud từ 35K/tháng.",
    alternates: {
      canonical: "/camera-fpt",
    },
  },
  "/combo-ngoai-hang-anh": {
    title: "Combo Internet FPT & Ngoại Hạng Anh",
    description:
      "Combo GIGA 220K/tháng (gồm VAT): Internet Wi-Fi 6 300 Mbps + Ngoại Hạng Anh FPT Play, tặng 1 Camera FPT AI (Play 4/IQ 4S), không trả trước, miễn phí lắp đặt.",
    alternates: {
      canonical: "/combo-ngoai-hang-anh",
    },
  },
  "/bang-gia": {
    title: "Bảng Giá Internet Wi-Fi 6 & Combo FPT",
    description:
      "Tổng hợp bảng giá cước lắp mạng FPT Telecom cập nhật mới nhất: Gói Giga 300Mbps, Sky 1Gbps, Meta đối xứng, Combo Ngoại Hạng Anh 220K/tháng. Đã bao gồm VAT.",
    alternates: {
      canonical: "/bang-gia",
    },
  },
  "/truyen-hinh-fpt": {
    title: "Truyền Hình FPT Play Smart TV & Play Box",
    description:
      "Dịch vụ Truyền hình FPT Play và Combo giải trí gia đình: xem nhóm kênh truyền hình, phim bộ, thiếu nhi trên Smart TV tương thích hoặc FPT Play Box theo chính sách gói.",
    alternates: {
      canonical: "/truyen-hinh-fpt",
    },
  },
  "/wifi-6": {
    title: "Internet FPT Wi-Fi 6 Siêu Tốc Độ Trễ Thấp",
    description:
      "Internet FPT Wi-Fi 6 băng tần kép, gói SKY 195K/tháng (gồm VAT) tốc độ đến 1 Gbps, tặng 1 Camera FPT AI (Play 4/IQ 4S), không cần trả trước, miễn phí lắp đặt.",
    alternates: {
      canonical: "/wifi-6",
    },
  },
  "/khuyen-mai": {
    title: "Khuyến Mãi Lắp Mạng FPT & Tặng Camera AI",
    description:
      "Ưu đãi lắp mạng FPT mới nhất: gói SKY 195K & Combo GIGA 220K tặng 1 Camera FPT AI (Play 4/IQ 4S) không yêu cầu trả trước, miễn phí lắp đặt & Cloud 7 ngày.",
    alternates: {
      canonical: "/khuyen-mai",
    },
  },
  "/quy-trinh-lap-dat": {
    title: "Quy Trình & Thủ Tục Lắp Mạng FPT",
    description:
      "Hướng dẫn quy trình 4 bước đăng ký lắp mạng FPT: chỉ cần CCCD, khảo sát hạ tầng 0đ, xác nhận gói cước minh bạch (từ 195K/tháng) và hẹn lịch triển khai.",
    alternates: {
      canonical: "/quy-trinh-lap-dat",
    },
  },
  "/hoi-dap": {
    title: "Câu Hỏi Thường Gặp Lắp Mạng FPT",
    description:
      "Giải đáp toàn bộ thắc mắc về lắp đặt mạng FPT: Thủ tục nhà thuê, thời gian triển khai, chính sách bảo hành Modem Wi-Fi 6, xem Ngoại Hạng Anh trên Smart TV.",
    alternates: {
      canonical: "/hoi-dap",
    },
  },
  "/tin-tuc": {
    title: "Tin Tức & Khuyến Mãi Lắp Mạng FPT",
    description:
      "Tổng hợp tin tức Internet cáp quang FPT, công nghệ Wi-Fi 6, bảng giá gói cước, truyền hình FPT Play và giải pháp Camera FPT cập nhật mới nhất.",
    keywords: [
      "Tin tức lắp mạng FPT",
      "Internet FPT Wi-Fi 6",
      "Bảng giá gói cước FPT",
      "Truyền hình FPT Play",
      "Camera FPT",
      "Hướng dẫn Wi-Fi FPT",
    ],
    alternates: {
      canonical: "/tin-tuc",
    },
  },
};

export function supportedRoute(route: string) {
  return Object.prototype.hasOwnProperty.call(defaults, route);
}

export function validMeta(route: string, value?: Partial<PageMetaOverride>) {
  if (!supportedRoute(route) || !value || value.route !== route) return false;
  const { title, description } = value;
  return typeof title === "string" && typeof description === "string" &&
    title.trim().length >= 25 && title.length <= 75 &&
    description.trim().length >= 80 && description.length <= 175 &&
    !/[<>]/.test(title + description) && runQaSafetyCheck({ title, description }).passed;
}

export function defaultCopy(route: string) {
  const page = defaults[route];
  return {
    title: String(page?.title || siteConfig.brand.name + " | Internet Wi-Fi 6 & Truyền Hình FPT Play"),
    description: page?.description || siteConfig.brand.description,
  };
}

export function publicMetadata(route: string): Metadata {
  const base = defaults[route];
  // Never bake an installation's local overrides into the shared build.
  if (process.env.NEXT_PHASE === "phase-production-build") return base;
  const item = getSeoConfig().pageMetaOverrides[route];
  if (!validMeta(route, item)) return base;
  return { ...base, title: { absolute: item.title.trim() }, description: item.description.trim() };
}
