import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import SportsEplSection from "@/components/home/SportsEplSection";
import CameraFeatureSection from "@/components/home/CameraFeatureSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";

export const metadata: Metadata = {
  title: "Khuyến Mãi Lắp Mạng FPT & Camera AI 0đ",
  description:
    "Chương trình ưu đãi lắp mạng FPT mới nhất: Trang bị miễn phí Modem Wi-Fi 6, tặng Camera FPT AI an ninh, ưu đãi trả trước tặng tháng cước, xem Ngoại Hạng Anh 220K.",
  alternates: {
    canonical: "/khuyen-mai",
  },
};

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

      <section className="mx-auto grid max-w-[1280px] gap-4 px-4 py-6 sm:grid-cols-2 lg:px-8">
        <a href="/bang-gia#chinh-sach-uu-dai" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-fpt-orange">
          <h2 className="font-bold text-fpt-dark">Ưu đãi trả trước →</h2>
          <p className="mt-2 text-sm">Xem điều kiện theo kỳ thanh toán và khu vực.</p>
        </a>
        <a href="/camera-fpt" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-fpt-orange">
          <h2 className="font-bold text-fpt-dark">Camera kèm Internet →</h2>
          <p className="mt-2 text-sm">Xem thiết bị và chi phí lưu trữ theo gói.</p>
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
