import type { Metadata } from "next";
import ProvinceLandingView from "@/components/landing/ProvinceLandingView";

export const metadata: Metadata = {
  title: "FPT Cần Thơ - Lắp Mạng Wi-Fi 6, Combo Ngoại Hạng Anh & Camera AI",
  description:
    "Đăng ký lắp mạng FPT Cần Thơ tốc độ đến 1 Gbps, trang bị Modem Wi-Fi 6. Hỗ trợ khảo sát & lắp đặt nhanh trong 24h tại 103 phường, xã thuộc TP. Cần Thơ mới (Ninh Kiều, Cái Răng, Bình Thủy, Ô Môn, Thốt Nốt, Vị Thanh, Sóc Trăng...).",
  alternates: {
    canonical: "/fpt-can-tho",
  },
};

export default function FptCanThoPage() {
  return (
    <ProvinceLandingView
      provinceName="TP. Cần Thơ (103 phường, xã sau sáp nhập)"
      shortName="Cần Thơ"
      campaignContext="fpt-can-tho"
      districts={[
        "Phường Ninh Kiều",
        "Phường Cái Khế",
        "Phường Tân An",
        "Phường An Bình",
        "Phường Bình Thủy",
        "Phường Cái Răng",
        "Phường Hưng Phú",
        "Phường Ô Môn",
        "Phường Thốt Nốt",
        "Phường Vị Thanh",
        "Phường Ngã Bảy",
        "Phường Sóc Trăng",
        "Phường Vĩnh Châu",
        "Xã Phong Điền",
        "Xã Cờ Đỏ",
        "Xã Thới Lai",
        "Xã Vĩnh Thạnh",
      ]}
      serviceNote="gofpt.vn là kênh đại lý tiếp nhận đăng ký dịch vụ viễn thông FPT Telecom tại TP. Cần Thơ (văn phòng hỗ trợ tại Số 10 Phan Văn Trị, Phường Ninh Kiều). Đội ngũ kỹ thuật khảo sát hạ tầng tận nơi 0đ và triển khai lắp đặt trong 24 giờ tùy điều kiện tuyến cáp."
      coverageHighlights={[
        {
          area: "Trung tâm Ninh Kiều & Bình Thủy",
          details:
            "Phủ cáp quang Wi-Fi 6 mật độ cao tại các tuyến đường trung tâm, khu vực Đại học Cần Thơ, khu dân cư An Khánh, An Bình và Cồn Khương.",
          installTime: "Khảo sát & lắp đặt nhanh trong ngày / 24h",
        },
        {
          area: "Nam Cần Thơ, Cái Răng & Ô Môn",
          details:
            "Đáp ứng nhu cầu hộ gia đình, nhà trọ và văn phòng tại KDC Hưng Phú, Nam Long, KCN Trà Nóc và khu đô thị mới Cái Răng.",
          installTime: "Hỗ trợ kéo cáp & cấu hình Wi-Fi 6 trong 24h",
        },
        {
          area: "Thốt Nốt, Phong Điền & Các Xã Lân Cận",
          details:
            "Kiểm tra port quang trực tiếp theo số nhà/tọa độ, tư vấn gói SKY 195.000đ/tháng hoặc Combo Ngoại Hạng Anh 220.000đ/tháng (đã gồm VAT).",
          installTime: "Khảo sát miễn phí, hẹn lịch lắp đặt linh hoạt",
        },
      ]}
      localFaqs={[
        {
          question: "Đăng ký lắp mạng FPT tại Cần Thơ cần giấy tờ gì?",
          answer:
            "Khách hàng cá nhân, sinh viên hoặc hộ gia đình chỉ cần CCCD bản gốc/ảnh chụp để lập hợp đồng điện tử. Doanh nghiệp cần thêm Giấy phép kinh doanh.",
        },
        {
          question: "Gói Internet FPT 195.000đ/tháng có áp dụng ở ngoại thành Cần Thơ không?",
          answer:
            "Gói SKY từ 195.000đ/tháng (đã gồm 10% VAT) được tư vấn áp dụng theo chính sách khu vực và hạ tầng thực tế tại từng phường, xã thuộc TP. Cần Thơ.",
        },
        {
          question: "Sau khi đăng ký online bao lâu có kỹ thuật viên tới lắp?",
          answer:
            "Sau khi xác nhận có hạ tầng tuyến cáp tại địa chỉ của bạn, kỹ thuật viên khu vực Cần Thơ sẽ liên hệ hẹn giờ và triển khai lắp đặt trong vòng 24 giờ.",
        },
      ]}
    />
  );
}
