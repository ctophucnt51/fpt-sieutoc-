"use client";

import Link from "next/link";
import { PlanFinder } from "@/components/pricing/PlanTools";
import { audience, download, trackUx } from "@/lib/planUx";
import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Info, Router } from "lucide-react";
import { useSiteConfig } from "@/context/ConfigContext";
import { useLeadModal } from "@/context/LeadModalContext";
import { CAMERA_GIFT_POLICY, isCameraGiftEligible } from "@/config/salesPolicy";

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
    <section id="bang-gia" className={`scroll-mt-20 border-b border-[#D6DFE8] bg-white pb-10 sm:pb-14 lg:scroll-mt-28 ${compact ? "pt-2" : "pt-10 sm:pt-12"}`}>
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        <div className="mb-6 max-w-3xl sm:mx-auto sm:mb-8 sm:text-center">
          <h2 className={compact ? "sr-only" : "text-[24px] font-extrabold leading-tight tracking-tight text-[#063865] sm:text-[32px]"}>
            {title}
          </h2>
          {!compact && <p className="mt-2 text-[14.5px] leading-relaxed text-[#475569]">{subtitle}</p>}

          <PlanFinder value={need.title} change={(title, ids) => {
            setNeed({ title, ids });
            setActiveTab("all");
          }} />
          <div role="group" aria-label="Lọc gói cước" className="mt-4 grid grid-cols-2 gap-1 rounded-[8px] border border-[#D6DFE8] bg-[#F7F8FA] p-1 sm:mt-6 sm:inline-grid sm:grid-cols-4">
            {FILTERS.map(({ id, label }) => {
              const isActive = !need.title && id === activeTab;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => { setActiveTab(id); setExpanded(false); setNeed({ title: "", ids: [] }); }}
                  className={`min-h-[44px] rounded-[6px] px-2 text-[13px] font-semibold transition-colors sm:px-4 sm:text-[14px] ${isActive
                    ? "bg-[#063865] text-white"
                    : "text-[#334155] hover:bg-white hover:text-[#063865]"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredPackages.length === 0 ? (
          <p className="rounded-[8px] border border-[#D6DFE8] bg-white p-6 text-center text-sm text-[#475569]">
            Chưa có gói cước trong nhóm này.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {filteredPackages.map((pkg, position) => {
              const [startingPrice] = pkg.priceDisplay.split(/\s+(?:-|–|—)\s+/);
              const isCombo = pkg.category === "combo";
              const showCamera = isCameraGiftEligible(pkg.id);

              const coreFeatures = pkg.features.filter(text => !/download|upload|tải xuống|tải lên|\d+\s*[GM]bps/i.test(text)).slice(0, 2);
              const remainingFeatures = pkg.features.filter(text => !coreFeatures.includes(text));

              return (
                <article
                  key={pkg.id}
                  className={`${collapsible && position >= 3 && !expanded ? "hidden" : "flex"} min-w-0 flex-col rounded-[4px] border border-[#D6DFE8] border-t-[4px] bg-white ${isCombo ? "border-t-[#0068B5]" : "border-t-[#D04400]"}`}
                >
                  {/* Approved A+B+C Hybrid: Name/Price Left, Real Device Frame 100px mobile / 140px desktop Right, Camera ONLY on Combo GIGA, ZERO Box */}
                  <div className="flex items-center justify-between gap-3 border-b border-[#D6DFE8] bg-[#F7F8FA] p-4 sm:p-5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[12px] font-medium text-[#475569]">{audience[pkg.id] || (isCombo ? "Internet + FPT Play" : "Internet Wi-Fi 6")}</p>
                        {pkg.highlight && (
                          <span className={`shrink-0 rounded-[4px] border px-1.5 py-0.5 text-[11px] font-bold ${isCombo ? "border-[#B9D6EF] bg-[#EEF6FF] text-[#063865]" : "border-[#FFD4B8] bg-[#FFF5ED] text-[#9A2D00]"}`}>Nổi bật</span>
                        )}
                      </div>
                      <h3 className="mt-0.5 break-words text-[20px] font-bold leading-tight tracking-tight text-[#0F172A]">{pkg.name}</h3>

                      <p className="mt-3 text-[12px] font-medium text-[#475569]">
                        Cước tháng
                      </p>
                      <p className="mt-0.5 leading-none">
                        <strong className={`text-[28px] font-extrabold tracking-tight tabular-nums xl:text-[32px] ${isCombo ? "text-[#0068B5]" : "text-[#D04400]"}`}>
                          {startingPrice}
                        </strong>
                      </p>
                      <p className="mt-1.5 text-[12px] leading-snug text-[#475569]">
                        Đã gồm VAT
                      </p>
                      {showCamera && (
                        <p className="mt-2 inline-flex items-center rounded-[4px] border border-[#B9D6EF] bg-[#EEF6FF] px-2 py-0.5 text-[11.5px] font-bold text-[#063865]">
                          {CAMERA_GIFT_POLICY.shortBadge}
                        </p>
                      )}
                    </div>

                    <div
                      aria-label={showCamera ? "Modem Wi-Fi 6 và Camera FPT" : "Modem Wi-Fi 6 FPT"}
                      className={`flex size-[100px] shrink-0 items-end justify-center gap-1 rounded-[6px] border p-1.5 lg:size-[128px] xl:size-[140px] xl:p-2 ${
                        isCombo
                          ? "border-[var(--product-border-combo)] bg-[var(--product-bg-combo)]"
                          : "border-[var(--product-border-internet)] bg-[var(--product-bg-internet)]"
                      }`}
                    >
                      <img
                        src="/images/products/plan-cards/locked.webp"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width={387}
                        height={396}
                        className={showCamera ? "h-[82%] w-[64%] object-contain object-bottom" : "h-full w-full object-contain"}
                      />
                      {showCamera && (
                        <img
                          src="/images/products/plan-cards/camera.webp"
                          alt=""
                          loading="lazy"
                          decoding="async"
                          width={101}
                          height={158}
                          className="h-[68%] w-[32%] object-contain object-bottom"
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-3.5 p-4 sm:p-5">
                    <div className="flex items-center justify-evenly rounded-[6px] border border-[#E4E8ED] bg-[#F7F8FA] p-2 text-center text-xs text-[#475569]">
                      <div>Tải xuống tối đa<strong className="block text-base text-[#0F172A]">{download(pkg)}</strong></div>
                      <div className="border-l border-[#D6DFE8] pl-4">{pkg.uploadSpeed ? "Tải lên tối đa" : "Truyền hình"}
                        <strong className="block text-base text-[#0F172A]">{pkg.uploadSpeed || (isCombo ? "FPT Play" : "Không kèm")}</strong>
                      </div>
                    </div>

                    {coreFeatures.length > 0 && (
                      <ul className="space-y-2 text-sm leading-snug text-[#334155]">
                        {coreFeatures.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <Check aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${isCombo ? "text-[#0068B5]" : "text-[#D04400]"}`} />
                            <span className="min-w-0 break-words">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <button
                      type="button"
                      onClick={() => { trackUx("plan_select", "pricing", pkg.id); openLeadModal(pkg.id); }}
                      className={`mt-auto flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[6px] px-3 py-2 text-sm font-semibold text-white transition-colors ${isCombo ? "bg-[#0068B5] hover:bg-[#005495] active:bg-[#00447A]" : "bg-[#D04400] hover:bg-[#B93800] active:bg-[#9A2D00]"}`}
                    >
                      <span>Chọn gói {pkg.name}</span>
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                    </button>

                    {(pkg.idealFor || remainingFeatures.length > 0 || pkg.equipment.length > 0) && (
                      <details className="group -mt-1 border-t border-[#E4E8ED]">
                        <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-[6px] py-2 text-xs font-semibold text-[#334155] hover:text-[#063865] [&::-webkit-details-marker]:hidden">
                          <span>Quyền lợi &amp; thiết bị</span>
                          <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-open:rotate-180" />
                        </summary>
                        <div className="space-y-2.5 pb-1 text-xs leading-relaxed text-[#475569]">
                          {pkg.idealFor && (
                            <p><strong className="text-[#0F172A]">Phù hợp:</strong> {pkg.idealFor}</p>
                          )}
                          {remainingFeatures.length > 0 && (
                            <ul className="list-disc space-y-1 pl-4">
                              {remainingFeatures.map((feature, index) => <li key={index}>{feature}</li>)}
                            </ul>
                          )}
                          {pkg.equipment.length > 0 && (
                            <div className="flex items-start gap-2 rounded-[6px] border border-[#E4E8ED] bg-[#F7F8FA] p-2.5">
                              <Router aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#475569]" />
                              <div className="min-w-0">
                                <p className="font-semibold text-[#0F172A]">Thiết bị kèm theo</p>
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
          className="mx-auto mt-5 flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[#78869B] bg-white px-5 text-sm font-semibold text-[#063865] transition-colors hover:bg-[#F7F8FA]">
          {expanded ? "Thu gọn" : "Xem thêm " + (filteredPackages.length - 3) + " gói"} <ChevronDown className={expanded ? "size-4 rotate-180" : "size-4"} />
        </button>}
        {!compact && <Link href="/bang-gia#so-sanh-nhanh" className="mx-auto mt-3 flex min-h-[44px] w-fit items-center gap-2 text-sm font-semibold text-[#0068B5] underline underline-offset-4 hover:text-[#063865]">So sánh hai gói cước</Link>}
        <p className="mx-auto mt-5 flex max-w-3xl items-start gap-2 text-xs leading-relaxed text-slate-600 sm:mt-7">
          <Info aria-hidden="true" className="size-4 shrink-0 text-slate-600" />
          <span>Giá cước đã gồm 10% VAT. Riêng ưu đãi tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S, miễn phí lắp đặt &amp; Cloud trọn đời 7 ngày chuyển động) áp dụng cho gói SKY 195K và Combo GIGA 220K, không yêu cầu trả trước.</span>
        </p>
      </div>
    </section>
  );
}
