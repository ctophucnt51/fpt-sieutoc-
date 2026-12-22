"use client";

import { useRef } from "react";
import { captureAttribution } from "./trackingUtils";
import { trackUx } from "./planUx";
import { fbTracker } from "@/components/tracking/MetaPixel";
import { googleTracker } from "@/components/tracking/GoogleAds";
import type { LeadPayload } from "./types";

const uncertain = "Chưa xác nhận được đăng ký. Vui lòng kiểm tra kết nối và thử lại.";
const duplicate = "Thông tin đăng ký đã được sử dụng. Vui lòng liên hệ để kiểm tra hồ sơ.";

type Input = Pick<LeadPayload, "fullName" | "phone" | "packageInterested" | "landingPage"> &
  { address: string; leadLocation: string };
const confirmedIds = new Set<string>();

type Receipt = { leadId: string; eventId: string };

class Rejected extends Error {}

async function post(url: string, payload: object, extraHeaders: Record<string, string> = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json", ...extraHeaders },
      redirect: "error", body: JSON.stringify(payload), signal: controller.signal,
    });
    if (response.status === 409) throw new Rejected(duplicate);
    if (response.status === 429) throw new Rejected("Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau 10 phút.");
    if (response.status === 403) throw new Rejected("Yêu cầu bị chặn. Vui lòng liên hệ để được hỗ trợ.");
    if (response.status === 400) throw new Rejected("Thông tin chưa hợp lệ. Vui lòng kiểm tra và thử lại.");
    if (response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new Error();
    return { status: response.status, body: await response.json() };
  } finally {
    clearTimeout(timer);
  }
}

async function receive(input: Input, eventId: string): Promise<Receipt> {
  let visitor = "";
  try { visitor = localStorage.getItem("fpt_visitor_uid") || ""; } catch {}
  const attribution = captureAttribution();
  const payload = { ...attribution, ...input, area: input.address, note: "", agreeConsent: true, eventId };
  const result = await post("/api/leads", payload, visitor ? { "x-fpt-visitor-id": visitor } : {});
  const { status, body } = result;
  if ((status !== 200 && status !== 201) || body?.success !== true || body.eventId !== eventId ||
      body.isDuplicate || body.duplicate || body.error || typeof body.leadId !== "string" ||
      !/^[A-Za-z0-9][A-Za-z0-9_-]{2,79}$/.test(body.leadId) ||
      /^(undefined|null|false|true|success|FPT-SUCCESS)$/i.test(body.leadId)) throw new Error();
  return { leadId: body.leadId, eventId };
}

// A broken tag or unavailable storage must not turn a saved lead into a failed submission.
function optional(action: () => void) {
  try { action(); } catch { /* best effort */ }
}

// Retain an unresolved request across reloads, without persisting form fields.
// Server-side receipt matching and the writer lock remain authoritative.
async function pendingEvent(input: string) {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const eventId = "lead_" + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  try {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
    const slot = "fpt_pending_" + Array.from(new Uint8Array(digest)).join("-");
    const old = JSON.parse(sessionStorage.getItem(slot) || "null");
    if (/^lead_[a-f0-9]{32}$/.test(old?.eventId) && old?.until > Date.now()) {
      return { input, eventId: String(old.eventId), slot };
    }
    sessionStorage.setItem(slot, JSON.stringify({ eventId, until: Date.now() + 30 * 60_000 }));
    return { input, eventId, slot };
  } catch {
    return { input, eventId, slot: "" };
  }
}

export function useLeadSubmission() {
  const busy = useRef(false);
  const pending = useRef<Awaited<ReturnType<typeof pendingEvent>>>();
  return async (input: Input) => {
    if (busy.current) return null;
    busy.current = true;
    const phone = input.phone.replace(/^\+84/, "0");
    const source = input.leadLocation;
    let receipt: Receipt;
    try {
      const fraud = (window as any).__fptFraudBlock;
      if (fraud?.blocked && fraud.policy?.blockForm) throw new Rejected("Yêu cầu bị chặn. Vui lòng liên hệ để được hỗ trợ.");
      const key = JSON.stringify([input.fullName.trim(), phone, input.address, input.packageInterested]);
      if (pending.current?.input !== key) pending.current = await pendingEvent(key);
      trackUx("form_request", source);
      receipt = await receive(input, pending.current.eventId);
    } catch (error) {
      trackUx("form_failed", source);
      throw new Error(error instanceof Rejected ? error.message : uncertain);
    } finally {
      busy.current = false;
    }
    const slot = pending.current?.slot;
    if (slot) optional(() => sessionStorage.removeItem(slot));
    pending.current = undefined;
    const { leadId, eventId } = receipt;
    optional(() => sessionStorage.setItem("fpt_lead_confirmation", JSON.stringify({
      leadId, fullName: input.fullName, phone: phone.slice(-4), packageInterested: input.packageInterested,
      area: input.address, timestamp: new Date().toLocaleTimeString("vi-VN"), confirmed: true,
    })));
    if (confirmedIds.has(leadId)) return leadId;
    confirmedIds.add(leadId);
    trackUx("form_confirmed", source);
    optional(() => window.dispatchEvent(new Event("fpt:lead-confirmed")));
    optional(() => fbTracker.lead(eventId, input.packageInterested));
    optional(() => googleTracker.formConversion(input.packageInterested, leadId));
    return leadId;
  };
}
