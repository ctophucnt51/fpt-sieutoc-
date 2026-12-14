"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useSiteConfig } from "@/context/ConfigContext";

const linkGroups = [
  {
    title: "Dịch vụ FPT",
    links: [
      { href: "/lap-mang-fpt", label: "Internet Wi-Fi 6" },
      { href: "/combo-ngoai-hang-anh", label: "Combo Ngoại Hạng Anh" },
      { href: "/truyen-hinh-fpt", label: "Truyền hình FPT Play" },
      { href: "/camera-fpt", label: "Camera AI" },
      { href: "/wifi-6", label: "Modem Wi-Fi 6" },
    ],
  },
  {
    title: "Thông tin",
    links: [
      { href: "/bang-gia", label: "Bảng giá cước" },
      { href: "/khuyen-mai", label: "Ưu đãi" },
      { href: "/quy-trinh-lap-dat", label: "Quy trình lắp đặt" },
      { href: "/hoi-dap", label: "Hỏi đáp" },
      { href: "/tin-tuc", label: "Tin tức" },
    ],
  },
];

const footerLink = "flex min-h-11 w-fit max-w-full items-center rounded-md py-1.5 font-medium leading-snug text-slate-700 transition-colors hover:text-fpt-dark hover:underline underline-offset-4 md:min-h-9";

export default function Footer() {
  const pathname = usePathname();
  const { brand, contact, disclaimer } = useSiteConfig();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer id="site-footer" className="scroll-mt-20 border-t border-slate-200 bg-white pb-[var(--mobile-navigation-space)] text-slate-700 md:pb-0 lg:scroll-mt-28">
      <div className="mx-auto max-w-[1280px] px-4 pt-5 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 text-sm sm:gap-x-8 lg:grid-cols-[1.14fr_0.88fr_0.85fr_1.18fr] lg:gap-8 lg:pb-9">
          <div className="sm:col-span-2 border-b border-slate-200 pb-5 lg:col-span-1 lg:border-0 lg:py-0">
            <Link href="/" aria-label="FPT Siêu Tốc · Trang chủ"
              className="inline-flex min-h-11 max-w-full items-center gap-2.5 rounded-lg sm:gap-3">
              <img src="/images/logo-ftel.svg" alt="" width={109} height={36} loading="lazy" decoding="async"
                className="h-6 w-auto shrink-0 sm:h-7" />
              <span aria-hidden="true" className="h-5 w-px shrink-0 bg-slate-300" />
              <span className="whitespace-nowrap text-sm font-black leading-tight tracking-tight text-slate-900">
                FPT <span className="text-fpt-action">Siêu Tốc</span>
              </span>
            </Link>
            <p className="mt-2 font-semibold leading-snug text-slate-900">
              {contact.partnerRole || "Kênh Đại Lý Tiếp Nhận Dịch Vụ FPT Telecom"}
            </p>
            <p className="mt-2 max-w-sm leading-relaxed">
              Tư vấn và tiếp nhận đăng ký Internet cáp quang, truyền hình FPT Play và Camera FPT.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={contact.hotlineTel} aria-label={`Gọi tư vấn ${contact.hotlineDisplay}`}
                className="fpt-primary-action inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-2 text-[13px] font-bold tabular-nums transition-colors sm:min-h-12 sm:px-3 sm:text-[13px]">
                <Phone aria-hidden="true" className="h-4 w-4 shrink-0" />
                {contact.hotlineDisplay}
              </a>
              <a href={contact.zaloUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2 text-[13px] font-bold text-slate-800 transition-colors hover:border-blue-200 hover:text-blue-700 sm:min-h-12 sm:px-3 sm:text-[13px]">
                <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-700" />
                Chat Zalo
                <ArrowUpRight aria-hidden="true" className="hidden h-4 w-4 shrink-0 xl:block" />
              </a>
            </div>
          </div>

          {linkGroups.map(({ title, links }) => (
            <nav key={title} aria-label={title} className="min-w-0 border-b border-slate-200 sm:border-0 sm:py-5 lg:py-0">
              <details className="group sm:hidden">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[15px] font-bold text-slate-900 sm:hidden [&::-webkit-details-marker]:hidden">
                  {title}
                  <ChevronDown className="size-5 text-fpt-orange transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="sm:hidden">
                  {links.map(({ href, label }) => (
                    <li key={href}><Link className={footerLink} href={href}>{label}</Link></li>
                  ))}
                </ul>
              </details>
              <div className="hidden sm:block">
                <h2 className="mb-1 text-[15px] font-extrabold text-slate-900">{title}</h2>
                <ul>
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} aria-current={pathname === href ? "page" : undefined}
                        className={`${footerLink} aria-[current=page]:text-fpt-dark aria-[current=page]:underline`}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          ))}

          <section aria-labelledby="footer-location" className="sm:col-span-2 min-w-0 sm:border-t border-slate-200 py-5 lg:col-span-1 lg:border-0 lg:py-0">
            <h2 id="footer-location" className="mb-3 text-[15px] font-extrabold text-slate-900">Điểm tiếp nhận</h2>
            <ul className="space-y-3 leading-snug">
              <li className="flex gap-2.5">
                <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-fpt-dark" />
                <span>{contact.address}</span>
              </li>
              <li className="flex gap-2.5">
                <Clock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-fpt-dark" />
                <span>{contact.workingHours}</span>
              </li>
              <li>
                <a href={`mailto:${contact.supportEmail}`}
                  className="flex min-h-11 w-fit max-w-full items-start gap-2.5 rounded-md py-2.5 font-semibold leading-snug text-slate-800 hover:text-fpt-dark hover:underline lg:min-h-0 lg:py-0">
                  <Mail aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-fpt-dark" />
                  <span className="break-all">{contact.supportEmail}</span>
                </a>
              </li>
            </ul>
          </section>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1280px] px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
          <p className="text-xs leading-relaxed text-slate-600">
            {disclaimer.officialDisclaimer} Bảng giá, chương trình khuyến mãi thực tế có thể thay đổi tùy theo khu vực địa lý cụ thể và chính sách kinh doanh từng thời điểm của FPT Telecom. Quý khách vui lòng liên hệ trực tiếp hotline để được báo giá chính xác nhất tại địa chỉ lắp đặt.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-5 text-xs text-slate-600 md:mt-3">
            <nav aria-label="Chính sách và pháp lý" className="flex flex-wrap items-center gap-x-4 md:order-last">
              <Link href="/chinh-sach-bao-mat" className={footerLink}>Chính sách bảo mật</Link>
              <Link href="/dieu-khoan" className={footerLink}>Điều khoản sử dụng</Link>
            </nav>
            <p suppressHydrationWarning>© {new Date().getFullYear()} {brand.name}. Mọi quyền được bảo lưu.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
