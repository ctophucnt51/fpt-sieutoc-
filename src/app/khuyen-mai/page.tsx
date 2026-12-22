import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import SportsEplSection from "@/components/home/SportsEplSection";
import CameraFeatureSection from "@/components/home/CameraFeatureSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";

export function generateMetadata(): Metadata {
  return publicMetadata("/khuyen-mai");
}

export default function KhuyenMaiPage() {
  return (
    <>
      <HeroSection
        badge="Chương Trình Ưu Đãi Hiện Hành • Hỗ Trợ Thiết Bị 0đ"
        headline={
          <>
            Ưu Đãi Lắp Mạng FPT:{" "}
            <span className="text-fpt-dark">Tặng Wi-Fi 6 &amp; Camera AI 0đ</span>
          </>
        }
        subheadline="Đăng ký online để nhận tư vấn gói cước phù hợp, hỗ trợ khảo sát hạ tầng tận nơi và áp dụng ưu đãi tặng thêm tháng cước khi trả trước theo quy định."
        defaultPackage="Combo GIGA"
        formHeadline="ĐĂNG KÝ TƯ VẤN GÓI CƯỚC & THIẾT BỊ"
      />

      <section className="mx-auto grid max-w-[1200px] gap-4 px-4 py-8 sm:grid-cols-2 min-[1240px]:px-0">
        <a href="/bang-gia#chinh-sach-uu-dai" className="rounded-[8px] border border-[#D6DFE8] bg-white p-5 transition-colors hover:border-[#0068B5]">
          <h2 className="font-bold text-[#063865]">Ưu đãi trả trước →</h2>
          <p className="mt-2 text-sm text-[#475569]">Xem điều kiện theo kỳ thanh toán và khu vực.</p>
        </a>
        <a href="/camera-fpt" className="rounded-[8px] border border-[#D6DFE8] bg-white p-5 transition-colors hover:border-[#0068B5]">
          <h2 className="font-bold text-[#063865]">Camera kèm Internet →</h2>
          <p className="mt-2 text-sm text-[#475569]">Xem thiết bị và chi phí lưu trữ theo gói.</p>
        </a>
      </section>
      <SportsEplSection />

      <CameraFeatureSection />

      <BottomCtaSection
        defaultPackage="Combo GIGA"
        title="Đăng Ký Tư Vấn Gói Cước & Thiết Bị Phù Hợp"
        description="Chính sách trang bị thiết bị và ưu đãi áp dụng theo điều kiện từng gói cước và khu vực. Chuyên viên FPT sẽ liên hệ kiểm tra hạ tầng cho địa chỉ của bạn trong 15 phút."
      />
    </>
  );
}
