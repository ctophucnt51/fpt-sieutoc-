"use client";

import { usePathname } from "next/navigation";
import { useSiteConfig } from "@/context/ConfigContext";
import { useState, useEffect } from "react";
import { trackUx, download } from "@/lib/planUx";
import CoverageCheckForm from "@/components/forms/CoverageCheckForm";
import { ArrowRight, MapPin, Check } from "lucide-react";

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
    <div className="isolate flex h-20 items-end justify-center sm:h-36 lg:h-40">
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

function FeaturedPlans({ selected, choose }: { selected: string; choose: (id: string) => void }) {
  const { packages } = useSiteConfig();
  const plans = [packages.internet.find(p => p.id === "net-sky"), packages.combo.find(p => p.id === "combo-giga")];
  return (
    <div role="group" aria-label="Chọn gói lắp đặt" className="grid grid-cols-2 gap-2 sm:gap-4">
      {plans.map(pkg => {
        if (!pkg) return null;
        const combo = pkg.category === "combo";
        const active = selected === pkg.id;
        return (
          <button key={pkg.id} type="button" aria-pressed={active} onClick={() => choose(pkg.id)}
            className={`flex min-w-0 flex-col rounded-2xl border p-2.5 text-left transition-colors sm:p-4 ${active ? "border-fpt-orange bg-orange-50/60 ring-1 ring-fpt-orange" : "border-slate-200 bg-white hover:border-orange-400"}`}>
            <span className="text-sm font-bold text-slate-900 sm:text-lg">{combo ? "Combo TV" : "Internet Wi-Fi 6"}</span>
            <span className="my-1 flex flex-wrap items-baseline gap-x-1">
              <strong className="text-[clamp(18px,5.2vw,28px)] leading-tight tracking-tight text-slate-950">{pkg.priceDisplay}</strong>
              <span className="text-[11px] text-slate-600 sm:text-sm">{pkg.billingCycle}</span>
            </span>
            {["Đến " + download(pkg), ...(combo ? ["FPT Play", "Ngoại hạng Anh"] : ["Modem Wi-Fi 6", ...(pkg.features.some(f => /camera/i.test(f)) ? ["Ưu đãi camera"] : [])])].map(text =>
              <span key={text} className="flex items-center gap-1 text-xs leading-5 text-slate-700 sm:text-sm"><Check aria-hidden className="size-3.5 shrink-0 text-emerald-700"/>{text}</span>)}
            <span className="mt-auto w-full pt-2">
              <span className={`flex min-h-11 items-center justify-center rounded-xl text-[13px] font-bold sm:text-sm ${active ? "fpt-primary-action" : "border border-slate-300 text-slate-900"}`}>
                {active ? "Đã chọn" : "Chọn"} {combo ? "Combo" : pkg.name}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function HeroSection({
  badge, headline, subheadline, defaultPackage = "SKY", campaignContext, showPriorityCards = false,
}: HeroSectionProps) {
  const path = usePathname();
  const [selected, setSelected] = useState("net-sky");
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    if (!showPriorityCards) return;
    const variant = new URLSearchParams(window.location.search).get("ux");
    setCompact(variant === "compact");
    if (variant === "compact" || variant === "standard") trackUx("experiment_view", "hero", variant);
  }, [path, showPriorityCards]);
  function choose(id: string) {
    setSelected(id);
    trackUx("plan_select", "hero", id);
    document.getElementById("lead-form")?.scrollIntoView({ block: "start" });
  }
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
      <div className="mx-auto grid max-w-[1280px] items-center gap-3 px-4 py-4 sm:px-6 sm:py-9 lg:grid-cols-[1.45fr_1fr] lg:gap-12 lg:px-8 lg:py-9">
        <div className="min-w-0 space-y-3 sm:space-y-5">
          <div className={compact ? "block" : "grid items-center gap-3 sm:grid-cols-[1fr_36%]"}>
            <div className="space-y-2.5">
              {badge && <p className="text-xs font-semibold text-fpt-dark">{badge}</p>}
              <h1 className="text-[clamp(24px,7.6vw,28px)] font-extrabold leading-[1.16] tracking-tight text-slate-950 sm:text-4xl xl:text-[42px]">{headline}</h1>
              <div className="text-[15px] leading-relaxed text-slate-600 sm:text-base">
                {subheadline ?? "Internet đến 1 Gbps và combo Ngoại hạng Anh tại Cần Thơ, Sóc Trăng và Hậu Giang."}
              </div>
            </div>
            {compact ? null : television ? (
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
              <FeaturedPlans selected={selected} choose={choose} />
              <a href="#bang-gia" className="flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-fpt-dark hover:underline">Xem bảng giá <ArrowRight className="size-4" /></a>
              <p className="text-xs leading-relaxed text-slate-600">
                Giá gồm VAT. Thiết bị và ưu đãi tùy gói và khu vực.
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
        <CoverageCheckForm layout="compact" defaultPackage={defaultPackage} lockPackage={showPriorityCards}
          selectedPackageId={showPriorityCards ? selected : undefined} onPlanChange={showPriorityCards ? setSelected : undefined}
          formLocation={campaignContext ? `hero-${campaignContext}` : "hero-mobile-form"} />
      </div>
    </section>
  );
}
