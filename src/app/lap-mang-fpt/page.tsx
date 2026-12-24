import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import PricingSection from "@/components/home/PricingSection";
import Wifi6Explainer from "@/components/home/Wifi6Explainer";
import LifestyleStrip from "@/components/home/LifestyleStrip";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";
import LapMangGuideSection from "@/components/seo/LapMangGuideSection";

export function generateMetadata(): Metadata {
  return publicMetadata("/lap-mang-fpt");
}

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
        subheadline="Hạ tầng cáp quang GPON ổn định, trang bị Modem Wi-Fi 6 băng tần kép theo chính sách gói cước. Gói SKY 195.000đ/tháng và Combo GIGA 220.000đ/tháng (đã gồm 10% VAT) đều tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S), không yêu cầu trả trước, miễn phí lắp đặt và Cloud 7 ngày chuyển động."
        defaultPackage="SKY"
        formHeadline="NHẬN TƯ VẤN MIỄN PHÍ"
        campaignContext="lap-mang-fpt"
      />

      <PricingSection
        initialTab="internet"
        title="Bảng Giá Các Gói Cước Internet Cáp Quang FPT"
        subtitle="Phù hợp cho cá nhân, hộ gia đình, kinh doanh online và sinh viên"
      />

      <LapMangGuideSection />

      <Wifi6Explainer />

      <LifestyleStrip variant="wifi" />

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
