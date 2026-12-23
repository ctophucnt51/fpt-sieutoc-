import { NextConfig } from "next";

// Duplicate/thin article URLs permanently redirected (301) to stronger canonical pages.
// Also imported by src/app/sitemap.ts so redirected URLs never appear in sitemap.xml.
export const DUPLICATE_ARTICLE_REDIRECTS: { source: string; destination: string }[] = [
  {
    source: "/tin-tuc/lap-mang-fpt-phuong-vi-thanh",
    destination: "/tin-tuc/lap-mang-fpt-phuong-vi-thanh-tp-can-tho",
  },
  {
    source: "/tin-tuc/lap-mang-fpt-soc-trang",
    destination: "/tin-tuc/lap-mang-fpt-soc-trang-bang-gia-wifi-6-va-khu-vuc-ho-tro",
  },
  {
    source: "/tin-tuc/lap-mang-fpt-can-tho-hau-giang-soc-trang",
    destination: "/fpt-can-tho",
  },
  {
    source: "/tin-tuc/lap-mang-fpt-hau-giang-vi-thanh-nga-bay-long-my",
    destination: "/tin-tuc/lap-mang-fpt-hau-giang",
  },
  {
    source: "/tin-tuc/cach-doi-mat-khau-wi-fi-fpt-tren-ung-dung-hi-fpt",
    destination: "/tin-tuc/huong-dan-cach-doi-mat-khau-wifi-fpt-tren-dien-thoai",
  },
  {
    source: "/tin-tuc/huong-dan-cach-to-uu-wifi-6-fpt-cho-nh--tro-dong-nguoi",
    destination: "/tin-tuc/lap-mang-wifi-fpt-cho-quan-cafe-phong-tro-chiu-tai-cao",
  },
  {
    source: "/tin-tuc/lap-camera-fpt-ai-luu-tru-cloud-bao-mat-tot",
    destination: "/tin-tuc/danh-gia-camera-fpt-ai-va-goi-luu-tru-cloud-7-ngay",
  },
  {
    source: "/tin-tuc/combo-ngoai-hang-anh-fpt-xa-phong-dien",
    destination: "/tin-tuc/lap-mang-fpt-phong-dien",
  },
];

export const REDIRECTED_ARTICLE_SLUGS = new Set(
  DUPLICATE_ARTICLE_REDIRECTS.map((r) => r.source.replace(/^\/tin-tuc\//, ""))
);
