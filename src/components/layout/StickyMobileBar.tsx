"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLeadModal } from "@/context/LeadModalContext";
import { useSiteConfig } from "@/context/ConfigContext";
import { fbTracker } from "@/components/tracking/MetaPixel";
import { googleTracker } from "@/components/tracking/GoogleAds";
import { Ellipsis, Home, PhoneCall, Send, Tag } from "lucide-react";

const itemClass = "flex min-h-[44px] min-w-0 select-none flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold leading-none text-slate-600 transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:outline-offset-[-2px] aria-[current=page]:text-fpt-action aria-expanded:text-fpt-action";
const iconClass = "size-5 shrink-0 stroke-[1.7]";

interface StickyMobileBarProps {
  menuOpen: boolean;
  onOpenMenu: (trigger: HTMLButtonElement) => void;
}

export default function StickyMobileBar({ menuOpen, onOpenMenu }: StickyMobileBarProps) {
  const pathname = usePathname();
  const siteConfig = useSiteConfig();
  const { isOpen, openLeadModal } = useLeadModal();

  const handleOpenRegister = () => {
    fbTracker.contact("form", "Mobile Bottom Bar - Dang Ky");
    openLeadModal("GENERAL");
  };

  const handleContactClick = () => {
    fbTracker.contact("hotline", "Mobile Bottom Bar - Hotline");
    googleTracker.callConversion("hotline", "Mobile Bottom Bar - Hotline");
  };

  return (
    <nav
      aria-label="Thanh điều hướng di động"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid min-h-[calc(var(--mobile-navigation-height)-1px)] grid-cols-5">
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className={itemClass}>
          <Home aria-hidden="true" className={iconClass} />
          <span className="whitespace-nowrap">Trang chủ</span>
        </Link>

        <Link href="/bang-gia" aria-current={pathname === "/bang-gia" ? "page" : undefined} className={itemClass}>
          <Tag aria-hidden="true" className={iconClass} />
          <span className="whitespace-nowrap">Bảng giá</span>
        </Link>

        <button
          type="button"
          aria-haspopup="dialog"
          aria-controls="site-lead-dialog"
          aria-expanded={isOpen}
          onClick={handleOpenRegister}
          className={itemClass}
        >
          <Send aria-hidden="true" className={iconClass} />
          <span className="whitespace-nowrap">Đăng ký</span>
        </button>

        <a href={siteConfig.contact.hotlineTel} onClick={handleContactClick} className={itemClass}>
          <PhoneCall aria-hidden="true" className={iconClass} />
          <span className="whitespace-nowrap">Gọi ngay</span>
        </a>

        <button
          type="button"
          aria-haspopup="dialog"
          aria-controls="mobile-site-menu"
          aria-expanded={menuOpen}
          onClick={(event) => onOpenMenu(event.currentTarget)}
          className={itemClass}
        >
          <Ellipsis aria-hidden="true" className={iconClass} />
          <span className="whitespace-nowrap">Khác</span>
        </button>
      </div>
    </nav>
  );
}
