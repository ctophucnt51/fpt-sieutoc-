"use client";

import { usePathname } from "next/navigation";
import BreadcrumbTrail from "./BreadcrumbTrail";

const routeLabels: Record<string, string> = {
  "/combo-4-trong-1": "Combo FPT 4 trong 1",
  "/bang-gia": "Bảng giá cước FPT",
  "/lap-mang-fpt": "Lắp mạng FPT",
  "/wifi-6": "Wi-Fi 6",
  "/combo-ngoai-hang-anh": "Combo Ngoại Hạng Anh",
  "/camera-fpt": "Camera FPT",
  "/truyen-hinh-fpt": "Truyền hình FPT Play",
  "/khuyen-mai": "Ưu đãi",
  "/quy-trinh-lap-dat": "Quy trình lắp đặt",
  "/hoi-dap": "Hỏi đáp",
  "/tao-qr": "Tạo QR chuyển khoản",
  "/tin-tuc": "Tin tức & Cẩm nang",
  "/fpt-can-tho": "FPT Cần Thơ",
  "/fpt-hau-giang": "FPT Hậu Giang",
  "/fpt-soc-trang": "FPT Sóc Trăng",
  "/cam-on": "Cảm ơn",
  "/dieu-khoan": "Điều khoản sử dụng",
  "/chinh-sach-bao-mat": "Chính sách bảo mật",
  "/preview/kiem-tra-ha-tang": "Kiểm tra hạ tầng",
};

function formatSegment(segment: string) {
  let label = segment;
  try {
    label = decodeURIComponent(segment);
  } catch {
    // Keep the original segment if its percent encoding is malformed.
  }
  label = label.replace(/[-_]+/g, " ");
  return label.charAt(0).toLocaleUpperCase("vi") + label.slice(1);
}

export default function SiteBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname?.split("/").filter(Boolean) ?? [];
  if (!segments.length || segments[0] === "admin") return null;

  // Article pages have the resolved title and render the same trail with it.
  if (segments[0] === "tin-tuc" && segments.length === 2) return null;

  const items = segments.flatMap((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/");
    const label = routeLabels[href];
    const current = index === segments.length - 1;

    // Intermediate URL segments need not have a page of their own.
    if (!current && !label) return [];
    return [{ label: label || formatSegment(segment), href }];
  });

  return <BreadcrumbTrail items={items} />;
}
