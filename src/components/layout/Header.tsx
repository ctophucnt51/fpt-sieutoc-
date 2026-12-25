"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useSiteConfig } from "@/context/ConfigContext";
import { useLeadModal } from "@/context/LeadModalContext";
import StickyMobileBar from "@/components/layout/StickyMobileBar";
import { fbTracker } from "@/components/tracking/MetaPixel";
import { trackGoogleConversion } from "@/components/tracking/GoogleAds";
import {
  ArrowRight,
  Camera,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Flame,
  ListChecks,
  MapPin,
  Menu,
  MessageCircle,
  Newspaper,
  Phone,
  QrCode,
  Router,
  Tag,
  Trophy,
  Tv,
  Wifi,
  X,
  Zap,
} from "lucide-react";

const internet = { href: "/lap-mang-fpt", label: "Internet Wi-Fi 6", icon: Wifi };
const combo = { href: "/combo-ngoai-hang-anh", label: "Ngoại Hạng Anh", icon: Flame };
const camera = { href: "/camera-fpt", label: "Camera AI", icon: Camera };
const prices = { href: "/bang-gia", label: "Bảng giá", icon: Tag };
const offers = { href: "/khuyen-mai", label: "Ưu đãi", icon: Flame };
const news = { href: "/tin-tuc", label: "Tin tức", icon: Newspaper };

type DropdownId = "internet" | "combo" | "support";

interface SubMenuItem {
  href: string;
  label: string;
  description: string;
  icon: typeof Wifi;
}

const desktopDropdowns: Record<DropdownId, { label: string; items: SubMenuItem[] }> = {
  internet: {
    label: "Internet",
    items: [
      {
        href: "/lap-mang-fpt",
        label: "Internet gia đình",
        description: "Gói cáp quang từ 195K/tháng (đã gồm VAT)",
        icon: Wifi,
      },
      {
        href: "/wifi-6",
        label: "Internet Wi-Fi 6",
        description: "Trang bị Modem hai băng tần theo gói",
        icon: Router,
      },
      {
        href: "/bang-gia#bang-gia",
        label: "Các gói tốc độ cao",
        description: "So sánh gói SKY, F-Game, META đến 1 Gbps",
        icon: Zap,
      },
    ],
  },
  combo: {
    label: "Combo & Truyền hình",
    items: [
      {
        href: "/combo-ngoai-hang-anh",
        label: "Combo Ngoại hạng Anh",
        description: "Internet Wi-Fi 6 + EPL bản quyền từ 220K",
        icon: Trophy,
      },
      {
        href: "/truyen-hinh-fpt",
        label: "Truyền hình FPT Play",
        description: "Xem trên Smart TV tương thích không cần Box",
        icon: Tv,
      },
    ],
  },
  support: {
    label: "Hỗ trợ",
    items: [
      {
        href: "/quy-trinh-lap-dat",
        label: "Quy trình lắp đặt",
        description: "4 bước khảo sát 0đ & lắp đặt trong 24 giờ",
        icon: ListChecks,
      },
      {
        href: "/hoi-dap",
        label: "Câu hỏi thường gặp",
        description: "Giải đáp thủ tục đăng ký, giá cước & thiết bị",
        icon: CircleHelp,
      },
      {
        href: "/tin-tuc",
        label: "Tin tức và tư vấn",
        description: "Cập nhật bảng giá & hướng dẫn chọn gói",
        icon: Newspaper,
      },
      {
        href: "/tao-qr",
        label: "Tạo QR thanh toán",
        description: "Tạo mã QR chuyển khoản VietinBank theo số hợp đồng",
        icon: QrCode,
      },
    ],
  },
};

