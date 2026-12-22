"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLeadModal } from "@/context/LeadModalContext";
import { useSiteConfig } from "@/context/ConfigContext";
import { fbTracker } from "@/components/tracking/MetaPixel";
import { googleTracker } from "@/components/tracking/GoogleAds";
import { ClipboardPenLine, Home, Menu, PhoneCall, Tag } from "lucide-react";

const baseItemClass =
  "relative flex min-h-[48px] min-w-[44px] select-none flex-col items-center justify-center gap-1 rounded-[6px] px-0.5 text-[10.5px] font-semibold leading-none tracking-[-0.01em] text-[#334155] transition-colors hover:bg-[#F7F8FA] active:bg-[#EEF2F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005CB8] focus-visible:ring-inset aria-[current=page]:bg-[#EEF6FF] aria-[current=page]:font-bold aria-[current=page]:text-[#063865] min-[360px]:text-[11.5px] min-[360px]:tracking-normal";
const iconClass = "h-5 w-5 shrink-0 stroke-[1.9]";

interface StickyMobileBarProps {
  menuOpen: boolean;
  onOpenMenu: (trigger: HTMLButtonElement) => void;
}

export default function StickyMobileBar({ menuOpen, onOpenMenu }: StickyMobileBarProps) {
  const pathname = usePathname();
  const siteConfig = useSiteConfig();
  const { openLeadModal } = useLeadModal();

  if (pathname?.startsWith("/admin")) return null;

  const isHome = pathname === "/";
  const isPricing = pathname === "/bang-gia" || pathname?.startsWith("/bang-gia/");
  const showZalo =
    Boolean(siteConfig.contact.zaloUrl) &&
    pathname !== "/tao-qr" &&
    pathname !== "/combo-4-trong-1";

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
  };

  return (
    <nav
      aria-label="Thanh điều hướng di động"
      className="mobile-site-bar fixed inset-x-0 bottom-0 z-40 border-t border-[#D6DFE8] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(6,56,101,0.06)] md:hidden"
    >
      <div className="grid min-h-[calc(var(--mobile-navigation-height)-1px)] grid-cols-5 items-stretch gap-0.5 px-1 py-1">
        {/* 1. Trang chủ */}
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className={baseItemClass}
        >
          {isHome && (
            <span
              aria-hidden="true"
              className="absolute inset-x-2.5 top-0 h-[2px] rounded-b bg-[#063865]"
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
              className="absolute inset-x-2.5 top-0 h-[2px] rounded-b bg-[#063865]"
            />
          )}
          <Tag aria-hidden="true" className={iconClass} />
          <span className="whitespace-nowrap">Bảng giá</span>
        </Link>

        {/* 3. Đăng ký (Center CTA — Concept A #D04400) */}
        <button
          type="button"
          data-mobile-cta="true"
          onClick={handleOpenRegister}
          className="group relative flex min-h-[48px] min-w-[44px] select-none flex-col items-center justify-center gap-1 rounded-[6px] px-0.5 text-[10.5px] font-bold leading-none tracking-[-0.01em] text-[#9A2D00] transition-colors hover:bg-[#FFF5ED] active:bg-[#FFECE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005CB8] focus-visible:ring-inset min-[360px]:text-[11.5px] min-[360px]:tracking-normal"
        >
          <span className="grid h-7 w-12 place-items-center rounded-[6px] bg-[#D04400] text-white transition-colors group-hover:bg-[#B93800] group-active:bg-[#9A2D00]">
            <ClipboardPenLine aria-hidden="true" className="h-4 w-4 stroke-[2.1]" />
          </span>
          <span className="whitespace-nowrap">Đăng ký</span>
        </button>

        {/* 4. Gọi ngay */}
        <a
          href={siteConfig.contact.hotlineTel}
          onClick={handleContactClick}
          aria-label={`Gọi ngay ${siteConfig.contact.hotlineDisplay}`}
          className={baseItemClass}
        >
          <PhoneCall aria-hidden="true" className={`${iconClass} text-[#063865]`} />
          <span className="whitespace-nowrap">Gọi ngay</span>
        </a>

        {/* 5. Zalo (fallback Menu only on pages where Zalo is intentionally hidden) */}
        {showZalo ? (
          <a
            href={siteConfig.contact.zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleZaloClick}
            aria-label="Chat với tư vấn viên qua Zalo"
            className={baseItemClass}
          >
            <img
              src="/images/icons/zalo.svg"
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 shrink-0"
            />
            <span className="whitespace-nowrap">Zalo</span>
          </a>
        ) : (
          <button
            type="button"
            aria-haspopup="dialog"
            aria-controls="mobile-site-menu"
            aria-expanded={menuOpen}
            onClick={(event) => onOpenMenu(event.currentTarget)}
            className={baseItemClass}
          >
            <Menu aria-hidden="true" className={iconClass} />
            <span className="whitespace-nowrap">Menu</span>
          </button>
        )}
      </div>
    </nav>
  );
}
