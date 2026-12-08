import type { Metadata } from "next";
import ProvinceLandingView from "@/components/landing/ProvinceLandingView";

export const metadata: Metadata = {
  title: "FPT Hậu Giang - Lắp Mạng Wi-Fi 6, Combo Ngoại Hạng Anh & Camera AI",
  description:
    "Đăng ký lắp mạng FPT khu vực Hậu Giang (TP. Cần Thơ) tốc độ đến 1 Gbps, trang bị Modem Wi-Fi 6. Hỗ trợ khảo sát & lắp đặt nhanh trong 24h tại Phường Vị Thanh, Vị Tân, Ngã Bảy, Long Mỹ và các xã lân cận.",
  alternates: {
    canonical: "/fpt-hau-giang",
  },
};

export default function FptHauGiangPage() {
  return (
    <ProvinceLandingView
      provinceName="khu vực Hậu Giang (TP. Cần Thơ)"
      shortName="Hậu Giang"
      campaignContext="fpt-hau-giang"
      districts={[
        "Phường Vị Thanh",
        "Phường Vị Tân",
        "Phường Ngã Bảy",
        "Phường Đại Thành",
        "Phường Long Mỹ",
        "Xã Châu Thành",
        "Xã Châu Thành A",
        "Xã Phụng Hiệp",
        "Xã Vị Thủy",
      ]}
      serviceNote="gofpt.vn là kênh đại lý tiếp nhận đăng ký lắp mạng FPT khu vực Hậu Giang. Hỗ trợ kiểm tra hạ tầng cáp quang miễn phí tại Vị Thanh, Ngã Bảy, Long Mỹ, Châu Thành A, Phụng Hiệp và triển khai lắp đặt trong 24 giờ."
      coverageHighlights={[
        {
          area: "Phường Vị Thanh, Vị Tân & Vị Thủy",
          details:
            "Phủ sóng cáp quang Wi-Fi 6 tại khu vực trung tâm hành chính Vị Thanh, khu dân cư, trường học và các tuyến đường nội ô.",
          installTime: "Khảo sát 0đ & lắp đặt trong 24h",
        },
        {
          area: "Ngã Bảy, Châu Thành & Châu Thành A (KCN Sông Hậu)",
          details:
            "Đáp ứng nhanh nhu cầu lắp Internet tốc độ cao, Camera AI cho hộ gia đình, nhà trọ và cơ sở kinh doanh dọc Quốc lộ 1A, KCN Sông Hậu.",
          installTime: "Kỹ thuật viên khu vực hỗ trợ trong 24h",
        },
        {
          area: "Long Mỹ & Phụng Hiệp",
          details:
            "Kiểm tra hạ tầng chính xác theo tuyến đường/ấp, tư vấn minh bạch gói SKY 195.000đ/tháng hoặc Combo Ngoại Hạng Anh 220.000đ/tháng (đã gồm VAT).",
          installTime: "Báo kết quả hạ tầng ngay sau khi đăng ký",
        },
      ]}
      localFaqs={[
        {
          question: "Lắp mạng FPT tại Vị Thanh, Ngã Bảy hay Châu Thành A mất bao lâu?",
          answer:
            "Sau khi nhân viên kiểm tra có hạ tầng cáp quang tại địa chỉ của bạn, kỹ thuật viên khu vực Hậu Giang sẽ lắp đặt và bàn giao Wi-Fi trong vòng 24 giờ.",
        },
        {
          question: "Nhà trọ hoặc hộ kinh doanh nhỏ ở Hậu Giang nên chọn gói nào?",
          answer:
            "Nếu chỉ dùng Internet nhiều thiết bị, gói SKY từ 195.000đ/tháng (đã gồm VAT) là lựa chọn tiết kiệm; nếu cần xem bóng đá/truyền hình trên TV có thể chọn Combo từ 220.000đ/tháng.",
        },
        {
          question: "Trong quá trình sử dụng gặp sự cố mạng tại Hậu Giang liên hệ ai?",
          answer:
            "Khách hàng được hỗ trợ kỹ thuật 24/7 qua tổng đài FPT và đội ngũ kỹ thuật viên địa bàn Hậu Giang kiểm tra xử lý trực tiếp tại nhà.",
        },
      ]}
    />
  );
}
