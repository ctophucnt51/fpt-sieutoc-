import Link from "next/link";
import { ArrowRight, Compass, MapPinned } from "lucide-react";

export interface ProvinceGuideBlock {
  title: string;
  body: string;
}

export interface ProvinceLinkItem {
  href: string;
  label: string;
  desc: string;
}

export default function ProvinceLocalGuide({
  heading,
  intro,
  addressSteps,
  blocks,
  links,
}: {
  heading: string;
  intro: string;
  addressSteps: string[];
  blocks: ProvinceGuideBlock[];
  links: ProvinceLinkItem[];
}) {
  return (
    <section className="border-t border-[#D6DFE8] bg-white py-9 sm:py-11">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 min-[1240px]:px-0">
        <div className="max-w-3xl space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0068B5]">
            <MapPinned aria-hidden="true" className="h-3.5 w-3.5" />
            Thông tin khu vực thực tế
          </p>
          <h2 className="text-xl font-extrabold tracking-tight text-[#063865] sm:text-2xl">
            {heading}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-[#475569]">{intro}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {blocks.map((b) => (
            <div key={b.title} className="rounded-[8px] border border-[#D6DFE8] bg-[#F7F8FA] p-4 space-y-1.5">
              <h3 className="text-sm font-bold text-[#063865]">{b.title}</h3>
              <p className="text-xs leading-relaxed text-[#475569]">{b.body}</p>
            </div>
          ))}
        </div>

        <div className="rounded-[8px] border border-[#D6DFE8] bg-[#F7F8FA] p-4 sm:p-5 space-y-2.5">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#063865]">
            <Compass aria-hidden="true" className="h-4 w-4 text-[#0068B5]" />
            Hướng dẫn kiểm tra hạ tầng theo đúng địa chỉ
          </h3>
          <ol className="list-decimal space-y-1.5 pl-5 text-xs sm:text-sm leading-relaxed text-[#334155]">
            {addressSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((item) => (
            <Link
              key={item.href + item.label}
              href={item.href}
              className="group rounded-[8px] border border-[#D6DFE8] bg-white p-4 transition-colors hover:border-[#0068B5]"
            >
              <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#063865] group-hover:text-[#0068B5]">
                <span>{item.label}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#0068B5]" />
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
