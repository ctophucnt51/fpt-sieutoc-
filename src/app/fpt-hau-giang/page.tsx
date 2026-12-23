import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import ProvinceLandingView from "@/components/landing/ProvinceLandingView";
import ProvinceLocalGuide from "@/components/seo/ProvinceLocalGuide";

export function generateMetadata(): Metadata {
  return publicMetadata("/fpt-hau-giang");
}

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
          question: "Trong quá trình sử dụng dịch vụ tại Hậu Giang được bảo hành thế nào?",
          answer:
            "Sau khi lắp đặt, khách hàng được bảo hành thiết bị và chăm sóc đường truyền chính hãng trực tiếp từ nhà mạng FPT Telecom qua tổng đài 1900 6600 hoặc ứng dụng Hi FPT.",
        },
      ]}
      extraSection={
        <ProvinceLocalGuide
          heading="Hướng dẫn chọn gói Internet thực tế tại Hậu Giang"
          intro="Khách hàng tại khu vực Hậu Giang (nay thuộc TP. Cần Thơ sau sáp nhập 07/2025) vẫn thường tìm kiếm theo tên địa phương Vị Thanh, Ngã Bảy, Long Mỹ, Châu Thành A và Phụng Hiệp."
          blocks={[
            {
              title: "Trung tâm Vị Thanh & Vị Tân",
              body: "Phù hợp cho hộ gia đình, nhà phố làm việc trực tuyến và học online với gói Internet Wi-Fi 6 SKY (từ 195.000đ/tháng đã gồm VAT) hoặc Combo FPT Play.",
            },
            {
              title: "Trục Quốc lộ 1A, Ngã Bảy & KCN Sông Hậu",
              body: "Khu vực có nhiều dãy trọ, cửa hàng và văn phòng nhỏ nên cân nhắc trước số thiết bị kết nối đồng thời cùng nhu cầu gắn thêm Camera FPT AI quan sát.",
            },
            {
              title: "Khu vực Long Mỹ, Phụng Hiệp & Vị Thủy",
              body: "Tuyến đường nội đồng và nhà vườn thường cần xác minh chính xác vị trí cột cáp quang gần nhất trước khi xác nhận phương án thi công và thời gian hẹn lắp.",
            },
          ]}
          addressSteps={[
            "Cung cấp tên phường/xã (Vị Thanh, Ngã Bảy, Long Mỹ, Châu Thành A, Phụng Hiệp…) kèm số nhà hoặc mốc đường dễ nhận diện.",
            "Nhận phản hồi kiểm tra hạ tầng thực tế từ tư vấn viên qua form hoặc hotline 0878 800 400.",
            "Thống nhất rõ giá cước gồm VAT, kỳ thanh toán và chính sách thiết bị trước khi ký hợp đồng điện tử.",
          ]}
          links={[
            {
              href: "/tin-tuc/lap-mang-fpt-hau-giang",
              label: "Cẩm nang lắp mạng FPT Hậu Giang",
              desc: "Xem bài viết hướng dẫn gói cước và thủ tục đăng ký thực tế tại Hậu Giang.",
            },
            {
              href: "/lap-mang-fpt",
              label: "Tư vấn chọn gói lắp mạng FPT",
              desc: "So sánh nhu cầu hộ gia đình, phòng trọ, livestream và văn phòng nhỏ.",
            },
            {
              href: "/fpt-can-tho",
              label: "Lắp mạng FPT khu vực Cần Thơ",
              desc: "Thông tin đăng ký tại Ninh Kiều, Cái Răng, Bình Thủy, Ô Môn, Thốt Nốt.",
            },
            {
              href: "/fpt-soc-trang",
              label: "Lắp mạng FPT khu vực Sóc Trăng",
              desc: "Tra cứu hạ tầng tại Sóc Trăng, Phú Lợi, Vĩnh Châu, Ngã Năm, Kế Sách.",
            },
            {
              href: "/truyen-hinh-fpt",
              label: "Dịch vụ Truyền hình FPT Play",
              desc: "Xem thông tin Smart TV tương thích, FPT Play Box và giải trí gia đình.",
            },
            {
              href: "/bang-gia",
              label: "So sánh bảng giá Internet & Combo",
              desc: "Xem đầy đủ gói cước hiện hành đã bao gồm 10% VAT.",
            },
          ]}
        />
      }
    />
  );
}
