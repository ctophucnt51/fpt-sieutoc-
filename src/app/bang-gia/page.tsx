import type { Metadata } from "next";
import PricingSection from "@/components/home/PricingSection";
import PricingComparisonMatrix from "@/components/pricing/PricingComparisonMatrix";
import Wifi6Explainer from "@/components/home/Wifi6Explainer";
import BottomCtaSection from "@/components/home/BottomCtaSection";

export const metadata: Metadata = {
  title: "Bảng Giá Internet Wi-Fi 6 & Combo FPT",
  description:
    "Tổng hợp bảng giá cước lắp mạng FPT Telecom cập nhật mới nhất: Gói Giga 300Mbps, Sky 1Gbps, Meta đối xứng, Combo Ngoại Hạng Anh 220K/tháng. Đã bao gồm VAT.",
  alternates: {
    canonical: "/bang-gia",
  },
};

export default function BangGiaPage() {
  return (
    <>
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

      <BottomCtaSection
        defaultPackage="SKY"
        title="Chưa Biết Chọn Gói Cước Nào Phù Hợp?"
        description="Để lại thông tin hoặc gọi Hotline để chuyên viên FPT tư vấn gói cước tối ưu chi phí theo số lượng thiết bị và diện tích nhà bạn."
      />
    </>
  );
}
