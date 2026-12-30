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

const navItemBase =
  "flex min-h-[44px] min-w-[48px] flex-col items-center justify-center rounded-xl px-2 py-1 select-none transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005CB8]";
const navItemActive = "bg-orange-50 text-[#EA580C] font-bold";
const navItemIdle = "text-slate-500 font-medium hover:text-slate-700";

const HomeIcon = (
  <svg
    className="h-[18px] w-[18px] shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 10.5L12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
  </svg>
);

const TagIcon = (
  <svg
    className="h-[18px] w-[18px] shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
    <circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" />
  </svg>
);

const RegisterIcon = (
  <svg
    className="h-4 w-4 shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="4" y="3" width="14" height="18" rx="2" />
    <path d="M8 3v2h6V3" />
    <path d="M8 10h4" />
    <path d="M8 14h3" />
    <path d="M16.5 11.5l3 3-5.5 5.5H11v-3l5.5-5.5z" />
  </svg>
);

const PhoneIcon = (
  <svg
    className="h-4 w-4 shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    <path d="M14.5 4.5a5 5 0 0 1 5 5" />
    <path d="M14.5 8a1.5 1.5 0 0 1 1.5 1.5" />
  </svg>
);

const ZaloIcon = (
  <svg
    className="h-5 w-5 shrink-0"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
  >
    <rect width="36" height="36" rx="9" fill="#0068FF" />
    <path
      d="M18 6C11.373 6 6 10.67 6 16.43c0 3.168 1.622 6.008 4.184 7.924-.144 1.28-.675 3.01-1.39 4.213-.123.208.057.466.292.41 2.09-.501 4.44-1.503 5.66-2.203 1.035.255 2.132.393 3.254.393 6.627 0 12-4.67 12-10.43C30 10.67 24.627 6 18 6Z"
      fill="#fff"
    />
    <text
      x="18"
      y="19.5"
      textAnchor="middle"
      fill="#0068FF"
      fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
      fontWeight="800"
      fontSize="8.6"
    >
      Zalo
    </text>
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
    <div className="mobile-site-bar fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(15,23,42,0.06)] [contain:layout_style] md:hidden">
      <nav
        aria-label="Thanh điều hướng di động"
        className="flex h-[var(--mobile-navigation-height)] w-full items-center justify-between gap-2 px-2"
      >
        {/* Cụm 1: Điều hướng nhanh */}
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href="/"
            aria-current={isHome ? "page" : undefined}
            className={`${navItemBase} ${isHome ? navItemActive : navItemIdle}`}
          >
            {HomeIcon}
            <span className="mt-1 whitespace-nowrap text-[9.5px] leading-none">
              Trang chủ
            </span>
          </Link>

          <Link
            href="/bang-gia"
            aria-current={isPricing ? "page" : undefined}
            className={`${navItemBase} ${isPricing ? navItemActive : navItemIdle}`}
          >
            {TagIcon}
            <span className="mt-1 whitespace-nowrap text-[9.5px] leading-none">
              Bảng giá
            </span>
          </Link>
        </div>

        {/* Vách ngăn 2 cụm */}
        <div aria-hidden="true" className="h-7 w-px shrink-0 bg-slate-200" />

        {/* Cụm 2: Hành động chuyển đổi */}
        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
          <button
            type="button"
            data-mobile-cta="true"
            onClick={handleOpenRegister}
            className="flex h-10 min-[360px]:h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#EA580C] px-2.5 text-[11.5px] font-extrabold text-white shadow-md shadow-orange-500/25 select-none whitespace-nowrap transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005CB8] focus-visible:ring-offset-1"
          >
            {RegisterIcon}
            <span>Đăng ký</span>
          </button>

          <a
            href={siteConfig.contact.hotlineTel}
            onClick={handleContactClick}
            title={`Gọi ngay ${siteConfig.contact.hotlineDisplay}`}
            aria-label={`Gọi ngay ${siteConfig.contact.hotlineDisplay}`}
            className="flex h-10 w-10 min-[360px]:h-11 min-[360px]:w-11 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 select-none transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005CB8]"
          >
            {PhoneIcon}
          </a>

          <a
            href={zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleZaloClick}
            title="Chat Zalo tư vấn"
            aria-label="Chat với tư vấn viên qua Zalo"
            className="flex h-10 w-10 min-[360px]:h-11 min-[360px]:w-11 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 select-none transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005CB8]"
          >
            {ZaloIcon}
          </a>
        </div>
      </nav>
    </div>
  );
}
