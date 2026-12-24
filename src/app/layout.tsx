import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { siteConfig } from "@/config/siteConfig";
import Header from "@/components/layout/Header";
import SiteBreadcrumbs from "@/components/layout/SiteBreadcrumbs";
import Footer from "@/components/layout/Footer";
import TrackingLoader from "@/components/tracking/TrackingLoader";
import MetaPixel from "@/components/tracking/MetaPixel";
import GoogleAds from "@/components/tracking/GoogleAds";
import TrafficTracker from "@/components/tracking/TrafficTracker";
import { getDynamicConfig } from "@/lib/configStorage";
import { ConfigProvider } from "@/context/ConfigContext";
import { LeadModalProvider } from "@/context/LeadModalContext";

export const revalidate = 60;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#D04400",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.brand.domain),
  title: {
    default: `${siteConfig.brand.name} | Internet Wi-Fi 6 & Truyền Hình FPT Play`,
    template: `%s | ${siteConfig.brand.name}`,
  },
  description: siteConfig.brand.description,
  keywords: [
    "lắp mạng fpt",
    "internet fpt",
    "wifi 6 fpt",
    "combo ngoại hạng anh fpt",
    "truyền hình fpt play",
    "fpt camera",
    "gói cước fpt",
    "đăng ký wifi fpt",
  ],
  authors: [{ name: siteConfig.brand.name }],
  icons: {
    icon: [
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  verification: {
    google: "Lj3Z-qZW24iZE3en8qrzyFuteloAASTXeebu0NN-4p4",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: siteConfig.brand.domain,
    siteName: siteConfig.brand.name,
    title: `${siteConfig.brand.name} - Internet Wi-Fi 6 & Ngoại Hạng Anh FPT`,
    description: siteConfig.brand.description,
    images: [
      {
        url: "/images/banners/og-image.svg",
        width: 1200,
        height: 630,
        alt: `${siteConfig.brand.name} - Lắp Mạng FPT Wi-Fi 6`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.brand.name,
    description: siteConfig.brand.description,
    images: ["/images/banners/og-image.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const dynamicConfig = getDynamicConfig();

  return (
    <html lang="vi" className="scroll-smooth">
      <head>
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="icon" href="/favicon-48x48.png" sizes="48x48" type="image/png" />
        <link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <script
          id="gtm-data-layer-init"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                "@id": `${siteConfig.brand.domain}/#organization`,
                name: dynamicConfig.brand.name,
                url: siteConfig.brand.domain,
                logo: `${siteConfig.brand.domain}/images/logo-gofpt-square.png`,
                contactPoint: {
                  "@type": "ContactPoint",
                  telephone: `+84${siteConfig.contact.hotlineRaw.replace(/^0/, "")}`,
                  contactType: "sales",
                  availableLanguage: "vi",
                },
                sameAs: [siteConfig.contact.zaloUrl, siteConfig.contact.messengerUrl].filter(Boolean),
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "@id": `${siteConfig.brand.domain}/#website`,
                name: dynamicConfig.brand.name,
                url: siteConfig.brand.domain,
              },
              {
                "@context": "https://schema.org",
                "@type": "LocalBusiness",
                "@id": `${siteConfig.brand.domain}/#local-business`,
                name: `${dynamicConfig.brand.name} — Văn phòng Cần Thơ`,
                url: `${siteConfig.brand.domain}/fpt-can-tho`,
                logo: `${siteConfig.brand.domain}/images/logo-gofpt-square.png`,
                image: `${siteConfig.brand.domain}/images/banners/combo-epl-official.jpg`,
                telephone: `+84${siteConfig.contact.hotlineRaw.replace(/^0/, "")}`,
                email: siteConfig.contact.supportEmail,
                priceRange: "195.000đ - 500.000đ",
                address: {
                  "@type": "PostalAddress",
                  streetAddress: "Số 10 Phan Văn Trị, Phường Ninh Kiều",
                  addressLocality: "Cần Thơ",
                  addressRegion: "Cần Thơ",
                  addressCountry: "VN",
                },
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: siteConfig.contact.geo.latitude,
                  longitude: siteConfig.contact.geo.longitude,
                },
                areaServed: [
                  { "@type": "City", name: "Thành phố Cần Thơ" },
                  { "@type": "AdministrativeArea", name: "Sóc Trăng" },
                  { "@type": "AdministrativeArea", name: "Hậu Giang" },
                  { "@type": "AdministrativeArea", name: "Đồng bằng sông Cửu Long" },
                ],
                openingHoursSpecification: {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ],
                  opens: siteConfig.contact.openingHours.opens,
                  closes: siteConfig.contact.openingHours.closes,
                },
                sameAs: [siteConfig.contact.zaloUrl, siteConfig.contact.messengerUrl].filter(Boolean),
              },
            ]),
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans antialiased text-[#2F364A] bg-[#F4F6FB] selection:bg-fpt-light selection:text-fpt-dark">
        <ConfigProvider initialConfig={dynamicConfig}>
          <LeadModalProvider>
            <TrackingLoader />
            <MetaPixel />
            <GoogleAds />
            <TrafficTracker />
            <Header />
            <main className="flex-1">
              <SiteBreadcrumbs />
              {children}
            </main>
            <Footer />
          </LeadModalProvider>
        </ConfigProvider>
      </body>
    </html>
  );
}
