"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLeadModal } from "@/context/LeadModalContext";
import { useSiteConfig } from "@/context/ConfigContext";
import { fbTracker } from "@/components/tracking/MetaPixel";
import { googleTracker, trackGoogleConversion } from "@/components/tracking/GoogleAds";
import { ClipboardPenLine, Home, PhoneCall, Tag } from "lucide-react";

const baseItemClass =
  "relative flex min-h-[48px] min-w-[44px] select-none flex-col items-center justify-center gap-1 rounded-[6px] px-0.5 text-[10.5px] font-semibold leading-none tracking-[-0.01em] text-[#10213A] transition-colors hover:bg-[#F7F8FA] active:bg-[#EEF2F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005CB8] focus-visible:ring-inset aria-[current=page]:bg-[#F0F5FA] aria-[current=page]:font-bold aria-[current=page]:text-[#10213A] min-[360px]:text-[11px] min-[360px]:tracking-normal";
const iconClass = "h-5 w-5 shrink-0 stroke-[1.9] text-[#10213A]";

interface StickyMobileBarProps {
  menuOpen?: boolean;
  onOpenMenu?: (trigger: HTMLButtonElement) => void;
}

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
      aria-label="Thanh điều hướng di động"
      className="mobile-site-bar fixed inset-x-0 bottom-0 z-40 border-t border-[#D6DFE8] bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid h-[var(--mobile-navigation-height)] grid-cols-5 items-stretch gap-1 px-1.5 py-1.5">
        {/* 1. Trang chủ */}
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className={baseItemClass}
        >
          {isHome && (
            <span
              aria-hidden="true"
              className="absolute inset-x-3 -top-1.5 h-[2px] bg-[#10213A]"
            />
          )}
          <Home aria-hidden="true" className={iconClass} />
          <span className="whitespace-nowrap">Trang chủ</span>
        </Link>

        {/* 2. Bảng giá */}
        <Link
          href="/bang-gia"
          aria-current={isPricing ? "page" : undefined}
          className={baseItemClass}
        >
          {isPricing && (
            <span
              aria-hidden="true"
              className="absolute inset-x-3 -top-1.5 h-[2px] bg-[#10213A]"
            />
          )}
          <Tag aria-hidden="true" className={iconClass} />
          <span className="whitespace-nowrap">Bảng giá</span>
        </Link>

        {/* 3. Đăng ký (Center solid #D04400 CTA, white icon & text, 6px radius — Concept A) */}
        <button
          type="button"
          data-mobile-cta="true"
          onClick={handleOpenRegister}
          className="flex min-h-[48px] min-w-[44px] select-none flex-col items-center justify-center gap-1 rounded-[6px] bg-[#D04400] px-1 text-[10.5px] font-bold leading-none tracking-[-0.01em] text-white transition-colors hover:bg-[#B93800] active:bg-[#9A2D00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005CB8] focus-visible:ring-offset-1 min-[360px]:text-[11px] min-[360px]:tracking-normal"
        >
          <ClipboardPenLine aria-hidden="true" className="h-5 w-5 shrink-0 stroke-[2] text-white" />
          <span className="whitespace-nowrap">Đăng ký</span>
        </button>

        {/* 4. Gọi ngay */}
        <a
          href={siteConfig.contact.hotlineTel}
          onClick={handleContactClick}
          aria-label={`Gọi ngay ${siteConfig.contact.hotlineDisplay}`}
          className={baseItemClass}
        >
          <PhoneCall aria-hidden="true" className={iconClass} />
          <span className="whitespace-nowrap">Gọi ngay</span>
        </a>

        {/* 5. Zalo (real Zalo logo) */}
        <a
          href={zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleZaloClick}
          aria-label="Chat với tư vấn viên qua Zalo"
          className={baseItemClass}
        >
          <img
            src="/images/icons/zalo.svg"
            alt=""
            width={22}
            height={22}
            className="h-[22px] w-[22px] shrink-0 object-contain"
          />
          <span className="whitespace-nowrap">Zalo</span>
        </a>
      </div>
    </nav>
  );
}
