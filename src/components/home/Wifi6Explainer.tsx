"use client";

import { Router } from "lucide-react";

export default function Wifi6Explainer() {
  return (
    <section className="max-w-full overflow-hidden border-b border-[#D6DFE8] bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-12 items-center">
          
          {/* Left Column: Title & Comparison Table */}
          <div className="lg:col-span-6 space-y-4 min-w-0 max-w-full text-center lg:text-left">
            <div>
              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-[4px] border border-[#D6DFE8] bg-[#F7F8FA] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#063865]">
                <img
                  src="/images/icons/svg/wifi-6.svg"
                  alt="Wi-Fi 6"
                  width={16}
                  height={16}
                  loading="lazy"
                  decoding="async"
                  className="w-4 h-4 object-contain shrink-0"
                />
                <span>Chuẩn Wi-Fi 6 (802.11ax) Thế Hệ Mới</span>
              </span>
              <h2 className="text-[24px] font-extrabold leading-snug tracking-tight text-[#063865] sm:text-[32px]">
                Wi-Fi 6 khác gì <span className="text-[#D04400]">Wi-Fi 5?</span>
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                Wi-Fi 6 giúp nhiều thiết bị cùng kết nối khi cả nhà học online, họp video hay xem phim. Tốc độ thực tế còn tùy thiết bị và vị trí đặt modem.
              </p>
            </div>

            {/* Comparison Table with White Glassmorphism - Zero Horizontal Scroll */}
            <div className="overflow-hidden rounded-[8px] border border-[#D6DFE8] bg-white">
              {/* Mobile Card Grid (No horizontal scroll, Concept A tokens) */}
              <details className="sm:hidden divide-y divide-[#E4E8ED] text-xs">
                <summary className="cursor-pointer p-4 text-sm font-semibold text-[#063865]">So sánh thông số Wi-Fi 5 và Wi-Fi 6</summary>
                <div className="p-3 space-y-1.5">
                  <span className="font-bold text-[#0F172A] block">Tốc độ tối đa</span>
                  <div className="grid grid-cols-2 gap-2 text-[12px]">
                    <div className="p-2 rounded-[6px] bg-[#F7F8FA] text-[#334155] border border-[#D6DFE8]">
                      <span className="block text-[11px] text-[#475569] font-semibold">Wi-Fi 5 Cũ</span>
                      Đến 867 Mbps
                    </div>
                    <div className="p-2 rounded-[6px] bg-[#FFF5ED] text-[#0F172A] font-bold border border-[#FFD4B8]">
                      <span className="block text-[11px] text-[#9A2D00] font-bold">FPT Wi-Fi 6 Mới</span>
                      Lên đến 1 Gbps
                    </div>
                  </div>
                </div>

                <div className="p-3 space-y-1.5">
                  <span className="font-bold text-[#0F172A] block">Độ trễ (Ping)</span>
                  <div className="grid grid-cols-2 gap-2 text-[12px]">
                    <div className="p-2 rounded-[6px] bg-[#F7F8FA] text-[#334155] border border-[#D6DFE8]">
                      <span className="block text-[11px] text-[#475569] font-semibold">Wi-Fi 5 Cũ</span>
                      20ms – 50ms
                    </div>
                    <div className="p-2 rounded-[6px] bg-[#EEF6FF] text-[#063865] font-bold border border-[#B9D6EF]">
                      <span className="block text-[11px] text-[#0068B5] font-bold">FPT Wi-Fi 6 Mới</span>
                      &lt; 10ms (giảm 75%)
                    </div>
                  </div>
                </div>

                <div className="p-3 space-y-1.5">
                  <span className="font-bold text-[#0F172A] block">Thiết bị đồng thời</span>
                  <div className="grid grid-cols-2 gap-2 text-[12px]">
                    <div className="p-2 rounded-[6px] bg-[#F7F8FA] text-[#334155] border border-[#D6DFE8]">
                      <span className="block text-[11px] text-[#475569] font-semibold">Wi-Fi 5 Cũ</span>
                      Chỉ 8 – 12 máy
                    </div>
                    <div className="p-2 rounded-[6px] bg-[#FFF5ED] text-[#0F172A] font-bold border border-[#FFD4B8]">
                      <span className="block text-[11px] text-[#9A2D00] font-bold">FPT Wi-Fi 6 Mới</span>
                      30+ thiết bị mượt mà
                    </div>
                  </div>
                </div>

                <div className="p-3 space-y-1.5">
                  <span className="font-bold text-[#0F172A] block">Độ phủ sóng</span>
                  <div className="grid grid-cols-2 gap-2 text-[12px]">
                    <div className="p-2 rounded-[6px] bg-[#F7F8FA] text-[#334155] border border-[#D6DFE8]">
                      <span className="block text-[11px] text-[#475569] font-semibold">Wi-Fi 5 Cũ</span>
                      Trung bình
                    </div>
                    <div className="p-2 rounded-[6px] bg-[#FFF5ED] text-[#0F172A] font-bold border border-[#FFD4B8]">
                      <span className="block text-[11px] text-[#9A2D00] font-bold">FPT Wi-Fi 6 Mới</span>
                      Xuyên tường, Mesh
                    </div>
                  </div>
                </div>
              </details>

              {/* Desktop / Tablet Table View (Hidden on mobile) */}
              <div className="hidden sm:block text-xs sm:text-sm">
                {/* Table Header */}
                <div className="grid grid-cols-3 bg-[#F7F8FA] p-3.5 font-bold text-[#063865] border-b border-[#D6DFE8]">
                  <div>Tiêu chí</div>
                  <div className="text-[#475569] font-bold">Wi-Fi 5 Cũ</div>
                  <div className="text-[#D04400] font-extrabold">FPT Wi-Fi 6 Mới</div>
                </div>

                {/* Table Rows */}
                <div className="divide-y divide-[#E4E8ED] text-[#334155]">
                  <div className="grid grid-cols-3 p-3.5 items-center hover:bg-[#F7F8FA] transition-colors">
                    <span className="font-semibold text-[#0F172A]">Tốc độ tối đa</span>
                    <span className="text-[#475569]">Đến 867 Mbps</span>
                    <span className="font-bold text-[#0F172A]">Lên đến 1 Gbps</span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5 items-center hover:bg-[#F7F8FA] transition-colors">
                    <span className="font-semibold text-[#0F172A]">Độ trễ (Ping)</span>
                    <span className="text-[#475569]">20ms - 50ms</span>
                    <span className="font-bold text-[#0068B5]">Giảm đến 75% (&lt; 10ms)</span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5 items-center hover:bg-[#F7F8FA] transition-colors">
                    <span className="font-semibold text-[#0F172A]">Thiết bị đồng thời</span>
                    <span className="text-[#475569]">Chỉ 8 - 12 máy</span>
                    <span className="font-bold text-[#063865]">30+ thiết bị mượt mà</span>
                  </div>
                  <div className="grid grid-cols-3 p-3.5 items-center hover:bg-[#F7F8FA] transition-colors">
                    <span className="font-semibold text-[#0F172A]">Độ phủ sóng</span>
                    <span className="text-[#475569]">Trung bình</span>
                    <span className="font-bold text-[#0F172A]">Xuyên tường, hỗ trợ Mesh</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 4 Key Pillars + Product Showcase */}
          <div className="lg:col-span-6 space-y-3.5 min-w-0 max-w-full">
            <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
              <div className="p-3.5 sm:p-5 rounded-[8px] bg-white border border-[#D6DFE8]">
                <div className="w-10 h-10 rounded-[6px] bg-[#FFF5ED] border border-[#FFD4B8] p-1 flex items-center justify-center mb-3">
                  <img
                    src="/images/icons/svg/toc-do.svg"
                    alt="Tốc độ 1 Gbps"
                    width={26}
                    height={26}
                    loading="lazy"
                    decoding="async"
                    className="w-[26px] h-[26px] object-contain shrink-0"
                  />
                </div>
                <h3 className="font-bold text-sm sm:text-base text-[#0F172A] mb-1">Tốc độ tới 1 Gbps</h3>
                <p className="text-xs text-[#475569] leading-relaxed font-normal">
                  Phù hợp để xem phim 4K và tải tệp lớn với gói hỗ trợ 1 Gbps.
                </p>
              </div>

              <div className="p-3.5 sm:p-5 rounded-[8px] bg-white border border-[#D6DFE8]">
                <div className="w-10 h-10 rounded-[6px] bg-[#EEF6FF] border border-[#B9D6EF] p-1 flex items-center justify-center mb-3">
                  <img
                    src="/images/icons/svg/gaming.svg"
                    alt="Low Ping Gaming"
                    width={26}
                    height={26}
                    loading="lazy"
                    decoding="async"
                    className="w-[26px] h-[26px] object-contain shrink-0"
                  />
                </div>
                <h3 className="font-bold text-sm sm:text-base text-[#0F172A] mb-1">Độ trễ thấp</h3>
                <p className="text-xs text-[#475569] leading-relaxed font-normal">
                  OFDMA giúp giảm thời gian chờ khi nhiều thiết bị truy cập.
                </p>
              </div>

              <div className="p-3.5 sm:p-5 rounded-[8px] bg-white border border-[#D6DFE8]">
                <div className="w-10 h-10 rounded-[6px] bg-[#EEF6FF] border border-[#B9D6EF] p-1 flex items-center justify-center mb-3">
                  <img
                    src="/images/icons/svg/wifi-mesh.svg"
                    alt="Wi-Fi Mesh"
                    width={26}
                    height={26}
                    loading="lazy"
                    decoding="async"
                    className="w-[26px] h-[26px] object-contain shrink-0"
                  />
                </div>
                <h3 className="font-bold text-sm sm:text-base text-[#0F172A] mb-1">Mở rộng bằng Mesh</h3>
                <p className="text-xs text-[#475569] leading-relaxed font-normal">
                  Có thể thêm điểm Mesh cho các tầng và phòng xa modem.
                </p>
              </div>

              <div className="p-3.5 sm:p-5 rounded-[8px] bg-white border border-[#D6DFE8]">
                <div className="w-10 h-10 rounded-[6px] bg-[#F7F8FA] border border-[#D6DFE8] p-1 flex items-center justify-center mb-3">
                  <img
                    src="/images/icons/svg/bao-hanh.svg"
                    alt="Bảo Hành"
                    width={26}
                    height={26}
                    loading="lazy"
                    decoding="async"
                    className="w-[26px] h-[26px] object-contain shrink-0"
                  />
                </div>
                <h3 className="font-bold text-sm sm:text-base text-[#0F172A] mb-1">Bảo hành thiết bị</h3>
                <p className="text-xs text-[#475569] leading-relaxed font-normal">
                  FPT Telecom áp dụng chính sách bảo hành theo hợp đồng.
                </p>
              </div>
            </div>

            <article id="modem-wifi-6-spec" className="scroll-mt-20 overflow-hidden rounded-[8px] border border-[#D6DFE8] bg-white lg:scroll-mt-28">
              <div className="grid min-w-0 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <div className="grid min-h-36 place-items-center border-b border-[var(--product-border-device)] bg-[var(--product-bg-device)] px-4 py-3 sm:min-h-full sm:border-b-0 sm:border-r">
                  <img
                    src="/images/opt/products/modem-fpt-wifi6-real-320.webp"
                    alt="Modem Wi-Fi 6 FPT"
                    width={320}
                    height={327}
                    loading="lazy"
                    decoding="async"
                    className="h-32 w-auto max-w-[220px] object-contain sm:h-36"
                  />
                </div>
                <div className="flex min-w-0 flex-col justify-center gap-2.5 p-4 sm:p-5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0068B5]">
                    <Router aria-hidden="true" className="size-4 shrink-0" />
                    Thiết bị tiêu chuẩn FPT
                  </p>
                  <h3 className="text-lg font-bold leading-tight tracking-tight text-[#063865] sm:text-xl">
                    Modem Wi-Fi 6 AX3000
                  </h3>
                  <ul aria-label="Thông số thiết bị" className="flex flex-wrap gap-1.5 text-xs font-semibold text-[#334155]">
                    <li className="rounded-[4px] border border-[#D6DFE8] bg-[#F7F8FA] px-2 py-1">Wi-Fi 6</li>
                    <li className="rounded-[4px] border border-[#D6DFE8] bg-[#F7F8FA] px-2 py-1">Băng tần kép</li>
                  </ul>
                  <p className="text-sm leading-relaxed text-[#475569]">
                    Thiết bị được trang bị theo chính sách từng gói cước và khu vực lắp đặt.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
