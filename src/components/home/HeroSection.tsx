"use client";

import { usePathname } from "next/navigation";
import { useSiteConfig } from "@/context/ConfigContext";
import { useLeadModal } from "@/context/LeadModalContext";
import { useState, useEffect } from "react";
import { trackUx, download } from "@/lib/planUx";
import { CAMERA_GIFT_POLICY, isCameraGiftEligible } from "@/config/salesPolicy";
import CoverageCheckForm from "@/components/forms/CoverageCheckForm";
import { ArrowDown, ArrowLeftRight, ArrowRight, Check, MapPin, Tv, Wifi } from "lucide-react";
import Link from "next/link";

interface HeroSectionProps {
  badge?: string;
  headline?: React.ReactNode;
  subheadline?: React.ReactNode;
  defaultPackage?: string;
  formHeadline?: string;
  campaignContext?: string;
  showPriorityCards?: boolean;
}

function Equipment({ camera, showBox }: { camera: boolean; showBox: boolean }) {
  const products = camera
    ? ["/images/camera-ai/camera-iq-4s-product.webp", "/images/camera-ai/camera-play-4-product.webp"]
    : ["/images/products/modem-fpt-wifi6-real.png", "/images/products/camera-ai-clean.png"];

  return (
    <div className="isolate flex h-28 items-end justify-center sm:h-36 lg:h-40">
      {showBox && (
        <img
          src="/images/products/fpt-play-box-remote.webp"
          alt="FPT Play Box và điều khiển"
          width={540}
          height={450}
          className="z-10 -mr-[4%] h-[68%] w-auto max-w-[39%] translate-y-[6%] object-contain object-bottom mix-blend-multiply"
        />
      )}
      <img
        src={products[0]}
        alt={camera ? "Camera FPT IQ 4S" : "Modem Wi-Fi 6 FPT"}
        width={180}
        height={180}
        className={`h-full w-auto object-contain object-bottom ${showBox ? "max-w-[43%]" : "max-w-[60%]"}`}
      />
      <img
        src={products[1]}
        alt={camera ? "Camera FPT Play 4" : "Camera AI FPT"}
        width={110}
        height={130}
        className={`-ml-1 h-[72%] w-auto object-contain object-bottom ${showBox ? "max-w-[22%]" : "max-w-[40%]"}`}
      />
    </div>
  );
}

