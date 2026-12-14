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
    <section className="py-8 sm:py-12 lg:py-16 bg-white border-b border-[#E4E8ED]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fpt-light text-fpt-dark border border-orange-200/80 font-bold text-xs uppercase tracking-wider mb-2.5 shadow-xs">
            <img
              src="/images/icons/svg/lap-dat.svg"
              alt="Quy trình"
              width={16}
              height={16}
              loading="lazy"
              decoding="async"
              className="w-4 h-4 object-contain shrink-0"
            />
            <span>Quy Trình Chuẩn Hóa</span>
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight break-words">
            4 Bước Đăng Ký &amp; Lắp Đặt Siêu Tốc Trong 24 Giờ
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#334155] font-medium">
            Thủ tục đăng ký đơn giản, hỗ trợ khảo sát hạ tầng tận nơi miễn phí theo chính sách khu vực.
          </p>
        </div>

        <ol className="grid gap-5 lg:grid-cols-4">
          {steps.map(item => (
            <li key={item.step} className="flex items-start gap-4 lg:flex-col lg:border-t lg:border-slate-200 lg:pt-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-fpt-light font-bold text-fpt-dark">{item.step}</span>
              <div>
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>

        {showDetails && <div className="mt-6 text-center">
          <Link
            href="/quy-trinh-lap-dat"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F4F6FB] hover:bg-fpt-light border border-[#E4E8ED] hover:border-orange-300 text-xs sm:text-sm font-bold text-[#0F172A] hover:text-fpt-dark transition-all whitespace-nowrap"
          >
            <span>Xem chi tiết thủ tục &amp; vùng phủ sóng</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>}
      </div>
    </section>
  );
}
