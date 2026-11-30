"use client";

import { useState, useEffect, useRef, useId } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSiteConfig } from "@/context/ConfigContext";
import { PackageItem } from "@/config/siteConfig";
import { captureAttribution } from "@/lib/trackingUtils";
import { fbTracker } from "@/components/tracking/MetaPixel";
import { googleTracker } from "@/components/tracking/GoogleAds";
import { CheckCircle2, AlertCircle, Loader2, Pencil } from "lucide-react";

export interface CoverageCheckFormProps {
  /** Package ID or name (e.g. "combo-giga" or "Combo GIGA") or null for "Chưa chọn gói · Nhờ tư vấn" */
  selectedPackageId?: string | null;
  /** Alias for compatibility with LeadForm callers */
  defaultPackage?: string;
  /** When true (e.g. opened from a package card), locks the package display without a dropdown */
  lockPackage?: boolean;
  /** Layout variant: "split" (2 columns with modem on desktop) or "compact" (single column for Hero/Modal) */
  layout?: "split" | "compact";
  /** Preview mode: simulates submission without calling /api/leads or firing tracking pixels */
  previewMode?: boolean;
  /** Preview-only toggle to simulate a failed submission */
  simulateError?: boolean;
  /** Tracking source label */
  formLocation?: string;
  /** Optional element id for scroll-to-form */
  id?: string;
  className?: string;
  onSuccess?: () => void;
  onClose?: () => void;
}

const DUPLICATE_STORAGE_KEY = "fpt_recent_submissions";
const VN_PHONE_REGEX = /^(0|\+84)(3[2-9]|5[6|8|9]|7[0|6-9]|8[1-9]|9[0-9])[0-9]{7}$/;

export function validateVietnamesePhone(raw: string): string | null {
  const cleaned = raw.replace(/\s+/g, "").replace(/[-.]/g, "");
  if (!cleaned) {
    return "Vui lòng nhập số điện thoại.";
  }
  if (!VN_PHONE_REGEX.test(cleaned)) {
    return "Số điện thoại chưa đúng định dạng (10 chữ số Việt Nam).";
  }
  return null;
}

function isDuplicatePhone(cleaned: string): boolean {
  try {
    const raw = sessionStorage.getItem(DUPLICATE_STORAGE_KEY);
    if (!raw) return false;
    const list: { phone: string; time: number }[] = JSON.parse(raw);
    const thirtyMinutesAgo = Date.now() - 30 * 60 * 1000;
    return list.some((item) => item.phone === cleaned && item.time > thirtyMinutesAgo);
  } catch {
    return false;
  }
}

