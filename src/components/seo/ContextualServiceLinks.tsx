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
    <section className="border-t border-[#D6DFE8] bg-[#F7F8FA] py-8 sm:py-10">
      <div className="mx-auto max-w-[1200px] space-y-4 px-4 min-[1240px]:px-0">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0068B5]">
            {eyebrow}
          </p>
          <h2 className="text-lg font-extrabold tracking-tight text-[#063865] sm:text-xl">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.href + item.label}
              href={item.href}
              className="group flex min-w-0 flex-col justify-between rounded-[8px] border border-[#D6DFE8] bg-white p-4 transition-colors hover:border-[#0068B5]"
            >
              <div className="space-y-1">
                <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#063865] group-hover:text-[#0068B5]">
                  <span className="min-w-0">{item.label}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#0068B5] transition-transform group-hover:translate-x-0.5"
                  />
                </span>
                <p className="text-xs leading-relaxed text-[#475569]">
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
