import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

type BreadcrumbItem = { label: string; href?: string };

export default function BreadcrumbTrail({ items }: { items: BreadcrumbItem[] }) {
  const domain = siteConfig.brand.domain.replace(/\/$/, "");
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: domain,
      },
      ...items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 2,
        name: item.label,
        ...(item.href ? { item: `${domain}${item.href}` } : {}),
      })),
    ],
  };

  return (
    <nav aria-label="Đường dẫn trang" className="border-b border-slate-200/70 bg-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ol className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 text-xs leading-relaxed sm:px-6 sm:text-sm lg:px-8">
        <li>
          <Link href="/" className="font-medium text-slate-600 hover:text-fpt-dark">
            Trang chủ
          </Link>
        </li>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={index} className={`min-w-0 max-w-full items-baseline gap-2 ${current && items.length > 1 ? "hidden sm:flex" : "flex"}`}>
              <ChevronRight aria-hidden="true" className="relative top-0.5 size-3.5 shrink-0 self-baseline text-slate-600" />
              {current ? (
                <span aria-current="page" className="min-w-0 break-words font-bold text-slate-900">{item.label}</span>
              ) : item.href ? (
                <Link href={item.href} className="font-medium text-slate-600 hover:text-fpt-dark">{item.label}</Link>
              ) : (
                <span className="text-slate-600">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
