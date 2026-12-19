"use client";

import Link from "next/link";
import { PlanFinder } from "@/components/pricing/PlanTools";
import { audience, download, trackUx } from "@/lib/planUx";
import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Info, Router } from "lucide-react";
import { useSiteConfig } from "@/context/ConfigContext";
import { useLeadModal } from "@/context/LeadModalContext";

const FILTERS = [
  { id: "all", label: "Tất cả" },
  { id: "internet", label: "Internet" },
  { id: "combo", label: "Combo TV & EPL" },
  { id: "highspeed", label: "Tốc độ 1 Gbps" },
] as const;

type PricingFilter = (typeof FILTERS)[number]["id"];

interface PricingSectionProps {
  compact?: boolean;
  initialTab?: PricingFilter;
  title?: string;
  subtitle?: string;
}

export default function PricingSection({
  compact = false,
  initialTab = "all",
  title = "Bảng giá gói cước Internet & Combo FPT",
  subtitle = "Giá cước tham khảo đã gồm 10% VAT. Ưu đãi và thiết bị áp dụng theo từng gói và khu vực lắp đặt.",
}: PricingSectionProps) {
  const siteConfig = useSiteConfig();
  const { openLeadModal } = useLeadModal();
  const [activeTab, setActiveTab] = useState<PricingFilter>(initialTab);

  const [expanded, setExpanded] = useState(false);
  const [need, setNeed] = useState({ title: "", ids: [] as string[] });
  const allPackages = [...siteConfig.packages.internet, ...siteConfig.packages.combo];
  const filteredPackages = allPackages.filter((pkg) => {
    if (need.title) return need.ids.includes(pkg.id);
    if (activeTab === "all") return true;
    if (activeTab === "highspeed") {
      const speed = pkg.speed.toLowerCase();
      return /\b(1\s*gbps|1000\s*mbps)\b/.test(speed);
    }
    return pkg.category === activeTab;
  });

  const recommended = ["net-sky", "combo-giga", "combo-sky"];
  const rank = (id: string) => recommended.includes(id) ? recommended.indexOf(id) : recommended.length;
  if (!need.title && activeTab === "all") filteredPackages.sort((a,b) => rank(a.id) - rank(b.id));
  const collapsible = filteredPackages.length > 3 && activeTab === "all" && !need.title;
  return (
    <section id="bang-gia" className={`scroll-mt-20 bg-slate-50 pb-9 sm:pb-14 lg:scroll-mt-28 ${compact ? "pt-1" : "pt-9 sm:pt-14"}`}>
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-3xl sm:mx-auto sm:mb-9 sm:text-center">
          <h2 className={compact ? "sr-only" : "text-2xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl"}>
            {title}
          </h2>
          {!compact && <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>}

          <PlanFinder value={need.title} change={(title, ids) => {
            setNeed({ title, ids });
            setActiveTab("all");
          }} />
          <div role="group" aria-label="Lọc gói cước" className="mt-4 grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 sm:mt-6 sm:inline-grid sm:grid-cols-4">
            {FILTERS.map(({ id, label }) => {
              const isActive = !need.title && id === activeTab;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => { setActiveTab(id); setExpanded(false); setNeed({ title: "", ids: [] }); }}
                  className={`min-h-11 rounded-xl px-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${isActive
                    ? "fpt-primary-action"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredPackages.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
            Chưa có gói cước trong nhóm này.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {filteredPackages.map((pkg, position) => {
              const [startingPrice, ...otherPrices] = pkg.priceDisplay.split(/\s+(?:-|–|—)\s+/);
              const hasPriceRange = otherPrices.length > 0;
              const isCombo = pkg.category === "combo";

              const coreFeatures = pkg.features.filter(text => !/download|upload|tải xuống|tải lên|\d+\s*[GM]bps/i.test(text)).slice(0, 2);
              const remainingFeatures = pkg.features.filter(text => !coreFeatures.includes(text));

              return (
                <article
                  key={pkg.id}
                  className={`${collapsible && position >= 3 && !expanded ? "hidden" : "flex"} min-w-0 flex-col rounded-[22px] border bg-white shadow-sm ${pkg.highlight ? "border-fpt-border" : "border-slate-200"}`}
                >
                  <div className={`rounded-t-[21px] border-b border-slate-200/80 px-4 py-4 sm:px-5 ${isCombo ? "bg-fpt-light" : "bg-slate-50"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img src={isCombo ? "/images/products/fpt-play-box-remote.webp" : "/images/products/modem-fpt-wifi6-real.png"}
                          alt="" loading="lazy" width={56} height={56} className="size-14 shrink-0 object-contain mix-blend-multiply" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-600">{audience[pkg.id] || (isCombo ? "Internet + FPT Play" : "Internet Wi-Fi 6")}</p>
                          <h3 className="break-words text-xl font-bold leading-tight tracking-tight text-slate-950">{pkg.name}</h3>
                        </div>
                      </div>
                      {pkg.highlight && (
                        <span className="shrink-0 rounded-full bg-[#FFEDD5] px-2 py-1 text-[10px] font-bold text-fpt-dark">Nổi bật</span>
                      )}
                    </div>

                    <div className="mt-4 flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1">
                      {hasPriceRange && <span className="text-sm font-medium text-slate-600">Từ</span>}
                      <span className="min-w-0 break-words text-[28px] sm:text-[34px] font-bold leading-none tracking-tight tabular-nums text-slate-950">
                        {startingPrice}
                      </span>
                      <span className="whitespace-nowrap text-xs font-medium text-slate-600">{pkg.billingCycle}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {hasPriceRange ? <><span className="font-semibold">{pkg.priceDisplay}{pkg.billingCycle}</span> tùy khu vực · </> : null}
                      Đã gồm VAT
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col gap-3.5 p-4 sm:p-5">
                    <div className="flex items-center justify-evenly rounded-xl bg-slate-50 p-2 text-center text-xs text-slate-600">
                      <div>Tải xuống tối đa<strong className="block text-base text-slate-950">{download(pkg)}</strong></div>
                      <div className="border-l border-slate-200 pl-4">{pkg.uploadSpeed ? "Tải lên tối đa" : "Truyền hình"}
                        <strong className="block text-base text-slate-950">{pkg.uploadSpeed || (isCombo ? "FPT Play" : "Không kèm")}</strong>
                      </div>
                    </div>

                    {coreFeatures.length > 0 && (
                      <ul className="space-y-2 text-sm leading-snug text-slate-700">
                        {coreFeatures.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                            <span className="min-w-0 break-words">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <button
                      type="button"
                      onClick={() => { trackUx("plan_select", "pricing", pkg.id); openLeadModal(pkg.name); }}
                      className="fpt-primary-action mt-auto flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition-colors"
                    >
                      <span>Chọn gói {pkg.name}</span>
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                    </button>

                    {(pkg.idealFor || remainingFeatures.length > 0 || pkg.equipment.length > 0) && (
                      <details className="group -mt-1 border-t border-slate-100">
                        <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-md py-2 text-xs font-semibold text-slate-700 hover:text-fpt-dark [&::-webkit-details-marker]:hidden">
                          <span>Quyền lợi &amp; thiết bị</span>
                          <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-open:rotate-180" />
                        </summary>
                        <div className="space-y-2.5 pb-1 text-xs leading-relaxed text-slate-600">
                          {pkg.idealFor && (
                            <p><strong className="text-slate-900">Phù hợp:</strong> {pkg.idealFor}</p>
                          )}
                          {remainingFeatures.length > 0 && (
                            <ul className="list-disc space-y-1 pl-4">
                              {remainingFeatures.map((feature, index) => <li key={index}>{feature}</li>)}
                            </ul>
                          )}
                          {pkg.equipment.length > 0 && (
                            <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-2.5">
                              <Router aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-slate-600" />
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900">Thiết bị kèm theo</p>
                                <ul>{pkg.equipment.map((item, index) => <li key={index}>{item}</li>)}</ul>
                              </div>
                            </div>
                          )}
                        </div>
                      </details>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {collapsible && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
          className="mx-auto mt-4 flex min-h-11 items-center gap-2 rounded-xl border border-orange-200 bg-white px-5 text-sm font-bold text-fpt-dark">
          {expanded ? "Thu gọn" : "Xem thêm " + (filteredPackages.length - 3) + " gói"} <ChevronDown className={expanded ? "size-4 rotate-180" : "size-4"} />
        </button>}
        {!compact && <Link href="/bang-gia#so-sanh-nhanh" className="mx-auto mt-2 flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-fpt-dark underline underline-offset-4">So sánh hai gói cước</Link>}
        <p className="mx-auto mt-5 flex max-w-3xl items-start gap-2 text-xs leading-relaxed text-slate-600 sm:mt-7">
          <Info aria-hidden="true" className="size-4 shrink-0 text-slate-600" />
          <span>Giá và chính sách trang bị thiết bị áp dụng theo gói cước, hình thức trả trước và khu vực lắp đặt.</span>
        </p>
      </div>
    </section>
  );
}
