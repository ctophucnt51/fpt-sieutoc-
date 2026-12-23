"use client";

import { useState, useEffect, useRef, useId } from "react";
import { trackUx } from "@/lib/planUx";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSiteConfig } from "@/context/ConfigContext";
import { PackageItem } from "@/config/siteConfig";
import { useLeadSubmission } from "@/lib/leadSubmission";

import { AlertCircle, ArrowRight, Check, CheckCircle2, ChevronDown, Loader2, Pencil, X } from "lucide-react";
import PackageSelector from "./PackageSelector";

export interface CoverageCheckFormProps {
  /** Package ID or name (e.g. "combo-giga" or "Combo GIGA") or null for "Chưa chọn gói · Nhờ tư vấn" */
  selectedPackageId?: string | null;
  /** Alias for compatibility with LeadForm callers */
  defaultPackage?: string;
  /** When true (e.g. opened from a package card), locks the package display without a dropdown */
  lockPackage?: boolean;
  allowPackageChange?: boolean;
  onPlanChange?: (id: string) => void;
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
  /** True when rendered inside LeadModal's native <dialog> so PackageSelector avoids nested dialog */
  inModal?: boolean;
}

const VN_PHONE_REGEX = /^(0|\+84)(3[2-9]|5[689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7}$/;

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

const GENERAL_SERVICE_OPTIONS = [
  { id: "Internet", label: "Internet" },
  { id: "Combo Ngoại Hạng Anh", label: "Combo Ngoại Hạng Anh" },
  { id: "Combo Tặng Camera", label: "Combo Camera" },
] as const;

const primaryButtonClass = "flex min-h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-[#D04400] hover:bg-[#B93800] active:bg-[#9A2D00] text-white px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

function fieldClass(hasError: boolean) {
  return `min-h-12 w-full rounded-[6px] border bg-white px-3 py-2.5 text-base text-[#0F172A] placeholder:text-[#64748B] focus-visible:outline-none ${hasError
    ? "border-red-700 focus:ring-2 focus:ring-red-100"
    : "border-[#D6DFE8] focus:border-[#0068B5] focus:ring-2 focus:ring-[#0068B5]/20"}`;
}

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
  allowPackageChange = true,
  onPlanChange,
  layout = "split",
  previewMode = false,
  simulateError = false,
  formLocation = "coverage-check-form",
  id = "lead-form",
  className = "",
  onSuccess,
  onClose,
  inModal = false,
}: CoverageCheckFormProps) {
  const siteConfig = useSiteConfig();
  const router = useRouter();
  const submitLead = useLeadSubmission();
  const pathname = usePathname();
  const uid = useId();
  const addressInputId = `${uid}-address`;
  const phoneInputId = `${uid}-phone`;
  const fullNameInputId = `${uid}-fullname`;

  const started = useRef(false);
  const opened = useRef(false);
  const addressRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);

  const allPackages: PackageItem[] = [
    ...(siteConfig.packages?.internet || []),
    ...(siteConfig.packages?.combo || []),
  ];

  const effectivePkgInput =
    selectedPackageId !== undefined ? selectedPackageId : defaultPackage || null;

  const [editingPackage, setEditingPackage] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [address, setAddress] = useState("");
  const [chosenPkgKey, setChosenPkgKey] = useState<string>(() =>
    resolveInitialPackageKey(effectivePkgInput, allPackages, lockPackage)
  );
  const addressParts = address.split(",");
  const areaQuery = addressParts.pop()?.trim() || "";
  const prefix = addressParts.length ? addressParts.join(",") + ", " : "";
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
    setEditingPackage(false);
    setChosenPkgKey(resolveInitialPackageKey(effectivePkgInput, allPackages, lockPackage));
    setIsSuccess(false);
    setSubmitError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePkgInput, lockPackage]);

  const matchedPackage =
    chosenPkgKey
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
      if (!previewMode) trackUx("form_validation_error", formLocation, "address");
      setAddressError("Vui lòng nhập địa chỉ lắp đặt.");
      addressRef.current?.focus();
      return;
    }
    if (trimmed.length < 4) {
      if (!previewMode) trackUx("form_validation_error", formLocation, "address");
      setAddressError("Địa chỉ quá ngắn, vui lòng ghi rõ đường/ấp, xã/phường.");
      addressRef.current?.focus();
      return;
    }
    setAddressError(null);
    setSubmitError(null);
    if (!previewMode) trackUx("form_step_two", formLocation);
    setStep(2);
    requestAnimationFrame(() => phoneRef.current?.focus());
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
      if (!previewMode) trackUx("form_validation_error", formLocation, "phone");
      phoneRef.current?.focus();
      return;
    }
    if (nErr) {
      if (!previewMode) trackUx("form_validation_error", formLocation, "name");
      fullNameRef.current?.focus();
      return;
    }

    const cleanedPhone = phone.replace(/\s+/g, "").replace(/[-.]/g, "");

    if (!previewMode && honeypot) {
      trackUx("form_validation_error", formLocation, "invalid");
      setSubmitError("Thông tin chưa hợp lệ. Vui lòng kiểm tra lại.");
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

      const leadId = await submitLead({
        fullName: trimmedName, phone: cleanedPhone, address: address.trim(),
        packageInterested: packageDisplayLabel, landingPage: pathname || "/", leadLocation: formLocation,
      });
      if (!leadId) return;
      if (onSuccess) onSuccess();
      setAddress("");
      setFullName("");
      setPhone("");
      setStep(1);
      started.current = false;
      opened.current = false;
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

  const priceLabel = matchedPackage?.priceDisplay
    ? `${matchedPackage.priceDisplay}${matchedPackage.billingCycle || ""}`
    : "";

  return (
    <section
      id={id}
      onFocusCapture={() => {
        if (!previewMode && !onClose && !opened.current) {
          opened.current = true;
          trackUx("form_open", formLocation);
        }
      }}
      aria-label="Kiểm tra khu vực lắp đặt"
      className={`w-full min-w-0 scroll-mt-20 ${layout === "split" ? "mx-auto max-w-[640px]" : ""} ${className}`}
    >
      <div className={`relative rounded-[8px] border border-[#D6DFE8] bg-white p-4 sm:p-6 ${onClose ? "rounded-b-none sm:rounded-b-[8px]" : ""}`}>
        {onClose && !(inModal && editingPackage) && (
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="absolute right-3 top-3 grid size-11 place-items-center rounded-[6px] bg-[#F7F8FA] text-[#334155] hover:bg-[#E4E8ED] focus-visible:ring-2 focus-visible:ring-[#0068B5] focus-visible:outline-none"
            aria-label="Đóng cửa sổ"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        )}

        {inModal && editingPackage ? (
          <PackageSelector
            open={editingPackage}
            packages={allPackages}
            selectedKey={chosenPkgKey}
            lockPackage={lockPackage}
            inModal
            onSelect={(key) => {
              setChosenPkgKey(key);
              onPlanChange?.(key);
              if (!previewMode) trackUx("plan_select", formLocation, key);
            }}
            onClose={() => setEditingPackage(false)}
          />
        ) : isSuccess ? (
          <div role="status" className="space-y-3">
            <div className="grid size-11 place-items-center rounded-full bg-emerald-100 text-emerald-800">
              <CheckCircle2 aria-hidden="true" className="size-6" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-fpt-navy">Đã nhận yêu cầu</h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Tư vấn viên sẽ liên hệ để xác nhận khả năng lắp đặt và giá tại địa chỉ bạn đã nhập.
            </p>
            <div className="space-y-1 break-words rounded-[6px] border border-[#E4E8ED] bg-[#F7F8FA] p-3 text-sm text-[#334155]">
              <p><strong>Địa chỉ:</strong> {address}</p>
              <p><strong>Gói quan tâm:</strong> {packageDisplayLabel}</p>
            </div>
            {previewMode && (
              <button
                type="button"
                onClick={handleResetDemo}
                className="min-h-11 rounded-[6px] border border-[#D6DFE8] px-3 text-sm font-semibold text-[#063865] hover:bg-[#EEF6FF]"
              >
                Thử lại từ đầu
              </button>
            )}
          </div>
        ) : (
          <>
            <div aria-live="polite" className={onClose ? "pr-12" : ""}>
              <p className="text-xs font-bold text-fpt-dark">Bước {step}/2 · {step === 1 ? "Địa chỉ" : "Liên hệ"}</p>
              <h2 className="mt-1 text-xl font-bold leading-tight tracking-tight text-fpt-navy sm:text-2xl">
                {step === 1 ? "Kiểm tra khu vực lắp đặt" : "Thông tin liên hệ"}
              </h2>
            </div>
            <div aria-hidden="true" className="mb-3 mt-2 grid grid-cols-2 gap-1.5">
              <div className="h-1 rounded-full bg-fpt-orange" />
              <div className={`h-1 rounded-full ${step === 2 ? "bg-fpt-orange" : "bg-slate-200"}`} />
            </div>

            {step === 1 ? (
              <form onSubmit={handleContinueStep1} noValidate className="space-y-3.5">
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
                  <label htmlFor={addressInputId} className="mb-1.5 block text-sm font-semibold text-fpt-navy">
                    Địa chỉ lắp đặt <span className="text-fpt-dark">*</span>
                  </label>
                  <input
                    ref={addressRef}
                    id={addressInputId}
                    name="address"
                    list={addressInputId + "-areas"}
                    type="text"
                    autoComplete="street-address"
                    required
                    value={address}
                    onChange={(e) => {
                      if (!started.current && !previewMode) {
                        started.current = true;
                        trackUx("form_start", formLocation);
                      }
                      setAddress(e.target.value);
                      if (addressError) setAddressError(null);
                    }}
                    placeholder="Số nhà, đường, phường/xã"
                    aria-invalid={Boolean(addressError)}
                    aria-describedby={addressError ? `${addressInputId}-error` : undefined}
                    className={fieldClass(Boolean(addressError))}
                  />
                  <datalist id={addressInputId + "-areas"}>
                    {areaQuery.length >= 2 && siteConfig.popularAreas?.map(area => (
                      <option key={area.code} value={prefix + area.name.split(" - ").reverse().join(", ")} />
                    ))}
                  </datalist>
                  {addressError && (
                    <p id={`${addressInputId}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-800">{addressError}</p>
                  )}
                </div>

                <div>
                  <span className="mb-1.5 block text-sm font-semibold text-fpt-navy">
                    Gói quan tâm
                  </span>
                  <div className={`flex min-h-12 items-center gap-2.5 rounded-[6px] border px-3 py-2 text-sm font-semibold ${
                    lockPackage
                      ? "border-[#FFD4B8] bg-[#FFF5ED] text-[#9A2D00]"
                      : "border-[#D6DFE8] bg-white text-[#0F172A]"
                  }`}>
                    <Check aria-hidden="true" className={`size-4 shrink-0 ${lockPackage ? "text-[#D04400]" : "text-[#063865]"}`} />
                    <span className="min-w-0 flex-1 truncate">
                      {packageDisplayLabel}
                      {priceLabel && <span className="font-bold"> · {priceLabel.split(/\s+(?:-|–|—)\s+/)[0]}</span>}
                    </span>
                    {allowPackageChange && (
                      <button
                        type="button"
                        data-open-package-selector="true"
                        onClick={() => setEditingPackage(true)}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[4px] border border-[#D6DFE8] bg-white px-2.5 text-[13px] font-bold text-[#063865] transition-colors hover:border-[#0068B5] hover:bg-[#EEF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068B5]"
                      >
                        <span>Đổi gói</span>
                        <ChevronDown aria-hidden="true" className="size-3.5" />
                      </button>
                    )}
                  </div>
                  {!inModal && (
                    <PackageSelector
                      open={editingPackage}
                      packages={allPackages}
                      selectedKey={chosenPkgKey}
                      lockPackage={lockPackage}
                      onSelect={(key) => {
                        setChosenPkgKey(key);
                        onPlanChange?.(key);
                        if (!previewMode) trackUx("plan_select", formLocation, key);
                      }}
                      onClose={() => setEditingPackage(false)}
                    />
                  )}
                </div>

                <button type="submit" className={primaryButtonClass}>
                  Tiếp tục đăng ký <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmitStep2} noValidate className="space-y-3.5">
                <div className="flex items-start gap-2 rounded-[6px] border border-[#D6DFE8] bg-[#F7F8FA] px-3 py-2.5">
                  <div className="min-w-0 flex-1 space-y-1 break-words text-xs leading-relaxed text-slate-600">
                    <p><strong className="text-fpt-navy">Địa chỉ:</strong> {address}</p>
                    <p><strong className="text-fpt-navy">Gói quan tâm:</strong> {packageDisplayLabel}{priceLabel && <> · {priceLabel}</>}</p>
                  </div>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setSubmitError(null);
                      setStep(1);
                    }}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-bold text-fpt-dark hover:bg-fpt-light disabled:opacity-60"
                  >
                    <Pencil aria-hidden="true" className="size-3.5" /> Sửa
                  </button>
                </div>

                {submitError && (
                  <div role="alert" className="flex items-start gap-2 rounded-[6px] border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                    <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    <span>
                      {submitError}<br />
                      <a className="font-bold underline" href={siteConfig.contact.hotlineTel}>Gọi {siteConfig.contact.hotlineDisplay}</a>
                      {siteConfig.contact.zaloUrl && <> · <a className="font-bold underline" href={siteConfig.contact.zaloUrl} target="_blank" rel="noopener noreferrer">Chat Zalo</a></>}
                    </span>
                  </div>
                )}

                <div>
                  <label htmlFor={phoneInputId} className="mb-1.5 block text-sm font-semibold text-fpt-navy">
                    Số điện thoại <span className="text-fpt-dark">*</span>
                  </label>
                  <input
                    ref={phoneRef}
                    id={phoneInputId}
                    name="phone"
                    readOnly={isSubmitting}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (phoneError) setPhoneError(validateVietnamesePhone(e.target.value));
                    }}
                    placeholder="Nhập số điện thoại của bạn"
                    aria-invalid={Boolean(phoneError)}
                    aria-describedby={phoneError ? `${phoneInputId}-error` : undefined}
                    className={fieldClass(Boolean(phoneError))}
                  />
                  {phoneError && (
                    <p id={`${phoneInputId}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-800">{phoneError}</p>
                  )}
                </div>

                <div>
                  <label htmlFor={fullNameInputId} className="mb-1.5 block text-sm font-semibold text-fpt-navy">
                    Họ và tên <span className="text-fpt-dark">*</span>
                  </label>
                  <input
                    ref={fullNameRef}
                    id={fullNameInputId}
                    name="fullName"
                    readOnly={isSubmitting}
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fullNameError) setFullNameError(null);
                    }}
                    placeholder="Nhập họ và tên của bạn"
                    aria-invalid={Boolean(fullNameError)}
                    aria-describedby={fullNameError ? `${fullNameInputId}-error` : undefined}
                    className={fieldClass(Boolean(fullNameError))}
                  />
                  {fullNameError && (
                    <p id={`${fullNameInputId}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-800">{fullNameError}</p>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-slate-600">
                  Đại lý sẽ gọi xác nhận gói và chi phí trước khi lắp đặt. Khi gửi yêu cầu, bạn đồng ý với{" "}
                  <Link href="/chinh-sach-bao-mat" className="font-semibold text-fpt-dark underline">Chính sách bảo mật</Link>
                  {" và "}
                  <Link href="/dieu-khoan" className="font-semibold text-fpt-dark underline">Điều khoản dịch vụ</Link>.
                </p>
                <button type="submit" disabled={isSubmitting} className={primaryButtonClass}>
                  {isSubmitting && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
                  {isSubmitting ? "Đang gửi…" : "Nhận tư vấn lắp đặt"}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </section>
  );
}
