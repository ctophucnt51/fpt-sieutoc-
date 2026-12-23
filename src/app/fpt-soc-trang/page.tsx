import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import ProvinceLandingView from "@/components/landing/ProvinceLandingView";
import ProvinceLocalGuide from "@/components/seo/ProvinceLocalGuide";

export function generateMetadata(): Metadata {
  return publicMetadata("/fpt-soc-trang");
}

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
      extraSection={
        <ProvinceLocalGuide
          heading="Gợi ý lựa chọn gói cước theo đặc thù khu vực Sóc Trăng"
          intro="Tên gọi Sóc Trăng vẫn được giữ quen thuộc khi tìm kiếm dịch vụ tại các phường, xã trực thuộc TP. Cần Thơ sau sáp nhập 07/2025. Dưới đây là hướng dẫn thực tế giúp khách hàng chuẩn bị đúng thông tin trước khi khảo sát hạ tầng."
          blocks={[
            {
              title: "Khu dân cư nội ô & cửa hàng bán lẻ",
              body: "Hộ gia đình, tiệm tạp hóa và quán ăn tại Phường Sóc Trăng, Phú Lợi, Mỹ Xuyên thường ưu tiên gói SKY (từ 195.000đ/tháng đã gồm VAT) hoặc Combo kèm Truyền hình FPT Play.",
            },
            {
              title: "Nhà trọ công nhân quanh KCN An Nghiệp & Châu Thành",
              body: "Với dãy trọ đông người dùng vào giờ cao điểm buổi tối, nên trao đổi trước số lượng phòng để được tư vấn gói băng thông cao và vị trí đặt bộ phát hợp lý.",
            },
            {
              title: "Khu vực ven biển & các xã ngoại vi",
              body: "Tại Vĩnh Châu, Ngã Năm, Kế Sách, Long Phú, Trần Đề và Thạnh Trị, khoảng cách tới hộp cáp quang thực tế sẽ được kiểm tra trước khi chốt lịch hẹn lắp đặt.",
            },
          ]}
          addressSteps={[
            "Ghi rõ tên phường/xã hiện hành (kèm tên ấp, tuyến đường hoặc mốc gần nhà nếu ở khu vực ngoại vi).",
            "Gửi yêu cầu kiểm tra hạ tầng trên form hoặc gọi 0878 800 400 để đối chiếu tuyến cáp thực tế.",
            "Xác nhận gói cước, hình thức thanh toán (trả hàng tháng hay trả trước) và thiết bị đi kèm trước khi lập hợp đồng điện tử.",
          ]}
          links={[
            {
              href: "/tin-tuc/lap-mang-fpt-soc-trang-bang-gia-wifi-6-va-khu-vuc-ho-tro",
              label: "Bài viết bảng giá Wi-Fi 6 Sóc Trăng",
              desc: "Xem tổng hợp chi tiết các gói phổ biến và khu vực tiếp nhận khảo sát tại Sóc Trăng.",
            },
            {
              href: "/lap-mang-fpt",
              label: "Tư vấn chọn gói lắp mạng FPT",
              desc: "Hướng dẫn chọn tốc độ theo số người dùng và đặc điểm nhà ở.",
            },
            {
              href: "/fpt-can-tho",
              label: "Lắp mạng FPT khu vực Cần Thơ",
              desc: "Xem thông tin đăng ký cho khu vực Ninh Kiều, Cái Răng, Bình Thủy, Ô Môn, Thốt Nốt.",
            },
            {
              href: "/fpt-hau-giang",
              label: "Lắp mạng FPT khu vực Hậu Giang",
              desc: "Thông tin khảo sát tại Vị Thanh, Ngã Bảy, Châu Thành A, Long Mỹ, Phụng Hiệp.",
            },
            {
              href: "/truyen-hinh-fpt",
              label: "Dịch vụ Truyền hình FPT Play",
              desc: "Tìm hiểu cách xem trên Smart TV tương thích và FPT Play Box.",
            },
            {
              href: "/bang-gia",
              label: "So sánh bảng giá Internet & Combo",
              desc: "Đối chiếu nhanh toàn bộ gói cước hiện hành đã bao gồm 10% VAT.",
            },
          ]}
        />
      }
    />
  );
}
