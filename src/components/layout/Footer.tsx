"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ChevronDown, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useSiteConfig } from "@/context/ConfigContext";
import { trackGoogleConversion } from "@/components/tracking/GoogleAds";

const linkGroups = [
  {
    title: "Dịch vụ",
    links: [
      { href: "/lap-mang-fpt", label: "Internet Wi-Fi 6" },
      { href: "/combo-ngoai-hang-anh", label: "Combo Ngoại hạng Anh" },
      { href: "/truyen-hinh-fpt", label: "Truyền hình FPT Play" },
      { href: "/camera-fpt", label: "Camera FPT AI" },
      { href: "/wifi-6", label: "Modem Wi-Fi 6" },
    ],
  },
  {
    title: "Thông tin",
    links: [
      { href: "/bang-gia", label: "Bảng giá cước" },
      { href: "/khuyen-mai", label: "Khuyến mãi" },
      { href: "/quy-trinh-lap-dat", label: "Quy trình lắp đặt" },
      { href: "/hoi-dap", label: "Hỏi đáp" },
      { href: "/tin-tuc", label: "Tin tức" },
    ],
  },
];

const footerLink =
  "flex min-h-[44px] w-fit max-w-full items-center rounded-[4px] py-1.5 text-[15px] font-medium leading-snug text-[#E2EAF4] transition-colors hover:text-white hover:underline underline-offset-4 aria-[current=page]:text-white aria-[current=page]:underline sm:min-h-[38px] lg:text-[14.5px]";

const legalLink =
  "inline-flex min-h-[44px] items-center rounded-[4px] text-[13.5px] font-medium text-[#E2EAF4] transition-colors hover:text-white hover:underline underline-offset-4 sm:min-h-[36px]";

