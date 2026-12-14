import type { Metadata } from "next";
import ComboOffer from "./ComboOffer";

const title = "Combo FPT 4 trong 1 chỉ 195K/tháng tại Tây Nam Bộ";
const description = "Internet Wi-Fi 6, truyền hình FPT Play, Ngoại hạng Anh bản quyền và camera FPT. Kiểm tra ưu đãi tại địa chỉ lắp đặt của bạn.";
const url = "/combo-4-trong-1";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  robots: { index: false, follow: true },
  openGraph: {
    title, description, url, type: "website", locale: "vi_VN", siteName: "GoFPT.vn",
    images: [{ url: "/images/banners/xem-bong-da-tai-nha.webp", width: 1200, height: 480, alt: "Gia đình xem bóng đá tại nhà" }],
  },
};

export default function ComboPage() {
  return <ComboOffer />;
}
