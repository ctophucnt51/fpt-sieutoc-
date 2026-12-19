"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useSiteConfig } from "@/context/ConfigContext";
import { useLeadModal } from "@/context/LeadModalContext";
import StickyMobileBar from "@/components/layout/StickyMobileBar";
import { fbTracker } from "@/components/tracking/MetaPixel";
import {
  ArrowRight, Camera, ChevronRight, CircleHelp, Flame, ListChecks,
  MapPin, Menu, MessageCircle, Newspaper, Phone, QrCode, Tag, Tv, Wifi, X,
} from "lucide-react";

const internet = { href: "/lap-mang-fpt", label: "Internet Wi-Fi 6", icon: Wifi };
const combo = { href: "/combo-ngoai-hang-anh", label: "Ngoại Hạng Anh", icon: Flame };
const camera = { href: "/camera-fpt", label: "Camera AI", icon: Camera };
const prices = { href: "/bang-gia", label: "Bảng giá", icon: Tag };
const offers = { href: "/khuyen-mai", label: "Ưu đãi", icon: Flame };
const news = { href: "/tin-tuc", label: "Tin tức", icon: Newspaper };

const desktopLinks = [internet, combo, camera, prices, offers, news];
const drawerGroups = [
  {
    title: "Dịch vụ",
    links: [internet, { ...combo, label: "Combo Ngoại Hạng Anh" }, camera,
      { href: "/truyen-hinh-fpt", label: "FPT Play", icon: Tv }],
  },
  {
    title: "Thông tin",
    links: [offers, { href: "/quy-trinh-lap-dat", label: "Quy trình lắp đặt", icon: ListChecks },
      { href: "/hoi-dap", label: "Hỏi đáp", icon: CircleHelp }, news],
  },
  {
    title: "Công cụ",
    links: [{ href: "/tao-qr", label: "Tạo QR chuyển khoản", icon: QrCode }],
  },
];

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} aria-label="FPT Siêu Tốc · Trang chủ"
      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg lg:gap-3">
      <img src="/images/logo-ftel.svg" alt="" width={110} height={36} decoding="async"
        className="h-[29px] w-auto min-[350px]:h-9 lg:h-8 xl:h-9" />
      <span aria-hidden="true" className="h-5 w-px bg-slate-200" />
      <span className="inline-flex items-center gap-1 whitespace-nowrap text-[13px] font-black leading-tight tracking-tight text-slate-900 min-[350px]:text-[15px] lg:text-sm xl:text-base">
        <span>FPT</span>
        <span className="animate-shimmer-orange">Siêu Tốc</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const siteConfig = useSiteConfig();
  const { openLeadModal } = useLeadModal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenu = useRef<HTMLDialogElement>(null);
  const menuTrigger = useRef<HTMLButtonElement | null>(null);
  const menuClose = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) mobileMenu.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function closeMobileMenu() {
    mobileMenu.current?.close();
    menuTrigger.current?.focus({ preventScroll: true });
  }

  function openMobileMenu(trigger: HTMLButtonElement) {
    const dialog = mobileMenu.current;
    if (!dialog || dialog.open) return;

    menuTrigger.current = trigger;
    dialog.showModal();
    menuClose.current?.focus({ preventScroll: true });
    setMobileMenuOpen(true);
  }

  function isCurrent(href: string) {
    return pathname === href || pathname?.startsWith(href + "/");
  }

  if (pathname?.startsWith("/admin")) return null;

  function trackHotline(source: string) {
    fbTracker.contact("hotline", `Header Call - ${source}`);
  }

  const showZalo = Boolean(siteConfig.contact.zaloUrl) &&
    pathname !== "/tao-qr" && pathname !== "/combo-4-trong-1";

  const chatLink = showZalo && (
    <a href={siteConfig.contact.zaloUrl} target="_blank" rel="noopener noreferrer"
      aria-label="Chat với tư vấn viên qua Zalo"
      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl text-[13px] font-extrabold text-[#075dcc] transition-colors hover:bg-blue-50 sm:px-3 lg:min-h-9 lg:px-1 lg:text-blue-700">
      <span aria-hidden="true" className="relative grid h-9 w-11 place-items-center lg:hidden">
        <svg viewBox="0 0 44 36" className="absolute inset-0 size-full" fill="#eff6ff">
          <path d="M22 2C10 2 2 8 2 17c0 5 2.6 9 7 11.5L7 34l8-3.2c2.2.6 4.5.9 7 .9 12 0 20-6 20-14.7S34 2 22 2Z"
            stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        <span className="relative -top-px tracking-tight">Zalo</span>
      </span>
      <MessageCircle aria-hidden="true" className="hidden size-4 lg:block" />
      <span className="hidden lg:inline">Chat Zalo</span>
    </a>
  );

  function openConsultation(packageName: string) {
    fbTracker.contact("form", "Header Promo - Click");
    openLeadModal(packageName);
  }

  return (
    <>
      <div className="hidden bg-fpt-light lg:block">
        <div className="mx-auto flex min-h-9 max-w-[1280px] items-center justify-between gap-5 px-5 xl:px-8">
          <div className="flex min-w-0 items-center gap-2.5 text-xs text-slate-700">
            <Flame aria-hidden="true" className="h-4 w-4 shrink-0 text-fpt-dark" />
            <span className="shrink-0 font-bold text-fpt-dark">{siteConfig.promo?.topBarBadge || "Ưu đãi"}</span>
            <span className="truncate border-l border-orange-200 pl-2.5 font-medium">
              {pathname === "/combo-4-trong-1" ? "Combo FPT 4 trong 1 chỉ 195K/tháng tại Tây Nam Bộ" : siteConfig.promo?.topBarAnnouncement || "Trang bị Modem Wi-Fi 6 • Ưu đãi tặng 1 Camera AI (Miễn phí lưu trữ) khi lắp Internet FPT"}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            {chatLink}
              <button type="button" onClick={() => openConsultation("Top Bar Kiểm Tra Hạ Tầng")}
              className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-md text-xs font-bold text-fpt-dark hover:underline">
            Kiểm tra hạ tầng <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      <header className="sticky-header border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-[60px] max-w-[1280px] items-center justify-between gap-2 px-3 pt-[env(safe-area-inset-top)] sm:px-5 lg:min-h-[66px] lg:gap-4 lg:pt-0 xl:px-8">
          <div className="flex items-center gap-1 sm:gap-3">
            <button type="button" onClick={(event) => openMobileMenu(event.currentTarget)}
              aria-haspopup="dialog" aria-controls="mobile-site-menu" aria-expanded={mobileMenuOpen}
              aria-label="Mở menu điều hướng"
              className="grid h-11 w-11 place-items-center rounded-xl lg:hidden text-slate-800 hover:bg-slate-50">
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
            <Wordmark />
          </div>

          <nav aria-label="Điều hướng chính" className="hidden min-w-0 items-center justify-center gap-px lg:flex xl:gap-2">
            {desktopLinks.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}
                className="relative inline-flex min-h-[66px] items-center whitespace-nowrap border-b-2 border-transparent px-2 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-fpt-dark aria-[current=page]:border-fpt-orange aria-[current=page]:text-fpt-dark xl:px-3">
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <a href={siteConfig.contact.hotlineTel} onClick={() => trackHotline("Header Hotline Pill")}
              className="hidden min-h-11 items-center gap-2 whitespace-nowrap rounded-lg px-1 text-sm font-bold text-slate-800 hover:text-fpt-dark xl:inline-flex">
              <Phone aria-hidden="true" className="h-4 w-4 text-fpt-dark" />
              {siteConfig.contact.hotlineDisplay}
            </a>
            <button type="button" onClick={() => {
              openConsultation("Desktop Header CTA");
            }} className="fpt-primary-action inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm font-bold transition-colors">
              Đăng ký ngay <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            {chatLink}
            <a href={siteConfig.contact.hotlineTel} aria-label={`Gọi tư vấn ${siteConfig.contact.hotlineDisplay}`}
              onClick={() => trackHotline("Mobile Header")}
              className={`${showZalo ? "hidden md:inline-flex" : "inline-flex"} min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-fpt-light font-bold text-fpt-dark sm:px-4`}>
              <Phone aria-hidden="true" className="size-5" />
              <span className="hidden sm:inline">{siteConfig.contact.hotlineDisplay}</span>
            </a>

          </div>
        </div>
      </header>

      <StickyMobileBar menuOpen={mobileMenuOpen} onOpenMenu={openMobileMenu} />
      <dialog id="mobile-site-menu" ref={mobileMenu} aria-label="Menu website"
        onClose={() => setMobileMenuOpen(false)}
        onCancel={(event) => {
          event.preventDefault();
          closeMobileMenu();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMobileMenu();
        }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(360px,calc(100%_-_32px))] max-w-none overflow-hidden border-r border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/45 lg:hidden">
        <div className="flex h-full min-h-0 flex-col pt-[env(safe-area-inset-top)]">
          <div className="flex min-h-[60px] shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-4">
            <Wordmark onClick={closeMobileMenu} />
            <button ref={menuClose} type="button" onClick={closeMobileMenu} aria-label="Đóng menu"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:outline-slate-600">
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Điều hướng chính trên mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
            <div className="grid grid-cols-2 gap-2">
              <Link href={prices.href} onClick={closeMobileMenu} aria-current={isCurrent(prices.href) ? "page" : undefined}
                className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 px-1 text-xs font-bold text-slate-800 hover:bg-slate-50 aria-[current=page]:border-orange-200 aria-[current=page]:bg-fpt-light aria-[current=page]:text-fpt-dark">
                <Tag aria-hidden="true" className="h-4 w-4 shrink-0" /> Bảng giá
              </Link>
              <button type="button" onClick={() => {
                closeMobileMenu();
                openConsultation("GENERAL");
              }} className="fpt-primary-action flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-1 text-xs font-bold">
                <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" /> Kiểm tra lắp đặt
              </button>
            </div>

            {drawerGroups.map(({ title, links }) => (
              <section key={title} aria-label={title} className="mt-3 border-b border-slate-100 pb-2 last:border-b-0">
                <h2 className="px-2 pb-0.5 text-xs font-bold text-slate-600">{title}</h2>
                <ul>
                  {links.map(({ href, label, icon: Icon }) => (
                    <li key={href}>
                      <Link href={href} onClick={closeMobileMenu} aria-current={isCurrent(href) ? "page" : undefined}
                        className="group flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 aria-[current=page]:bg-fpt-light aria-[current=page]:text-fpt-dark">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-fpt-light text-fpt-dark group-aria-[current=page]:bg-white group-aria-[current=page]:text-fpt-dark">
                          <Icon aria-hidden="true" className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">{label}</span>
                        <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-500 group-aria-[current=page]:text-fpt-dark" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>

          <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-slate-200 bg-white px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
            <a href={siteConfig.contact.hotlineTel} onClick={() => {
              trackHotline("Mobile Drawer Hotline");
              closeMobileMenu();
            }} className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-fpt-light px-2 text-xs font-bold text-fpt-dark hover:bg-orange-100">
              <Phone aria-hidden="true" className="h-4 w-4 shrink-0" /> Gọi tư vấn
            </a>
            <a href={siteConfig.contact.zaloUrl} target="_blank" rel="noopener noreferrer" onClick={() => {
              fbTracker.contact("zalo", "Mobile Drawer - Zalo");
              closeMobileMenu();
            }} className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-blue-50 px-2 text-xs font-bold text-blue-700 hover:bg-blue-100">
              <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0" /> Chat Zalo
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
