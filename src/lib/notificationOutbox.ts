import fs from "fs";
import path from "path";
import crypto from "crypto";
import { exclusive, writeAtomic } from "./fileTransaction";
import type { LeadRecord } from "./types";

export type NotificationChannel = "worker" | "telegram";
export type NotificationStatus = "pending" | "sent" | "failed";

export interface OutboxPayload {
  eventId: string;
  leadId: string;
  fullName: string;
  phone: string;
  address?: string;
  area?: string;
  packageInterested?: string;
  note?: string;
  landingPage?: string;
  leadLocation?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  fbclid?: string;
  gclid?: string;
  userAgent?: string;
  submittedAt: string;
}

export interface OutboxEntry {
  key: string;
  eventId: string;
  leadId: string;
  channel: NotificationChannel;
  status: NotificationStatus;
  attempts: number;
  maxAttempts: number;
  createdAt: string;
  updatedAt: string;
  nextAttemptAt: number | null;
  sentAt: string | null;
  lastHttpStatus: number | null;
  lastError: string | null;
  payload: OutboxPayload;
}

export interface DeliveryResult {
  ok: boolean;
  httpStatus?: number;
  error?: string;
}

export interface OutboxSenders {
  worker: (payload: OutboxPayload) => Promise<DeliveryResult>;
  telegram: (payload: OutboxPayload) => Promise<DeliveryResult>;
}

const MAX_ATTEMPTS = 4; // 1 initial + 3 retries
// Backoff after attempt #1 -> 60s, #2 -> 5m, #3 -> 15m, #4 -> failed
const BACKOFF_MS = [0, 60_000, 300_000, 900_000];
export const WORKER_URL = "https://form-fpt.cto-phucnt51.workers.dev/";

function getOutboxDir(): string {
  return path.join(process.cwd(), "data", "notification-outbox");
}

export function eventIdToOutboxKey(eventId: string): string {
  return crypto.createHash("sha256").update(eventId).digest("hex").slice(0, 32);
}

function entryPath(eventId: string): string {
  return path.join(getOutboxDir(), `${eventIdToOutboxKey(eventId)}.json`);
}

function readEntryFile(file: string): OutboxEntry | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!parsed?.eventId || !parsed?.leadId || !parsed?.channel) return null;
    return parsed as OutboxEntry;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

export function buildOutboxPayload(record: LeadRecord): OutboxPayload {
  if (!record.eventId) throw new Error("Missing eventId for outbox payload");
  return {
    eventId: record.eventId,
    leadId: record.id,
    fullName: record.fullName,
    phone: record.phone,
    address: record.address,
    area: record.area,
    packageInterested: record.packageInterested,
    note: record.note,
    landingPage: record.landingPage,
    leadLocation: record.leadLocation,
    utm_source: record.utm_source,
    utm_medium: record.utm_medium,
    utm_campaign: record.utm_campaign,
    utm_term: record.utm_term,
    utm_content: record.utm_content,
    fbclid: record.fbclid,
    gclid: record.gclid,
    userAgent: record.userAgent,
    submittedAt: record.createdAt,
  };
}

/**
 * Create-only atomic enqueue keyed by sha256(eventId).
 * Guarantees a single pinned channel and zero duplicate outbox items across replays/crashes.
 */
export function enqueueNotification(
  record: LeadRecord,
  channel: NotificationChannel
): { created: boolean; entry: OutboxEntry } {
  if (!record.eventId) throw new Error("Cannot enqueue notification without eventId");
  const file = entryPath(record.eventId);
  const nowIso = new Date().toISOString();
  const entry: OutboxEntry = {
    key: eventIdToOutboxKey(record.eventId),
    eventId: record.eventId,
    leadId: record.id,
    channel,
    status: "pending",
    attempts: 0,
    maxAttempts: MAX_ATTEMPTS,
    createdAt: nowIso,
    updatedAt: nowIso,
    nextAttemptAt: Date.now(),
    sentAt: null,
    lastHttpStatus: null,
    lastError: null,
    payload: buildOutboxPayload(record),
  };

  try {
    fs.mkdirSync(getOutboxDir(), { recursive: true, mode: 0o700 });
    writeAtomic(file, JSON.stringify(entry, null, 2), true);
    return { created: true, entry };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EEXIST") {
      const existing = readEntryFile(file);
      if (existing) return { created: false, entry: existing };
    }
    throw err;
  }
}

