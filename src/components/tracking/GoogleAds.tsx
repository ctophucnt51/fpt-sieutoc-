"use client";

import { useEffect } from "react";
import { useSiteConfig } from "@/context/ConfigContext";
import { captureAttribution } from "@/lib/trackingUtils";
import { detectIncognitoMode } from "@/lib/incognitoDetector";
import { ensureTrackingLoaded } from "./TrackingLoader";

interface TrackingRuntimeConfig {
  googleAdsId: string;
  googleAdsConversionLabel: string;
  googleAdsCallConversionLabel?: string;
  googleAdsConversionValue?: number;
  enableGoogleAds: boolean;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __FPT_TRACKING_CONFIG__?: TrackingRuntimeConfig;
  }
}

function getRuntimeTrackingConfig(): TrackingRuntimeConfig | null {
  if (typeof window === "undefined") return null;
  return window.__FPT_TRACKING_CONFIG__ || null;
}

function logConversionToAdmin(payload: {
  eventType: "form_submit" | "hotline_click" | "zalo_click" | "test";
  sendTo: string;
  conversionLabel?: string;
  leadId?: string;
  packageName?: string;
  value: number;
  gtagReady: boolean;
  isIncognito?: boolean;
  status?: "sent" | "held_incognito";
}) {
  if (typeof window === "undefined") return;
  try {
    const attribution = captureAttribution();
    fetch("/api/tracking/google-ads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        ...payload,
        currency: "VND",
        gclid: attribution.gclid || undefined,
        utm_source: attribution.utm_source || undefined,
        utm_campaign: attribution.utm_campaign || undefined,
        utm_term: attribution.utm_term || undefined,
        pagePath: window.location.pathname,
      }),
    }).catch(() => {});
  } catch {
    // Non-blocking
  }
}

/**
 * Fire Google Ads Conversion event safely (supports Form, Hotline/Zalo & Test)
 */
export function trackGoogleConversion(params?: {
  eventType?: "form_submit" | "hotline_click" | "zalo_click" | "test";
  conversionLabel?: string;
  transactionId?: string;
  value?: number;
  packageName?: string;
  forceTest?: boolean;
}) {
  if (typeof window === "undefined") return false;

  const cfg = getRuntimeTrackingConfig();
  if (!cfg) return false;

  const {
    googleAdsId,
    googleAdsConversionLabel,
    googleAdsCallConversionLabel,
    googleAdsConversionValue,
    enableGoogleAds,
  } = cfg;

  if ((!enableGoogleAds && !params?.forceTest) || !googleAdsId) {
    return false;
  }

  // Ensure tracking scripts are loaded when a conversion event occurs
  ensureTrackingLoaded();

  const eventType = params?.eventType || "form_submit";

  // Allow form_submit, zalo_click, hotline_click, or admin forceTest
  if (
    eventType !== "form_submit" &&
    eventType !== "zalo_click" &&
    eventType !== "hotline_click" &&
    !(eventType === "test" && params?.forceTest)
  ) {
    return false;
  }

  if (eventType === "form_submit" && !params?.transactionId) return false;

  // Suppress conversion firing for blocked IPs/devices according to active fraud policy
  if (!params?.forceTest && typeof window !== "undefined") {
    const fb = (window as any).__fptFraudBlock;
    if (fb?.blocked) {
      if (eventType === "form_submit" && fb.policy?.blockForm) return false;
      if (eventType === "zalo_click" && fb.policy?.blockZalo) return false;
      if (eventType === "hotline_click" && fb.policy?.blockCall) return false;
    }
  }

  const defaultLabel =
    eventType === "zalo_click" || eventType === "hotline_click"
      ? googleAdsCallConversionLabel || googleAdsConversionLabel || ""
      : googleAdsConversionLabel || "";
  const label = params?.conversionLabel || defaultLabel;

  const value = params?.value ?? (googleAdsConversionValue || 1);
  const transactionId = params?.transactionId || `lead_${Date.now()}`;
  const sendTo = label ? (label.includes("/") ? label : `${googleAdsId}/${label}`) : googleAdsId;

  // Option A: Hold conversion signal when visitor is in Incognito/Private mode so Admin can review & confirm later
  if (!params?.forceTest && typeof window !== "undefined" && window.__fptIsIncognito === true) {
    logConversionToAdmin({
      eventType,
      sendTo,
      conversionLabel: label || undefined,
      leadId: params?.transactionId,
      packageName: params?.packageName,
      value,
      gtagReady: false,
      isIncognito: true,
      status: "held_incognito",
    });
    return false;
  }

  const gtagReady = typeof window.gtag === "function";

  if (label && gtagReady && window.gtag) {
    window.gtag("event", "conversion", {
      send_to: sendTo,
      value,
      currency: "VND",
      transaction_id: transactionId,
    });
  }

  // Push standard event to GTM dataLayer (hoạt động song song với GTM-N4VB2HJ6)
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventType === "test" ? "fpt_test_conversion" : "fpt_lead_conversion",
    conversion_type: eventType,
    send_to: sendTo,
    package_name: params?.packageName || "Đăng ký lắp mạng FPT",
    lead_id: transactionId,
    value,
    currency: "VND",
  });

  if (eventType === "form_submit" && gtagReady && window.gtag) {
    window.gtag("event", "generate_lead", {
      transaction_id: transactionId,
      event_category: "form",
      event_label: params?.packageName || "Đăng ký lắp mạng FPT",
      value,
      currency: "VND",
    });
  }

  // Record conversion signal for Admin Conversion Analytics
  logConversionToAdmin({
    eventType,
    sendTo,
    conversionLabel: label || undefined,
    leadId: params?.transactionId,
    packageName: params?.packageName,
    value,
    gtagReady,
  });

  return true;
}

