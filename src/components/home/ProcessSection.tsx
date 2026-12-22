import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function ProcessSection({ showDetails = true }: { showDetails?: boolean }) {
  const steps = [
    {
      step: "01",
      title: "Gửi Yêu Cầu Tư Vấn",
      desc: "Chỉ mất 30 giây điền số điện thoại và địa chỉ hoặc bấm gọi Hotline 0878 800 400.",
    },
    {
      step: "02",
      title: "Khảo Sát Hạ Tầng & Báo Giá",
      desc: "Chuyên viên liên hệ lại sau 5 - 15 phút, kiểm tra cổng quang tại địa chỉ nhà bạn và báo giá chuẩn xác.",
    },
    {
      step: "03",
      title: "Ký Hợp Đồng Điện Tử",
      desc: "Ký hợp đồng online bảo mật qua tin nhắn OTP hoặc nhân viên hỗ trợ tận nhà theo yêu cầu.",
    },
    {
      step: "04",
      title: "Lắp Đặt & Bàn Giao Trong 24H",
      desc: "Kỹ thuật viên kéo cáp quang, trang bị modem Wi-Fi 6, đo kiểm tốc độ và bàn giao nghiệm thu.",
    },
  ];

  return (
    <section className="border-b border-[#D6DFE8] bg-[#F7F8FA] py-10 sm:py-14">
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        <div className="mx-auto mb-7 max-w-3xl text-center sm:mb-9">
          <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D6DFE8] bg-white px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#063865]">
            <img
              src="/images/icons/svg/lap-dat.svg"
              alt="Quy trình"
              width={16}
              height={16}
              loading="lazy"
              decoding="async"
              className="h-4 w-4 shrink-0 object-contain"
            />
            <span>Quy Trình Chuẩn Hóa</span>
          </span>
          <h2 className="mt-2.5 break-words text-[24px] font-extrabold tracking-tight text-[#063865] sm:text-[32px]">
            4 Bước Đăng Ký &amp; Lắp Đặt Siêu Tốc Trong 24 Giờ
          </h2>
          <p className="mt-2 text-[14.5px] font-medium text-[#475569]">
            Thủ tục đăng ký đơn giản, hỗ trợ khảo sát hạ tầng tận nơi miễn phí theo chính sách khu vực.
          </p>
        </div>

        <ol className="grid gap-4 lg:grid-cols-4">
          {steps.map(item => (
            <li key={item.step} className="flex items-start gap-4 rounded-[8px] border border-[#D6DFE8] border-t-[3px] border-t-[#063865] bg-white p-5 lg:flex-col">
              <span className="grid size-10 shrink-0 place-items-center rounded-[6px] bg-[#063865] text-sm font-bold text-white">{item.step}</span>
              <div>
                <h3 className="font-bold text-[#0F172A]">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>

        {showDetails && <div className="mt-7 text-center">
          <Link
            href="/quy-trinh-lap-dat"
            className="inline-flex min-h-[46px] items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#78869B] bg-white px-5 text-sm font-semibold text-[#063865] transition-colors hover:bg-[#EEF6FF] hover:text-[#0068B5]"
          >
            <span>Xem chi tiết thủ tục &amp; vùng phủ sóng</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>}
      </div>
    </section>
  );
}
