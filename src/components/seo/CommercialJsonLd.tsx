import { siteConfig } from "@/config/siteConfig";
import { CAMERA_ADDON_PRICING, CAMERA_GIFT_POLICY } from "@/config/salesPolicy";

export type CommercialSchemaRoute =
  | "/bang-gia"
  | "/camera-fpt"
  | "/combo-ngoai-hang-anh"
  | "/wifi-6"
  | "/truyen-hinh-fpt"
  | "/khuyen-mai";

function getAllPackages() {
  return [...siteConfig.packages.internet, ...siteConfig.packages.combo];
}

function getPackagePrice(id: string, fallback: number): number {
  return getAllPackages().find((p) => p.id === id)?.priceValue ?? fallback;
}

export default function CommercialJsonLd({ route }: { route: CommercialSchemaRoute }) {
  const domain = siteConfig.brand.domain.replace(/\/$/, "");
  const phone = `+84${siteConfig.contact.hotlineRaw.replace(/^0/, "")}`;
  const provider = {
    "@type": "Organization",
    "@id": `${domain}/#organization`,
    name: siteConfig.brand.name,
    url: domain,
    telephone: phone,
  };

  const skyPrice = getPackagePrice("net-sky", 195000);
  const comboGigaPrice = getPackagePrice("combo-giga", 220000);
  const allPackages = getAllPackages();
  const allPrices = allPackages.map((p) => p.priceValue).filter((n) => Number.isFinite(n) && n > 0);
  const lowPrice = allPrices.length ? Math.min(...allPrices) : skyPrice;
  const highPrice = allPrices.length ? Math.max(...allPrices) : 380000;

  let schema: Record<string, unknown>;

  switch (route) {
    case "/bang-gia":
      schema = {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Bảng giá Internet Wi-Fi 6 & Combo FPT Play",
        serviceType: "Internet cáp quang Wi-Fi 6 và Truyền hình FPT Play",
        description: `Tổng hợp bảng giá gói cước Internet Wi-Fi 6 và Combo FPT Play đã gồm 10% VAT. ${CAMERA_GIFT_POLICY.fullSummary}`,
        provider,
        url: `${domain}/bang-gia`,
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "VND",
          lowPrice: String(lowPrice),
          highPrice: String(highPrice),
          offerCount: allPackages.length,
          url: `${domain}/bang-gia`,
        },
      };
      break;

    case "/camera-fpt":
      schema = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: "FPT Camera AI Play 4 & IQ 4S",
        brand: {
          "@type": "Brand",
          name: "FPT Telecom",
        },
        description: `${CAMERA_GIFT_POLICY.fullSummary} ${CAMERA_ADDON_PRICING.summary}`,
        image: `${domain}/images/products/camera-fpt-ai.png`,
        url: `${domain}/camera-fpt`,
        offers: {
          "@type": "Offer",
          priceCurrency: "VND",
          price: String(CAMERA_ADDON_PRICING.devicePrice),
          availability: "https://schema.org/InStock",
          url: `${domain}/camera-fpt`,
          seller: provider,
        },
      };
      break;

    case "/combo-ngoai-hang-anh":
      schema = {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Combo Internet FPT Wi-Fi 6 & Ngoại Hạng Anh",
        serviceType: "Combo Internet cáp quang và Truyền hình FPT Play",
        description: `Gói Combo GIGA từ ${comboGigaPrice.toLocaleString("vi-VN")}đ/tháng (đã gồm 10% VAT): Internet Wi-Fi 6 300 Mbps, gần 170 kênh FPT Play và Ngoại Hạng Anh; ${CAMERA_GIFT_POLICY.featureLine}.`,
        provider,
        url: `${domain}/combo-ngoai-hang-anh`,
        offers: {
          "@type": "Offer",
          priceCurrency: "VND",
          price: String(comboGigaPrice),
          availability: "https://schema.org/InStock",
          url: `${domain}/combo-ngoai-hang-anh`,
        },
      };
      break;

    case "/wifi-6":
      schema = {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Internet Cáp Quang FPT Wi-Fi 6",
        serviceType: "Internet cáp quang Wi-Fi 6",
        description: `Dịch vụ Internet cáp quang FPT trang bị Modem Wi-Fi 6 hai băng tần, gói SKY từ ${skyPrice.toLocaleString("vi-VN")}đ/tháng (đã gồm 10% VAT); ${CAMERA_GIFT_POLICY.featureLine}.`,
        provider,
        url: `${domain}/wifi-6`,
        offers: {
          "@type": "Offer",
          priceCurrency: "VND",
          price: String(skyPrice),
          availability: "https://schema.org/InStock",
          url: `${domain}/wifi-6`,
        },
      };
      break;

    case "/truyen-hinh-fpt":
      schema = {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Truyền Hình FPT Play & Combo Giải Trí Gia Đình",
        serviceType: "Truyền hình Internet FPT Play",
        description: `Dịch vụ Truyền hình FPT Play kết hợp Internet Wi-Fi 6 trên Smart TV tương thích hoặc FPT Play Box, gói Combo GIGA từ ${comboGigaPrice.toLocaleString("vi-VN")}đ/tháng (đã gồm 10% VAT).`,
        provider,
        url: `${domain}/truyen-hinh-fpt`,
        offers: {
          "@type": "Offer",
          priceCurrency: "VND",
          price: String(comboGigaPrice),
          availability: "https://schema.org/InStock",
          url: `${domain}/truyen-hinh-fpt`,
        },
      };
      break;

    case "/khuyen-mai":
      schema = {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "Chương Trình Ưu Đãi Lắp Mạng FPT & Tặng Camera FPT AI",
        serviceType: "Ưu đãi đăng ký Internet cáp quang FPT và Camera AI",
        description: CAMERA_GIFT_POLICY.fullSummary,
        provider,
        url: `${domain}/khuyen-mai`,
        offers: {
          "@type": "Offer",
          priceCurrency: "VND",
          price: String(skyPrice),
          availability: "https://schema.org/InStock",
          url: `${domain}/khuyen-mai`,
        },
      };
      break;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
