"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLeadModal } from "@/context/LeadModalContext";
import { useSiteConfig } from "@/context/ConfigContext";
import { fbTracker } from "@/components/tracking/MetaPixel";
import { googleTracker } from "@/components/tracking/GoogleAds";
import { Home, Tag, Send, MessageCircle, PhoneCall } from "lucide-react";

const itemClass = "flex min-h-[52px] min-w-0 select-none flex-col items-center justify-center gap-1 rounded-[14px] px-0.5 text-[11px] font-semibold leading-tight transition-colors focus-visible:outline-offset-0";
const activeItemClass = "bg-fpt-light text-fpt-dark";
const inactiveItemClass = "text-slate-700 hover:bg-slate-100 active:bg-slate-200";

export default function StickyMobileBar() {
  const pathname = usePathname();
  const siteConfig = useSiteConfig();
  const { openLeadModal } = useLeadModal();

  // Không hiển thị thanh menu mobile trên trang quản trị
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isHomeActive = pathname === "/";
  const isPricingActive =
    pathname === "/bang-gia" ||
    pathname === "/lap-mang-fpt" ||
    pathname === "/wifi-6" ||
    pathname === "/combo-ngoai-hang-anh" ||
    pathname === "/truyen-hinh-fpt" ||
    pathname === "/camera-fpt";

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
    googleTracker.callConversion("zalo", "Mobile Bottom Bar - Zalo");
  };

  return (
    <nav
      aria-label="Thanh điều hướng di động"
      className="sticky bottom-0 z-40 mx-auto w-[calc(100%-1rem)] max-w-lg shrink-0 rounded-[21px] border border-slate-200 bg-white p-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_6px_24px_rgba(15,23,42,0.14)] md:hidden"
    >
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))_minmax(0,1.25fr)_repeat(2,minmax(0,1fr))] items-stretch gap-0.5">
        <Link
          href="/"
          aria-current={isHomeActive ? "page" : undefined}
          className={`${itemClass} ${isHomeActive ? activeItemClass : inactiveItemClass}`}
        >
          <Home aria-hidden="true" className="size-[19px] shrink-0" />
          <span className="whitespace-nowrap">Trang chủ</span>
        </Link>

        <Link
          href="/bang-gia"
          aria-current={pathname === "/bang-gia" ? "page" : undefined}
          className={`${itemClass} ${isPricingActive ? activeItemClass : inactiveItemClass}`}
        >
          <Tag aria-hidden="true" className="size-[19px] shrink-0" />
          <span className="whitespace-nowrap">Bảng giá</span>
        </Link>

        <button
          type="button"
          onClick={handleOpenRegister}
          className={`${itemClass} fpt-primary-action font-bold`}
        >
          <Send aria-hidden="true" className="size-[19px] shrink-0" />
          <span className="whitespace-nowrap">Đăng ký</span>
        </button>

        <a
          href={siteConfig.contact.zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleZaloClick}
          className={`${itemClass} text-blue-700 hover:bg-blue-50 active:bg-blue-100`}
        >
          <MessageCircle aria-hidden="true" className="size-[19px] shrink-0" />
          <span className="whitespace-nowrap">Chat Zalo</span>
        </a>

        <a
          href={siteConfig.contact.hotlineTel}
          onClick={handleContactClick}
          className={`${itemClass} text-emerald-800 hover:bg-emerald-50 active:bg-emerald-100`}
        >
          <PhoneCall aria-hidden="true" className="size-[19px] shrink-0" />
          <span className="whitespace-nowrap">Gọi ngay</span>
        </a>
      </div>
    </nav>
  );
}