export default function Footer() {
  const pathname = usePathname();
  const { brand, contact, disclaimer } = useSiteConfig();

  if (pathname?.startsWith("/admin")) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showZalo =
    Boolean(contact.zaloUrl) &&
    pathname !== "/tao-qr" &&
    pathname !== "/combo-4-trong-1";

  return (
    <footer
      id="site-footer"
      className="corp-footer scroll-mt-20 border-t border-[#1E3454] bg-[#10213A] pb-[var(--mobile-navigation-space)] text-[#E2EAF4] md:pb-0 lg:scroll-mt-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        {/* 4-column Concept A grid: Brand | Services | Info | Contact */}
        <div className="grid grid-cols-1 gap-x-8 py-7 sm:grid-cols-2 sm:py-9 lg:grid-cols-[1.55fr_0.8fr_0.8fr_1.35fr] lg:gap-10 lg:py-11">
          {/* Column 1: Brand & Agency Disclosure */}
          <div className="border-b border-[#2C4260] pb-6 sm:col-span-2 lg:col-span-1 lg:border-b-0 lg:pb-0">
            <Link
              href="/"
              aria-label="FPT Siêu Tốc · Trang chủ"
              className="inline-flex min-h-[44px] max-w-full items-center rounded-[6px]"
            >
              <img
                src="/images/logo-ftel-dark-bg.svg"
                alt="FPT Telecom"
                width={142}
                height={47}
                loading="lazy"
                decoding="async"
                className="h-10 w-auto shrink-0"
              />
            </Link>
            <h2 className="mt-3 text-[17px] font-bold tracking-tight text-white">
              FPT Siêu Tốc
            </h2>
            <p className="mt-1.5 text-[14.5px] font-semibold leading-snug text-[#E4F2FF]">
              {contact.partnerRole || "Kênh Đại Lý Tiếp Nhận Dịch Vụ FPT Telecom"}
            </p>
            <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-[#CBD5E1]">
              Tư vấn và tiếp nhận đăng ký Internet cáp quang Wi-Fi 6, truyền hình FPT Play và Camera FPT.
            </p>
          </div>

          {/* Columns 2 & 3: Services & Information (accordions on <640px) */}
          {linkGroups.map(({ title, links }) => (
            <nav
              key={title}
              aria-label={title}
              className="min-w-0 border-b border-[#2C4260] sm:border-b-0 sm:pt-6 lg:pt-0"
            >
              <details className="group sm:hidden">
                <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between text-[16px] font-bold text-white [&::-webkit-details-marker]:hidden">
                  <span>{title}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-[#FFAA72] transition-transform duration-150 group-open:rotate-180"
                  />
                </summary>
                <ul className="pb-2">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={pathname === href ? "page" : undefined}
                        className={footerLink}
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>

              <div className="hidden sm:block">
                <h2 className="mb-2.5 text-[17px] font-bold text-white">{title}</h2>
                <ul className="space-y-0.5">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={pathname === href ? "page" : undefined}
                        className={footerLink}
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          ))}

          {/* Column 4: Contact System */}
          <section
            aria-labelledby="footer-contact-heading"
            className="min-w-0 pt-6 sm:col-span-2 sm:mt-6 sm:border-t sm:border-[#2C4260] lg:col-span-1 lg:mt-0 lg:border-t-0 lg:pt-0"
          >
            <h2
              id="footer-contact-heading"
              className="mb-2.5 text-[17px] font-bold text-white"
            >
              Liên hệ tư vấn
            </h2>
            <div className="space-y-2 text-[14.5px] leading-snug">
              <a
                href={contact.hotlineTel}
                aria-label={`Gọi tư vấn ${contact.hotlineDisplay}`}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[6px] pr-2 text-[19px] font-bold tabular-nums text-white transition-colors hover:text-[#FFAA72] hover:underline underline-offset-4"
              >
                <Phone
                  aria-hidden="true"
                  strokeWidth={2}
                  className="h-5 w-5 shrink-0 text-[#FFAA72]"
                />
                <span>{contact.hotlineDisplay}</span>
              </a>

              {showZalo && (
                <div>
                  <a
                    href={contact.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackGoogleConversion({ eventType: "zalo_click", packageName: "Footer - Zalo" })}
                    className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[6px] border border-[#44546B] bg-[#162C4A] px-3 text-[14px] font-semibold text-white transition-colors hover:border-[#78A9D8] hover:bg-[#1E3A5F]"
                  >
                    <img
                      src="/images/icons/zalo.svg"
                      alt=""
                      width={20}
                      height={20}
                      className="h-5 w-5 shrink-0"
                    />
                    <span>Chat Zalo tư vấn</span>
                  </a>
                </div>
              )}

              <ul className="space-y-2 pt-1 text-[#E2EAF4]">
                <li>
                  <a
                    href={`mailto:${contact.supportEmail}`}
                    className="flex min-h-[44px] w-fit max-w-full items-start gap-2.5 rounded-[4px] py-2 font-medium text-[#E2EAF4] transition-colors hover:text-white hover:underline underline-offset-4 sm:min-h-0 sm:py-0.5"
                  >
                    <Mail
                      aria-hidden="true"
                      strokeWidth={1.85}
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#93C5FD]"
                    />
                    <span className="break-all">{contact.supportEmail}</span>
                  </a>
                </li>
                <li className="flex items-start gap-2.5 py-0.5">
                  <Clock
                    aria-hidden="true"
                    strokeWidth={1.85}
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#93C5FD]"
                  />
                  <span>{contact.workingHours}</span>
                </li>
                <li className="flex items-start gap-2.5 py-0.5">
                  <MapPin
                    aria-hidden="true"
                    strokeWidth={1.85}
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#93C5FD]"
                  />
                  <span>{contact.address}</span>
                </li>
              </ul>
            </div>
          </section>
        </div>

        {/* Regional Coverage Links (crawlable SSR links from every page, incl. indexed / & /fpt-can-tho) */}
        <nav
          aria-label="Khu vực phục vụ"
          className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#2C4260] py-3.5 text-[13.5px]"
        >
          <span className="font-semibold text-[#93C5FD]">Khu vực nổi bật:</span>
          <Link href="/fpt-can-tho" className="inline-flex min-h-[36px] items-center font-medium text-[#E2EAF4] underline-offset-4 transition-colors hover:text-white hover:underline">
            Lắp mạng FPT Cần Thơ
          </Link>
          <Link href="/fpt-soc-trang" className="inline-flex min-h-[36px] items-center font-medium text-[#E2EAF4] underline-offset-4 transition-colors hover:text-white hover:underline">
            Lắp mạng FPT Sóc Trăng
          </Link>
          <Link href="/fpt-hau-giang" className="inline-flex min-h-[36px] items-center font-medium text-[#E2EAF4] underline-offset-4 transition-colors hover:text-white hover:underline">
            Lắp mạng FPT Hậu Giang
          </Link>
        </nav>

        {/* Legal & Back-to-top strip (Concept A border #44546B) */}
        <div className="border-t border-[#44546B] py-5">
          <p className="text-[12.5px] leading-relaxed text-[#CBD5E1]">
            {disclaimer.officialDisclaimer} Bảng giá, chương trình khuyến mãi thực tế có thể thay đổi tùy theo khu vực địa lý cụ thể và chính sách kinh doanh từng thời điểm của FPT Telecom. Quý khách vui lòng liên hệ trực tiếp hotline để được báo giá chính xác nhất tại địa chỉ lắp đặt.
          </p>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6">
            <p suppressHydrationWarning className="text-[13px] text-[#E2EAF4]">
              © {new Date().getFullYear()} {brand.name}. Mọi quyền được bảo lưu.
            </p>

            <nav
              aria-label="Chính sách và pháp lý"
              className="flex flex-wrap items-center gap-x-5"
            >
              <Link href="/chinh-sach-bao-mat" className={legalLink}>
                Chính sách bảo mật
              </Link>
              <Link href="/dieu-khoan" className={legalLink}>
                Điều khoản sử dụng
              </Link>
            </nav>

            <button
              type="button"
              data-back-to-top="true"
              onClick={scrollToTop}
              className="inline-flex min-h-[44px] w-fit items-center gap-1.5 rounded-[6px] border border-[#44546B] px-3 text-[13.5px] font-semibold text-white transition-colors hover:border-[#78A9D8] hover:bg-[#1E3A5F] sm:min-h-[38px]"
            >
              <span>Về đầu trang</span>
              <ArrowUp aria-hidden="true" className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
