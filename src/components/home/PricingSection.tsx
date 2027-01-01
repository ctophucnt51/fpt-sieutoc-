"use client";

import Link from "next/link";
import { PlanFinder } from "@/components/pricing/PlanTools";
import { audience, download, trackUx } from "@/lib/planUx";
import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Gift, Info, Router } from "lucide-react";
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

function splitPriceParts(raw: string): { amount: string; unit: string } {
  const cleaned = raw.trim();
  const match = cleaned.match(/^([\d.,]+)\s*(đ)?/i);
  if (!match) return { amount: cleaned, unit: "" };
  return { amount: match[1], unit: match[2] || (cleaned.includes("đ") ? "đ" : "") };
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
  const [openDetails, setOpenDetails] = useState<Record<string, boolean>>({});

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
  const rank = (id: string) => (recommended.includes(id) ? recommended.indexOf(id) : recommended.length);
  if (!need.title && activeTab === "all") filteredPackages.sort((a, b) => rank(a.id) - rank(b.id));
  const collapsible = filteredPackages.length > 3 && activeTab === "all" && !need.title;

  const toggleDetails = (id: string) => {
    setOpenDetails((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="bang-gia"
      className={`scroll-mt-20 border-b border-[#D6DFE8] bg-[#F5F8FC] pb-10 sm:pb-14 lg:scroll-mt-28 ${compact ? "pt-2" : "pt-10 sm:pt-12"}`}
    >
      <div className="mx-auto max-w-[1200px] px-3.5 sm:px-4 min-[1240px]:px-0">
        <div className="mb-6 max-w-3xl sm:mx-auto sm:mb-9 sm:text-center">
          <h2 className={compact ? "sr-only" : "text-[24px] font-extrabold leading-tight tracking-tight text-[#063865] sm:text-[32px]"}>
            {title}
          </h2>
          {!compact && <p className="mt-2 text-[14.5px] leading-relaxed text-[#475569]">{subtitle}</p>}

          <PlanFinder
            value={need.title}
            change={(title, ids) => {
              setNeed({ title, ids });
              setActiveTab("all");
            }}
          />
          <div
            role="group"
            aria-label="Lọc gói cước"
            className="mt-4 grid grid-cols-2 gap-1 rounded-[10px] border border-[#D6DFE8] bg-white p-1 shadow-2xs sm:mt-6 sm:inline-grid sm:grid-cols-4"
          >
            {FILTERS.map(({ id, label }) => {
              const isActive = !need.title && id === activeTab;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveTab(id);
                    setExpanded(false);
                    setNeed({ title: "", ids: [] });
                  }}
                  className={`min-h-[44px] rounded-[8px] px-2 text-[13px] font-semibold transition-colors sm:px-4 sm:text-[14px] ${
                    isActive
                      ? "bg-[#063865] text-white"
                      : "text-[#334155] hover:bg-[#F5F8FC] hover:text-[#063865]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredPackages.length === 0 ? (
          <p className="rounded-[16px] border border-[#D6DFE8] bg-white p-6 text-center text-sm text-[#475569]">
            Chưa có gói cước trong nhóm này.
          </p>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-5 pt-3 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPackages.map((pkg, position) => {
              const [startingPrice] = pkg.priceDisplay.split(/\s+(?:-|–|—)\s+/);
              const { amount: priceAmount, unit: priceUnit } = splitPriceParts(startingPrice);
              const isCombo = pkg.category === "combo";
              const showCamera = isCameraGiftEligible(pkg.id);
              const isDetailsOpen = Boolean(openDetails[pkg.id]);

              const coreFeatures = pkg.features
                .filter((text) => !/download|upload|tải xuống|tải lên|\d+\s*[GM]bps/i.test(text))
                .slice(0, 2);
              const remainingFeatures = pkg.features.filter((text) => !coreFeatures.includes(text));
              const hasDetails = Boolean(pkg.idealFor || remainingFeatures.length > 0 || pkg.equipment.length > 0);

              return (
                <article
                  key={pkg.id}
                  className={`${collapsible && position >= 3 && !expanded ? "hidden" : "flex"} group relative min-w-0 flex-col rounded-[18px] border border-[#E4EAF2] bg-white px-4 pb-4 pt-5 shadow-[0_10px_30px_-12px_rgba(18,38,63,0.12)] transition-[transform,box-shadow,border-color] duration-300 sm:rounded-[22px] sm:px-6 sm:pb-[22px] sm:pt-[26px] [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:border-[#D0DBE9] [@media(hover:hover)]:hover:shadow-[0_20px_44px_-16px_rgba(18,38,63,0.22)]`}
                >
                  {/* Top 5px accent bar */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[5px] rounded-t-[18px] sm:rounded-t-[22px] ${
                      isCombo
                        ? "bg-gradient-to-r from-[#0070D2] to-[#7CC0F8]"
                        : "bg-gradient-to-r from-[#D04400] to-[#F7A36E]"
                    }`}
                  />

                  {/* Highlight Ribbon */}
                  {pkg.highlight && (
                    <span
                      className={`absolute -top-[10px] right-3.5 z-10 rounded-full px-2.5 py-[3px] text-[10.5px] font-bold tracking-[0.2px] text-white shadow-md sm:-top-[11px] sm:right-5 sm:px-3 sm:py-1 sm:text-[11px] ${
                        isCombo
                          ? "bg-gradient-to-br from-[#0070D2] to-[#004A8F] shadow-[#0070D2]/30"
                          : "bg-gradient-to-br from-[#EA580C] to-[#B93800] shadow-[#D04400]/30"
                      }`}
                    >
                      Nổi bật
                    </span>
                  )}

                  {/* Header: Title + Price Left, Real HD Device Box Right */}
                  <div className="mb-3 flex items-start justify-between gap-2.5 sm:mb-3.5 sm:gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="mb-1 text-[12px] font-semibold text-[#5F6F85] sm:text-[13px]">
                        {audience[pkg.id] || (isCombo ? "Internet + FPT Play" : "Internet Wi-Fi 6")}
                      </p>
                      <h3 className="break-words text-[20px] font-extrabold leading-[1.15] tracking-[-0.4px] text-[#0F1E33] sm:text-[24px]">
                        {pkg.name}
                      </h3>

                      <div className="mt-2 sm:mt-3">
                        <p className="mb-0.5 text-[11.5px] font-medium text-[#5F6F85] sm:text-[12.5px]">
                          Cước tháng
                        </p>
                        <p className="leading-none">
                          <strong
                            className={`text-[26px] font-extrabold tracking-[-0.8px] tabular-nums min-[381px]:text-[28px] sm:text-[32px] ${
                              isCombo ? "text-[#0068B5]" : "text-[#D04400]"
                            }`}
                          >
                            {priceAmount}
                            {priceUnit && (
                              <sup className="ml-0.5 align-super text-[0.55em] font-bold">
                                {priceUnit}
                              </sup>
                            )}
                          </strong>
                        </p>
                        <p className="mt-1 text-[11.5px] font-medium text-[#64748B] sm:text-[12px]">
                          Đã gồm VAT
                        </p>
                      </div>
                    </div>

                    {/* Real HD transparent hardware inside soft v3 device-box */}
                    <div
                      aria-label={showCamera ? "Modem Wi-Fi 6 và Camera FPT AI" : "Modem Wi-Fi 6 FPT"}
                      className={`flex size-[84px] shrink-0 items-end justify-center rounded-[13px] border p-1.5 transition-transform duration-300 min-[381px]:size-[96px] sm:size-[112px] sm:rounded-[16px] sm:p-2 [@media(hover:hover)]:group-hover:-translate-y-0.5 [@media(hover:hover)]:group-hover:-rotate-1 ${
                        isCombo
                          ? "border-[#D9E6F7] bg-gradient-to-br from-[#F5F9FF] to-[#E4EEFB]"
                          : "border-[#F6DEC9] bg-gradient-to-br from-[#FFF9F4] to-[#FFEDE0]"
                      }`}
                    >
                      <img
                        src="/images/products/plan-cards/modem-hd.webp"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width={760}
                        height={738}
                        className={
                          showCamera
                            ? "h-[86%] w-[68%] -mr-1.5 object-contain object-bottom drop-shadow-[0_4px_6px_rgba(15,23,42,0.14)]"
                            : "h-full w-full object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.14)]"
                        }
                      />
                      {showCamera && (
                        <img
                          src="/images/products/plan-cards/camera-hd.webp"
                          alt=""
                          loading="lazy"
                          decoding="async"
                          width={316}
                          height={495}
                          className="h-[72%] w-[36%] object-contain object-bottom drop-shadow-[0_4px_8px_rgba(15,23,42,0.18)]"
                        />
                      )}
                    </div>
                  </div>

                  {/* Promo Chip Wrapper: hidden on mobile if empty, preserves desktop alignment */}
                  <div className={showCamera ? "mb-3 sm:mb-4 sm:min-h-[34px]" : "hidden md:mb-4 md:block md:min-h-[34px]"}>
                    {showCamera && (
                      <span
                        className={`inline-flex max-w-full items-center gap-1.5 truncate rounded-[8px] border px-2.5 py-[5px] text-[12px] font-semibold sm:text-[12.5px] ${
                          isCombo
                            ? "border-[#C4DDF7] bg-[#EEF6FF] text-[#005BAC]"
                            : "border-[#F7CDB0] bg-[#FFF3EB] text-[#B93800]"
                        }`}
                      >
                        <Gift aria-hidden="true" className="size-3.5 shrink-0" />
                        <span className="truncate">{CAMERA_GIFT_POLICY.shortBadge}</span>
                      </span>
                    )}
                  </div>

                  {/* Specs Box: 2 horizontal rows on mobile, 2 vertical columns on >= sm */}
                  <div className="mb-3.5 grid grid-cols-1 rounded-[10px] border border-[#E4EAF2] bg-[#F6F9FD] px-3 py-1 sm:mb-[18px] sm:grid-cols-2 sm:rounded-[12px] sm:px-3.5 sm:py-3">
                    <div className="flex flex-row items-center justify-between gap-2 py-2 sm:flex-col sm:items-start sm:justify-start sm:gap-0.5 sm:py-0">
                      <span className="text-[11.5px] font-medium text-[#5F6F85]">Tải xuống tối đa</span>
                      <strong className="text-[15px] font-extrabold text-[#0F1E33] tabular-nums sm:text-[16px]">
                        {download(pkg)}
                      </strong>
                    </div>
                    <div className="flex flex-row items-center justify-between gap-2 border-t border-[#E4EAF2] py-2 sm:flex-col sm:items-start sm:justify-start sm:gap-0.5 sm:border-l sm:border-t-0 sm:py-0 sm:pl-3.5">
                      <span className="text-[11.5px] font-medium text-[#5F6F85]">
                        {pkg.uploadSpeed ? "Tải lên tối đa" : "Truyền hình"}
                      </span>
                      <strong className="text-[15px] font-extrabold text-[#0F1E33] tabular-nums sm:text-[16px]">
                        {pkg.uploadSpeed || (isCombo ? "FPT Play" : "Không kèm")}
                      </strong>
                    </div>
                  </div>

                  {/* Core Features */}
                  {coreFeatures.length > 0 && (
                    <ul className="mb-4 flex flex-1 flex-col gap-2 text-[13.5px] leading-[1.45] text-[#2C3E55] sm:mb-[22px] sm:gap-2.5 sm:text-[14px]">
                      {coreFeatures.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <Check
                            aria-hidden="true"
                            className={`mt-0.5 size-4 shrink-0 stroke-[2.5] ${
                              isCombo ? "text-[#0070D2]" : "text-[#D04400]"
                            }`}
                          />
                          <span className="min-w-0 break-words">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* CTA Button — preserves 100% existing openLeadModal + trackUx behavior */}
                  <button
                    type="button"
                    onClick={() => {
                      trackUx("plan_select", "pricing", pkg.id);
                      openLeadModal(pkg.id);
                    }}
                    className={`group/cta mt-auto flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2 rounded-[11px] px-4 py-3 text-[15px] font-bold text-white shadow-md transition-[transform,filter,box-shadow] duration-200 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:min-h-[46px] sm:rounded-[12px] [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:brightness-105 ${
                      isCombo
                        ? "bg-gradient-to-br from-[#0070D2] to-[#00529B] shadow-[#0070D2]/30 focus-visible:ring-[#0070D2]"
                        : "bg-gradient-to-br from-[#EA580C] to-[#C23E00] shadow-[#D04400]/30 focus-visible:ring-[#D04400]"
                    }`}
                  >
                    <span>Chọn gói {pkg.name}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-[18px] shrink-0 transition-transform duration-200 [@media(hover:hover)]:group-hover/cta:translate-x-1"
                    />
                  </button>

                  {/* Smooth CSS-Grid Accordion Footer */}
                  {hasDetails && (
                    <div className="mt-3.5 border-t border-dashed border-[#E4EAF2] pt-2">
                      <button
                        type="button"
                        aria-expanded={isDetailsOpen}
                        onClick={() => toggleDetails(pkg.id)}
                        className="flex min-h-[44px] w-full touch-manipulation items-center justify-between gap-2 rounded-[6px] text-left text-[13px] font-semibold text-[#5F6F85] transition-colors hover:text-[#0F1E33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068B5]"
                      >
                        <span>Quyền lợi &amp; thiết bị</span>
                        <ChevronDown
                          aria-hidden="true"
                          className={`size-4 shrink-0 transition-transform duration-250 ${
                            isDetailsOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      <div
                        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                          isDetailsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <div className="mt-1 space-y-2.5 rounded-[10px] bg-[#F6F9FD] p-3 text-xs leading-relaxed text-[#475569]">
                            {pkg.idealFor && (
                              <p>
                                <strong className="text-[#0F1E33]">Phù hợp:</strong> {pkg.idealFor}
                              </p>
                            )}
                            {remainingFeatures.length > 0 && (
                              <ul className="list-disc space-y-1 pl-4">
                                {remainingFeatures.map((feature, index) => (
                                  <li key={index}>{feature}</li>
                                ))}
                              </ul>
                            )}
                            {pkg.equipment.length > 0 && (
                              <div className="flex items-start gap-2 rounded-[8px] border border-[#E4EAF2] bg-white p-2.5">
                                <Router aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#5F6F85]" />
                                <div className="min-w-0">
                                  <p className="font-semibold text-[#0F1E33]">Thiết bị kèm theo</p>
                                  <ul>
                                    {pkg.equipment.map((item, index) => (
                                      <li key={index}>{item}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {collapsible && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className="mx-auto mt-6 flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#CBD5E1] bg-white px-5 text-sm font-semibold text-[#063865] shadow-2xs transition-colors hover:bg-[#F8FAFC]"
          >
            {expanded ? "Thu gọn" : "Xem thêm " + (filteredPackages.length - 3) + " gói"}{" "}
            <ChevronDown className={expanded ? "size-4 rotate-180" : "size-4"} />
          </button>
        )}
        {!compact && (
          <Link
            href="/bang-gia#so-sanh-nhanh"
            className="mx-auto mt-3 flex min-h-[44px] w-fit items-center gap-2 text-sm font-semibold text-[#0068B5] underline underline-offset-4 hover:text-[#063865]"
          >
            So sánh hai gói cước
          </Link>
        )}
        <p className="mx-auto mt-5 flex max-w-3xl items-start gap-2 text-xs leading-relaxed text-slate-600 sm:mt-7">
          <Info aria-hidden="true" className="size-4 shrink-0 text-slate-600" />
          <span>
            Giá cước đã gồm 10% VAT. Riêng ưu đãi tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S, miễn phí lắp đặt &amp; Cloud trọn đời 7 ngày chuyển động) áp dụng cho gói SKY 195K và Combo GIGA 220K, không yêu cầu trả trước.
          </span>
        </p>
      </div>
    </section>
  );
}
