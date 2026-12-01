"use client";

import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Gauge, Info, Router, Tv, Wifi } from "lucide-react";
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
  initialTab?: PricingFilter;
  title?: string;
  subtitle?: string;
}

export default function PricingSection({
  initialTab = "all",
  title = "Bảng giá gói cước Internet & Combo FPT",
  subtitle = "Giá cước tham khảo đã gồm 10% VAT. Ưu đãi và thiết bị áp dụng theo từng gói và khu vực lắp đặt.",
}: PricingSectionProps) {
  const siteConfig = useSiteConfig();
  const { openLeadModal } = useLeadModal();
  const [activeTab, setActiveTab] = useState<PricingFilter>(initialTab);

  const allPackages = [...siteConfig.packages.internet, ...siteConfig.packages.combo];
  const filteredPackages = allPackages.filter((pkg) => {
    if (activeTab === "all") return true;
    if (activeTab === "highspeed") {
      const speed = pkg.speed.toLowerCase();
      const name = pkg.name.toLowerCase();
      return speed.includes("1 gbps") || speed.includes("1000") ||
        pkg.id.includes("game") || name.includes("meta") || name.includes("sky");
    }
    return pkg.category === activeTab;
  });

  return (
    <section id="bang-gia" className="scroll-mt-20 bg-slate-50 py-9 sm:py-14 lg:scroll-mt-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-3xl sm:mx-auto sm:mb-9 sm:text-center">
          <h2 className="text-2xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>

          <div role="group" aria-label="Lọc gói cước" className="mt-4 grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 sm:mt-6 sm:inline-grid sm:grid-cols-4">
            {FILTERS.map(({ id, label }) => {
              const isActive = id === activeTab;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveTab(id)}
                  className={`min-h-11 rounded-xl px-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${isActive
                    ? "bg-slate-900 text-white"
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
            {filteredPackages.map((pkg) => {
              const [startingPrice, ...otherPrices] = pkg.priceDisplay.split(/\s+(?:-|–|—)\s+/);
              const hasPriceRange = otherPrices.length > 0;
              const isCombo = pkg.category === "combo";
              const CategoryIcon = isCombo ? Tv : Wifi;
              const coreFeatures = pkg.features.slice(0, 2);
              const remainingFeatures = pkg.features.slice(2);

              return (
                <article
                  key={pkg.id}
                  className={`flex min-w-0 flex-col rounded-[22px] border bg-white shadow-sm ${pkg.highlight ? "border-orange-300" : "border-slate-200"}`}
                >
                  <div className={`rounded-t-[21px] border-b border-slate-200/80 px-4 py-4 sm:px-5 ${isCombo ? "bg-fpt-light" : "bg-[#F0F6FE]"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className={`grid size-10 shrink-0 place-items-center rounded-xl border bg-white ${isCombo ? "border-orange-200 text-fpt-dark" : "border-blue-200 text-blue-800"}`}>
                          <CategoryIcon aria-hidden="true" className="size-[18px]" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-slate-600">{isCombo ? "Internet + FPT Play" : "Internet Wi-Fi 6"}</p>
                          <h3 className="break-words text-xl font-bold leading-tight tracking-tight text-slate-950">{pkg.name}</h3>
                        </div>
                      </div>
                      {pkg.highlight && (
                        <span className="shrink-0 rounded-full bg-[#FFEDD5] px-2 py-1 text-[10px] font-bold text-fpt-dark">Nổi bật</span>
                      )}
                    </div>

                    <div className="mt-4 flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1">
                      {hasPriceRange && <span className="text-sm font-medium text-slate-600">Từ</span>}
                      <span className="min-w-0 break-words text-[clamp(1.65rem,7vw,2.25rem)] font-bold leading-none tracking-tight tabular-nums text-slate-950">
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
                    <dl className="rounded-xl bg-slate-50 px-3 py-2.5 text-xs">
                      <div className="flex items-center gap-2">
                        <Gauge aria-hidden="true" className="size-4 shrink-0 text-slate-600" />
                        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
                          <dt className="text-slate-600">Tốc độ</dt>
                          <dd className="min-w-0 break-words font-bold text-slate-900">{pkg.speed}</dd>
                        </div>
                      </div>
                    </dl>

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
                      onClick={() => openLeadModal(pkg.name)}
                      className={`mt-auto flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition-colors ${pkg.highlight
                        ? "bg-fpt-orange text-fpt-navy hover:bg-fpt-hover"
                        : "border border-slate-300 bg-white text-slate-900 hover:border-slate-900 hover:bg-slate-50"}`}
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

        <p className="mx-auto mt-5 flex max-w-3xl items-start gap-2 text-xs leading-relaxed text-slate-600 sm:mt-7">
          <Info aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
          <span>Giá và chính sách trang bị thiết bị áp dụng theo gói cước, hình thức trả trước và khu vực lắp đặt.</span>
        </p>
      </div>
    </section>
  );
}
