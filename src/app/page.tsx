import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import PricingSection from "@/components/home/PricingSection";
import EquipmentSection from "@/components/home/EquipmentSection";
import NewsTeaserSection from "@/components/home/NewsTeaserSection";
import LifestyleStrip from "@/components/home/LifestyleStrip";
import Wifi6Explainer from "@/components/home/Wifi6Explainer";
import SportsEplSection from "@/components/home/SportsEplSection";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import RevealSection from "@/components/ui/RevealSection";
import ContextualServiceLinks from "@/components/seo/ContextualServiceLinks";

export function generateMetadata(): Metadata {
  return publicMetadata("/");
}

export const revalidate = 60;

export default function HomePage() {
  return (
    <>
      {/* 1. Concept A Hero Banner (locked home.jpg / home-sm.jpg) + Gói cước nổi bật + Form #lead-form */}
      <HeroSection
        badge="Đại lý tiếp nhận đăng ký Lắp Mạng FPT"
        headline={
          <>
            Lắp mạng FPT <span className="text-[#FFAA72]">Wi-Fi 6 siêu tốc</span>
          </>
        }
        showPriorityCards={true}
        defaultPackage="SKY"
        formHeadline="NHẬN TƯ VẤN MIỄN PHÍ"
      />

      {/* 2. Thiết bị FPT (Modem Wi-Fi 6, FPT Play Box, Camera FPT AI) */}
      <EquipmentSection />

      {/* 3. Bảng Giá & So Sánh Gói Cước (Hiển thị tức thì, không delay opacity) */}
      <PricingSection
        initialTab="all"
        title="Các gói Internet và Combo FPT"
        subtitle="Giá cước tham khảo đã gồm 10% VAT • Trang bị Modem Wi-Fi 6 theo gói • Khảo sát lắp đặt 24h"
      />

      {/* 4. Tin tức & tư vấn (Concept A xổ dọc liên kết bài viết thực tế) */}
      <NewsTeaserSection />

      {/* 4b. Trải nghiệm gia đình (4 thẻ AI Lifestyle siêu nhẹ AVIF/WebP, lazy) */}
      <RevealSection className="cv-auto">
        <LifestyleStrip variant="home" />
      </RevealSection>

      {/* 5. Wi-Fi 6 Advantage Explainer */}
      <RevealSection className="cv-auto">
        <Wifi6Explainer />
      </RevealSection>

      {/* 6. Chi Tiết Trực Tiếp Ngoại Hạng Anh & FPT Play Trên Smart TV */}
      <RevealSection className="cv-auto">
        <SportsEplSection />
      </RevealSection>

      {/* 7. Standard 4-Step Installation Process */}
      <RevealSection className="cv-auto">
        <ProcessSection />
      </RevealSection>

      {/* 8. Objections & FAQ Accordion (giữ nguyên JSON-LD FAQPage) */}
      <RevealSection className="cv-auto">
        <FaqSection />
      </RevealSection>

      {/* 9. Contextual Internal Links to Core Service & Regional Pages */}
      <ContextualServiceLinks
        eyebrow="Khám phá dịch vụ & khu vực"
        heading="Hướng dẫn chọn gói và tra cứu hạ tầng theo khu vực"
        items={[
          {
            href: "/lap-mang-fpt",
            label: "Tư vấn đăng ký lắp mạng FPT",
            description: "Chọn gói Internet theo số người dùng, loại nhà ở và hồ sơ lắp đặt thực tế.",
          },
          {
            href: "/truyen-hinh-fpt",
            label: "Dịch vụ Truyền hình FPT Play",
            description: "Xem kênh giải trí, phim gia đình trên Smart TV tương thích hoặc FPT Play Box.",
          },
          {
            href: "/fpt-can-tho",
            label: "Lắp mạng FPT Cần Thơ",
            description: "Khảo sát hạ tầng khu vực Ninh Kiều, Cái Răng, Bình Thủy, Ô Môn, Thốt Nốt.",
          },
          {
            href: "/fpt-soc-trang",
            label: "Lắp mạng FPT Sóc Trăng",
            description: "Thông tin đăng ký tại Sóc Trăng, Phú Lợi, Vĩnh Châu, Ngã Năm, Kế Sách.",
          },
          {
            href: "/fpt-hau-giang",
            label: "Lắp mạng FPT Hậu Giang",
            description: "Tra cứu tuyến cáp tại Vị Thanh, Ngã Bảy, Châu Thành A, Long Mỹ, Phụng Hiệp.",
          },
          {
            href: "/bang-gia",
            label: "Bảng giá Internet & Combo mới nhất",
            description: "So sánh nhanh toàn bộ gói cước Wi-Fi 6 và Combo kèm truyền hình.",
          },
        ]}
      />
    </>
  );
}
