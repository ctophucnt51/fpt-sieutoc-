import Link from "next/link";
import { ArrowRight, CheckCircle2, MonitorPlay, Smartphone, Tv } from "lucide-react";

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
  return (
    <section className="border-t border-[#D6DFE8] bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-[1200px] space-y-12 px-3.5 sm:px-4 min-[1240px]:px-0">
        {/* Compatible devices */}
        <div className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#C4DDF7] bg-[#EEF6FF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#005BAC]">
              <Tv aria-hidden="true" className="h-3.5 w-3.5" />
              Thiết bị tương thích FPT Play
            </p>
            <h2 className="text-[22px] font-extrabold leading-tight tracking-tight text-[#063865] sm:text-[28px]">
              Xem Truyền hình FPT Play trên Smart TV hay FPT Play Box?
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[#5F6F85] sm:text-[14.5px]">
              Tùy vào dòng TV sẵn có trong nhà, bạn có thể chọn cài ứng dụng trực tiếp hoặc dùng kèm đầu thu theo chính sách hiện hành.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {deviceOptions.map(({ title, detail, icon: Icon }) => (
              <article
                key={title}
                className="relative overflow-hidden rounded-[18px] border border-[#E4EAF2] bg-white p-5 shadow-[0_10px_28px_-14px_rgba(18,38,63,0.12)] transition-[transform,box-shadow,border-color] duration-300 sm:p-6 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#D0DBE9] [@media(hover:hover)]:hover:shadow-[0_18px_38px_-16px_rgba(18,38,63,0.2)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[4px] bg-gradient-to-r from-[#0070D2] to-[#7CC0F8]"
                />
                <span className="mb-3 grid h-10 w-10 place-items-center rounded-[12px] border border-[#C4DDF7] bg-[#EEF6FF] text-[#0068B5]">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="text-[15.5px] font-extrabold text-[#0F1E33]">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#5F6F85]">{detail}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Family entertainment content */}
        <div className="space-y-5">
          <h2 className="text-[22px] font-extrabold leading-tight tracking-tight text-[#063865] sm:text-[26px]">
            Nhóm nội dung giải trí dành cho gia đình trên FPT Play
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {familyContent.map((item) => (
              <article
                key={item.title}
                className="rounded-[18px] border border-[#E4EAF2] bg-[#F6F9FD] p-5 shadow-[0_6px_20px_-12px_rgba(18,38,63,0.1)]"
              >
                <h3 className="text-[15.5px] font-extrabold text-[#0F1E33]">{item.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569]">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Registration & activation steps */}
        <div className="relative overflow-hidden rounded-[20px] border border-[#E4EAF2] bg-[#F5F8FC] p-5 shadow-[0_10px_28px_-14px_rgba(18,38,63,0.1)] sm:p-7 space-y-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[4px] bg-gradient-to-r from-[#0070D2] to-[#7CC0F8]"
          />
          <h2 className="text-[18px] font-extrabold text-[#063865] sm:text-[21px]">
            Hướng dẫn đăng ký &amp; kích hoạt Truyền hình FPT Play
          </h2>
          <ul className="space-y-2.5">
            {registerSteps.map((step) => (
              <li
                key={step}
                className="flex items-start gap-2.5 rounded-[12px] border border-[#E4EAF2] bg-white p-3.5 text-[13px] leading-relaxed text-[#2C3E55] sm:text-[13.5px]"
              >
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#0070D2]" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs leading-relaxed text-[#64748B]">
            Lưu ý: danh sách kênh, độ phân giải (HD/Full HD/4K tùy nội dung và thiết bị), cũng như số thiết bị đăng nhập đồng thời áp dụng theo chính sách hiện hành của FPT Play tại thời điểm đăng ký.
          </p>
        </div>

        {/* Clean cross-link separating sports intent */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/combo-ngoai-hang-anh"
            className="group rounded-[16px] border border-[#C4DDF7] bg-[#EEF6FF] p-5 shadow-[0_6px_18px_-12px_rgba(0,104,181,0.2)] transition-[transform,box-shadow,border-color] duration-200 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#0070D2] [@media(hover:hover)]:hover:shadow-md"
          >
            <span className="flex items-center justify-between gap-2 text-[15px] font-extrabold text-[#063865]">
              <span>Quan tâm thể thao &amp; Ngoại Hạng Anh?</span>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#0068B5] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
            </span>
            <p className="mt-2 text-[13px] leading-relaxed text-[#475569]">
              Xem chi tiết gói Combo Internet kết hợp thể thao bản quyền.
            </p>
          </Link>
          <Link
            href="/bang-gia"
            className="group rounded-[16px] border border-[#E4EAF2] bg-white p-5 shadow-[0_6px_18px_-12px_rgba(18,38,63,0.1)] transition-[transform,box-shadow,border-color] duration-200 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#0070D2] [@media(hover:hover)]:hover:shadow-md"
          >
            <span className="flex items-center justify-between gap-2 text-[15px] font-extrabold text-[#063865] group-hover:text-[#0068B5]">
              <span>So sánh bảng giá Internet &amp; Combo</span>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#F6F9FD] border border-[#D9E6F7] text-[#0068B5] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
            </span>
            <p className="mt-2 text-[13px] leading-relaxed text-[#5F6F85]">
              Đối chiếu gói chỉ Internet và các gói Combo kèm truyền hình.
            </p>
          </Link>
          <Link
            href="/lap-mang-fpt"
            className="group rounded-[16px] border border-[#E4EAF2] bg-white p-5 shadow-[0_6px_18px_-12px_rgba(18,38,63,0.1)] transition-[transform,box-shadow,border-color] duration-200 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#0070D2] [@media(hover:hover)]:hover:shadow-md"
          >
            <span className="flex items-center justify-between gap-2 text-[15px] font-extrabold text-[#063865] group-hover:text-[#0068B5]">
              <span>Tư vấn lắp đặt Internet gia đình</span>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#F6F9FD] border border-[#D9E6F7] text-[#0068B5] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
            </span>
            <p className="mt-2 text-[13px] leading-relaxed text-[#5F6F85]">
              Chọn băng thông và vị trí đặt Modem Wi-Fi 6 theo loại nhà.
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
}
