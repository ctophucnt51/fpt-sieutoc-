import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import Wifi6Explainer from "@/components/home/Wifi6Explainer";
import LifestyleStrip from "@/components/home/LifestyleStrip";
import PricingSection from "@/components/home/PricingSection";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";
import ContextualServiceLinks from "@/components/seo/ContextualServiceLinks";
import CommercialJsonLd from "@/components/seo/CommercialJsonLd";

export function generateMetadata(): Metadata {
  return publicMetadata("/wifi-6");
}

export default function Wifi6Page() {
  return (
    <>
      <CommercialJsonLd route="/wifi-6" />
      <HeroSection
        badge="Wi-Fi 6 Đột Phá • Gói Sky 1 Gbps Chỉ 195K/Tháng"
        headline={
          <>
            Nâng Cấp Ngay Lên <br />
            <span className="text-fpt-dark">Internet FPT Wi-Fi 6</span>{" "}
            <span className="text-fpt-dark">Gói Sky 195K</span>
          </>
        }
        subheadline="Tốc độ tải xuống lên đến 1 Gbps, băng tần kép Wi-Fi 6 ổn định cho nhiều thiết bị. Gói SKY chỉ 195.000đ/tháng (đã gồm 10% VAT), tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S), không yêu cầu trả trước, miễn phí lắp đặt và Cloud trọn đời 7 ngày chuyển động."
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

      <ContextualServiceLinks
        eyebrow="Bước tiếp theo"
        heading="Đăng ký đường truyền Internet Wi-Fi 6 phù hợp"
        items={[
          {
            href: "/lap-mang-fpt",
            label: "Trang hướng dẫn lắp mạng FPT",
            description: "Tư vấn chi tiết chọn gói theo diện tích nhà, số người dùng và thủ tục lắp đặt.",
          },
          {
            href: "/bang-gia",
            label: "So sánh bảng giá Internet FPT",
            description: "Đối chiếu tốc độ, mức giá đã gồm VAT và thiết bị đi kèm từng gói.",
          },
          {
            href: "/fpt-can-tho",
            label: "Lắp mạng FPT khu vực Cần Thơ",
            description: "Kiểm tra tuyến cáp theo địa chỉ phường, xã và đặt lịch khảo sát 0đ.",
          },
        ]}
      />

      <BottomCtaSection
        defaultPackage="SKY"
        title="Trải Nghiệm Đỉnh Cao Tốc Độ Với Wi-Fi 6 Gói Sky 195K"
        description="Điền thông tin nhận ngay tư vấn chuyên sâu về vùng phủ sóng và giải pháp Mesh Wi-Fi tối ưu."
      />
    </>
  );
}