function markPhoneSubmitted(cleaned: string): void {
  try {
    const raw = sessionStorage.getItem(DUPLICATE_STORAGE_KEY);
    const list: { phone: string; time: number }[] = raw ? JSON.parse(raw) : [];
    const thirtyMinutesAgo = Date.now() - 30 * 60 * 1000;
    const filtered = list.filter((item) => item.time > thirtyMinutesAgo);
    filtered.push({ phone: cleaned, time: Date.now() });
    sessionStorage.setItem(DUPLICATE_STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage errors
  }
}

const GENERAL_SERVICE_OPTIONS = [
  {
    id: "Internet",
    title: "Internet",
    subtitle: "Wi-Fi 6 tốc độ cao",
    icon: "/images/icons/liquid-glass/wifi-6.webp",
  },
  {
    id: "Combo Ngoại Hạng Anh",
    title: "Combo",
    subtitle: "Ngoại Hạng Anh",
    icon: "/images/icons/liquid-glass/ngoai-hang-anh.webp",
  },
  {
    id: "Combo Tặng Camera",
    title: "Combo",
    subtitle: "Tặng Camera AI",
    icon: "/images/icons/liquid-glass/camera-ai.webp",
  },
] as const;

function resolveGeneralOption(input: string | null | undefined): string {
  if (!input) return "Combo Ngoại Hạng Anh";
  if (/camera/i.test(input)) return "Combo Tặng Camera";
  if (/ngoại hạng anh|combo|play/i.test(input)) return "Combo Ngoại Hạng Anh";
  if (/internet|chỉ|sky|giga|game|meta/i.test(input)) return "Internet";
  return "Combo Ngoại Hạng Anh";
}

function resolveInitialPackageKey(
  input: string | null | undefined,
  allPackages: PackageItem[],
  lockPackage: boolean
): string {
  if (!lockPackage) {
    return resolveGeneralOption(input);
  }
  if (!input || /kiểm tra hạ tầng|yêu cầu tư vấn/i.test(input)) {
    return "";
  }
  const found = allPackages.find(
    (p) =>
      p.id.toLowerCase() === input.toLowerCase() ||
      p.name.toLowerCase() === input.toLowerCase()
  );
  return found ? found.id : input;
}

export default function CoverageCheckForm({
  selectedPackageId,
  defaultPackage,
  lockPackage = false,
  layout = "split",
  previewMode = false,
  simulateError = false,
  formLocation = "coverage-check-form",
  id = "lead-form",
  className = "",
  onSuccess,
  onClose,
}: CoverageCheckFormProps) {
  const siteConfig = useSiteConfig();
  const router = useRouter();
  const pathname = usePathname();
  const uid = useId();
  const addressInputId = `${uid}-address`;
  const phoneInputId = `${uid}-phone`;
  const fullNameInputId = `${uid}-fullname`;

  const addressRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);

  const allPackages: PackageItem[] = [
    ...(siteConfig.packages?.internet || []),
    ...(siteConfig.packages?.combo || []),
  ];

  const effectivePkgInput =
    selectedPackageId !== undefined ? selectedPackageId : defaultPackage || null;

  const [step, setStep] = useState<1 | 2>(1);
  const [address, setAddress] = useState("");
  const [chosenPkgKey, setChosenPkgKey] = useState<string>(() =>
    resolveInitialPackageKey(effectivePkgInput, allPackages, lockPackage)
  );
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [addressError, setAddressError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [fullNameError, setFullNameError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Sync when caller changes selectedPackageId / defaultPackage
  useEffect(() => {
    setChosenPkgKey(resolveInitialPackageKey(effectivePkgInput, allPackages, lockPackage));
    setIsSuccess(false);
    setSubmitError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePkgInput, lockPackage]);

  const matchedPackage =
    lockPackage && chosenPkgKey
      ? allPackages.find(
          (p) =>
            p.id.toLowerCase() === chosenPkgKey.toLowerCase() ||
            p.name.toLowerCase() === chosenPkgKey.toLowerCase()
        )
      : undefined;

  const packageDisplayLabel = matchedPackage
    ? matchedPackage.name
    : chosenPkgKey
    ? chosenPkgKey
    : "Chưa chọn gói · Nhờ tư vấn";

  const handleContinueStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = address.trim();
    if (!trimmed) {
      setAddressError("Vui lòng nhập địa chỉ lắp đặt.");
      addressRef.current?.focus();
      return;
    }
    if (trimmed.length < 4) {
      setAddressError("Địa chỉ quá ngắn, vui lòng ghi rõ đường/ấp, xã/phường.");
      addressRef.current?.focus();
      return;
    }
    setAddressError(null);
    setSubmitError(null);
    setStep(2);
  };

  const handleSubmitStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const pErr = validateVietnamesePhone(phone);
    const trimmedName = fullName.trim();
    const nErr = !trimmedName
      ? "Vui lòng nhập họ và tên."
      : trimmedName.length < 2
      ? "Họ và tên cần tối thiểu 2 ký tự."
      : null;

    setPhoneError(pErr);
    setFullNameError(nErr);
    setSubmitError(null);

    if (pErr) {
      phoneRef.current?.focus();
      return;
    }
    if (nErr) {
      fullNameRef.current?.focus();
      return;
    }

    const cleanedPhone = phone.replace(/\s+/g, "").replace(/[-.]/g, "");

    if (!previewMode && honeypot) {
      setIsSuccess(true);
      return;
    }

    if (!previewMode && isDuplicatePhone(cleanedPhone)) {
      setSubmitError(
        "Số điện thoại này vừa được đăng ký. Chuyên viên FPT đang xử lý và sẽ gọi lại ngay!"
      );
      return;
    }

    setIsSubmitting(true);

    try {
      if (previewMode) {
        await new Promise((resolve) => setTimeout(resolve, 650));
        if (simulateError) {
          throw new Error(
            "Mô phỏng lỗi kết nối máy chủ. Dữ liệu của bạn vẫn được giữ nguyên để thử lại."
          );
        }
        setIsSuccess(true);
        return;
      }

      // Live Production Submission
      const eventId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const attribution = captureAttribution();
      let leadId = `FPT${Date.now().toString().slice(-6)}`;
      let internalSuccess = false;

      try {
        const internalRes = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: trimmedName,
            phone: cleanedPhone,
            address: address.trim(),
            area: address.trim(),
            packageInterested: packageDisplayLabel,
            note: "",
            agreeConsent: true,
            landingPage: pathname || "/",
            leadLocation: formLocation,
            website: honeypot,
            eventId,
            ...attribution,
          }),
        });

        if (internalRes.ok) {
          internalSuccess = true;
          const internalData = await internalRes.json();
          if (internalData.leadId) {
            leadId = internalData.leadId;
          }
        } else if (internalRes.status === 403) {
          const blockedData = await internalRes.json().catch(() => ({}));
          if (blockedData?.blocked) {
            setSubmitError(
              blockedData.message ||
                "Hệ thống phát hiện bạn truy cập lặp lại nhiều lần (spam) nên đã chặn thao tác gửi đăng ký từ thiết bị/mạng này."
            );
            setIsSubmitting(false);
            return;
          }
        }
      } catch (internalErr) {
        console.warn("Internal leads API error:", internalErr);
      }

      if (!internalSuccess) {
        try {
          await fetch("https://form-fpt.cto-phucnt51.workers.dev/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: trimmedName,
              phone: cleanedPhone,
              address: address.trim(),
              province: "can-tho",
              area: "Cần Thơ",
              package: packageDisplayLabel,
              package_interest: packageDisplayLabel,
              plan: packageDisplayLabel,
              service: packageDisplayLabel,
              packageInterested: packageDisplayLabel,
              form_location: formLocation,
              formLocation,
              note: "",
              source: attribution.utm_source || "direct",
              campaign: attribution.utm_campaign || undefined,
              medium: attribution.utm_medium || undefined,
              term: attribution.utm_term || undefined,
              content: attribution.utm_content || undefined,
              fbclid: attribution.fbclid || undefined,
              gclid: attribution.gclid || undefined,
              utm_source: attribution.utm_source || "",
              utm_medium: attribution.utm_medium || "",
              utm_campaign: attribution.utm_campaign || "",
              utm_content: attribution.utm_content || "",
              utm_term: attribution.utm_term || "",
              page_url:
                typeof window !== "undefined" ? window.location.href : "https://gofpt.vn",
              page_path: pathname || "/",
              referrer: typeof document !== "undefined" ? document.referrer : "",
              submitted_at: new Date().toISOString(),
              user_agent: typeof navigator !== "undefined" ? navigator.userAgent : "",
            }),
          });
        } catch (cfErr: unknown) {
          console.warn("Fallback Cloudflare Worker dispatch warning:", cfErr);
        }
      }

      markPhoneSubmitted(cleanedPhone);
      fbTracker.lead(eventId, packageDisplayLabel);
      googleTracker.formConversion(packageDisplayLabel, leadId);

      try {
        sessionStorage.setItem(
          "fpt_lead_confirmation",
          JSON.stringify({
            leadId,
            fullName: trimmedName,
            phone: cleanedPhone.slice(-4),
            packageInterested: packageDisplayLabel,
            area: address.trim(),
            timestamp: new Date().toLocaleTimeString("vi-VN"),
          })
        );
      } catch {
        // Ignore
      }

      if (onSuccess) onSuccess();
      router.push(`/cam-on?code=${leadId}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc gọi Hotline trực tiếp.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetDemo = () => {
    setIsSuccess(false);
    setSubmitError(null);
    setStep(1);
  };

  const isSplit = layout === "split";

  return (
    <section
      id={id}
      aria-label="Kiểm tra khu vực lắp đặt"
      className={`w-full ${isSplit ? "max-w-[920px] mx-auto" : ""} ${className}`}
    >
      <div
        className={`rounded-[24px] overflow-hidden border border-[#FFD8BF] shadow-[0_14px_40px_rgba(243,112,33,0.10)] bg-[#FFFCF9] relative ${
          isSplit ? "grid grid-cols-1 lg:grid-cols-12" : "flex flex-col"
        }`}
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center text-lg leading-none transition-colors cursor-pointer z-20 shadow-xs"
            aria-label="Đóng cửa sổ"
          >
            ✕
          </button>
        )}

        {/* CỘT TRÁI (Split desktop) hoặc HEADER (Compact/Mobile): Nền cam đào sáng, Logo Header, Tiêu đề, Ảnh modem xoá nền */}
        <div
          className={`${
            isSplit
              ? "lg:col-span-5 px-6 pt-6 pb-5 lg:p-8 flex flex-col justify-between"
              : "px-5 pt-5 pb-4 flex flex-col items-center text-center"
          } bg-gradient-to-br from-[#FFE8D6] to-[#FFDCC2]`}
        >
          <div
            className={`flex flex-col ${
              isSplit ? "items-center lg:items-start text-center lg:text-left" : "items-center text-center"
            }`}
          >
            <Link href="/" className="inline-flex items-center gap-2.5 mb-3">
              <img
                src="/images/logo-ftel.svg"
                alt="FPT Telecom"
                width={110}
                height={36}
                loading="eager"
                decoding="async"
                className="h-7 lg:h-8 w-auto object-contain shrink-0"
              />
              <div className="h-5 w-px bg-[#E5B89B]" />
              <span className="font-black text-sm lg:text-base tracking-tight text-[#1E2433] whitespace-nowrap">
                FPT <span className="text-[#F37021]">Siêu Tốc</span>
              </span>
            </Link>

            <h2
              className={`font-black text-[#1E2433] leading-[1.2] tracking-tight ${
                isSplit ? "text-2xl sm:text-[26px] lg:text-[28px]" : "text-xl sm:text-2xl"
              }`}
            >
              Kiểm tra khu vực lắp đặt
            </h2>
          </div>

          {isSplit && (
            <div className="hidden lg:flex items-end justify-center mt-4 pt-1">
              <img
                src="/images/products/modem-fpt-wifi6-real.png"
                alt="Modem Wi-Fi 6 FPT"
                width={320}
                height={320}
                loading="eager"
                decoding="async"
                className="w-full max-w-[300px] h-auto object-contain drop-shadow-[0_14px_22px_rgba(243,112,33,0.18)]"
              />
            </div>
          )}
        </div>

        {/* CỘT PHẢI: Nền trắng ngà, thanh tiến trình 2 bước, nội dung bước đang chọn */}
        <div
          className={`${
            isSplit ? "lg:col-span-7 px-5 py-6 sm:px-8 sm:py-8" : "px-5 py-5 sm:px-6 sm:py-6"
          } bg-[#FFFCF9] flex flex-col justify-center`}
        >
          {/* Thanh tiến trình: Khu vực -> Liên hệ (Cam sáng #F37021) */}
          <div className="mb-5 max-w-[240px] mx-auto w-full" aria-label="Tiến trình 2 bước">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-5 right-5 top-2.5 h-[2px] bg-[#E2E8F0]" />
              <div
                className={`absolute left-5 top-2.5 h-[2px] bg-[#F37021] transition-all duration-300 ${
                  step === 2 || isSuccess ? "right-5" : "right-1/2"
                }`}
              />

              <div className="relative z-10 flex flex-col items-center">
                <span className="w-5 h-5 rounded-full border-2 flex items-center justify-center bg-[#F37021] border-[#F37021]">
                  <span className="w-2 h-2 rounded-full bg-white" />
                </span>
                <span
                  className={`mt-1.5 text-xs font-bold ${
                    step === 1 && !isSuccess ? "text-[#F37021]" : "text-[#1E2433]"
                  }`}
                >
                  Khu vực
                </span>
              </div>

              <div className="relative z-10 flex flex-col items-center">
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    step === 2 || isSuccess
                      ? "bg-[#F37021] border-[#F37021]"
                      : "bg-white border-[#94A3B8]"
                  }`}
                >
                  {(step === 2 || isSuccess) && (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  )}
                </span>
                <span
                  className={`mt-1.5 text-xs font-bold ${
                    step === 2 || isSuccess ? "text-[#F37021]" : "text-[#64748B]"
                  }`}
                >
                  Liên hệ
                </span>
              </div>
            </div>
          </div>

          {isSuccess ? (
            <div className="rounded-2xl bg-[#FFF6F0] border border-[#FFD4B8] p-5 space-y-3 text-center">
              {previewMode && (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F37021]/15 text-[#D95D14] text-xs font-extrabold uppercase tracking-wider">
                  Chế độ thử nghiệm
                </span>
              )}
              <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm sm:text-base font-bold text-[#1E2433] leading-relaxed">
                Đã nhận yêu cầu. Tư vấn viên sẽ liên hệ để kiểm tra hạ tầng và xác nhận giá tại địa chỉ lắp đặt.
              </p>
              <div className="text-xs text-[#475569] bg-white rounded-xl p-3 border border-[#FFE0CC] text-left space-y-1">
                <div>
                  <span className="font-semibold">Địa chỉ:</span> {address}
                </div>
                <div>
                  <span className="font-semibold">Gói quan tâm:</span> {packageDisplayLabel}
                </div>
                <div>
                  <span className="font-semibold">Liên hệ:</span> {fullName} • {phone}
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetDemo}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#FFD4B8] bg-white hover:bg-orange-50/50 text-[#1E2433] text-sm font-bold cursor-pointer transition-colors"
              >
                Thử lại từ đầu
              </button>
            </div>
          ) : step === 1 ? (
            <form onSubmit={handleContinueStep1} noValidate className="space-y-4">
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />

              <div>
                <label
                  htmlFor={addressInputId}
                  className="block text-sm font-bold text-[#1E2433] mb-1.5"
                >
                  Địa chỉ lắp đặt <span className="text-[#F37021]">*</span>
                </label>
                <input
                  ref={addressRef}
                  id={addressInputId}
                  type="text"
                  required
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (addressError) setAddressError(null);
                  }}
                  placeholder="Số nhà, đường/ấp, xã/phường, tỉnh/thành"
                  aria-invalid={Boolean(addressError)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white text-[#1E2433] text-base placeholder:text-[#64748B] outline-none border transition-all ${
                    addressError
                      ? "border-red-600 ring-2 ring-red-600/15"
                      : "border-[#CBD5E1] focus:border-[#F37021] focus:ring-2 focus:ring-[#F37021]/20"
                  }`}
                />
                {addressError && (
                  <p role="alert" className="mt-1.5 text-xs font-semibold text-red-700">
                    {addressError}
                  </p>
                )}
              </div>

              <div>
                <span className="block text-sm font-bold text-[#1E2433] mb-2">
                  Gói quan tâm
                </span>
                {lockPackage ? (
                  <div className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-[#FFEFE3] border border-[#FFD4B8] text-[#1E2433] font-bold text-base sm:text-[15px] flex items-center justify-between gap-2">
                    <span>{packageDisplayLabel}</span>
                    {matchedPackage?.priceDisplay && (
                      <span className="text-xs font-extrabold text-[#D95D14] shrink-0">
                        {matchedPackage.priceDisplay}
                      </span>
                    )}
                  </div>
                ) : (
                  <div
                    role="radiogroup"
                    aria-label="Chọn gói quan tâm"
                    className="grid grid-cols-3 gap-2 sm:gap-2.5"
                  >
                    {GENERAL_SERVICE_OPTIONS.map((opt) => {
                      const isSelected = chosenPkgKey === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setChosenPkgKey(opt.id)}
                          className={`relative rounded-2xl p-2 sm:p-2.5 min-h-[92px] sm:min-h-[100px] flex flex-col items-center justify-center text-center transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? "border-2 border-[#F37021] bg-[#FFEFE3] shadow-[0_4px_14px_rgba(243,112,33,0.16)] scale-[1.01]"
                              : "border border-[#E5D5CA] bg-white hover:border-[#F37021]/60 hover:bg-[#FFF8F3]"
                          }`}
                        >
                          <span
                            className={`absolute top-2 right-2 w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                              isSelected
                                ? "border-[#F37021] bg-[#F37021]"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>

                          <img
                            src={opt.icon}
                            alt={opt.id}
                            width={36}
                            height={36}
                            className="w-8 h-8 sm:w-9 sm:h-9 object-contain mb-1.5"
                          />
                          <span className="text-[11.5px] sm:text-xs font-extrabold text-[#1E2433] leading-tight">
                            {opt.title}
                          </span>
                          <span
                            className={`text-[10px] sm:text-[10.5px] font-bold leading-tight mt-0.5 ${
                              isSelected ? "text-[#D95D14]" : "text-[#64748B]"
                            }`}
                          >
                            {opt.subtitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-gradient-to-r from-[#F37021] to-[#FF7A00] hover:from-[#E05D10] hover:to-[#F37021] active:scale-[0.99] text-white font-bold text-base shadow-[0_6px_18px_rgba(243,112,33,0.30)] transition-all cursor-pointer"
              >
                Tiếp tục
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmitStep2} noValidate className="space-y-4">
              <div className="rounded-xl bg-[#FFEFE3] border border-[#FFD4B8] p-3.5 flex items-start justify-between gap-3">
                <div className="space-y-1 text-xs sm:text-sm text-[#1E2433] min-w-0">
                  <div className="break-words">
                    <span className="font-bold">Địa chỉ:</span> {address}
                  </div>
                  <div>
                    <span className="font-bold">Gói quan tâm:</span> {packageDisplayLabel}
                    {matchedPackage?.priceDisplay ? ` (${matchedPackage.priceDisplay})` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitError(null);
                    setStep(1);
                  }}
                  className="inline-flex items-center gap-1 min-h-[44px] px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#D95D14] hover:bg-white/80 shrink-0 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Sửa</span>
                </button>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor={phoneInputId}
                  className="block text-sm font-bold text-[#1E2433] mb-1.5"
                >
                  Số điện thoại <span className="text-[#F37021]">*</span>
                </label>
                <input
                  ref={phoneRef}
                  id={phoneInputId}
                  type="tel"
                  required
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (phoneError) {
                      setPhoneError(validateVietnamesePhone(e.target.value));
                    }
                  }}
                  placeholder="Ví dụ: 0878 800 400"
                  aria-invalid={Boolean(phoneError)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white text-[#1E2433] text-base placeholder:text-[#64748B] outline-none border transition-all ${
                    phoneError
                      ? "border-red-600 ring-2 ring-red-600/15"
                      : "border-[#CBD5E1] focus:border-[#F37021] focus:ring-2 focus:ring-[#F37021]/20"
                  }`}
                />
                {phoneError && (
                  <p role="alert" className="mt-1.5 text-xs font-semibold text-red-700">
                    {phoneError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor={fullNameInputId}
                  className="block text-sm font-bold text-[#1E2433] mb-1.5"
                >
                  Họ và tên <span className="text-[#F37021]">*</span>
                </label>
                <input
                  ref={fullNameRef}
                  id={fullNameInputId}
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fullNameError) setFullNameError(null);
                  }}
                  placeholder="Ví dụ: Nguyễn Văn An"
                  aria-invalid={Boolean(fullNameError)}
                  className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white text-[#1E2433] text-base placeholder:text-[#64748B] outline-none border transition-all ${
                    fullNameError
                      ? "border-red-600 ring-2 ring-red-600/15"
                      : "border-[#CBD5E1] focus:border-[#F37021] focus:ring-2 focus:ring-[#F37021]/20"
                  }`}
                />
                {fullNameError && (
                  <p role="alert" className="mt-1.5 text-xs font-semibold text-red-700">
                    {fullNameError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-gradient-to-r from-[#F37021] to-[#FF7A00] hover:from-[#E05D10] hover:to-[#F37021] disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.99] text-white font-bold text-base shadow-[0_6px_18px_rgba(243,112,33,0.30)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isSubmitting ? "Đang gửi…" : "Gửi yêu cầu tư vấn"}</span>
              </button>

              <p className="text-center text-xs text-[#475569] leading-relaxed">
                Khi gửi yêu cầu, bạn đồng ý với{" "}
                <Link
                  href="/chinh-sach-bao-mat"
                  className="font-semibold text-[#1E2433] underline hover:text-[#F37021]"
                >
                  Chính sách bảo mật
                </Link>{" "}
                và{" "}
                <Link
                  href="/dieu-khoan"
                  className="font-semibold text-[#1E2433] underline hover:text-[#F37021]"
                >
                  Điều khoản dịch vụ
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