/**
 * Dedicated Google Tracker Helper
 */
export const googleTracker = {
  formConversion: (packageName?: string, leadId?: string, label?: string) =>
    trackGoogleConversion({
      eventType: "form_submit",
      packageName,
      transactionId: leadId,
      conversionLabel: label,
    }),

  callConversion: (_channel: "hotline" | "zalo", _label?: string) => false,

  testConversion: (overrideConfig?: Partial<TrackingRuntimeConfig>) => {
    if (typeof window !== "undefined" && overrideConfig) {
      window.__FPT_TRACKING_CONFIG__ = {
        ...(window.__FPT_TRACKING_CONFIG__ || {
          googleAdsId: "",
          googleAdsConversionLabel: "",
          enableGoogleAds: true,
        }),
        ...overrideConfig,
      };
    }
    return trackGoogleConversion({
      eventType: "test",
      packageName: "Kiểm tra kết nối Google Ads từ Admin",
      transactionId: `test_${Date.now()}`,
      forceTest: true,
    });
  },
};

/**
 * Google Ads Tag Component (Reads live Admin Config)
 */
export default function GoogleAds() {
  const siteConfig = useSiteConfig();
  const {
    googleAdsId,
    googleAdsConversionLabel,
    googleAdsCallConversionLabel,
    googleAdsConversionValue,
    enableGoogleAds,
  } = siteConfig.tracking;

  useEffect(() => {
    if (typeof window !== "undefined") {
      detectIncognitoMode().catch(() => {});
      window.__FPT_TRACKING_CONFIG__ = {
        googleAdsId: googleAdsId || "",
        googleAdsConversionLabel: googleAdsConversionLabel || "",
        googleAdsCallConversionLabel: googleAdsCallConversionLabel || "",
        googleAdsConversionValue: googleAdsConversionValue ?? 1,
        enableGoogleAds: Boolean(enableGoogleAds),
      };
    }
  }, [
    googleAdsId,
    googleAdsConversionLabel,
    googleAdsCallConversionLabel,
    googleAdsConversionValue,
    enableGoogleAds,
  ]);

  if (!enableGoogleAds || !googleAdsId || googleAdsId.includes("YOUR_")) {
    return null;
  }

  return null;
}
