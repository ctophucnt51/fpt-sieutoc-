import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import PricingSection from "@/components/home/PricingSection";
import PricingComparisonMatrix from "@/components/pricing/PricingComparisonMatrix";
import Wifi6Explainer from "@/components/home/Wifi6Explainer";
import BottomCtaSection from "@/components/home/BottomCtaSection";
import ContextualServiceLinks from "@/components/seo/ContextualServiceLinks";
import CommercialJsonLd from "@/components/seo/CommercialJsonLd";

export function generateMetadata(): Metadata {
  return publicMetadata("/bang-gia");
}

export default function BangGiaPage() {
  return (
    <>
      <CommercialJsonLd route="/bang-gia" />
      <section className="bg-slate-50 px-4 pt-5 text-center sm:pt-9">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">Bảng giá Internet &amp; Combo FPT</h1>
        <nav className="flex flex-wrap justify-center gap-x-5 text-sm font-semibold text-fpt-dark" aria-label="Thông tin giá">
          <a className="inline-flex min-h-11 items-center hover:underline" href="#so-sanh-nhanh">So sánh gói ↓</a>
          <a className="inline-flex min-h-11 items-center hover:underline" href="#chinh-sach-uu-dai">Ưu đãi trả trước ↓</a>
        </nav>
      </section>

      <PricingSection compact
        initialTab="all"
        title="Chọn Gói Cước Phù Hợp Nhu Cầu Của Bạn"
        subtitle="Bấm lọc theo danh mục bên dưới để xem chi tiết tốc độ và thiết bị trang bị"
      />

      <PricingComparisonMatrix />

      <Wifi6Explainer />

      <ContextualServiceLinks
        eyebrow="Tư vấn chi tiết theo nhu cầu"
        heading="Xem hướng dẫn lắp đặt và dịch vụ liên quan"
        items={[
          {
            href: "/lap-mang-fpt",
            label: "Hướng dẫn đăng ký lắp mạng FPT",
            description: "Cách chọn gói theo số thiết bị, bố trí Modem và hồ sơ cần chuẩn bị.",
          },
          {
            href: "/wifi-6",
            label: "Tìm hiểu công nghệ Wi-Fi 6 FPT",
            description: "Khác biệt băng tần kép và khả năng kết nối nhiều thiết bị trong gia đình.",
          },
          {
            href: "/truyen-hinh-fpt",
            label: "Chi tiết Truyền hình FPT Play",
            description: "Thiết bị tương thích Smart TV, FPT Play Box và nhóm nội dung gia đình.",
          },
        ]}
      />

      <BottomCtaSection
        defaultPackage="SKY"
        title="Chưa Biết Chọn Gói Cước Nào Phù Hợp?"
        description="Để lại thông tin hoặc gọi Hotline để chuyên viên FPT tư vấn gói cước tối ưu chi phí theo số lượng thiết bị và diện tích nhà bạn."
      />
    </>
  );
}
