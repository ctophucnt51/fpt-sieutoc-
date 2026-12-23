import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import Wifi6Explainer from "@/components/home/Wifi6Explainer";
import LifestyleStrip from "@/components/home/LifestyleStrip";
import PricingSection from "@/components/home/PricingSection";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";

export function generateMetadata(): Metadata {
  return publicMetadata("/wifi-6");
}

export default function Wifi6Page() {
  return (
    <>
      <HeroSection
        badge="Wi-Fi 6 Đột Phá • Gói Sky 1 Gbps Chỉ 195K/Tháng"
        headline={
          <>
            Nâng Cấp Ngay Lên <br />
            <span className="text-fpt-dark">Internet FPT Wi-Fi 6</span>{" "}
            <span className="text-fpt-dark">Gói Sky 195K</span>
          </>
        }
        subheadline="Độ trễ siêu thấp dưới 10ms, tốc độ 1 Gbps cực khủng, phủ sóng xuyên tường cực mạnh cho nhà nhiều tầng. Gói Sky 1 Gbps giá ưu đãi chỉ 195.000đ/tháng, đặc biệt tặng kèm Camera FPT AI an ninh thông minh miễn phí."
        defaultPackage="SKY"
        formHeadline="NHẬN TƯ VẤN MIỄN PHÍ"
        campaignContext="wifi-6"
      />

      <Wifi6Explainer />

      <LifestyleStrip variant="wifi" />

      <PricingSection
        initialTab="internet"
        title="Các Gói Cước Trang Bị Modem Wi-Fi 6 Tiêu Chuẩn"
        subtitle="Modem AX1800/AX3000 hỗ trợ công nghệ Mesh phủ sóng toàn bộ ngôi nhà"
      />

      <ProcessSection />

      <FaqSection />

      <BottomCtaSection
        defaultPackage="SKY"
        title="Trải Nghiệm Đỉnh Cao Tốc Độ Với Wi-Fi 6 Gói Sky 195K"
        description="Điền thông tin nhận ngay tư vấn chuyên sâu về vùng phủ sóng và giải pháp Mesh Wi-Fi tối ưu."
      />
    </>
  );
}
