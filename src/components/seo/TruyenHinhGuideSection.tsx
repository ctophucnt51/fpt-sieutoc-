import Link from "next/link";
import { ArrowRight, CheckCircle2, MonitorPlay, Tv, Smartphone } from "lucide-react";

const deviceOptions = [
  {
    title: "Smart TV tương thích",
    detail: "Cài trực tiếp ứng dụng FPT Play từ kho ứng dụng trên các dòng Smart TV tương thích (Android TV, Google TV, Samsung, LG…) mà không cần thêm thiết bị phụ nếu TV đời mới hỗ trợ.",
    icon: MonitorPlay,
  },
  {
    title: "TV đời cũ & FPT Play Box",
    detail: "Với tivi chưa có hệ điều hành thông minh hoặc muốn điều khiển qua giao diện Box riêng, bạn có thể trao đổi khi đăng ký để được tư vấn thiết bị FPT Play Box theo chính sách gói hiện hành.",
    icon: Tv,
  },
  {
    title: "Điện thoại, máy tính bảng & web",
    detail: "Tài khoản FPT Play cho phép đăng nhập linh hoạt trên nhiều thiết bị theo giới hạn thiết bị đồng thời của gói dịch vụ đã chọn.",
    icon: Smartphone,
  },
];

const familyContent = [
  {
    title: "Kênh truyền hình giải trí & tin tức",
    desc: "Cập nhật nhóm kênh truyền hình trong nước và quốc tế phục vụ nhu cầu xem tin tức, thời sự và giải trí hằng ngày. Danh sách kênh thực tế tuân theo chính sách FPT Play từng thời điểm.",
  },
  {
    title: "Kho phim bộ & phim lẻ gia đình",
    desc: "Phim truyền hình châu Á, phim điện ảnh, chương trình giải trí và nội dung thiếu nhi phù hợp nhiều lứa tuổi trong gia đình.",
  },
  {
    title: "Học tập & nội dung thiếu nhi chọn lọc",
    desc: "Không gian nội dung thiếu nhi dễ quản lý cho các gia đình có trẻ nhỏ xem trên Smart TV phòng khách.",
  },
];

const registerSteps = [
  "Chọn gói Combo Internet kèm Truyền hình FPT Play phù hợp nhu cầu xem của gia đình.",
  "Cung cấp địa chỉ lắp đặt để kiểm tra hạ tầng cáp quang và xác nhận quyền lợi thiết bị theo khu vực.",
  "Sau khi hoàn tất lắp đặt đường truyền, tài khoản FPT Play được kích hoạt theo số điện thoại hợp đồng để đăng nhập trên TV và thiết bị di động.",
];

export default function TruyenHinhGuideSection() {
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Dịch vụ Truyền hình FPT Play & Combo giải trí gia đình",
    serviceType: "Truyền hình IPTV & OTT FPT Play",
    provider: {
      "@type": "Organization",
      name: "FPT Siêu Tốc",
      url: "https://gofpt.vn",
      telephone: "+84878800400",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "VND",
      price: "220000",
      url: "https://gofpt.vn/truyen-hinh-fpt",
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <section className="border-t border-[#D6DFE8] bg-white py-10 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <div className="mx-auto max-w-[1200px] space-y-10 px-4 min-[1240px]:px-0">
        {/* Compatible devices */}
        <div className="space-y-4">
          <div className="max-w-3xl space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0068B5]">
              Thiết bị tương thích FPT Play
            </p>
            <h2 className="text-xl font-extrabold tracking-tight text-[#063865] sm:text-2xl">
              Xem Truyền hình FPT Play trên Smart TV hay FPT Play Box?
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[#475569]">
              Tùy vào dòng TV sẵn có trong nhà, bạn có thể chọn cài ứng dụng trực tiếp hoặc dùng kèm đầu thu theo chính sách hiện hành.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {deviceOptions.map(({ title, detail, icon: Icon }) => (
              <div key={title} className="rounded-[8px] border border-[#D6DFE8] bg-[#F7F8FA] p-4 space-y-2">
                <span className="grid h-9 w-9 place-items-center rounded-[6px] border border-[#D6DFE8] bg-white text-[#0068B5]">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="text-sm font-bold text-[#063865]">{title}</h3>
                <p className="text-xs leading-relaxed text-[#475569]">{detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Family entertainment content */}
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold tracking-tight text-[#063865] sm:text-2xl">
            Nhóm nội dung giải trí dành cho gia đình trên FPT Play
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {familyContent.map((item) => (
              <div key={item.title} className="rounded-[8px] border border-[#D6DFE8] bg-white p-4 space-y-1.5">
                <h3 className="text-sm font-bold text-[#063865]">{item.title}</h3>
                <p className="text-xs leading-relaxed text-[#475569]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Registration & activation steps */}
        <div className="rounded-[8px] border border-[#D6DFE8] bg-[#F7F8FA] p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-extrabold text-[#063865] sm:text-xl">
            Hướng dẫn đăng ký &amp; kích hoạt Truyền hình FPT Play
          </h2>
          <ul className="space-y-2">
            {registerSteps.map((step) => (
              <li key={step} className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-[#334155]">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#0068B5]" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-[#64748B]">
            Lưu ý: danh sách kênh, độ phân giải (HD/Full HD/4K tùy nội dung và thiết bị), cũng như số thiết bị đăng nhập đồng thời áp dụng theo chính sách hiện hành của FPT Play tại thời điểm đăng ký.
          </p>
        </div>

        {/* Clean cross-link separating sports intent */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link
            href="/combo-ngoai-hang-anh"
            className="group rounded-[8px] border border-[#B9D6EF] bg-[#EEF6FF] p-4 transition-colors hover:border-[#0068B5]"
          >
            <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#063865]">
              <span>Quan tâm thể thao &amp; Ngoại Hạng Anh?</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0068B5]" />
            </span>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Xem chi tiết gói Combo Internet kết hợp thể thao bản quyền.
            </p>
          </Link>
          <Link
            href="/bang-gia"
            className="group rounded-[8px] border border-[#D6DFE8] bg-white p-4 transition-colors hover:border-[#0068B5]"
          >
            <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#063865]">
              <span>So sánh bảng giá Internet &amp; Combo</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0068B5]" />
            </span>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Đối chiếu gói chỉ Internet và các gói Combo kèm truyền hình.
            </p>
          </Link>
          <Link
            href="/lap-mang-fpt"
            className="group rounded-[8px] border border-[#D6DFE8] bg-white p-4 transition-colors hover:border-[#0068B5]"
          >
            <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#063865]">
              <span>Tư vấn lắp đặt Internet gia đình</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0068B5]" />
            </span>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Chọn băng thông và vị trí đặt Modem Wi-Fi 6 theo loại nhà.
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
}
