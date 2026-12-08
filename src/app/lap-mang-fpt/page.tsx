import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import PricingSection from "@/components/home/PricingSection";
import Wifi6Explainer from "@/components/home/Wifi6Explainer";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";

export const metadata: Metadata = {
  title: "Lắp Mạng Internet FPT Cáp Quang Wi-Fi 6",
  description:
    "Đăng ký Internet cáp quang FPT Wi-Fi 6 tốc độ từ 300 Mbps đến 1 Gbps. Trang bị Modem Wi-Fi 6 hai băng tần theo chính sách gói cước. Khảo sát và ký hợp đồng tận nhà trong 24 giờ.",
  alternates: {
    canonical: "/lap-mang-fpt",
  },
};

export default function LapMangFptPage() {
  return (
    <>
      <HeroSection
        badge="Gói Phổ Biến • Gói Sky 1 Gbps Chỉ 195K/Tháng"
        headline={
          <>
            Lắp Mạng FPT Wi-Fi 6 <br />
            <span className="text-fpt-dark">Gói Sky 1 Gbps</span>{" "}
            <span>Siêu Tốc Chỉ 195K/Tháng</span>
          </>
        }
        subheadline="Hạ tầng cáp quang GPON ổn định, trang bị Modem Wi-Fi 6 băng tần kép AX3000 theo chính sách gói cước. Gói Sky 1 Gbps từ 195.000đ/tháng (đã gồm 10% VAT), hỗ trợ ưu đãi Camera FPT AI theo gói và khu vực."
        defaultPackage="SKY"
        formHeadline="NHẬN TƯ VẤN MIỄN PHÍ"
        campaignContext="lap-mang-fpt"
      />

      <PricingSection
        initialTab="internet"
        title="Bảng Giá Các Gói Cước Internet Cáp Quang FPT"
        subtitle="Phù hợp cho cá nhân, hộ gia đình, kinh doanh online và sinh viên"
      />

      <Wifi6Explainer />

      <ProcessSection />

      <FaqSection />

      <BottomCtaSection
        defaultPackage="SKY"
        title="Nhận Báo Giá Gói Cước Internet Cáp Quang Ưu Đãi"
        description="Đăng ký ngay để được khảo sát hạ tầng 0đ, tư vấn minh bạch giá cước đã gồm 10% VAT và chính sách trang bị Modem Wi-Fi 6, Camera FPT AI theo khu vực."
      />
    </>
  );
}