/**
 * Recover leads that were saved with outboxExpected=true right before a crash
 * prevented enqueueNotification() from completing. Never touches legacy historical leads.
 */
export function reconcileMissingOutbox(
  leads: LeadRecord[],
  defaultChannel: NotificationChannel
): { reconciled: number; eventIds: string[] } {
  const eventIds: string[] = [];
  for (const lead of leads) {
    if (!lead?.eventId || !lead.outboxExpected) continue;
    const ch: NotificationChannel = lead.notificationChannel || defaultChannel;
    const res = enqueueNotification(lead, ch);
    if (res.created) eventIds.push(lead.eventId);
  }
  return { reconciled: eventIds.length, eventIds };
}

/**
 * Deliver a single outbox item strictly on its pinned channel (never cross-channel fallback).
 * Uses a per-entry owner-verified lock so concurrent workers cannot double-send the same eventId.
 */
export async function deliverOutboxEvent(
  eventId: string,
  senders: OutboxSenders,
  options?: { force?: boolean }
): Promise<{ attempted: boolean; status: NotificationStatus | "missing" | "busy"; entry?: OutboxEntry }> {
  const file = entryPath(eventId);
  let snapshot: OutboxEntry | null = null;
  let claimed = false;

  try {
    exclusive(file, () => {
      const entry = readEntryFile(file);
      if (!entry) return;
      snapshot = entry;
      if (entry.status === "sent") return;
      if (entry.status === "failed" && !options?.force) return;
      if (entry.nextAttemptAt && Date.now() < entry.nextAttemptAt && !options?.force) return;

      // Reserve an attempt slot before releasing the lock during async network I/O.
      // Even if this process crashes during fetch, attempts is persisted and nextAttemptAt
      // pushes retries out by backoff so we avoid rapid duplicate bursts.
      const nextAttempts = entry.attempts + 1;
      const inFlight: OutboxEntry = {
        ...entry,
        attempts: nextAttempts,
        updatedAt: new Date().toISOString(),
        nextAttemptAt: Date.now() + 60_000,
        lastError: "in_flight_or_interrupted",
      };
      writeAtomic(file, JSON.stringify(inFlight, null, 2));
      snapshot = inFlight;
      claimed = true;
    });
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EEXIST") {
      return { attempted: false, status: "busy" };
    }
    throw err;
  }

  if (!snapshot) return { attempted: false, status: "missing" };
  if (!claimed) {
    const s = snapshot as OutboxEntry;
    return { attempted: false, status: s.status, entry: s };
  }

  const active = snapshot as OutboxEntry;
  let result: DeliveryResult;
  try {
    result =
      active.channel === "telegram"
        ? await senders.telegram(active.payload)
        : await senders.worker(active.payload);
  } catch (err) {
    const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
    result = { ok: false, error: msg.slice(0, 300) };
  }

  let updatedEntry: OutboxEntry = active;
  exclusive(file, () => {
    const current = readEntryFile(file) || active;
    if (current.status === "sent") {
      updatedEntry = current;
      return;
    }
    const nowIso = new Date().toISOString();
    if (result.ok) {
      updatedEntry = {
        ...current,
        status: "sent",
        sentAt: nowIso,
        updatedAt: nowIso,
        nextAttemptAt: null,
        lastHttpStatus: result.httpStatus ?? 200,
        lastError: null,
      };
    } else {
      const exhausted = current.attempts >= current.maxAttempts;
      const backoff = BACKOFF_MS[Math.min(current.attempts, BACKOFF_MS.length - 1)] || 900_000;
      updatedEntry = {
        ...current,
        status: exhausted ? "failed" : "pending",
        updatedAt: nowIso,
        nextAttemptAt: exhausted ? null : Date.now() + backoff,
        lastHttpStatus: result.httpStatus ?? null,
        lastError: (result.error || "Unknown delivery failure").slice(0, 300),
      };
    }
    writeAtomic(file, JSON.stringify(updatedEntry, null, 2));
  });

  return { attempted: true, status: updatedEntry.status, entry: updatedEntry };
}

