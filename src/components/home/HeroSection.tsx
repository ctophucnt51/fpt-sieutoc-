"use client";

import { usePathname } from "next/navigation";
import { useSiteConfig } from "@/context/ConfigContext";
import { useLeadModal } from "@/context/LeadModalContext";
import CoverageCheckForm from "@/components/forms/CoverageCheckForm";
import { ArrowRight, MapPin } from "lucide-react";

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
    <div className="isolate flex h-28 items-end justify-center sm:h-36">
      {showBox && (
        <img src="/images/products/fpt-play-box-remote.webp" alt="FPT Play Box và điều khiển"
          width={540} height={450}
          className="z-10 -mr-[4%] h-[68%] w-auto max-w-[39%] translate-y-[6%] object-contain object-bottom mix-blend-multiply" />
      )}
      <img src={products[0]} alt={camera ? "Camera FPT IQ 4S" : "Modem Wi-Fi 6 FPT"} width={180} height={180}
        className={`h-full w-auto object-contain object-bottom drop-shadow-sm ${showBox ? "max-w-[43%]" : "max-w-[60%]"}`} />
      <img src={products[1]} alt={camera ? "Camera FPT Play 4" : "Camera AI FPT"} width={110} height={130}
        className={`-ml-1 h-[72%] w-auto object-contain object-bottom drop-shadow-sm ${showBox ? "max-w-[22%]" : "max-w-[40%]"}`} />
    </div>
  );
}

function FeaturedPlans() {
  const { packages } = useSiteConfig();
  const { openLeadModal } = useLeadModal();
  const plans = [
    { pkg: packages.internet.find(item => item.id === "net-sky"), label: "Internet Wi-Fi 6", action: "Chọn SKY" },
    { pkg: packages.combo.find(item => item.id === "combo-giga"), label: "Combo TV + EPL", action: "Chọn Combo" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
      {plans.map(({ pkg, label, action }) => {
        if (!pkg) return null;
        const combo = pkg.category === "combo";
        return (
          <article key={pkg.id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
            <h2 className="text-[13px] font-bold leading-snug text-slate-900 sm:text-base">{label}</h2>
            <p className="mt-auto flex flex-wrap items-baseline gap-x-1 pt-2">
              <strong className="text-[clamp(1.15rem,5vw,1.75rem)] font-extrabold leading-tight tracking-tight text-slate-950">{pkg.priceDisplay}</strong>
              <span className="text-[11px] text-slate-600 sm:text-sm">{pkg.billingCycle}</span>
            </p>
            <p className="mb-3 mt-1 text-xs font-medium text-slate-600 sm:text-sm">
              {combo ? pkg.speed.split("+")[0] : "Đến " + pkg.speed.split("(")[0]}
            </p>
            <button type="button" onClick={() => openLeadModal(pkg.name)}
              className={`min-h-11 w-full rounded-xl px-1 text-[13px] font-bold transition-colors sm:text-sm ${combo ? "fpt-primary-action" : "border border-slate-400 text-slate-900 hover:bg-slate-50"}`}>
              {action}
            </button>
          </article>
        );
      })}
    </div>
  );
}

export default function HeroSection({
  badge, headline, subheadline, defaultPackage = "SKY", campaignContext, showPriorityCards = false,
}: HeroSectionProps) {
  const path = usePathname();
  const camera = path === "/camera-fpt";
  const television = path === "/truyen-hinh-fpt" || path === "/combo-ngoai-hang-anh";
  const information = path === "/hoi-dap" || path === "/quy-trinh-lap-dat";

  if (information) {
    return (
      <section className="bg-white px-4 pb-2 pt-6 text-center sm:pt-10">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">{headline}</h1>
      </section>
    );
  }

  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto grid max-w-[1280px] items-center gap-5 px-4 py-5 sm:px-6 sm:py-9 lg:grid-cols-[1.45fr_1fr] lg:gap-12 lg:px-8 lg:py-9">
        <div className="min-w-0 space-y-4 sm:space-y-6">
          <div className="grid items-center gap-3 sm:grid-cols-[1fr_32%]">
            <div className="space-y-2.5">
              {badge && <p className="text-xs font-semibold text-fpt-dark">{badge}</p>}
              <h1 className="text-[25px] font-extrabold leading-[1.16] tracking-tight text-slate-950 sm:text-4xl xl:text-[42px]">{headline}</h1>
              <div className="text-sm leading-relaxed text-slate-600">
                {subheadline ?? "Internet đến 1 Gbps và combo Ngoại hạng Anh tại Cần Thơ, Sóc Trăng và Hậu Giang."}
              </div>
            </div>
            {television ? (
              <figure className="text-center">
                <img src="/images/products/fpt-play-box-remote.webp" alt="FPT Play Box và điều khiển" width={540} height={450}
                  className="mx-auto h-32 w-full object-contain sm:h-44" />
                <figcaption className="text-xs leading-5 text-slate-600">
                  FPT Play Box · Thiết bị tùy gói cước
                </figcaption>
              </figure>
            ) : <Equipment camera={camera} showBox={!camera && path !== "/lap-mang-fpt" && path !== "/wifi-6"} />}
          </div>
          {showPriorityCards && (
            <>
              <FeaturedPlans />
              <p className="text-xs leading-relaxed text-slate-600">
                Giá đã gồm 10% VAT. Thiết bị và ưu đãi áp dụng theo gói cước và khu vực lắp đặt.
              </p>
            </>
          )}
          {camera && (
            <a href="#san-pham-camera" className="inline-flex min-h-11 items-center gap-2 font-bold text-fpt-dark">
              So sánh camera trong nhà và ngoài trời <ArrowRight className="size-4" />
            </a>
          )}
          {campaignContext?.startsWith("fpt-") && (
            <a href="#khu-vuc" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-fpt-dark">
              <MapPin className="size-4" /> Xem khu vực lắp đặt
            </a>
          )}
        </div>
        <CoverageCheckForm layout="compact" defaultPackage={defaultPackage}
          formLocation={campaignContext ? `hero-${campaignContext}` : "hero-mobile-form"} />
      </div>
    </section>
  );
}
