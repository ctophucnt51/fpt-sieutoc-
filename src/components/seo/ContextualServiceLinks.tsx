import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface ContextualLinkItem {
  href: string;
  label: string;
  description: string;
}

export default function ContextualServiceLinks({
  eyebrow = "Liên kết dịch vụ liên quan",
  heading,
  items,
}: {
  eyebrow?: string;
  heading: string;
  items: ContextualLinkItem[];
}) {
  return (
    <section className="border-t border-[#D6DFE8] bg-[#F5F8FC] py-9 sm:py-12">
      <div className="mx-auto max-w-[1200px] space-y-5 px-3.5 sm:px-4 min-[1240px]:px-0">
        <div className="space-y-1.5">
          <p className="inline-flex items-center rounded-full border border-[#C4DDF7] bg-[#EEF6FF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#005BAC]">
            {eyebrow}
          </p>
          <h2 className="text-[20px] font-extrabold tracking-tight text-[#063865] sm:text-[24px]">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.href + item.label}
              href={item.href}
              className="group flex min-w-0 flex-col justify-between rounded-[16px] border border-[#E4EAF2] bg-white p-5 shadow-[0_8px_22px_-12px_rgba(18,38,63,0.12)] transition-[transform,box-shadow,border-color] duration-200 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#0070D2] [@media(hover:hover)]:hover:shadow-md"
            >
              <div className="space-y-2">
                <span className="flex items-center justify-between gap-2 text-[15px] font-extrabold text-[#063865] group-hover:text-[#0068B5]">
                  <span className="min-w-0">{item.label}</span>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-[#D9E6F7] bg-[#F6F9FD] text-[#0068B5] transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </span>
                </span>
                <p className="text-[13px] leading-relaxed text-[#5F6F85]">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