export function listOutboxEntries(): OutboxEntry[] {
  const dir = getOutboxDir();
  if (!fs.existsSync(dir)) return [];
  const files = fs
    .readdirSync(dir)
    .filter((n) => n.endsWith(".json") && !n.endsWith(".tmp"))
    .map((n) => path.join(dir, n));
  const items: OutboxEntry[] = [];
  for (const f of files) {
    try {
      const item = readEntryFile(f);
      if (item) items.push(item);
    } catch {
      /* ignore unreadable item during listing; inspect individually */
    }
  }
  return items.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

export function getOutboxStats() {
  const items = listOutboxEntries();
  const counts = { total: items.length, pending: 0, sent: 0, failed: 0 };
  for (const item of items) {
    if (item.status === "sent") counts.sent++;
    else if (item.status === "failed") counts.failed++;
    else counts.pending++;
  }
  return counts;
}

export function getOutboxEntry(eventId: string): OutboxEntry | null {
  return readEntryFile(entryPath(eventId));
}

export async function processDueOutbox(
  senders: OutboxSenders,
  limit = 10
): Promise<{ processed: number; sent: number; pending: number; failed: number }> {
  const now = Date.now();
  const due = listOutboxEntries()
    .filter((item) => item.status === "pending" && (!item.nextAttemptAt || item.nextAttemptAt <= now))
    .slice(0, limit);
  const summary = { processed: 0, sent: 0, pending: 0, failed: 0 };
  for (const item of due) {
    const res = await deliverOutboxEvent(item.eventId, senders);
    if (!res.attempted) continue;
    summary.processed++;
    if (res.status === "sent") summary.sent++;
    else if (res.status === "failed") summary.failed++;
    else summary.pending++;
  }
  return summary;
}

export function createProductionSenders(
  sendTelegramFn: (data: {
    fullName: string;
    phone: string;
    address?: string;
    area?: string;
    packageInterested?: string;
    note?: string;
    landingPage?: string;
    leadLocation?: string;
    eventId?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmTerm?: string;
    gclid?: string;
  }) => Promise<{ success: boolean; message?: string }>
): OutboxSenders {
  return {
    worker: async (payload) => {
      const response = await fetch(WORKER_URL, {
        method: "POST",
        signal: AbortSignal.timeout(5000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: payload.eventId,
          leadId: payload.leadId,
          name: payload.fullName,
          phone: payload.phone,
          address: payload.address,
          province: "can-tho",
          area: payload.area,
          package: payload.packageInterested,
          package_interest: payload.packageInterested,
          plan: payload.packageInterested,
          service: payload.packageInterested,
          packageInterested: payload.packageInterested,
          form_location: payload.leadLocation,
          formLocation: payload.leadLocation,
          note: "",
          source: payload.utm_source || "direct",
          campaign: payload.utm_campaign,
          medium: payload.utm_medium,
          term: payload.utm_term,
          content: payload.utm_content,
          fbclid: payload.fbclid,
          gclid: payload.gclid,
          utm_source: payload.utm_source || "",
          utm_medium: payload.utm_medium || "",
          utm_campaign: payload.utm_campaign || "",
          page_url: payload.landingPage || "https://gofpt.vn",
          page_path: payload.landingPage || "/",
          submitted_at: payload.submittedAt || new Date().toISOString(),
          user_agent: payload.userAgent || "unknown",
        }),
      });
      if (!response.ok) {
        return {
          ok: false,
          httpStatus: response.status,
          error: `Worker HTTP ${response.status}`,
        };
      }
      return { ok: true, httpStatus: response.status };
    },
    telegram: async (payload) => {
      const res = await sendTelegramFn({
        fullName: payload.fullName,
        phone: payload.phone,
        address: payload.address,
        area: payload.area,
        packageInterested: payload.packageInterested,
        note: payload.note,
        landingPage: payload.landingPage,
        leadLocation: payload.leadLocation,
        eventId: payload.eventId,
        utmSource: payload.utm_source,
        utmMedium: payload.utm_medium,
        utmCampaign: payload.utm_campaign,
        utmTerm: payload.utm_term,
        gclid: payload.gclid,
      });
      return res.success
        ? { ok: true, httpStatus: 200 }
        : { ok: false, error: res.message || "Telegram dispatch failed" };
    },
  };
}
