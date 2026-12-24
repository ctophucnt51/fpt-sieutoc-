"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Tv, Wifi, X } from "lucide-react";
import type { PackageItem } from "@/config/siteConfig";
import { isCameraGiftEligible } from "@/config/salesPolicy";
import { download } from "@/lib/planUx";

type FilterTab = "all" | "internet" | "combo";

export const GENERAL_SERVICE_OPTIONS = [
  { id: "Internet", label: "Internet Wi-Fi 6", desc: "Gói SKY 195K tốc độ đến 1 Gbps, tặng 1 Camera AI" },
  { id: "Combo Ngoại Hạng Anh", label: "Combo Ngoại Hạng Anh", desc: "Combo GIGA 220K + FPT Play + Tặng 1 Camera AI" },
  { id: "Combo Tặng Camera", label: "Gói SKY / Combo GIGA Tặng Camera", desc: "Chọn Play 4 hoặc IQ 4S, không cần trả trước" },
] as const;

interface PackageSelectorProps {
  open: boolean;
  packages: PackageItem[];
  selectedKey: string;
  lockPackage: boolean;
  inModal?: boolean;
  onSelect: (key: string) => void;
  onClose: () => void;
}

function hasCameraBenefit(pkg: PackageItem): boolean {
  return isCameraGiftEligible(pkg.id);
}

function lowestPrice(priceDisplay: string): string {
  return (priceDisplay || "").split(/\s+(?:-|–|—)\s+/)[0].trim();
}

