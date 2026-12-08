"use client";

import Image from "next/image";
import { useSiteConfig } from "@/context/ConfigContext";
import { useLeadModal } from "@/context/LeadModalContext";
import CoverageCheckForm from "@/components/forms/CoverageCheckForm";
import { ShieldCheck, ArrowRight, Check, PhoneCall, Sparkles, Router, Cctv, Trophy, MapPin } from "lucide-react";

const heroBenefits = [
  { Icon: Router, title: "Wi-Fi 6", description: "Modem theo gói" },
  { Icon: Cctv, title: "Camera FPT", description: "Tùy gói và khu vực" },
  { Icon: Trophy, title: "Ngoại Hạng Anh", description: "Xem qua FPT Play" },
  { Icon: MapPin, title: "Hạ tầng FPT", description: "Kiểm tra theo địa chỉ" },
];

interface HeroSectionProps {
  badge?: string;
  headline?: React.ReactNode;
  subheadline?: React.ReactNode;
  defaultPackage?: string;
  formHeadline?: string;
  campaignContext?: string;
  showPriorityCards?: boolean;
}

export default function HeroSection({
  badge = "Đại lý tiếp nhận đăng ký Internet FPT",
  headline = (
    <>
      Lắp Mạng FPT <span className="text-fpt-dark">Wi-Fi 6 Siêu Tốc</span>
    </>
  ),
  subheadline,
  defaultPackage = "SKY",
  formHeadline = "NHẬN TƯ VẤN MIỄN PHÍ",
  campaignContext,
  showPriorityCards = false,
}: HeroSectionProps) {
  const siteConfig = useSiteConfig();
  const { openLeadModal } = useLeadModal();

  return (
    <section className="relative bg-gradient-to-br from-[#F8FAFC] via-white to-fpt-light pt-3.5 pb-6 sm:pt-7 sm:pb-11 border-b border-[#E4E8ED] overflow-hidden max-w-full">
      {/* Subtle Nationwide Fiber Optic Infrastructure Map Backdrop (Desktop) */}
      <div className="hidden lg:block absolute right-[38%] top-1/2 -translate-y-1/2 w-[540px] h-[540px] pointer-events-none select-none opacity-[0.12]">
        <Image
          src="/images/banners/vietnam-network-map.png"
          alt=""
          aria-hidden="true"
          priority
          width={540}
          height={540}
          sizes="540px"
          className="w-full h-full object-contain"
        />
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_auto_auto_minmax(0,1fr)] lg:gap-x-10 lg:gap-y-4">
          {/* Hero introduction and featured packages */}
          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-2 space-y-3 sm:space-y-4.5 text-left lg:text-left">
            {/* Top Pill Badge */}
            <div className="flex justify-start lg:justify-start">
              <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-white border border-[#E4E8ED] text-[11px] sm:text-xs font-semibold text-[#0F172A] shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] shrink-0" />
                <span>{badge}</span>
              </div>
            </div>

            {/* Main Headline */}
            <h1 className="text-[23px] sm:text-3xl md:text-4xl lg:text-[38px] font-black text-[#0F172A] tracking-tight leading-[1.22] sm:leading-[1.18] break-words">
              {headline}
            </h1>

            {showPriorityCards ? (
              <div className="space-y-3 sm:space-y-4 text-left max-w-2xl mx-auto lg:max-w-none">
                {/* Mobile Compact Value Summary + Hardware Strip (Gọn nhẹ, đưa thẻ gói cước lên ngay tầm mắt) */}
                <div className="sm:hidden space-y-2.5">
                  <p className="text-[12.5px] text-[#475569] leading-snug font-medium">
                    {subheadline ?? (
                      <>
                        Đăng ký lắp mạng Internet FPT đến <strong className="text-[#0F172A]">1 Gbps</strong> tại <strong className="text-[#0F172A]">TP. Cần Thơ (gồm Cần Thơ, Sóc Trăng, Hậu Giang)</strong> &bull; Lắp nhanh 24h:
                      </>
                    )}
                  </p>
                </div>

                {/* Desktop and tablet description */}
                <p className="hidden sm:block text-sm text-[#475569] leading-relaxed text-center lg:text-left font-medium">
                  {subheadline ?? (
                    <>
                      Đăng ký lắp mạng Internet cáp quang FPT tốc độ đến <strong className="text-[#0F172A]">1 Gbps</strong> tại <strong className="text-[#0F172A]">TP. Cần Thơ (gồm Cần Thơ, Sóc Trăng, Hậu Giang)</strong>, lắp đặt nhanh trong 24h:
                    </>
                  )}
                </p>

                {/* Desktop/Tablet Quick Jump CTA (Tablet only, hidden on Mobile & Desktop) */}
                <div className="hidden sm:flex lg:hidden items-center justify-center gap-2 pt-0.5">
                  <a
                    href="#lead-form"
                    className="flex-1 py-2.5 px-3 rounded-full fpt-primary-action font-extrabold text-xs text-center shadow-sm active:scale-95 transition-transform whitespace-nowrap"
                  >
                    Kiểm tra lắp đặt ↓
                  </a>
                  <a
                    href={siteConfig.contact.hotlineTel}
                    className="py-2.5 px-4 rounded-full bg-white border border-[#E4E8ED] text-[#0F172A] font-extrabold text-xs text-center shadow-2xs active:scale-95 transition-transform whitespace-nowrap"
                  >
                    Gọi {siteConfig.contact.hotlineDisplay}
                  </a>
                </div>

                {/* 2. Two Highlighted Package Cards (Tối ưu hiển thị giá, tốc độ & CTA không xuống dòng) */}
                <div className="grid grid-cols-2 gap-2 sm:gap-4">
                  {/* Card 1: Combo Net + Ngoại Hạng Anh 220K */}
                  <div
                    className="rounded-2xl bg-white p-2.5 sm:p-4 border border-[#E4E8ED] border-t-[3px] border-t-fpt-orange hover:border-fpt-orange shadow-[0_4px_16px_rgba(243,112,33,0.08)] hover:shadow-[0_8px_24px_rgba(243,112,33,0.16)] transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="hidden sm:flex items-center justify-between gap-1.5 mb-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
                          <img
                            src="/images/icons/svg/ngoai-hang-anh.svg"
                            alt="EPL"
                            width={12}
                            height={12}
                            className="w-3 h-3 object-contain shrink-0"
                          />
                          <span>Bản quyền Ngoại hạng Anh</span>
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-fpt-action text-white whitespace-nowrap">
                          PHỔ BIẾN
                        </span>
                      </div>

                      <h2 className="text-xs sm:text-[15px] font-black text-[#0F172A] group-hover:text-fpt-dark transition-colors leading-snug">
                        <span className="sm:hidden">Combo Ngoại Hạng Anh</span>
                        <span className="hidden sm:inline">Combo Internet + Ngoại Hạng Anh</span>
                      </h2>

                      <div className="flex flex-col sm:flex-row items-start sm:items-baseline justify-between gap-1 sm:gap-2 my-2">
                        <div className="flex items-baseline gap-1 whitespace-nowrap">
                          <span className="text-[clamp(1rem,4.6vw,1.25rem)] sm:text-2xl font-black text-fpt-dark tracking-tight leading-none">
                            220.000đ
                          </span>
                          <span className="text-[10px] sm:text-xs text-[#475569] font-semibold">/tháng</span>
                        </div>
                        <span className="text-[10px] font-bold text-[#0F172A] bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
                          300 Mbps
                        </span>
                      </div>

                      <ul className="hidden sm:block space-y-1 mt-2 text-xs text-[#334155]">
                        <li className="flex items-center gap-1.5 font-medium">
                          <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>Xem trực tiếp Bản quyền Ngoại hạng Anh</span>
                        </li>
                        <li className="flex items-center gap-1.5 font-medium">
                          <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>Tặng Modem Wi-Fi 6 &amp; Camera AI 0đ theo gói và khu vực</span>
                        </li>
                      </ul>
                    </div>

                    <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="hidden sm:inline text-[11px] font-semibold text-[#475569] whitespace-nowrap">Lắp đặt 24h</span>
                      <button type="button" onClick={() => openLeadModal("Combo GIGA")} className="inline-flex w-full sm:w-auto min-h-10 items-center justify-center gap-1 px-1.5 sm:px-3 py-1.5 rounded-full fpt-primary-action text-xs font-bold shadow-2xs transition-all whitespace-nowrap shrink-0">
                        <span>Chọn Combo</span>
                        <ArrowRight className="hidden sm:block w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* Card 2: Gói chỉ Internet Wi-Fi 6 195K */}
                  <div
                    className="rounded-2xl bg-white p-2.5 sm:p-4 border border-[#E4E8ED] border-t-[3px] border-t-[#0F172A] hover:border-fpt-orange shadow-2xs hover:shadow-[0_8px_24px_rgba(15,23,42,0.1)] transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="hidden sm:flex items-center justify-between gap-1.5 mb-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                          <img
                            src="/images/icons/svg/wifi-6.svg"
                            alt="Wi-Fi 6"
                            width={12}
                            height={12}
                            className="w-3 h-3 object-contain shrink-0"
                          />
                          <span>Gói Sky Wi-Fi 6</span>
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 whitespace-nowrap">
                          TIẾT KIỆM
                        </span>
                      </div>

                      <h2 className="text-xs sm:text-[15px] font-black text-[#0F172A] group-hover:text-fpt-dark transition-colors leading-snug">
                        <span className="sm:hidden">Internet Wi-Fi 6</span>
                        <span className="hidden sm:inline">Chỉ Internet Wi-Fi 6 Siêu Tốc</span>
                      </h2>

                      <div className="flex flex-col sm:flex-row items-start sm:items-baseline justify-between gap-1 sm:gap-2 my-2">
                        <div className="flex items-baseline gap-1 whitespace-nowrap">
                          <span className="text-[clamp(1rem,4.6vw,1.25rem)] sm:text-2xl font-black text-[#0F172A] tracking-tight leading-none">
                            195.000đ
                          </span>
                          <span className="text-[10px] sm:text-xs text-[#475569] font-semibold">/tháng</span>
                        </div>
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md whitespace-nowrap">
                          Đến 1 Gbps
                        </span>
                      </div>

                      <ul className="hidden sm:block space-y-1 mt-2 text-xs text-[#334155]">
                        <li className="flex items-center gap-1.5 font-medium">
                          <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>Băng thông cực đại, chịu tải 30+ thiết bị</span>
                        </li>
                        <li className="flex items-center gap-1.5 font-medium">
                          <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>Trang bị Modem Wi-Fi 6 hai băng tần</span>
                        </li>
                      </ul>
                    </div>

                    <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="hidden sm:inline text-[11px] font-semibold text-[#475569] whitespace-nowrap">Khảo sát 0đ</span>
                      <button type="button" onClick={() => openLeadModal("SKY")} className="inline-flex w-full sm:w-auto min-h-10 items-center justify-center gap-1 px-1.5 sm:px-3 py-1.5 rounded-full border border-slate-900 bg-white text-slate-900 hover:bg-slate-100 active:bg-slate-200 text-xs font-bold shadow-2xs transition-all whitespace-nowrap shrink-0">
                        <span>Chọn SKY</span>
                        <ArrowRight className="hidden sm:block w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="sm:hidden border-t border-slate-200/80 pt-4">
                  <div className="grid grid-cols-5 gap-2">
                    <a
                      href="#lead-form"
                      className="col-span-3 min-h-11 py-2.5 px-3 rounded-xl fpt-primary-action font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-[0_3px_10px_rgba(184,67,0,0.25)] active:scale-[0.98] transition-transform whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>Kiểm tra lắp đặt</span>
                    </a>
                    <a
                      href={siteConfig.contact.hotlineTel}
                      className="col-span-2 py-2.5 px-2.5 rounded-xl bg-white border border-[#E4E8ED] text-[#0F172A] font-extrabold text-xs flex items-center justify-center gap-1 shadow-2xs active:scale-[0.98] transition-transform whitespace-nowrap"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-fpt-dark shrink-0" />
                      <span>Gọi ngay</span>
                    </a>
                  </div>
                </div>

                {/* 3. Trust Strip (Hiển thị trên tablet/PC để mobile gọn nhẹ, đẩy Form lên gần hơn) */}
                <div className="hidden sm:flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-0.5 text-[11px] text-[#334155] font-semibold">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E4E8ED] shadow-2xs whitespace-nowrap">
                    <img src="/images/icons/svg/lap-dat.svg" alt="Lắp đặt" width={14} height={14} className="w-3.5 h-3.5 object-contain shrink-0" />
                    <span>Lắp đặt 24H</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E4E8ED] shadow-2xs whitespace-nowrap">
                    <img src="/images/icons/svg/khao-sat.svg" alt="Khảo sát" width={14} height={14} className="w-3.5 h-3.5 object-contain shrink-0" />
                    <span>Khảo sát 0đ</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E4E8ED] shadow-2xs whitespace-nowrap">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Hỗ trợ kỹ thuật 24/7</span>
                  </span>
                </div>
                <p className="text-[11px] text-[#475569] text-center lg:text-left leading-relaxed">
                  Giá cước đã bao gồm 10% VAT. Chính sách trang bị thiết bị và ưu đãi áp dụng theo điều kiện gói cước &amp; khu vực lắp đặt.
                </p>
              </div>
            ) : typeof subheadline === "string" ? (
              <p className="max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm lg:max-w-none">
                {subheadline}
              </p>
            ) : (
              subheadline
            )}
          </div>

          {/* Right Column: Two-Step Coverage Check Form */}
          <div className="mt-2 w-full lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-4 lg:mt-0 lg:self-center">
            <CoverageCheckForm
              layout="compact"
              defaultPackage={defaultPackage}
              formLocation={campaignContext ? `hero-${campaignContext}` : "hero-mobile-form"}
            />
          </div>

          <div className="[container-type:inline-size] lg:col-span-7 lg:col-start-1 lg:row-start-3">
            <ul aria-label="Thiết bị và tiện ích FPT" className="hero-benefits grid gap-2.5 sm:gap-3">
              {heroBenefits.map(({ Icon, title, description }) => (
                <li key={title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                  <div className="mb-2.5 grid size-9 place-items-center rounded-xl bg-fpt-light text-fpt-action">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                  </div>
                  <p className="text-sm font-extrabold leading-snug text-slate-900">{title}</p>
                  <p className="mt-1 text-xs font-medium leading-snug text-slate-600">{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
