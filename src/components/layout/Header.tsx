"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useSiteConfig } from "@/context/ConfigContext";
import { useLeadModal } from "@/context/LeadModalContext";
import StickyMobileBar from "@/components/layout/StickyMobileBar";
import { googleTracker } from "@/components/tracking/GoogleAds";
import { fbTracker } from "@/components/tracking/MetaPixel";
import {
  Menu,
  X,
  Phone,
  ChevronRight,
  ArrowRight,
  Headset,
  MessageCircle,
  Flame,
  Wifi,
  Tv,
  Camera,
  Tag,
  MapPin,
  QrCode,
} from "lucide-react";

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

  // Do not render website header inside admin dashboard
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleHotlineClick = (source: string) => {
    fbTracker.contact("hotline", `Header Call - ${source}`);
  };

  const handleOpenPromoModal = (pkgName = "GENERAL") => {
    fbTracker.contact("form", "Header Promo - Click");
    openLeadModal(pkgName);
  };

  const navLinks = [
    {
      href: "/combo-ngoai-hang-anh",
      label: "Ngoại Hạng Anh",
      badge: "220K",
      badgeColor: "bg-red-600 text-white",
    },
    {
      href: "/lap-mang-fpt",
      label: "Internet Wi-Fi 6",
      badge: null,
      badgeColor: "",
    },
    {
      href: "/camera-fpt",
      label: "Camera AI",
      badge: null,
      badgeColor: "",
    },
    {
      href: "/bang-gia",
      label: "Bảng Giá",
      badge: null,
      badgeColor: "",
    },
    {
      href: "/khuyen-mai",
      label: "Ưu Đãi",
      badge: "HOT",
      badgeColor: "bg-fpt-action text-white",
    },
    {
      href: "/tin-tuc",
      label: "Tin Tức",
      badge: null,
      badgeColor: "",
    },
    { href: "/tao-qr", label: "Tạo QR", badge: null, badgeColor: "" },
  ];

  return (
    <>
    <header className="sticky-header sticky top-0 z-40 w-full transition-all bg-white">
      {/* TẦNG 1: TOP PROMO BAR (Chỉ hiển thị trên Desktop, Ẩn hoàn toàn trên Mobile theo yêu cầu) */}
      <div className="hidden lg:block bg-fpt-light border-b border-orange-200/60 text-slate-800 text-[11px] sm:text-xs py-1 px-3 sm:px-6">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-2 min-h-[26px]">
          {/* Desktop Left: Announcement */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-fpt-action text-white text-[9px] font-extrabold tracking-wide uppercase shrink-0">
              <Flame className="w-3 h-3 shrink-0" />
              {siteConfig.promo?.topBarBadge || "Ưu Đãi"}
            </span>
            <p className="text-[11.5px] text-[#2F364A] truncate font-medium">
              <strong className="text-[#20283D] font-bold">
                {siteConfig.promo?.topBarAnnouncement ||
                  "Trang bị Modem Wi-Fi 6 • Ưu đãi tặng 1 Camera AI (Miễn phí lưu trữ) khi lắp Internet FPT"}
              </strong>
            </p>
          </div>

          {/* Right: Support Hours & Infrastructure Check (No duplicate Hotline/CTA with navbar below) */}
          <div className="flex items-center gap-2.5 shrink-0 text-[11px]">
            <span className="text-[#475569] font-medium">
              Lắp nhanh 24h &bull; Hỗ trợ 07:30 – 22:00 (T2 – CN)
            </span>
            <span className="text-slate-300 inline">|</span>
            <button
              onClick={() => handleOpenPromoModal("Top Bar Kiểm Tra Hạ Tầng")}
              className="inline-flex items-center gap-1 text-fpt-dark hover:text-fpt-dark font-bold hover:underline cursor-pointer"
            >
              <span>Kiểm tra hạ tầng</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* TẦNG 2A: MOBILE MAIN HEADER (Phong cách App Native tối ưu render GPU 60fps) */}
      <div className="lg:hidden bg-white border-b border-slate-200 pt-[env(safe-area-inset-top)] shadow-[0_2px_16px_rgba(15,23,42,0.06)]">
        <div className="px-3.5 h-14 flex items-center justify-between gap-2">
          {/* Left: Menu + Logo FPT gọn gàng */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={(event) => openMobileMenu(event.currentTarget)}
              aria-haspopup="dialog"
              aria-controls="mobile-site-menu"
              aria-expanded={mobileMenuOpen}
              className="size-11 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800 active:scale-95 transition-all cursor-pointer shrink-0"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="w-5 h-5 stroke-[2.2]" />
            </button>

            <Link href="/" className="flex items-center gap-2 min-w-0 shrink-0">
              <img
                src="/images/logo-ftel.svg"
                alt="FPT Telecom"
                width={80}
                height={26}
                loading="eager"
                decoding="async"
                className="h-6.5 w-auto object-contain shrink-0"
              />
              <div className="h-4 w-px bg-slate-200 shrink-0" />
              <span className="inline-flex items-center gap-1 font-black text-[13.5px] tracking-tight text-[#0F172A] whitespace-nowrap leading-none translate-y-[2px]">
                FPT <span className="animate-shimmer-orange">Siêu Tốc</span>
              </span>
            </Link>
          </div>

          {/* Right: Chỉ giữ nút Tư vấn ngay trên thanh đầu trang mobile (đã có nút Gọi ở thanh chân trang) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleOpenPromoModal("GENERAL")}
              className="hidden min-[405px]:flex px-3.5 py-2 rounded-2xl fpt-primary-action active:scale-95 font-extrabold text-[11px] shadow-[0_3px_10px_rgba(243,112,33,0.3)] transition-all items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Headset className="w-3.5 h-3.5 shrink-0" />
              <span>Tư vấn ngay</span>
            </button>
          </div>
        </div>
      </div>

      {/* TẦNG 2B: DESKTOP MAIN NAVBAR (Tích hợp Menu Ngang Trực Quan, Gọn Đẹp Chuẩn SaaS) */}
      <div className="hidden lg:block bg-white border-b border-[#E4E8ED] shadow-[0px_2px_12px_-4px_rgba(15,23,42,0.06)]">
        <div className="max-w-[1280px] mx-auto px-5 xl:px-8 h-16 lg:h-[68px] flex items-center justify-between gap-4">
          {/* Left: Logo FPT & Tên Kênh */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <img
              src="/images/logo-ftel.svg"
              alt="FPT Telecom"
              width={110}
              height={36}
              loading="eager"
              decoding="async"
              className="h-8 xl:h-9 w-auto object-contain transition-transform group-hover:scale-102"
            />
            <div className="h-6 w-px bg-[#E4E8ED]" />
            <div className="flex flex-col justify-center translate-y-[2px]">
              <span className="inline-flex items-center gap-1 font-black text-base xl:text-[17px] text-[#20283D] tracking-tight whitespace-nowrap leading-none">
                FPT <span className="animate-shimmer-orange">Siêu Tốc</span>
              </span>
              <span className="text-[10px] xl:text-[10.5px] text-fpt-dark font-bold leading-none mt-1 whitespace-nowrap">
                Tiếp nhận đăng ký 24/7
              </span>
            </div>
          </Link>

          {/* Center: Clean Horizontal Navigation Links */}
          <nav className="flex items-center gap-0.5 xl:gap-1">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" &&
                  link.href !== "/#bang-gia" &&
                  pathname?.startsWith(link.href.split("#")[0]));

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1 px-2.5 xl:px-3 py-1.5 rounded-xl text-[12.5px] xl:text-[13px] font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? "text-fpt-dark bg-fpt-light"
                      : "text-[#2F364A] hover:text-fpt-dark hover:bg-[#F4F6FB]"
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full tracking-tight shadow-2xs ${link.badgeColor || "bg-red-600 text-white"}`}>
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Hotline Pill & CTA Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={siteConfig.contact.hotlineTel}
              onClick={() => handleHotlineClick("Header Hotline Pill")}
              className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F4F6FB] hover:bg-fpt-light border border-[#E4E8ED] hover:border-orange-300 text-[#20283D] transition-all"
            >
              <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-2xs">
                <Phone className="w-3.5 h-3.5 text-fpt-dark fill-current" />
              </div>
              <div className="text-left">
                <span className="block text-[9px] text-[#475569] font-medium leading-none">
                  Hotline 24/7
                </span>
                <span className="text-xs font-black text-fpt-dark leading-tight">
                  {siteConfig.contact.hotlineDisplay}
                </span>
              </div>
            </a>

            <button
              type="button"
              onClick={() => {
                handleHotlineClick("Header CTA Button");
                handleOpenPromoModal("Desktop Header CTA");
              }}
              className="inline-flex items-center justify-center px-5 py-2 rounded-full fpt-primary-action font-extrabold text-xs xl:text-sm shadow-[0_4px_14px_rgba(243,112,33,0.3)] active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Đăng Ký Ngay</span>
            </button>
          </div>
        </div>
      </div>
    </header>

      <StickyMobileBar menuOpen={mobileMenuOpen} onOpenMenu={openMobileMenu} />
      <dialog
        id="mobile-site-menu"
        ref={mobileMenu}
        aria-label="Menu website"
        onClose={() => setMobileMenuOpen(false)}
        onCancel={(event) => {
          event.preventDefault();
          closeMobileMenu();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMobileMenu();
        }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(340px,calc(100%_-_32px))] max-w-none overflow-hidden border-r border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/35 lg:hidden"
      >
        <div className="flex h-full min-h-0 flex-col pt-[env(safe-area-inset-top)]">
          <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-3.5">
            <Link href="/" onClick={closeMobileMenu} className="flex min-w-0 items-center gap-2 rounded-md">
              <img
                src="/images/logo-ftel.svg"
                alt="FPT Telecom"
                width={80}
                height={26}
                className="h-6 w-auto shrink-0 object-contain"
              />
              <span aria-hidden="true" className="h-4 w-px shrink-0 bg-slate-200" />
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-[13.5px] font-black leading-none tracking-tight text-slate-900 translate-y-[2px]">
                FPT <span className="animate-shimmer-orange">Siêu Tốc</span>
              </span>
            </Link>
            <button
              ref={menuClose}
              type="button"
              onClick={closeMobileMenu}
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-fpt-action focus-visible:outline-none"
              aria-label="Đóng menu"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <nav aria-label="Điều hướng chính trên mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/bang-gia"
                onClick={closeMobileMenu}
                aria-current={pathname === "/bang-gia" ? "page" : undefined}
                className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-orange-200 bg-orange-50 px-1 text-xs font-bold text-fpt-dark hover:bg-orange-100"
              >
                <Tag aria-hidden="true" className="size-4 shrink-0" />
                <span>Xem bảng giá</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  handleOpenPromoModal("GENERAL");
                }}
                className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl fpt-primary-action px-1 text-xs font-bold"
              >
                <MapPin aria-hidden="true" className="size-4 shrink-0" />
                <span>Kiểm tra lắp đặt</span>
              </button>
            </div>

            <section aria-labelledby="mobile-service-links" className="mt-5">
              <h2 id="mobile-service-links" className="px-2 text-[11px] font-bold uppercase tracking-wide text-slate-600">Dịch vụ</h2>
              <ul className="mt-1 space-y-0.5">
                {[
                  { href: "/lap-mang-fpt", label: "Internet Wi-Fi 6", icon: Wifi },
                  { href: "/combo-ngoai-hang-anh", label: "Combo Ngoại Hạng Anh", icon: Flame },
                  { href: "/camera-fpt", label: "Camera FPT", icon: Camera },
                  { href: "/truyen-hinh-fpt", label: "FPT Play", icon: Tv },
                ].map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={closeMobileMenu}
                      aria-current={pathname === href ? "page" : undefined}
                      className="flex min-h-11 items-center gap-2.5 rounded-xl px-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 aria-[current=page]:bg-orange-50 aria-[current=page]:text-fpt-dark"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">{label}</span>
                      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-slate-600" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="mobile-info-links" className="mt-3 border-t border-slate-100 pt-3">
              <h2 id="mobile-info-links" className="px-2 text-[11px] font-bold uppercase tracking-wide text-slate-600">Thông tin</h2>
              <ul className="mt-1 grid grid-cols-2">
                {[
                  { href: "/khuyen-mai", label: "Ưu đãi" },
                  { href: "/quy-trinh-lap-dat", label: "Quy trình lắp đặt" },
                  { href: "/hoi-dap", label: "Hỏi đáp" },
                  { href: "/tin-tuc", label: "Tin tức" },
                ].map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={closeMobileMenu}
                      aria-current={pathname === href ? "page" : undefined}
                      className="flex min-h-11 items-center rounded-xl px-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 aria-[current=page]:bg-orange-50 aria-[current=page]:text-fpt-dark"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="mobile-tool-links" className="mt-3 border-t border-slate-100 pt-3">
              <h2 id="mobile-tool-links" className="px-2 text-[11px] font-bold uppercase tracking-wide text-slate-600">Công cụ</h2>
              <Link
                href="/tao-qr"
                onClick={closeMobileMenu}
                aria-current={pathname === "/tao-qr" ? "page" : undefined}
                className="mt-1 flex min-h-11 items-center gap-2.5 rounded-xl px-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 aria-[current=page]:bg-orange-50 aria-[current=page]:text-fpt-dark"
              >
                <QrCode aria-hidden="true" className="size-4 shrink-0" />
                Tạo QR chuyển khoản
              </Link>
            </section>
          </nav>

          <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-slate-200 bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <a
              href={siteConfig.contact.hotlineTel}
              onClick={() => {
                handleHotlineClick("Mobile Drawer Hotline");
                closeMobileMenu();
              }}
              className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-orange-200 bg-orange-50 px-2 text-xs font-bold text-fpt-dark hover:bg-orange-100"
            >
              <Phone aria-hidden="true" className="size-4 shrink-0" />
              <span>Gọi tư vấn</span>
            </a>
            <a
              href={siteConfig.contact.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                fbTracker.contact("zalo", "Mobile Drawer - Zalo");
                googleTracker.callConversion("zalo", "Mobile Drawer - Zalo");
                closeMobileMenu();
              }}
              className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-blue-200 bg-blue-50 px-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
            >
              <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
              <span>Chat Zalo</span>
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
