import type { ReactNode } from "react";
import { MapPin, Clock, CheckCircle2, PhoneCall } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import HeroSection from "@/components/home/HeroSection";
import PricingSection from "@/components/home/PricingSection";
import Wifi6Explainer from "@/components/home/Wifi6Explainer";
import SportsEplSection from "@/components/home/SportsEplSection";
import LifestyleStrip from "@/components/home/LifestyleStrip";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";

export interface LocalCoverageHighlight {
  area: string;
  details: string;
  installTime: string;
}

export interface LocalFaqItem {
  question: string;
  answer: string;
}

interface ProvinceLandingViewProps {
  provinceName: string;
  shortName: string;
  campaignContext: string;
  districts: string[];
  coverageHighlights: LocalCoverageHighlight[];
  localFaqs: LocalFaqItem[];
  serviceNote: string;
  extraSection?: ReactNode;
}

export default function ProvinceLandingView({
  provinceName,
  shortName,
  campaignContext,
  districts,
  coverageHighlights,
  localFaqs,
  serviceNote,
  extraSection,
}: ProvinceLandingViewProps) {
  const skyPrice = siteConfig.packages.internet.find((p) => p.id === "net-sky")?.priceValue ?? 195000;
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Lắp Mạng Internet FPT ${shortName} Wi-Fi 6`,
    serviceType: "Internet cáp quang Wi-Fi 6 & Truyền hình FPT Play",
    provider: {
      "@type": "LocalBusiness",
      "@id": `${siteConfig.brand.domain}/#local-business`,
      name: siteConfig.brand.name,
      telephone: `+84${siteConfig.contact.hotlineRaw.replace(/^0/, "")}`,
      url: siteConfig.brand.domain,
    },
    areaServed: [
      { "@type": "AdministrativeArea", name: shortName },
      ...districts.map((d) => ({ "@type": "Place", name: d })),
    ],
    offers: {
      "@type": "Offer",
      priceCurrency: "VND",
      price: String(skyPrice),
      url: `${siteConfig.brand.domain}/${campaignContext}`,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <HeroSection
        badge={`FPT ${shortName} • Hỗ Trợ Khảo Sát & Lắp Đặt 24h`}
        headline={
          <>
            Lắp Mạng <span className="text-[#FFAA72]">FPT {shortName}</span>{" "}
            <br className="hidden sm:inline" />
            Wi-Fi 6 và Combo FPT Play
          </>
        }
        subheadline={`Kênh tiếp nhận đăng ký lắp mạng Internet FPT tại ${provinceName}: tốc độ đến 1 Gbps, trang bị Modem Wi-Fi 6, gói chỉ Internet từ 195.000đ/tháng (đã gồm 10% VAT), khảo sát hạ tầng 0đ và lắp đặt trong 24h.`}
        showPriorityCards={true}
        defaultPackage="SKY"
        formHeadline={`ĐĂNG KÝ FPT ${shortName.toUpperCase()}`}
        campaignContext={campaignContext}
      />

      <section id="khu-vuc" className="scroll-mt-28 border-b border-[#D6DFE8] bg-white py-5">
        <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="shrink-0 text-xs font-bold text-[#063865] sm:text-sm">
              Khu vực hạ tầng FPT {shortName} hỗ trợ lắp đặt nhanh:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {districts.map((area) => (
                <span
                  key={area}
                  className="rounded-[4px] border border-[#D6DFE8] bg-[#F7F8FA] px-2.5 py-1 text-[11.5px] font-semibold text-[#334155]"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#D6DFE8] bg-[#F7F8FA] py-8 sm:py-10">
        <div className="mx-auto max-w-[1200px] space-y-6 px-4 min-[1240px]:px-0">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0068B5]">
                Hạ tầng thực tế tại {shortName}
              </p>
              <h2 className="text-xl font-extrabold tracking-tight text-[#063865] sm:text-2xl">
                Khảo Sát &amp; Lắp Đặt Internet FPT Tại {shortName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {serviceNote}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="#lead-form"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl fpt-primary-action text-xs font-extrabold shadow-2xs whitespace-nowrap"
              >
                Kiểm tra hạ tầng {shortName}
              </a>
              <a
                href="tel:0878800400"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-extrabold hover:border-fpt-orange transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-3.5 h-3.5 text-fpt-dark" />
                <span>Gọi 0878 800 400</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coverageHighlights.map((item) => (
              <div
                key={item.area}
                className="rounded-2xl bg-white border border-[#E4E8ED] p-4 sm:p-5 shadow-2xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
                    <MapPin className="w-4 h-4 text-fpt-dark shrink-0" />
                    <span>{item.area}</span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {item.details}
                  </p>
                </div>
                <div className="pt-2.5 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.installTime}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-[#E4E8ED] p-4 sm:p-6 space-y-4">
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              Câu Hỏi Thường Gặp Khi Lắp Mạng FPT {shortName}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {localFaqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5 space-y-1.5"
                >
                  <div className="flex items-start gap-2 text-xs sm:text-[13px] font-bold text-slate-900">
                    <CheckCircle2 className="w-4 h-4 text-fpt-dark shrink-0 mt-0.5" />
                    <span>{faq.question}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-6">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <PricingSection
        initialTab="all"
        title={`Bảng Giá Lắp Mạng FPT ${shortName} & Combo Phổ Biến`}
        subtitle={`Giá cước tham khảo áp dụng tại ${provinceName} (đã gồm 10% VAT) • Khảo sát lắp đặt trong 24h`}
      />

      {extraSection}

      <Wifi6Explainer />

      <SportsEplSection />

      <LifestyleStrip variant="local" />

      <ProcessSection />

      <FaqSection />

      <BottomCtaSection
        defaultPackage="SKY"
        title={`Đăng Ký Lắp Mạng FPT ${shortName} Nhanh Trong 24h`}
        description={`Để lại số điện thoại để nhân viên tư vấn FPT ${shortName} kiểm tra hạ tầng tận nơi và báo giá gói cước phù hợp nhất.`}
      />
    </>
  );
}
