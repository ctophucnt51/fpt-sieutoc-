import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";

export function generateMetadata(): Metadata {
  return publicMetadata("/");
}
import PricingSection from "@/components/home/PricingSection";
import Wifi6Explainer from "@/components/home/Wifi6Explainer";
import SportsEplSection from "@/components/home/SportsEplSection";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import RevealSection from "@/components/ui/RevealSection";

export const revalidate = 60;

export default function HomePage() {
  return (
    <>
      {/* 1. Hero Section: Khớp 100% nhóm từ khóa Lắp Mạng FPT, Wi-Fi 6, Combo & 3 tỉnh Cần Thơ - Sóc Trăng - Hậu Giang */}
      <HeroSection
        badge="Đại lý tiếp nhận đăng ký Lắp Mạng FPT"
        headline={
          <>
            Lắp mạng FPT <span className="text-fpt-orange">Wi-Fi 6</span>
          </>
        }
        showPriorityCards={true}
        defaultPackage="SKY"
        formHeadline="NHẬN TƯ VẤN MIỄN PHÍ"
      />

      {/* 2. Bảng Giá & So Sánh Gói Cước (Hiển thị tức thì, không delay opacity để đạt Speed Index tối ưu) */}
      <PricingSection
        initialTab="all"
        title="Các gói Internet và Combo FPT"
        subtitle="Giá cước tham khảo đã gồm 10% VAT • Trang bị Modem Wi-Fi 6 theo gói • Khảo sát lắp đặt 24h"
      />

      {/* 3. Wi-Fi 6 Advantage Explainer */}
      <RevealSection className="cv-auto">
        <Wifi6Explainer />
      </RevealSection>

      {/* 4. Chi Tiết Trực Tiếp 380 Trận Ngoại Hạng Anh & FPT Play Trên Smart TV */}
      <RevealSection className="cv-auto">
        <SportsEplSection />
      </RevealSection>

      {/* 5. Standard 4-Step Installation Process */}
      <RevealSection className="cv-auto">
        <ProcessSection />
      </RevealSection>

      {/* 6. Objections & FAQ Accordion */}
      <RevealSection className="cv-auto">
        <FaqSection />
      </RevealSection>

      <div className="flex justify-center bg-white px-4 pb-8">
        <a href="#lead-form" className="fpt-primary-action flex min-h-12 items-center rounded-xl px-6 font-bold">Kiểm tra khu vực lắp đặt</a>
      </div>
    </>
  );
}
