import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import SportsEplSection from "@/components/home/SportsEplSection";
import CameraFeatureSection from "@/components/home/CameraFeatureSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";
import CommercialJsonLd from "@/components/seo/CommercialJsonLd";

export function generateMetadata(): Metadata {
  return publicMetadata("/khuyen-mai");
}

export default function KhuyenMaiPage() {
  return (
    <>
      <CommercialJsonLd route="/khuyen-mai" />
      <HeroSection
        badge="Chương Trình Ưu Đãi Hiện Hành • Hỗ Trợ Thiết Bị 0đ"
        headline={
          <>
            Ưu Đãi Lắp Mạng FPT:{" "}
            <span className="text-fpt-dark">Tặng Wi-Fi 6 &amp; Camera AI 0đ</span>
          </>
        }
        subheadline="Gói SKY 195.000đ/tháng và Combo GIGA 220.000đ/tháng đều tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S), không yêu cầu trả trước, miễn phí lắp đặt Camera và miễn phí Cloud trọn đời xem lại video chuyển động 7 ngày gần nhất. Hỗ trợ khảo sát hạ tầng 0đ và ưu đãi trả trước theo quy định."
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
          <p className="mt-2 text-sm text-[#475569]">SKY 195K &amp; Combo GIGA 220K tặng 1 Camera AI (Play 4/IQ 4S), không cần trả trước; xem rõ giá mua thêm &amp; Cloud riêng.</p>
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
