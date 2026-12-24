import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import SportsEplSection from "@/components/home/SportsEplSection";
import LifestyleStrip from "@/components/home/LifestyleStrip";
import PricingSection from "@/components/home/PricingSection";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";
import ContextualServiceLinks from "@/components/seo/ContextualServiceLinks";
import CommercialJsonLd from "@/components/seo/CommercialJsonLd";

export function generateMetadata(): Metadata {
  return publicMetadata("/combo-ngoai-hang-anh");
}

export default function ComboNgoaiHangAnhPage() {
  return (
    <>
      <CommercialJsonLd route="/combo-ngoai-hang-anh" />
      <HeroSection
        badge="Gói Ưu Tiên • Combo Giga Chỉ 220K/Tháng"
        headline={
          <>
            Combo Giga Wi-Fi 6 + <br />
            <span className="text-fpt-dark">
              Xem Bản Quyền Ngoại Hạng Anh Chỉ 220K/Tháng
            </span>
          </>
        }
        subheadline="Thưởng thức Bản quyền các trận cầu Ngoại Hạng Anh chuẩn Full HD mượt mà trên Smart TV và thiết bị di động (Không cần đầu thu Box). Gói Combo GIGA chỉ 220.000đ/tháng (đã gồm 10% VAT), trang bị Modem Wi-Fi 6 và tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S), không yêu cầu trả trước, miễn phí lắp đặt và Cloud trọn đời 7 ngày chuyển động."
        defaultPackage="Combo GIGA"
        formHeadline="NHẬN TƯ VẤN MIỄN PHÍ"
        campaignContext="combo-ngoai-hang-anh"
      />

      <SportsEplSection />

      <LifestyleStrip variant="entertainment" />

      <PricingSection
        initialTab="combo"
        title="Bảng Giá Các Gói Combo Ngoại Hạng Anh & FPT Play"
        subtitle="Vừa có Internet Wi-Fi 6 siêu tốc, vừa thỏa sức đam mê bóng đá và giải trí gia đình"
      />

      <ProcessSection />

      <FaqSection />

      <ContextualServiceLinks
        eyebrow="Dịch vụ giải trí & Internet liên quan"
        heading="Khám phá thêm Truyền hình FPT Play và lắp đặt gia đình"
        items={[
          {
            href: "/truyen-hinh-fpt",
            label: "Xem chi tiết Truyền hình FPT Play",
            description: "Danh sách nhóm nội dung giải trí gia đình, Smart TV tương thích và FPT Play Box.",
          },
          {
            href: "/bang-gia",
            label: "Bảng giá toàn bộ gói Combo & Internet",
            description: "So sánh mức cước theo tháng đã gồm VAT và chính sách thiết bị.",
          },
          {
            href: "/lap-mang-fpt",
            label: "Tư vấn đăng ký lắp mạng FPT",
            description: "Chọn tốc độ mạng phù hợp số lượng TV và thiết bị trong nhà.",
          },
        ]}
      />

      <BottomCtaSection
        defaultPackage="Combo GIGA"
        title="Sẵn Sàng Thưởng Thức Ngoại Hạng Anh Cuối Tuần Này"
        description="Đăng ký ngay để kỹ thuật viên triển khai hoàn tất thiết bị và kích hoạt tài khoản xem bóng đá trong 24 giờ."
      />
    </>
  );
}