export default function PackageSelector({
  open,
  packages,
  selectedKey,
  lockPackage,
  inModal = false,
  onSelect,
  onClose,
}: PackageSelectorProps) {
  const [tab, setTab] = useState<FilterTab>("all");
  const [pendingKey, setPendingKey] = useState<string>(selectedKey);
  const [mounted, setMounted] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setPendingKey(selectedKey);
    const prevOverflow = inModal ? "" : document.body.style.overflow;
    if (!inModal) document.body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown, true);
      if (!inModal) document.body.style.overflow = prevOverflow;
    };
  }, [open, selectedKey, inModal, onClose]);

  if (!open) return null;

  const filtered = packages.filter((pkg) => {
    if (tab === "all") return true;
    return pkg.category === tab;
  });

  const handleConfirm = () => {
    if (pendingKey !== undefined) {
      onSelect(pendingKey);
    }
    onClose();
  };

  const panelContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chọn gói cước FPT"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={
        inModal
          ? "flex max-h-[88dvh] w-full flex-col bg-white sm:max-h-[82vh]"
          : "fixed inset-0 z-50 flex items-end justify-center bg-[#063865]/60 sm:items-center sm:p-4"
      }
    >
      <div
        className={
          inModal
            ? "flex min-h-0 flex-1 flex-col bg-white"
            : "flex max-h-[85dvh] w-full flex-col rounded-t-[10px] border border-[#D6DFE8] bg-white sm:max-w-[880px] sm:rounded-[8px]"
        }
      >
        {/* Drag indicator (mobile inline sheet) */}
        {!inModal && (
          <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#CBD5E1] sm:hidden" />
        )}

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#D6DFE8] px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <h3 className="text-[17px] font-extrabold leading-tight tracking-tight text-[#063865] sm:text-[19px]">
              Chọn gói cước
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[#475569]">
              Dữ liệu địa chỉ và liên hệ bạn đã nhập sẽ được giữ nguyên
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng chọn gói"
            className="grid size-11 shrink-0 place-items-center rounded-[6px] bg-[#F7F8FA] text-[#334155] transition-colors hover:bg-[#E4E8ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068B5]"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="shrink-0 border-b border-[#E4E8ED] bg-[#F7F8FA] px-4 py-2.5 sm:px-5">
          <div role="tablist" aria-label="Nhóm gói cước" className="grid grid-cols-3 gap-1 rounded-[6px] border border-[#D6DFE8] bg-white p-1 sm:inline-grid sm:w-auto">
            {(
              [
                { id: "all", label: "Tất cả" },
                { id: "internet", label: "Internet" },
                { id: "combo", label: "Combo" },
              ] as const
            ).map(({ id, label }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(id)}
                  className={`min-h-[40px] rounded-[4px] px-3 text-[13px] font-semibold transition-colors sm:px-5 ${
                    active
                      ? "bg-[#063865] text-white"
                      : "text-[#334155] hover:bg-[#F7F8FA] hover:text-[#063865]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {!lockPackage && tab === "all" && (
            <div className="mb-4">
              <p className="mb-2 text-[12px] font-bold uppercase tracking-wider text-[#475569]">
                Chọn nhanh theo nhu cầu
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {GENERAL_SERVICE_OPTIONS.map((opt) => {
                  const selected = pendingKey === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setPendingKey(opt.id)}
                      className={`flex items-start gap-2.5 rounded-[6px] border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068B5] ${
                        selected
                          ? "border-2 border-[#063865] bg-[#EEF6FF]"
                          : "border-[#D6DFE8] bg-white hover:border-[#0068B5]"
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-bold text-[#0F172A]">{opt.label}</span>
                        <span className="mt-0.5 block text-[12px] leading-snug text-[#475569]">{opt.desc}</span>
                      </span>
                      {selected && <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#063865]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="mb-2 text-[12px] font-bold uppercase tracking-wider text-[#475569]">
            {filtered.length} gói cước FPT hiện có
          </p>
          <div className={`grid grid-cols-1 gap-2.5 ${inModal ? "sm:grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
            {filtered.map((pkg) => {
              const isCombo = pkg.category === "combo";
              const keyToMatch = pkg.id;
              const selected =
                pendingKey.toLowerCase() === keyToMatch.toLowerCase() ||
                pendingKey.toLowerCase() === pkg.name.toLowerCase();
              const showCamera = hasCameraBenefit(pkg);
              const accentText = isCombo ? "text-[#0068B5]" : "text-[#D04400]";
              const activeBorder = isCombo
                ? "border-2 border-[#0068B5] bg-[#F4F9FF]"
                : "border-2 border-[#D04400] bg-[#FFF8F3]";
              const shortFeatures = (pkg.features || [])
                .filter((f) => !/download|upload|tải xuống|tải lên|\d+\s*[GM]bps/i.test(f) && !/camera/i.test(f))
                .slice(0, 2);

              return (
                <button
                  key={pkg.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPendingKey(lockPackage ? pkg.id : pkg.name)}
                  className={`flex min-h-[104px] w-full items-start gap-3 rounded-[6px] p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068B5] ${
                    selected
                      ? activeBorder
                      : "border border-[#D6DFE8] bg-white hover:border-[#78869B]"
                  }`}
                >
                  {/* 48px real device thumbnail (tinted bg matching card category) */}
                  <div
                    className={`flex size-12 shrink-0 items-end justify-center gap-0.5 rounded-[4px] border p-1 ${
                      isCombo
                        ? "border-[var(--product-border-combo)] bg-[var(--product-bg-combo)]"
                        : "border-[var(--product-border-internet)] bg-[var(--product-bg-internet)]"
                    }`}
                  >
                    <img
                      src="/images/products/plan-cards/locked.webp"
                      alt=""
                      width={48}
                      height={48}
                      loading="lazy"
                      decoding="async"
                      className={showCamera ? "h-[82%] w-[64%] object-contain object-bottom" : "h-full w-full object-contain"}
                    />
                    {showCamera && (
                      <img
                        src="/images/products/plan-cards/camera.webp"
                        alt=""
                        width={24}
                        height={36}
                        loading="lazy"
                        decoding="async"
                        className="h-[68%] w-[32%] object-contain object-bottom"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[14.5px] font-bold leading-snug text-[#0F172A]">
                        {isCombo ? (
                          <Tv aria-hidden="true" className={`size-3.5 shrink-0 ${accentText}`} />
                        ) : (
                          <Wifi aria-hidden="true" className={`size-3.5 shrink-0 ${accentText}`} />
                        )}
                        <span>{pkg.name}</span>
                      </span>
                      {selected && (
                        <span
                          className={`grid size-5 shrink-0 place-items-center rounded-full text-white ${
                            isCombo ? "bg-[#0068B5]" : "bg-[#D04400]"
                          }`}
                        >
                          <Check aria-hidden="true" className="size-3.5 stroke-[2.6]" />
                        </span>
                      )}
                    </div>

                    <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 leading-none">
                      <strong className={`text-[18px] font-extrabold tabular-nums ${accentText}`}>
                        {lowestPrice(pkg.priceDisplay)}
                      </strong>
                      <span className="text-[11.5px] text-[#475569]">/tháng · {download(pkg)}</span>
                    </p>

                    {showCamera && (
                      <span className="mt-1.5 inline-block rounded-[4px] border border-[#B9D6EF] bg-[#EEF6FF] px-1.5 py-0.5 text-[11px] font-bold text-[#063865]">
                        Tặng 1 Camera FPT
                      </span>
                    )}

                    {shortFeatures.length > 0 && (
                      <ul className="mt-1.5 space-y-0.5 text-[12px] leading-snug text-[#475569]">
                        {shortFeatures.map((feat, idx) => (
                          <li key={idx} className="truncate">
                            · {feat}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Footer */}
        <div
          className={`flex shrink-0 items-center justify-between gap-3 border-t border-[#D6DFE8] bg-white px-4 py-3 sm:px-5 ${
            inModal ? "pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-3" : "pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:rounded-b-[8px] sm:pb-3"
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-[6px] border border-[#D6DFE8] px-4 text-[14px] font-semibold text-[#334155] transition-colors hover:bg-[#F7F8FA]"
          >
            Hủy
          </button>
          <button
            type="button"
            data-confirm-package="true"
            onClick={handleConfirm}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[6px] bg-[#D04400] px-5 text-[14px] font-bold text-white transition-colors hover:bg-[#B93800] active:bg-[#9A2D00] sm:flex-none sm:min-w-[200px]"
          >
            <Check aria-hidden="true" className="size-4 shrink-0" />
            <span>Xác nhận chọn gói</span>
          </button>
        </div>
      </div>
    </div>
  );

  if (inModal) return panelContent;
  if (!mounted) return null;
  return createPortal(panelContent, document.body);
}