const drawerSections = [
  {
    title: "Internet",
    links: desktopDropdowns.internet.items.map(({ href, label, icon }) => ({
      href,
      label,
      icon,
    })),
  },
  {
    title: "Combo & Truyền hình",
    links: desktopDropdowns.combo.items.map(({ href, label, icon }) => ({
      href,
      label,
      icon,
    })),
  },
  {
    title: "Dịch vụ & Ưu đãi",
    links: [
      { href: "/camera-fpt", label: "Camera", icon: Camera },
      { href: "/bang-gia", label: "Bảng giá", icon: Tag },
      { href: "/khuyen-mai", label: "Khuyến mãi", icon: Flame },
    ],
  },
  {
    title: "Hỗ trợ",
    links: desktopDropdowns.support.items.map(({ href, label, icon }) => ({
      href,
      label,
      icon,
    })),
  },
  {
    title: "Khác",
    links: [
      { href: "/", label: "Trang chủ", icon: MapPin },
    ],
  },
];

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="FPT Siêu Tốc · Trang chủ"
      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[6px] lg:gap-2"
    >
      <img
        src="/images/logo-ftel.svg"
        alt="FPT Telecom"
        width={110}
        height={36}
        decoding="async"
        className="h-[26px] w-auto min-[360px]:h-[30px] lg:h-[26px] xl:h-[30px]"
      />
      <span aria-hidden="true" className="h-[18px] w-px translate-y-[1px] bg-[#CBD5E1] lg:translate-y-0" />
      <span className="inline-flex translate-y-[2px] items-center gap-1 whitespace-nowrap text-[13px] font-extrabold leading-none tracking-[-0.03em] text-[#0F172A] min-[360px]:text-[14.5px] lg:translate-y-0 lg:text-[13.5px] xl:text-[15px]">
        <span>FPT</span>
        <span className="text-[#D04400]">Siêu Tốc</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const siteConfig = useSiteConfig();
  const { openLeadModal } = useLeadModal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownId | null>(null);
  const mobileMenu = useRef<HTMLDialogElement>(null);
  const menuTrigger = useRef<HTMLButtonElement | null>(null);
  const menuClose = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggerRefs = useRef<Record<DropdownId, HTMLButtonElement | null>>({
    internet: null,
    combo: null,
    support: null,
  });
  const containerRefs = useRef<Record<DropdownId, HTMLDivElement | null>>({
    internet: null,
    combo: null,
    support: null,
  });
  const openedByHoverRef = useRef<DropdownId | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) mobileMenu.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  // Close desktop dropdown & mobile drawer on route change
  useEffect(() => {
    setOpenDropdown(null);
    openedByHoverRef.current = null;
    if (mobileMenu.current?.open) mobileMenu.current.close();
  }, [pathname]);

  // Close desktop dropdown on click outside or Escape
  useEffect(() => {
    if (!openDropdown) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
        openedByHoverRef.current = null;
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const activeId = openDropdown;
        setOpenDropdown(null);
        openedByHoverRef.current = null;
        triggerRefs.current[activeId]?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdown]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  function cancelCloseTimer() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function scheduleClose(id: DropdownId) {
    cancelCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      // Never dismiss or drop focus while keyboard focus is inside this menu
      if (containerRefs.current[id]?.contains(document.activeElement)) return;
      // Keep menu open if the user explicitly clicked to pin it open
      if (openedByHoverRef.current !== id) return;
      setOpenDropdown((prev) => (prev === id ? null : prev));
      openedByHoverRef.current = null;
    }, 120);
  }

  function handleTriggerKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    id: DropdownId
  ) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      cancelCloseTimer();
      setOpenDropdown(id);
      requestAnimationFrame(() => {
        const menuEl = document.getElementById(`desktop-submenu-${id}`);
        menuEl?.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
      });
    } else if (event.key === "Escape" && openDropdown === id) {
      event.preventDefault();
      setOpenDropdown(null);
      triggerRefs.current[id]?.focus({ preventScroll: true });
    }
  }

  function handleSubmenuKeyDown(
    event: React.KeyboardEvent<HTMLDivElement>,
    id: DropdownId
  ) {
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLAnchorElement>("a")
    );
    const currentIndex = items.findIndex((el) => el === document.activeElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = items[(currentIndex + 1) % items.length];
      next?.focus({ preventScroll: true });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prev = items[(currentIndex - 1 + items.length) % items.length];
      prev?.focus({ preventScroll: true });
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus({ preventScroll: true });
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus({ preventScroll: true });
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpenDropdown(null);
      triggerRefs.current[id]?.focus({ preventScroll: true });
    }
  }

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
    const baseHref = href.split("#")[0];
    return pathname === baseHref || pathname?.startsWith(baseHref + "/");
  }

  function isDropdownActive(id: DropdownId) {
    // Only mark direct subpage matches (avoid marking Internet active on /bang-gia where Bảng giá is already a top-level link)
    return desktopDropdowns[id].items.some((item) => {
      if (item.href.includes("#")) return false;
      return isCurrent(item.href);
    });
  }

  if (pathname?.startsWith("/admin")) return null;

  function trackHotline(source: string) {
    fbTracker.contact("hotline", `Header Call - ${source}`);
  }

  const showZalo =
    Boolean(siteConfig.contact.zaloUrl) &&
    pathname !== "/tao-qr" &&
    pathname !== "/combo-4-trong-1";

  const mobileChatLink = showZalo && (
    <a
      href={siteConfig.contact.zaloUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackGoogleConversion({ eventType: "zalo_click", packageName: "Header Mobile - Zalo" })}
      aria-label="Chat với tư vấn viên qua Zalo"
      className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-[6px] transition-colors hover:bg-[#EEF6FF] md:inline-flex"
    >
      <img
        src="/images/icons/zalo.svg"
        alt="Zalo"
        width={28}
        height={28}
        className="h-7 w-7"
      />
    </a>
  );

  function openConsultation(packageName: string) {
    fbTracker.contact("form", "Header Promo - Click");
    openLeadModal(packageName);
  }

  function renderDropdown(id: DropdownId) {
    const { label, items } = desktopDropdowns[id];
    const isOpen = openDropdown === id;
    const isActive = isDropdownActive(id);

    return (
      <div
        key={id}
        ref={(el) => {
          containerRefs.current[id] = el;
        }}
        className="relative"
        onPointerEnter={(event) => {
          if (event.pointerType !== "mouse") return;
          cancelCloseTimer();
          if (openDropdown !== id) {
            openedByHoverRef.current = id;
            setOpenDropdown(id);
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse") return;
          scheduleClose(id);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            if (openDropdown === id) {
              setOpenDropdown(null);
              openedByHoverRef.current = null;
            }
          }
        }}
      >
        <button
          ref={(el) => {
            triggerRefs.current[id] = el;
          }}
          type="button"
          data-nav-dropdown={id}
          data-active={isActive ? "true" : undefined}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          aria-controls={`desktop-submenu-${id}`}
          onClick={() => {
            cancelCloseTimer();
            if (openDropdown === id && openedByHoverRef.current === id) {
              // Hover-then-click pins the menu open instead of immediately dismissing it
              openedByHoverRef.current = null;
              return;
            }
            if (openDropdown === id) {
              setOpenDropdown(null);
              openedByHoverRef.current = null;
            } else {
              openedByHoverRef.current = null;
              setOpenDropdown(id);
            }
          }}
          onKeyDown={(event) => handleTriggerKeyDown(event, id)}
          className={`relative inline-flex h-[71px] items-center gap-0.5 whitespace-nowrap px-1.5 text-[12.5px] font-semibold leading-none transition-colors after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] xl:gap-1 xl:px-2 xl:text-[13.5px] ${
            isActive
              ? "text-[#063865] after:bg-[#063865]"
              : isOpen
              ? "bg-[#F7F8FA] text-[#0068B5] after:bg-[#0068B5]"
              : "text-[#063865] after:bg-transparent hover:bg-[#F7F8FA] hover:text-[#0068B5]"
          }`}
        >
          <span className="leading-none">{label}</span>
          <ChevronDown
            aria-hidden="true"
            strokeWidth={1.85}
            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
              isOpen ? "rotate-180 text-[#0068B5]" : "text-[#475569]"
            }`}
          />
        </button>

        {isOpen && (
          <div
            id={`desktop-submenu-${id}`}
            role="menu"
            aria-label={label}
            onKeyDown={(event) => handleSubmenuKeyDown(event, id)}
            className="absolute left-0 top-full z-50 min-w-[280px] rounded-[8px] border border-[#D6DFE8] bg-white p-2 shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
          >
            {items.map(({ href, label: itemLabel, description, icon: Icon }) => {
              const itemActive = !href.includes("#") && isCurrent(href);
              return (
                <Link
                  key={href}
                  href={href}
                  role="menuitem"
                  aria-current={itemActive ? "page" : undefined}
                  onClick={() => setOpenDropdown(null)}
                  className={`flex min-h-[44px] items-start gap-3 rounded-[6px] px-3 py-2.5 transition-colors ${
                    itemActive
                      ? "bg-[#EEF6FF] text-[#063865]"
                      : "text-[#0F172A] hover:bg-[#F7F8FA] hover:text-[#0068B5]"
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-[6px] border ${
                      itemActive
                        ? "border-[#B9D6EF] bg-white text-[#0068B5]"
                        : "border-[#D6DFE8] bg-[#F7F8FA] text-[#063865]"
                    }`}
                  >
                    <Icon aria-hidden="true" strokeWidth={1.85} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold leading-snug">
                      {itemLabel}
                    </span>
                    <span className="mt-0.5 block text-[12px] font-normal leading-snug text-[#475569]">
                      {description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      {/* 1. Desktop Announcement Top Bar (Concept A Corporate Navy — non-sticky so it scrolls away) */}
      <div
        data-promo-bar="true"
        className="corp-header hidden bg-[#063865] text-white lg:block"
      >
        <div className="mx-auto flex h-9 max-w-[1200px] items-center justify-between gap-4 px-4 min-[1240px]:px-0">
          <div className="flex min-w-0 items-center gap-2.5 text-[12.5px]">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-[4px] bg-[#D04400] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
              <Flame aria-hidden="true" className="h-3 w-3 shrink-0" />
              {siteConfig.promo?.topBarBadge || "Ưu đãi"}
            </span>
            <span className="truncate font-medium text-[#E4F2FF]">
              {pathname === "/combo-4-trong-1"
                ? "Combo FPT 4 trong 1 chỉ 195K/tháng tại Tây Nam Bộ"
                : siteConfig.promo?.topBarAnnouncement ||
                  "Trang bị Modem Wi-Fi 6 • Khảo sát hạ tầng 0đ • Lắp đặt trong 24 giờ"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => openConsultation("Top Bar Kiểm Tra Hạ Tầng")}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] px-1.5 text-[12.5px] font-semibold text-[#FFAA72] transition-colors hover:bg-white/10 hover:text-white"
          >
            <span>Kiểm tra hạ tầng</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Main Header (Sticky 72px on Desktop — Concept A Corporate Telecom; Mobile untouched) */}
      <header className="corp-header sticky-header border-b border-[#D6DFE8] bg-white">
        <div className="mx-auto flex min-h-[60px] max-w-[1200px] items-center justify-between gap-2 px-3 pt-[env(safe-area-inset-top)] sm:px-5 lg:h-[71px] lg:min-h-[71px] lg:gap-4 lg:px-4 lg:pt-0 min-[1240px]:px-0">
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={(event) => openMobileMenu(event.currentTarget)}
              aria-haspopup="dialog"
              aria-controls="mobile-site-menu"
              aria-expanded={mobileMenuOpen}
              aria-label="Mở menu điều hướng"
              className="grid h-11 w-11 place-items-center rounded-[6px] text-[#063865] transition-colors hover:bg-[#F7F8FA] active:bg-[#EEF2F6] lg:hidden"
            >
              <Menu aria-hidden="true" strokeWidth={2.1} className="h-5 w-5" />
            </button>
            <Wordmark />
          </div>

          {/* Desktop Main Menu (6 corporate items with 3 accessible dropdowns) */}
          <nav
            ref={navRef}
            aria-label="Điều hướng chính"
            className="hidden shrink-0 items-center justify-center gap-0 lg:flex xl:gap-1"
          >
            {renderDropdown("internet")}
            {renderDropdown("combo")}
            <Link
              href="/camera-fpt"
              aria-current={isCurrent("/camera-fpt") ? "page" : undefined}
              className={`relative inline-flex h-[71px] items-center whitespace-nowrap px-1.5 text-[12.5px] font-semibold leading-none transition-colors after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] xl:px-2 xl:text-[13.5px] ${
                isCurrent("/camera-fpt")
                  ? "text-[#063865] after:bg-[#063865]"
                  : "text-[#063865] after:bg-transparent hover:bg-[#F7F8FA] hover:text-[#0068B5]"
              }`}
            >
              Camera
            </Link>
            <Link
              href="/bang-gia"
              aria-current={isCurrent("/bang-gia") ? "page" : undefined}
              className={`relative inline-flex h-[71px] items-center whitespace-nowrap px-1.5 text-[12.5px] font-semibold leading-none transition-colors after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] xl:px-2 xl:text-[13.5px] ${
                isCurrent("/bang-gia")
                  ? "text-[#063865] after:bg-[#063865]"
                  : "text-[#063865] after:bg-transparent hover:bg-[#F7F8FA] hover:text-[#0068B5]"
              }`}
            >
              Bảng giá
            </Link>
            <Link
              href="/khuyen-mai"
              aria-current={isCurrent("/khuyen-mai") ? "page" : undefined}
              className={`relative inline-flex h-[71px] items-center whitespace-nowrap px-1.5 text-[12.5px] font-semibold leading-none transition-colors after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] xl:px-2 xl:text-[13.5px] ${
                isCurrent("/khuyen-mai")
                  ? "text-[#063865] after:bg-[#063865]"
                  : "text-[#063865] after:bg-transparent hover:bg-[#F7F8FA] hover:text-[#0068B5]"
              }`}
            >
              Khuyến mãi
            </Link>
            {renderDropdown("support")}
          </nav>

          {/* Desktop Right Actions: Hotline + Zalo + Primary CTA */}
          <div className="hidden shrink-0 items-center gap-1 lg:flex xl:gap-1.5">
            <a
              href={siteConfig.contact.hotlineTel}
              onClick={() => trackHotline("Header Hotline Pill")}
              aria-label={`Gọi tư vấn ${siteConfig.contact.hotlineDisplay}`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] px-1.5 text-[14px] font-bold leading-none text-[#0068B5] transition-colors hover:bg-[#EEF6FF] hover:text-[#063865] xl:px-2"
            >
              <Phone aria-hidden="true" strokeWidth={2.1} className="h-[17px] w-[17px] shrink-0" />
              <span className="hidden leading-none xl:inline">{siteConfig.contact.hotlineDisplay}</span>
            </a>

            {showZalo && (
              <a
                href={siteConfig.contact.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackGoogleConversion({ eventType: "zalo_click", packageName: "Header Desktop - Zalo" })}
                aria-label="Chat với tư vấn viên qua Zalo"
                className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[6px] transition-colors hover:bg-[#EEF6FF]"
              >
                <img
                  src="/images/icons/zalo.svg"
                  alt="Zalo"
                  width={28}
                  height={28}
                  className="h-7 w-7"
                />
              </a>
            )}

            <button
              type="button"
              data-header-cta="true"
              onClick={() => openConsultation("Desktop Header CTA")}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-[#D04400] px-3 text-[13px] font-semibold leading-none text-white transition-colors hover:bg-[#B93800] active:bg-[#9A2D00] xl:px-3.5 xl:text-[13.5px]"
            >
              <span className="leading-none">Đăng ký ngay</span>
              <ArrowRight aria-hidden="true" strokeWidth={2} className="h-4 w-4 shrink-0" />
            </button>
          </div>

          {/* Mobile & Tablet Header Actions (Concept A — uncluttered; Bottom Nav handles call/CTA on <768px) */}
          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            {mobileChatLink}
            <a
              href={siteConfig.contact.hotlineTel}
              aria-label={`Gọi tư vấn ${siteConfig.contact.hotlineDisplay}`}
              onClick={() => trackHotline("Mobile Header")}
              className={`${
                showZalo ? "hidden md:inline-flex" : "inline-flex"
              } min-h-11 min-w-11 items-center justify-center gap-2 rounded-[6px] border border-[#D6DFE8] bg-[#F7F8FA] px-3 text-[14px] font-bold text-[#063865] transition-colors hover:bg-[#EEF6FF] hover:text-[#0068B5]`}
            >
              <Phone aria-hidden="true" strokeWidth={2.1} className="h-4 w-4 shrink-0 text-[#0068B5]" />
              <span className="hidden sm:inline">{siteConfig.contact.hotlineDisplay}</span>
            </a>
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
        className="corp-header fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(360px,calc(100%_-_24px))] max-w-none overflow-hidden rounded-none border-r border-t-[4px] border-r-[#D6DFE8] border-t-[#063865] bg-white p-0 text-[#0F172A] shadow-2xl backdrop:bg-[#063865]/50 lg:hidden"
      >
        <div className="flex h-full min-h-0 flex-col pt-[env(safe-area-inset-top)]">
          <div className="flex min-h-[60px] shrink-0 items-center justify-between gap-2 border-b border-[#D6DFE8] px-4">
            <Wordmark onClick={closeMobileMenu} />
            <button
              ref={menuClose}
              type="button"
              onClick={closeMobileMenu}
              aria-label="Đóng menu"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-[6px] border border-[#D6DFE8] bg-[#F7F8FA] text-[#063865] transition-colors hover:bg-[#EEF2F6]"
            >
              <X aria-hidden="true" strokeWidth={2.1} className="h-5 w-5" />
            </button>
          </div>

          <nav
            aria-label="Điều hướng chính trên mobile"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3"
          >
            <div className="grid grid-cols-2 gap-2">
              <Link
                href={prices.href}
                onClick={closeMobileMenu}
                aria-current={isCurrent(prices.href) ? "page" : undefined}
                className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#D6DFE8] bg-white px-2 text-[13px] font-semibold text-[#063865] transition-colors hover:bg-[#F7F8FA] aria-[current=page]:border-[#063865] aria-[current=page]:bg-[#EEF6FF]"
              >
                <Tag aria-hidden="true" className="h-4 w-4 shrink-0" /> Bảng giá
              </Link>
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  openConsultation("GENERAL");
                }}
                className="flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] bg-[#D04400] px-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#B93800] active:bg-[#9A2D00]"
              >
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /> Đăng ký ngay
              </button>
            </div>

            {drawerSections.map(({ title, links }) => (
              <section
                key={title}
                aria-label={title}
                className="mt-3 border-b border-[#E4E8ED] pb-2.5 last:border-b-0"
              >
                <h2 className="px-2 pb-1 text-[11.5px] font-bold uppercase tracking-wide text-[#063865]">
                  {title}
                </h2>
                <ul className="space-y-0.5">
                  {links.map(({ href, label, icon: Icon }) => {
                    const active = href === "/" ? pathname === "/" : !href.includes("#") && isCurrent(href);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          onClick={closeMobileMenu}
                          aria-current={active ? "page" : undefined}
                          className="group flex min-h-[46px] items-center gap-3 rounded-[6px] px-2 text-[14.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F7F8FA] hover:text-[#0068B5] aria-[current=page]:bg-[#EEF6FF] aria-[current=page]:text-[#063865]"
                        >
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[6px] border border-[#D6DFE8] bg-[#F7F8FA] text-[#063865] group-aria-[current=page]:border-[#B9D6EF] group-aria-[current=page]:bg-white group-aria-[current=page]:text-[#0068B5]">
                            <Icon aria-hidden="true" strokeWidth={1.85} className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">{label}</span>
                          <ChevronRight
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-[#64748B] group-aria-[current=page]:text-[#0068B5]"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>

          <div className={`grid shrink-0 ${showZalo ? "grid-cols-2" : "grid-cols-1"} gap-2 border-t border-[#D6DFE8] bg-[#F7F8FA] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]`}>
            <a
              href={siteConfig.contact.hotlineTel}
              onClick={() => {
                trackHotline("Mobile Drawer Hotline");
                closeMobileMenu();
              }}
              className="flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#D6DFE8] bg-white px-2 text-[13px] font-bold text-[#063865] transition-colors hover:bg-[#EEF6FF]"
            >
              <Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0068B5]" /> {siteConfig.contact.hotlineDisplay}
            </a>
            {showZalo && (
              <a
                href={siteConfig.contact.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  fbTracker.contact("zalo", "Mobile Drawer - Zalo");
                  trackGoogleConversion({ eventType: "zalo_click", packageName: "Mobile Drawer - Zalo" });
                  closeMobileMenu();
                }}
                className="flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#B9D6EF] bg-[#EEF6FF] px-2 text-[13px] font-bold text-[#0068B5] transition-colors hover:bg-[#DCEEFF]"
              >
                <img
                  src="/images/icons/zalo.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="h-[18px] w-[18px] shrink-0"
                />
                Chat Zalo
              </a>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
