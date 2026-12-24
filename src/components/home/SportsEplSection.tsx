"use client";

import { Tv, Trophy, Smartphone, CheckCircle, ArrowRight } from "lucide-react";
import { useLeadModal } from "@/context/LeadModalContext";

export default function SportsEplSection() {
  const { openLeadModal } = useLeadModal();

  const handleRegisterEpl = () => {
    openLeadModal("Combo GIGA");
  };

  return (
    <section id="ngoai-hang-anh" className="border-b border-[#D6DFE8] bg-white py-10 sm:py-12 scroll-mt-16 sm:scroll-mt-20">
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        <div className="rounded-[8px] border border-[#1E3454] bg-[#063865] p-6 text-white sm:p-8 lg:p-10">

          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10">
            {/* Left Text */}
            <div className="space-y-4 text-center sm:space-y-5 lg:col-span-7 lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#3B6A99] bg-[#0B467C] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FFAA72]">
                <img
                  src="/images/icons/svg/ngoai-hang-anh.svg"
                  alt="EPL"
                  width={16}
                  height={16}
                  loading="lazy"
                  decoding="async"
                  className="w-4 h-4 object-contain shrink-0 brightness-0 invert"
                />
                <span>Bản Quyền Trực Tiếp Ngoại Hạng Anh (EPL)</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-[40px] font-extrabold tracking-tight leading-snug sm:leading-tight text-white">
                Trực Tiếp Ngoại Hạng Anh Full HD{" "}
                <span className="font-extrabold text-[#FFAA72]">
                  Trên Smart TV &amp; FPT Play
                </span>
              </h2>

              <p className="text-[14px] sm:text-[15px] text-[#E4F2FF] leading-relaxed max-w-2xl font-normal mx-auto lg:mx-0">
                Không bỏ lỡ bất kỳ trận cầu nảy lửa nào của Manchester United, Arsenal, Liverpool, Manchester City hay Chelsea. Hình ảnh chuẩn Full HD sắc nét, không lo giật lag hay chèn quảng cáo phiền toái.
              </p>

              {/* Feature Bullets - Concept A Corporate Telecom */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-0.5 text-left">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-[6px] bg-[#0B467C] border border-[#3B6A99] flex items-center justify-center shrink-0 mt-0.5 p-1.5">
                    <img
                      src="/images/icons/svg/ngoai-hang-anh.svg"
                      alt="EPL"
                      width={20}
                      height={20}
                      loading="lazy"
                      decoding="async"
                      className="w-5 h-5 object-contain brightness-0 invert"
                    />
                  </div>
                  <div>
                    <h3 className="text-[13.5px] sm:text-sm font-bold text-white">Bản Quyền Trọn Vẹn EPL</h3>
                    <p className="text-[12px] text-[#E4F2FF] font-normal">Bình luận tiếng Việt sôi động, trực tiếp các vòng đấu</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-[6px] bg-[#0B467C] border border-[#3B6A99] flex items-center justify-center shrink-0 mt-0.5 p-1.5">
                    <img
                      src="/images/icons/svg/smart-tv.svg"
                      alt="Smart TV"
                      width={20}
                      height={20}
                      loading="lazy"
                      decoding="async"
                      className="w-5 h-5 object-contain brightness-0 invert"
                    />
                  </div>
                  <div>
                    <h3 className="text-[13.5px] sm:text-sm font-bold text-white">Xem Trực Tiếp Trên Smart TV</h3>
                    <p className="text-[12px] text-[#E4F2FF] font-normal">Cài app FPT Play trên TV Samsung, Sony, LG không cần Box</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-[6px] bg-[#0B467C] border border-[#3B6A99] flex items-center justify-center shrink-0 mt-0.5 p-1.5">
                    <img
                      src="/images/icons/svg/kenh-truyen-hinh.svg"
                      alt="Kênh Truyền Hình"
                      width={20}
                      height={20}
                      loading="lazy"
                      decoding="async"
                      className="w-5 h-5 object-contain brightness-0 invert"
                    />
                  </div>
                  <div>
                    <h3 className="text-[13.5px] sm:text-sm font-bold text-white">Gần 170 Kênh Truyền Hình</h3>
                    <p className="text-[12px] text-[#E4F2FF] font-normal">Kho phim điện ảnh, HBO, Warner TV, kênh thiếu nhi</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-[6px] bg-[#0B467C] border border-[#3B6A99] flex items-center justify-center shrink-0 mt-0.5 p-1.5">
                    <img
                      src="/images/icons/svg/da-thiet-bi.svg"
                      alt="Đa Thiết Bị"
                      width={20}
                      height={20}
                      loading="lazy"
                      decoding="async"
                      className="w-5 h-5 object-contain brightness-0 invert"
                    />
                  </div>
                  <div>
                    <h3 className="text-[13.5px] sm:text-sm font-bold text-white">Xem Trên Nhiều Thiết Bị</h3>
                    <p className="text-[12px] text-[#E4F2FF] font-normal">Đăng nhập đồng thời trên Smart TV, điện thoại, máy tính</p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleRegisterEpl}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-[6px] bg-[#D04400] hover:bg-[#B93800] active:bg-[#9A2D00] px-6 text-[14px] font-semibold text-white transition-colors cursor-pointer"
                >
                  <span className="sm:hidden">Đăng ký Combo GIGA 220K/tháng</span>
                  <span className="hidden sm:inline">Đăng ký Combo GIGA EPL 220K/tháng</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>

            {/* Right Highlight Box - Concept A Square Navy Card */}
            <div className="lg:col-span-5">
              <div className="rounded-[8px] bg-[#10213A] border border-[#3B6A99] p-4 sm:p-5 lg:p-6 space-y-3.5 sm:space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-[#244E78] pb-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white">Combo GIGA (Ngoại Hạng Anh)</h3>
                  </div>
                  <div className="flex items-baseline gap-1 sm:text-right">
                    <span className="text-xs text-[#E4F2FF] font-medium">Chỉ</span>
                    <span className="text-xl sm:text-2xl font-extrabold text-[#FFAA72] tabular-nums">220.000đ</span>
                    <span className="text-xs text-[#E4F2FF] font-medium">/tháng</span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-[6px] border border-[#244E78]">
                  <picture>
                    <source
                      type="image/avif"
                      srcSet="/images/lifestyle/football-home-480.avif 480w, /images/lifestyle/football-home-800.avif 800w"
                      sizes="(max-width: 767px) 100vw, 480px"
                    />
                    <source
                      type="image/webp"
                      srcSet="/images/lifestyle/football-home-480.webp 480w, /images/lifestyle/football-home-800.webp 800w"
                      sizes="(max-width: 767px) 100vw, 480px"
                    />
                    <img
                      src="/images/lifestyle/football-home-480.webp"
                      alt="Gia đình xem bóng đá trên TV tại nhà"
                      width={800}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="block aspect-[4/3] w-full object-cover"
                    />
                  </picture>
                </div>

                <ul className="space-y-2 text-[13px] sm:text-sm text-[#E4F2FF]">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#FFAA72] shrink-0" />
                    <span>Internet Wi-Fi 6 tốc độ 300 Mbps cực nhanh</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#FFAA72] shrink-0" />
                    <span>Bản quyền Ngoại hạng Anh chuẩn Full HD</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#FFAA72] shrink-0" />
                    <span>Xem trực tiếp App FPT Play trên Smart TV (Không cần Box)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#FFAA72] shrink-0" />
                    <span>Gần 170 kênh truyền hình FPT Play giải trí cho cả nhà</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#FFAA72] shrink-0" />
                    <span>Tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S), không cần trả trước, miễn phí lắp đặt &amp; Cloud 7 ngày</span>
                  </li>
                </ul>

                <div className="p-3 rounded-[6px] bg-[#0B467C] border border-[#3B6A99] text-[12px] text-[#E4F2FF]">
                  <strong className="text-white font-bold">Đăng ký hôm nay:</strong> Kỹ thuật viên hỗ trợ lắp đặt hoàn thiện và hướng dẫn sử dụng tận nhà trong 24 giờ.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