function FeaturedPlans({
  selected,
  choose,
}: {
  selected: string;
  choose: (id: string) => void;
}) {
  const { packages } = useSiteConfig();
  const plans = [
    packages.internet.find((p) => p.id === "net-sky"),
    packages.combo.find((p) => p.id === "combo-giga"),
  ];

  return (
    <div
      role="group"
      aria-label="Chọn gói cước nổi bật"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6"
    >
      {plans.map((pkg) => {
        if (!pkg) return null;
        const isCombo = pkg.category === "combo";
        const active = selected === pkg.id;
        const Icon = isCombo ? Tv : Wifi;
        const accentColor = isCombo ? "text-[#0068B5]" : "text-[#D04400]";
        const topBorder = isCombo ? "border-t-[#0068B5]" : "border-t-[#D04400]";
        const btnBg = isCombo
          ? "bg-[#0068B5] hover:bg-[#005495] active:bg-[#00447A]"
          : "bg-[#D04400] hover:bg-[#B93800] active:bg-[#9A2D00]";
        const showCamera = isCameraGiftEligible(pkg.id);
        const bulletItems = isCombo
          ? [
              `Internet ${download(pkg)}, modem Wi-Fi 6`,
              "FPT Play và gần 170 kênh truyền hình",
              showCamera ? "Ngoại hạng Anh bản quyền · Tặng 1 Camera AI (Play 4/IQ 4S)" : "Ngoại hạng Anh bản quyền",
            ]
          : [
              `Tải xuống đến ${download(pkg)}`,
              pkg.uploadSpeed ? `Tải lên ${pkg.uploadSpeed} · Modem Wi-Fi 6` : "Modem Wi-Fi 6 băng tần kép",
              showCamera ? CAMERA_GIFT_POLICY.heroBullet : "Băng thông ổn định",
            ];

        return (
          <article
            key={pkg.id}
            data-featured-plan={pkg.id}
            className={`flex min-w-0 flex-col rounded-[4px] border border-[#D6DFE8] border-t-[4px] bg-white p-4 md:p-7 ${topBorder} ${
              active ? "ring-1 ring-[#063865]/20" : ""
            }`}
          >
            <div className="flex min-h-[112px] items-center justify-between gap-3 md:min-h-[140px] md:gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="flex items-center gap-2 text-[19px] font-bold tracking-[-0.025em] text-[#0F172A] lg:text-[22px]">
                  <Icon
                    aria-hidden="true"
                    strokeWidth={2}
                    className={`h-5 w-5 shrink-0 lg:h-6 lg:w-6 ${accentColor}`}
                  />
                  <span>{isCombo ? pkg.name : `Internet ${pkg.name}`}</span>
                </h3>
                <p className="mt-2.5 text-[12.5px] font-medium text-[#475569]">
                  Cước tháng
                </p>
                <p className="mt-0.5 leading-none">
                  <strong
                    className={`text-[28px] font-extrabold tracking-[-0.04em] tabular-nums md:text-[32px] lg:text-[38px] ${accentColor}`}
                  >
                    {pkg.priceDisplay.split(/\s+(?:-|–|—)\s+/)[0]}
                  </strong>
                </p>
                {showCamera && (
                  <p className="mt-2 inline-flex items-center gap-1 rounded-[4px] border border-[#B9D6EF] bg-[#EEF6FF] px-2 py-0.5 text-[11.5px] font-bold text-[#063865]">
                    <span>{CAMERA_GIFT_POLICY.shortBadge}</span>
                  </p>
                )}
              </div>

              {/* Approved A+B+C Hybrid Device Frame: 100px mobile / 140px desktop, real images, tinted bg for white hardware contrast */}
              <div
                aria-label={showCamera ? "Modem Wi-Fi 6 và Camera FPT" : "Modem Wi-Fi 6 FPT"}
                className={`flex size-[100px] shrink-0 items-end justify-center gap-1 rounded-[6px] border p-1.5 md:size-[140px] md:p-2 ${
                  isCombo
                    ? "border-[var(--product-border-combo)] bg-[var(--product-bg-combo)]"
                    : "border-[var(--product-border-internet)] bg-[var(--product-bg-internet)]"
                }`}
              >
                <img
                  src="/images/products/plan-cards/locked.webp"
                  alt="Modem FPT Wi-Fi 6"
                  width={387}
                  height={396}
                  loading="lazy"
                  decoding="async"
                  className={showCamera ? "h-[82%] w-[64%] object-contain object-bottom" : "h-full w-full object-contain"}
                />
                {showCamera && (
                  <img
                    src="/images/products/plan-cards/camera.webp"
                    alt="Camera FPT AI"
                    width={101}
                    height={158}
                    loading="lazy"
                    decoding="async"
                    className="h-[68%] w-[32%] object-contain object-bottom"
                  />
                )}
              </div>
            </div>

            <ul className="mt-4 flex-1 space-y-2.5 border-t border-[#D6DFE8] pt-4 text-[14.5px] leading-snug text-[#334155] sm:text-[15px]">
              {bulletItems.map((text) => (
                <li key={text} className="flex items-start gap-2.5">
                  <Check
                    aria-hidden="true"
                    strokeWidth={2.4}
                    className={`mt-0.5 h-4 w-4 shrink-0 ${accentColor}`}
                  />
                  <span>{text}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              aria-pressed={active}
              onClick={() => choose(pkg.id)}
              className={`mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[6px] px-4 text-[15px] font-semibold text-white transition-colors ${btnBg}`}
            >
              <span>{isCombo ? "Chọn Combo" : `Chọn ${pkg.name}`}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </button>
          </article>
        );
      })}
    </div>
  );
}

export default function HeroSection({
  badge,
  headline,
  subheadline,
  defaultPackage = "SKY",
  campaignContext,
  showPriorityCards = false,
}: HeroSectionProps) {
  const { packages } = useSiteConfig();
  const { openLeadModal } = useLeadModal();
  const skyPkg = packages.internet.find((p) => p.id === "net-sky");
  const heroPriceText = skyPkg?.priceDisplay || "195.000đ";
  const path = usePathname();
  const [selected, setSelected] = useState("net-sky");
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    if (!showPriorityCards) return;
    const variant = new URLSearchParams(window.location.search).get("ux");
    setCompact(variant === "compact");
    if (variant === "compact" || variant === "standard") {
      trackUx("experiment_view", "hero", variant);
    }
  }, [path, showPriorityCards]);

  function choose(id: string) {
    setSelected(id);
    trackUx("plan_select", "hero", id);
    openLeadModal(id);
  }

  const camera = path === "/camera-fpt";
  const television = path === "/truyen-hinh-fpt" || path === "/combo-ngoai-hang-anh";
  const information = path === "/hoi-dap" || path === "/quy-trinh-lap-dat";
  const isHome = path === "/";

  if (information) {
    return (
      <section className="border-b border-[#1E3454] bg-[#063865] px-4 py-8 text-center text-white sm:py-12">
        <div className="mx-auto max-w-[1200px]">
          <h1 className="text-[26px] font-extrabold tracking-tight text-white sm:text-[38px]">
            {headline}
          </h1>
        </div>
      </section>
    );
  }

  // Concept A — Corporate Telecom Split Navy Hero + Family Photo (Homepage & 3 Region Pages)
  if (showPriorityCards) {
    return (
      <>
        <section
          aria-label="Giới thiệu dịch vụ Lắp mạng FPT"
          className="relative overflow-hidden bg-[#063865] text-white"
        >
          {/* Single responsive Hero photo (mobile 180px compact, desktop right split unchanged; Concept A locked home.jpg / home-sm.jpg) */}
          <div className="relative h-[180px] w-full overflow-hidden bg-[#042849] sm:h-[260px] md:absolute md:inset-y-0 md:left-[51%] md:right-0 md:h-auto md:w-auto">
            <picture>
              <source
                media="(max-width: 767px)"
                type="image/avif"
                srcSet="/images/opt/hero/home-sm-480.avif 480w, /images/opt/hero/home-sm-760.avif 760w"
                sizes="100vw"
              />
              <source
                media="(max-width: 767px)"
                type="image/webp"
                srcSet="/images/opt/hero/home-sm-480.webp 480w, /images/opt/hero/home-sm-760.webp 760w"
                sizes="100vw"
              />
              <source media="(max-width: 767px)" srcSet="/images/hero/home-sm.jpg" />
              <source
                type="image/avif"
                srcSet="/images/opt/hero/home-768.avif 768w, /images/opt/hero/home-1024.avif 1024w, /images/opt/hero/home-1440.avif 1440w"
                sizes="50vw"
              />
              <source
                type="image/webp"
                srcSet="/images/opt/hero/home-768.webp 768w, /images/opt/hero/home-1024.webp 1024w, /images/opt/hero/home-1440.webp 1440w"
                sizes="50vw"
              />
              <img
                src="/images/hero/home.jpg"
                alt="Gia đình cùng xem nội dung trên máy tính bảng"
                width={1440}
                height={960}
                fetchPriority="high"
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-[50%_20%] sm:object-[50%_28%] md:object-[50%_38%]"
              />
            </picture>
          </div>

          {/* Left copy column inside 1200px Concept A frame */}
          <div className="relative z-10 mx-auto grid max-w-[1200px] md:grid-cols-2">
            <div className="px-4 py-3.5 sm:px-6 sm:py-5 md:py-12 md:pr-8 lg:py-14 min-[1240px]:px-0">
              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] font-semibold text-[#E4F2FF] md:text-[14.5px]">
                {isHome ? (
                  <>
                    <Wifi aria-hidden="true" className="h-4 w-4 shrink-0 text-white" />
                    <span>Đăng ký trực tuyến</span>
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#E4F2FF]" />
                    <span>Khảo sát hạ tầng miễn phí</span>
                  </>
                ) : (
                  <>
                    <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-white" />
                    <span>{badge}</span>
                  </>
                )}
              </p>

              <h1 className="mt-1.5 text-[27px] font-extrabold leading-[1.1] tracking-[-0.03em] text-white sm:mt-2 md:mt-4 md:text-[42px] md:leading-[1.12] lg:text-[48px]">
                {isHome ? (
                  <>
                    Lắp mạng FPT
                    <br />
                    <span className="text-[#FFAA72]">Wi-Fi 6 siêu tốc</span>
                  </>
                ) : (
                  headline
                )}
              </h1>

              <p className="mt-1.5 max-w-[460px] text-[14.5px] leading-snug text-[#E4F2FF] md:mt-3.5 md:text-[18px] md:leading-relaxed">
                {subheadline ? (
                  subheadline
                ) : (
                  <>
                    Tốc độ đến <strong className="font-bold text-white">1 Gbps</strong>, chỉ từ{" "}
                    <strong className="font-bold text-white">{heroPriceText}/tháng</strong>
                  </>
                )}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2.5 md:mt-7 md:gap-3">
                <button
                  type="button"
                  data-hero-cta="true"
                  onClick={() => openLeadModal("Hero CTA")}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] bg-[#D04400] px-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#B93800] active:bg-[#9A2D00] md:min-h-[52px] md:flex-none md:gap-2 md:px-6 md:text-[15px]"
                >
                  <span>Đăng ký lắp đặt</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </button>
                <a
                  href="#bang-gia"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#B9D6EF] bg-transparent px-3 text-[14px] font-semibold text-white transition-colors hover:bg-white hover:text-[#063865] md:min-h-[52px] md:flex-none md:gap-2 md:px-6 md:text-[15px]"
                >
                  <span>Xem bảng giá</span>
                  <ArrowDown aria-hidden="true" className="h-4 w-4 shrink-0" />
                </a>
              </div>

              <p className="mt-2 text-[11.5px] font-medium leading-snug text-[#CBD5E1] md:mt-4 md:text-[12.5px] md:leading-normal">
                {isHome
                  ? badge || "Đại lý tiếp nhận đăng ký Lắp Mạng FPT"
                  : "Kênh đại lý tiếp nhận đăng ký dịch vụ FPT Telecom"}{" "}
                · Giá đã gồm 10% VAT
              </p>
            </div>
          </div>
        </section>

        {/* Concept A Featured Plans + Preserved Inline CoverageCheckForm (#lead-form) */}
        <section
          id="goi-noi-bat"
          className="border-b border-[#D6DFE8] bg-white py-5 md:py-10 lg:py-12"
        >
          <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 md:mb-5">
              <h2 className="text-[21px] font-extrabold tracking-tight text-[#063865] md:text-[28px]">
                Gói cước nổi bật
              </h2>
              <Link
                href="/bang-gia#so-sanh-nhanh"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[14.5px] font-semibold text-[#0068B5] transition-colors hover:text-[#063865] hover:underline underline-offset-4"
              >
                <ArrowLeftRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>So sánh hai gói</span>
              </Link>
            </div>

            {!compact && <FeaturedPlans selected={selected} choose={choose} />}

            <p className="mt-4 text-center text-[13.5px] text-[#475569]">
              Giá đã gồm VAT. Cước và ưu đãi có thể thay đổi theo địa chỉ lắp đặt.
            </p>

            {/* Preserved registration form (#lead-form) — ZERO logic/tracking changes */}
            <div className="mt-7 grid items-start gap-6 rounded-[8px] border border-[#D6DFE8] bg-[#F7F8FA] p-4 sm:p-6 lg:grid-cols-[1fr_440px] lg:items-center lg:gap-10 lg:p-8">
              <div className="space-y-2.5">
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#0068B5]">
                  Đăng ký trực tuyến · Khảo sát 0đ
                </p>
                <h3 className="text-[22px] font-extrabold tracking-tight text-[#063865] sm:text-[26px]">
                  Kiểm tra hạ tầng &amp; nhận tư vấn tại địa chỉ của bạn
                </h3>
                <p className="text-[15px] leading-relaxed text-[#475569]">
                  Nhập địa chỉ lắp đặt để chuyên viên kiểm tra tuyến cáp quang FPT gần nhất, báo giá chính xác theo khu vực và hẹn lịch lắp đặt trong 24 giờ.
                </p>
                {campaignContext?.startsWith("fpt-") && (
                  <a
                    href="#khu-vuc"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold text-[#0068B5] hover:underline"
                  >
                    <MapPin aria-hidden="true" className="h-4 w-4" />
                    <span>Xem khu vực lắp đặt</span>
                  </a>
                )}
              </div>

              <CoverageCheckForm
                layout="compact"
                defaultPackage={defaultPackage}
                lockPackage={showPriorityCards}
                selectedPackageId={selected}
                onPlanChange={setSelected}
                formLocation={campaignContext ? `hero-${campaignContext}` : "hero-mobile-form"}
              />
            </div>
          </div>
        </section>
      </>
    );
  }

  // Service pages (/lap-mang-fpt, /wifi-6, /combo-ngoai-hang-anh, /truyen-hinh-fpt, /camera-fpt, /khuyen-mai)
  return (
    <section className="border-b border-[#1E3454] bg-[#063865] text-white">
      <div className="mx-auto grid max-w-[1200px] items-center gap-6 px-4 py-7 sm:py-10 lg:grid-cols-[1.3fr_1fr] lg:gap-10 min-[1240px]:px-0">
        <div className="min-w-0 space-y-4">
          {badge && (
            <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#FFAA72]">
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{badge}</span>
            </p>
          )}
          <h1 className="text-[28px] font-extrabold leading-[1.15] tracking-[-0.025em] text-white sm:text-[38px] lg:text-[42px] [&_span]:text-[#FFAA72]">
            {headline}
          </h1>
          <div className="text-[15px] leading-relaxed text-[#E4F2FF] sm:text-[16.5px]">
            {subheadline ??
              "Internet Wi-Fi 6 đến 1 Gbps, truyền hình FPT Play và Camera FPT."}
          </div>

          <div className="rounded-[8px] border border-[var(--product-border-device)] bg-[var(--product-bg-device)] p-4">
            {television ? (
              <figure className="text-center">
                <img
                  src="/images/products/fpt-play-box-remote.webp"
                  alt="FPT Play Box và điều khiển"
                  width={540}
                  height={450}
                  className="mx-auto h-32 w-full object-contain mix-blend-multiply sm:h-40"
                />
                <figcaption className="mt-1 text-xs leading-5 text-[#475569]">
                  FPT Play Box · Thiết bị tùy gói cước
                </figcaption>
              </figure>
            ) : (
              <Equipment
                camera={camera}
                showBox={!camera && path !== "/lap-mang-fpt" && path !== "/wifi-6"}
              />
            )}
          </div>

          {camera && (
            <a
              href="#san-pham-camera"
              className="inline-flex min-h-[44px] items-center gap-2 text-[14.5px] font-semibold text-[#FFAA72] hover:underline"
            >
              So sánh camera trong nhà và ngoài trời <ArrowRight className="size-4" />
            </a>
          )}
        </div>

        <CoverageCheckForm
          layout="compact"
          defaultPackage={defaultPackage}
          lockPackage={false}
          formLocation={campaignContext ? `hero-${campaignContext}` : "hero-mobile-form"}
        />
      </div>
    </section>
  );
}
