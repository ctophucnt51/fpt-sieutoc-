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
    <section className="border-t border-[#D6DFE8] bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-[1200px] space-y-8 px-3.5 sm:px-4 min-[1240px]:px-0">
        <div className="max-w-3xl space-y-2">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#C4DDF7] bg-[#EEF6FF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#005BAC]">
            <MapPinned aria-hidden="true" className="h-3.5 w-3.5" />
            Thông tin khu vực thực tế
          </p>
          <h2 className="text-[22px] font-extrabold leading-tight tracking-tight text-[#063865] sm:text-[28px]">
            {heading}
          </h2>
          <p className="text-[13.5px] leading-relaxed text-[#5F6F85] sm:text-[14.5px]">{intro}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {blocks.map((b) => (
            <article
              key={b.title}
              className="relative overflow-hidden rounded-[18px] border border-[#E4EAF2] bg-white p-5 shadow-[0_10px_28px_-14px_rgba(18,38,63,0.12)] transition-[transform,box-shadow,border-color] duration-300 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#D0DBE9] [@media(hover:hover)]:hover:shadow-[0_18px_36px_-16px_rgba(18,38,63,0.18)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[4px] bg-gradient-to-r from-[#0070D2] to-[#7CC0F8]"
              />
              <h3 className="text-[15.5px] font-extrabold text-[#0F1E33]">{b.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#5F6F85]">{b.body}</p>
            </article>
          ))}
        </div>

        <div className="relative overflow-hidden rounded-[20px] border border-[#E4EAF2] bg-[#F5F8FC] p-5 shadow-[0_10px_28px_-14px_rgba(18,38,63,0.1)] sm:p-7 space-y-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[4px] bg-gradient-to-r from-[#D04400] to-[#F7A36E]"
          />
          <h3 className="inline-flex items-center gap-2 text-[16px] font-extrabold text-[#063865] sm:text-[18px]">
            <span className="grid size-8 shrink-0 place-items-center rounded-[10px] border border-[#F7CDB0] bg-[#FFF3EB] text-[#D04400]">
              <Compass aria-hidden="true" className="h-4 w-4" />
            </span>
            <span>Hướng dẫn kiểm tra hạ tầng theo đúng địa chỉ</span>
          </h3>
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {addressSteps.map((step, idx) => (
              <li
                key={step}
                className="flex items-start gap-2.5 rounded-[12px] border border-[#E4EAF2] bg-white p-3.5 text-[13px] leading-relaxed text-[#2C3E55]"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#EEF6FF] text-[11.5px] font-extrabold text-[#0068B5]">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((item) => (
            <Link
              key={item.href + item.label}
              href={item.href}
              className="group rounded-[16px] border border-[#E4EAF2] bg-[#F6F9FD] p-5 shadow-[0_6px_18px_-12px_rgba(18,38,63,0.1)] transition-[transform,box-shadow,border-color,background-color] duration-200 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#0070D2] [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:shadow-md"
            >
              <span className="flex items-center justify-between gap-2 text-[15px] font-extrabold text-[#063865] group-hover:text-[#0068B5]">
                <span>{item.label}</span>
                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-[#D9E6F7] bg-white text-[#0068B5] transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
              </span>
              <p className="mt-2 text-[13px] leading-relaxed text-[#5F6F85]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
