"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLeadModal } from "@/context/LeadModalContext";
import { useSiteConfig } from "@/context/ConfigContext";
import { fbTracker } from "@/components/tracking/MetaPixel";
import { googleTracker, trackGoogleConversion } from "@/components/tracking/GoogleAds";

interface StickyMobileBarProps {
  menuOpen?: boolean;
  onOpenMenu?: (trigger: HTMLButtonElement) => void;
}

const tabBase =
  "group relative flex h-[54px] w-[56px] shrink-0 flex-col items-center justify-center gap-[3px] rounded-[14px] select-none touch-manipulation transition-[color,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F37021] max-[360px]:h-[50px] max-[360px]:w-[52px] max-[330px]:h-[48px] max-[330px]:w-[48px]";
const tabActive = "bg-[#FFF2E8] text-[#A83E00]";
const tabIdle = "text-[#55647C] hover:text-[#0F1E33]";

const HomeIcon = (
  <svg
    className="h-5 w-5 shrink-0 transition-transform duration-200 group-active:scale-92 max-[360px]:h-[19px] max-[360px]:w-[19px] max-[330px]:h-[18px] max-[330px]:w-[18px]"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 10.2 12 3l9 7.2" />
    <path d="M5 9.5V20h14V9.5" />
    <path d="M9.5 20v-6h5v6" />
  </svg>
);

