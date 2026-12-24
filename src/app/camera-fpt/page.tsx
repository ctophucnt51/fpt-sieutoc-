import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import CameraCatalogSection from "@/components/camera/CameraCatalogSection";
import CameraFeatureSection from "@/components/home/CameraFeatureSection";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";
import CommercialJsonLd from "@/components/seo/CommercialJsonLd";

export function generateMetadata(): Metadata {
  return publicMetadata("/camera-fpt");
}

export default function CameraFptPage() {
  return (
    <>
      <CommercialJsonLd route="/camera-fpt" />
      <HeroSection
        badge="FPT Camera AI • SKY 195K & Combo GIGA 220K Tặng 1 Camera"
        headline={
          <>
            Lắp Đặt <span className="text-fpt-dark">FPT Camera AI</span> <br />
            Giám Sát An Ninh Thông Minh 24/7
          </>
        }
        subheadline="Khi đăng ký gói SKY (195.000đ/tháng) hoặc Combo GIGA (220.000đ/tháng), bạn được tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S), không yêu cầu trả trước, miễn phí lắp đặt Camera và miễn phí Cloud trọn đời xem lại video chuyển động 7 ngày gần nhất. Mua thêm thiết bị Play 4/IQ 4S giá 400.000đ/thiết bị; gói Cloud 7 ngày mua riêng 35.000đ/tháng (1 thiết bị) hoặc 50.000đ/tháng (từ 2 thiết bị trở lên)."
        defaultPackage="Camera FPT AI"
        formHeadline="NHẬN BÁO GIÁ CAMERA FPT"
        campaignContext="camera-fpt"
      />

      <CameraCatalogSection />

      <CameraFeatureSection />

      <ProcessSection />

      <FaqSection />

      <BottomCtaSection
        defaultPackage="Camera FPT AI"
        title="Tư Vấn Giải Pháp FPT Camera AI Phù Hợp Cho Gia Đình & Cửa Hàng"
        description="Để lại số điện thoại để kỹ thuật viên FPT khảo sát góc lắp đặt, tư vấn số lượng mắt camera và gói lưu trữ Cloud tiết kiệm nhất."
      />
    </>
  );
}
