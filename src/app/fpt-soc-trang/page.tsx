import type { Metadata } from "next";
import ProvinceLandingView from "@/components/landing/ProvinceLandingView";

export const metadata: Metadata = {
  title: "FPT Sóc Trăng - Lắp Mạng Wi-Fi 6, Combo Ngoại Hạng Anh & Camera AI",
  description:
    "Đăng ký lắp mạng FPT khu vực Sóc Trăng (TP. Cần Thơ) tốc độ đến 1 Gbps, trang bị Modem Wi-Fi 6. Hỗ trợ khảo sát & lắp đặt nhanh trong 24h tại Phường Sóc Trăng, Phú Lợi, Mỹ Xuyên, Vĩnh Châu, Ngã Năm và các xã lân cận.",
  alternates: {
    canonical: "/fpt-soc-trang",
  },
};

export default function FptSocTrangPage() {
  return (
    <ProvinceLandingView
      provinceName="khu vực Sóc Trăng (TP. Cần Thơ)"
      shortName="Sóc Trăng"
      campaignContext="fpt-soc-trang"
      districts={[
        "Phường Sóc Trăng",
        "Phường Phú Lợi",
        "Phường Mỹ Xuyên",
        "Phường Vĩnh Châu",
        "Phường Khánh Hòa",
        "Phường Ngã Năm",
        "Xã Kế Sách",
        "Xã Châu Thành",
        "Xã Long Phú",
        "Xã Trần Đề",
        "Xã Thạnh Trị",
      ]}
      serviceNote="gofpt.vn là kênh đại lý tiếp nhận đăng ký lắp mạng FPT khu vực Sóc Trăng. Chúng tôi kiểm tra hạ tầng cáp quang theo đúng địa chỉ phường/xã (khảo sát 0đ), báo giá minh bạch đã gồm 10% VAT và hỗ trợ lắp đặt nhanh trong 24 giờ."
      coverageHighlights={[
        {
          area: "Phường Sóc Trăng, Phú Lợi & Mỹ Xuyên",
          details:
            "Sẵn sàng hạ tầng cáp quang FTTH băng thông đến 1 Gbps cho hộ gia đình, quán cà phê, cửa hàng kinh doanh và khu dân cư trung tâm Sóc Trăng.",
          installTime: "Khảo sát 0đ & lắp đặt trong 24h",
        },
        {
          area: "Khu vực Châu Thành, KCN An Nghiệp & Kế Sách",
          details:
            "Hỗ trợ lắp Wi-Fi 6 cho nhà trọ công nhân, hộ gia đình và văn phòng gần KCN An Nghiệp, Quốc lộ 1A và các tuyến trục chính Kế Sách.",
          installTime: "Kiểm tra port quang tận nơi trước khi ký hợp đồng",
        },
        {
          area: "Vĩnh Châu, Ngã Năm, Trần Đề & Long Phú",
          details:
            "Tư vấn đúng gói cước phù hợp vùng ven biển/thị xã: gói chỉ Internet từ 195.000đ/tháng hoặc Combo truyền hình Ngoại Hạng Anh từ 220.000đ/tháng.",
          installTime: "Hẹn lịch lắp đặt linh hoạt cả cuối tuần",
        },
      ]}
      localFaqs={[
        {
          question: "Ở các xã thuộc Sóc Trăng (Kế Sách, Trần Đề, Vĩnh Châu) có lắp được FPT không?",
          answer:
            "Bạn chỉ cần để lại số điện thoại và tên xã/ấp, nhân viên tư vấn sẽ kiểm tra bản đồ port cáp quang FPT tại đúng vị trí nhà bạn hoàn toàn miễn phí trước khi hẹn lắp.",
        },
        {
          question: "Giá cước FPT Sóc Trăng đã bao gồm thuế VAT chưa?",
          answer:
            "Tất cả bảng giá gói Internet SKY (từ 195.000đ/tháng) và Combo Ngoại Hạng Anh (từ 220.000đ/tháng) hiển thị trên trang đều đã bao gồm 10% VAT.",
        },
        {
          question: "Khi lắp đặt tại Sóc Trăng có được trang bị Modem Wi-Fi 6 không?",
          answer:
            "Các gói cước Internet FPT mới đều đi kèm Modem Wi-Fi 6 hai băng tần theo chính sách hiện hành của từng gói cước và hình thức thanh toán.",
        },
      ]}
    />
  );
}
