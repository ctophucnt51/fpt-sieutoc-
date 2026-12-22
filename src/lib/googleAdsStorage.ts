import { exclusive, withWriter, writeAtomic } from "./fileTransaction";
import fs from "fs";
import path from "path";

export interface GoogleAdsConversionEvent {
  id: string;
  timestamp: string;
  eventType: "form_submit" | "hotline_click" | "zalo_click" | "test";
  sendTo: string;
  conversionLabel?: string;
  leadId?: string;
  packageName?: string;
  value: number;
  currency: string;
  gclid?: string;
  utm_source?: string;
  utm_campaign?: string;
  utm_term?: string;
  pagePath?: string;
  gtagReady: boolean;
  isIncognito?: boolean;
  status?: "sent" | "held_incognito" | "confirmed";
  confirmedAt?: string;
}

const PERSISTENT_DIR = path.join(process.cwd(), "data");
const EVENTS_FILE = path.join(PERSISTENT_DIR, "google-ads-conversions.json");
const MAX_EVENTS = 300;

function ensureEventsFile(): void {
  if (!fs.existsSync(PERSISTENT_DIR)) {
    fs.mkdirSync(PERSISTENT_DIR, { recursive: true });
  }
  if (!fs.existsSync(EVENTS_FILE)) {
    try { writeAtomic(EVENTS_FILE, "[]", true); }
    catch (e) { if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e; }
  }
}

export function getGoogleAdsEvents(): GoogleAdsConversionEvent[] {
  ensureEventsFile();
  const events = JSON.parse(fs.readFileSync(EVENTS_FILE, "utf8"));
  if (!Array.isArray(events)) throw new Error("Invalid Ads store");
  return events;
}

export function appendGoogleAdsEvent(
  event: Omit<GoogleAdsConversionEvent, "id" | "timestamp">
) {
  return withWriter(EVENTS_FILE, () => {
    ensureEventsFile();
    const current = getGoogleAdsEvents();
    if (event.eventType === "form_submit" &&
        current.some(e => e.eventType === event.eventType && e.leadId === event.leadId)) return null;
    const record: GoogleAdsConversionEvent = {
      ...event,
      id: `gads_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
    };

    const next = [record, ...current].slice(0, MAX_EVENTS);
    writeAtomic(EVENTS_FILE, JSON.stringify(next, null, 2));
    return record;
  });
}

export function confirmGoogleAdsEvent(id: string): GoogleAdsConversionEvent | null {
  return exclusive(EVENTS_FILE, () => confirmLocked(id));
}

function confirmLocked(id: string) {
  const current = getGoogleAdsEvents();
  const idx = current.findIndex((e) => e.id === id);
  if (idx === -1) return null;

  const updated: GoogleAdsConversionEvent = {
    ...current[idx],
    status: "confirmed",
    confirmedAt: new Date().toISOString(),
  };
  current[idx] = updated;
  writeAtomic(EVENTS_FILE, JSON.stringify(current, null, 2));
  return updated;
}

export function clearGoogleAdsEvents(): void {
  exclusive(EVENTS_FILE, () => writeAtomic(EVENTS_FILE, "[]"));
}