const TagIcon = (
  <svg
    className="h-5 w-5 shrink-0 transition-transform duration-200 group-active:scale-92 max-[360px]:h-[19px] max-[360px]:w-[19px] max-[330px]:h-[18px] max-[330px]:w-[18px]"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z" />
    <circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

const RegisterIcon = (
  <svg
    className="h-[17px] w-[17px] shrink-0 max-[360px]:h-4 max-[360px]:w-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="5" y="4" width="14" height="17" rx="2.5" />
    <path d="M9 4.5V3h6v1.5" />
    <path d="m9 12.5 2 2 4-4" />
  </svg>
);

const PhoneIcon = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

/* Crisp pure-vector Zalo wordmark — font-independent, zero network request */
const ZaloVectorIcon = (
  <svg
    className="h-[30px] w-[30px] shrink-0 max-[360px]:h-7 max-[360px]:w-7 max-[330px]:h-[27px] max-[330px]:w-[27px]"
    viewBox="0 0 100 100"
    fill="none"
    aria-hidden="true"
  >
    <path d="M13 39 H29 L13 59 H29" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="46.5" cy="51.5" r="7" stroke="#fff" strokeWidth="7" />
    <line x1="53.5" y1="45" x2="53.5" y2="59" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    <line x1="63.5" y1="36" x2="63.5" y2="59" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    <circle cx="80.5" cy="51.5" r="7" stroke="#fff" strokeWidth="7" />
  </svg>
);

export default function StickyMobileBar(_props: StickyMobileBarProps) {
  const pathname = usePathname();
  const siteConfig = useSiteConfig();
  const { openLeadModal } = useLeadModal();

  if (pathname?.startsWith("/admin")) return null;

  const isHome = pathname === "/";
  const isPricing = pathname === "/bang-gia" || pathname?.startsWith("/bang-gia/");
  const zaloUrl = siteConfig.contact.zaloUrl || "https://zalo.me/0878800400";

  const handleOpenRegister = () => {
    fbTracker.contact("form", "Mobile Bottom Bar - Dang Ky");
    openLeadModal("GENERAL");
  };

  const handleContactClick = () => {
    fbTracker.contact("hotline", "Mobile Bottom Bar - Hotline");
    googleTracker.callConversion("hotline", "Mobile Bottom Bar - Hotline");
  };

  const handleZaloClick = () => {
    fbTracker.contact("zalo", "Mobile Bottom Bar - Zalo");
    trackGoogleConversion({ eventType: "zalo_click", packageName: "Mobile Bottom Bar - Zalo" });
  };

  return (
    <nav
      aria-label="Thanh điều hướng nhanh"
      className="mobile-site-bar fixed inset-x-0 bottom-0 z-50 border-t border-[#E4EAF2] bg-white/95 px-2.5 pt-[7px] pb-[calc(7px+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_-10px_rgba(15,30,51,0.16)] backdrop-blur-[14px] backdrop-saturate-150 [contain:layout_style] max-[360px]:px-1.5 md:hidden"
    >
      <div className="mx-auto flex max-w-[520px] items-center gap-1.5 max-[360px]:gap-1">
        {/* Cụm 1: Điều hướng Trang chủ & Bảng giá */}
        <div className="flex shrink-0 items-center gap-0.5">
          <Link
            href="/"
            aria-current={isHome ? "page" : undefined}
            className={`${tabBase} ${isHome ? tabActive : tabIdle}`}
          >
            {HomeIcon}
            <span className="whitespace-nowrap text-[11.5px] font-semibold leading-[1.15] tracking-[-0.005em] max-[360px]:text-[10.8px] max-[330px]:text-[10.4px]">
              Trang chủ
            </span>
            {isHome && (
              <span
                aria-hidden="true"
                className="absolute bottom-[3px] h-1 w-1 rounded-full bg-[#A83E00] max-[360px]:hidden"
              />
            )}
          </Link>

          <Link
            href="/bang-gia"
            aria-current={isPricing ? "page" : undefined}
            className={`${tabBase} ${isPricing ? tabActive : tabIdle}`}
          >
            {TagIcon}
            <span className="whitespace-nowrap text-[11.5px] font-semibold leading-[1.15] tracking-[-0.005em] max-[360px]:text-[10.8px] max-[330px]:text-[10.4px]">
              Bảng giá
            </span>
            {isPricing && (
              <span
                aria-hidden="true"
                className="absolute bottom-[3px] h-1 w-1 rounded-full bg-[#A83E00] max-[360px]:hidden"
              />
            )}
          </Link>
        </div>

        {/* Vách ngăn */}
        <span
          aria-hidden="true"
          className="mx-0.5 h-[30px] w-px shrink-0 bg-[#E4EAF2] max-[360px]:mx-px max-[360px]:h-[26px]"
        />

        {/* CTA Đăng ký */}
        <button
          type="button"
          data-mobile-cta="true"
          aria-label="Đăng ký gói cước"
          onClick={handleOpenRegister}
          className="inline-flex h-12 min-w-0 flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#FF822E_0%,#F37021_52%,#D9540A_100%)] px-3.5 text-[15px] font-extrabold tracking-[0.1px] text-white whitespace-nowrap shadow-[0_7px_16px_-6px_rgba(243,112,33,0.72),inset_0_1px_0_rgba(255,255,255,0.28)] [text-shadow:0_1px_2px_rgba(120,42,0,0.22)] select-none transition-[transform,filter] duration-150 hover:brightness-105 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F37021] max-[360px]:h-[46px] max-[360px]:gap-1 max-[360px]:px-2.5 max-[360px]:text-[14px] max-[330px]:h-11 max-[330px]:px-2 max-[330px]:text-[13.5px]"
        >
          {RegisterIcon}
          <span>Đăng ký</span>
        </button>

        {/* Cụm liên hệ nhanh: Gọi & Zalo */}
        <div className="flex shrink-0 items-center gap-1.5 max-[360px]:gap-1">
          <a
            href={siteConfig.contact.hotlineTel}
            onClick={handleContactClick}
            title={`Gọi ngay ${siteConfig.contact.hotlineDisplay}`}
            aria-label={`Gọi hotline ${siteConfig.contact.hotlineDisplay}`}
            className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full border border-[#15803D]/28 bg-[#EEFDF3] text-[#15803D] select-none transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-[#DCFCE7] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F37021] max-[360px]:h-[42px] max-[360px]:w-[42px] max-[330px]:h-10 max-[330px]:w-10"
          >
            {PhoneIcon}
          </a>

          <a
            href={zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleZaloClick}
            title="Chat Zalo tư vấn"
            aria-label="Chat Zalo"
            className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full border border-[#0072E0]/28 bg-[linear-gradient(180deg,#1494FF_0%,#0088FF_55%,#0072E0_100%)] shadow-[0_6px_14px_-6px_rgba(0,136,255,0.65),inset_0_1px_0_rgba(255,255,255,0.34)] select-none transition-[transform,filter,box-shadow] duration-150 hover:-translate-y-px hover:brightness-108 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F37021] max-[360px]:h-[42px] max-[360px]:w-[42px] max-[330px]:h-10 max-[330px]:w-10"
          >
            {ZaloVectorIcon}
          </a>
        </div>
      </div>
    </nav>
  );
}
