import type { PackageItem } from "@/config/siteConfig";

export const audience: Record<string, string> = {
  "net-sky": "Gia đình", "net-fgame": "Game thủ", "net-meta": "Làm việc & livestream",
  "combo-giga": "Giải trí tiết kiệm", "combo-sky": "Gia đình yêu bóng đá", "combo-meta": "Giải trí & tốc độ cao",
};

export function download(pkg: PackageItem) {
  return pkg.speed.match(/[\d.,]+\s*[GM]bps/i)?.[0] || pkg.speed;
}

// Only send allowlisted funnel dimensions, never contact details.
type UxEvent =
  | "plan_select" | "plan_compare" | "need_select" | "experiment_view"
  | "form_open" | "form_start" | "form_validation_error" | "form_step_two"
  | "form_request" | "form_failed" | "form_confirmed";

export function trackUx(event: UxEvent, source: string, choice?: string) {
  const variant = new URLSearchParams(window.location.search).get("ux");
  try {
    (window.dataLayer ??= []).push({ ux_variant: variant === "compact" || variant === "standard" ? variant : "default", event: "gofpt_" + event, ux_source: source, ux_choice: choice || "" });
  } catch { /* A third-party listener must never block the form. */ }
}
