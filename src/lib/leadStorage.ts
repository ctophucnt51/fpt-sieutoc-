import fs from "fs";
import path from "path";
import { exclusive, withWriter, writeAtomic } from "./fileTransaction";
import crypto from "crypto";
import { LeadPayload, LeadRecord } from "./types";

const PERSISTENT_DIR = path.join(process.cwd(), "data");
const SEED_DIR = path.join(process.cwd(), "src", "data");
const LEADS_FILE = path.join(PERSISTENT_DIR, "leads.json");
const SEED_LEADS_FILE = path.join(SEED_DIR, "leads.json");

// In-memory rate limiting map: ip -> timestamps[]
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

// Vietnam Phone Number Validation Regex
// Matches 10-digit VN mobile numbers starting with 03, 05, 07, 08, 09 or +84
export function isValidVietnamPhone(phone: string): boolean {
  const sanitized = phone.replace(/\s+/g, "").replace(/[-.]/g, "");
  const vnPhoneRegex = /^(0|\+84)(3[2-9]|5[689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7}$/;
  return vnPhoneRegex.test(sanitized);
}

// Normalize phone to standard format (e.g., 0888165008)
export function normalizePhone(phone: string): string {
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("84") && cleaned.length === 11) {
    cleaned = "0" + cleaned.substring(2);
  }
  return cleaned;
}

// Only the persistent store is writable. Never mirror customer data into Git.
const INBOX = path.join(PERSISTENT_DIR, "lead-inbox");

function ensureLeadsFile() {
  if (fs.existsSync(LEADS_FILE)) return;
  fs.mkdirSync(PERSISTENT_DIR, { recursive: true });
  const seed = fs.existsSync(SEED_LEADS_FILE) ? fs.readFileSync(SEED_LEADS_FILE, "utf8") : "[]";
  if (!Array.isArray(JSON.parse(seed))) throw new Error("Invalid lead seed");
  try {
    writeAtomic(LEADS_FILE, seed, true);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
  }
}

// If replacement of the main file failed, a separately committed receipt remains
// visible to Admin and to every retry. A failed read must never mean "empty".
function readStore() {
  ensureLeadsFile();
  const files = fs.existsSync(INBOX)
    ? fs.readdirSync(INBOX).filter(name => name.endsWith(".json")).map(name => path.join(INBOX, name))
    : [];
  const pending: LeadRecord[] = [];
  for (const file of files) {
    try {
      const row = JSON.parse(fs.readFileSync(file, "utf8"));
      if (!row?.id || !row.eventId || typeof row.phone !== "string") throw new Error("Invalid pending lead");
      pending.push(row);
    } catch (e) {
      // A writer may have finished promoting this row. Read the primary last.
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
  }
  const rows: LeadRecord[] = JSON.parse(fs.readFileSync(LEADS_FILE, "utf8"));
  if (!Array.isArray(rows)) throw new Error("Invalid lead store");
  for (const item of pending) {
    const old = rows.find(row => row.id === item.id || row.eventId === item.eventId);
    if (!old) rows.unshift(item);
    else if (old.id !== item.id || old.eventId !== item.eventId) throw new Error("Conflicting lead receipts");
  }
  return { rows, files };
}

export function getAllLeads() {
  return readStore().rows;
}

function saveLeadsData(leads: LeadRecord[]) {
  writeAtomic(LEADS_FILE, JSON.stringify(leads, null, 2));
}

// Run only under the writer lock. Commit before retiring receipts, so even a
// crash between these operations leaves an unambiguous replay.
function consolidate() {
  const { rows, files } = readStore();
  if (files.length) {
    saveLeadsData(rows);
    for (const file of files) fs.unlinkSync(file);
  }
  return rows;
}

export function prepareLeadSync() {
  return exclusive(LEADS_FILE, consolidate);
}

// Check if IP exceeds rate limit
export function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) || [];
  const validTimestamps = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  
  if (validTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    return false; // Rate limit exceeded
  }

  validTimestamps.push(now);
  rateLimitMap.set(ip, validTimestamps);
  return true;
}

// Extensible Webhook Dispatcher (Google Sheets / CRM / Zapier / Make)
async function dispatchExternalWebhook(record: LeadRecord): Promise<void> {
  const webhookUrl = process.env.CRM_WEBHOOK_URL || process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000); // 4s timeout

    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record),
      signal: controller.signal,
    });
    clearTimeout(timeout);
  } catch (error) {
    console.warn("External CRM Webhook notification warning:", error);
    // Non-blocking: local lead was already saved securely
  }
}

// Save a new lead record atomically
export async function saveLead(
  payload: LeadPayload,
  clientIp: string,
  userAgent: string,
  options?: { notificationChannel?: "worker" | "telegram" }
): Promise<{ success: boolean; leadRecord?: LeadRecord; message: string; isDuplicate?: boolean; replayed?: boolean; recovered?: boolean; writeFailed?: boolean }> {
  if (payload.website || typeof payload.phone !== "string" || typeof payload.fullName !== "string" ||
      typeof payload.address !== "string" || payload.address.trim().length < 4 ||
      typeof payload.packageInterested !== "string" || !payload.packageInterested.trim()) {
    return { success: false, message: "Vui lòng kiểm tra thông tin đăng ký." };
  }

  // 2. Format & Validate Phone
  const cleanedPhone = normalizePhone(payload.phone);
  if (!isValidVietnamPhone(payload.phone) || !isValidVietnamPhone(cleanedPhone)) {
    return {
      success: false,
      message: "Số điện thoại không đúng định dạng di động Việt Nam. Vui lòng kiểm tra lại (gồm 10 chữ số).",
    };
  }

  // 3. Name check
  if (!payload.fullName || payload.fullName.trim().length < 2) {
    return {
      success: false,
      message: "Vui lòng nhập họ và tên của bạn để nhân viên tiện xưng hô.",
    };
  }

  // 4. Consent check
  if (payload.agreeConsent !== true) {
    return {
      success: false,
      message: "Vui lòng tích chọn đồng ý để chuyên viên FPT liên hệ tư vấn theo quy định bảo vệ dữ liệu.",
    };
  }

  const result = await withWriter(LEADS_FILE, () => {
    const { rows: leads, files } = readStore();
    const previous = payload.eventId && leads.find(row => row.eventId === payload.eventId);
    if (previous && previous.phone === cleanedPhone && previous.fullName === payload.fullName.trim() &&
        previous.address === payload.address && previous.packageInterested === payload.packageInterested) {
      return { success: true, replayed: true, leadRecord: previous, message: "Đã tiếp nhận đăng ký." };
    }
    if (previous || leads.some(row => normalizePhone(row.phone) === cleanedPhone &&
        row.fullName === payload.fullName.trim() && row.address === payload.address &&
        row.packageInterested === payload.packageInterested && Date.parse(row.createdAt) > Date.now() - 30 * 60_000)) {
      return { success: false, isDuplicate: true, message: "Yêu cầu trùng. Vui lòng liên hệ để kiểm tra hồ sơ." };
    }

    // 6. Generate Lead Record
    const newRecord: LeadRecord = {
      ...payload,
      phone: cleanedPhone,
      fullName: payload.fullName.trim(),
      id: `FPT-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
      createdAt: new Date().toISOString(),
      clientIp,
      userAgent,
      status: "new",
      ...(options?.notificationChannel
        ? { outboxExpected: true, notificationChannel: options.notificationChannel }
        : {}),
    };

    leads.unshift(newRecord);
    let recovered = false;
    try {
      saveLeadsData(leads);
    } catch {
      // The only successful receipt is a durable local commit. Never trigger an
      // independent browser POST, even when the final state is uncertain.
      if (!newRecord.eventId) throw new Error("Missing receipt key");
      try {
        fs.mkdirSync(INBOX, { recursive: true, mode: 0o700 });
        writeAtomic(path.join(INBOX, newRecord.id + ".json"), JSON.stringify(newRecord), true);
        recovered = true;
      } catch {
        return { success: false, writeFailed: true, message: "Chưa xác nhận được đăng ký. Vui lòng thử lại." };
      }
    }
    if (!recovered) {
      for (const file of files) {
        try { fs.unlinkSync(file); } catch { /* retry under the next writer lock */ }
      }
    }
    return { success: true, recovered, leadRecord: newRecord, message: "Đã tiếp nhận đăng ký." };
  });
  if (result.success && result.leadRecord && !result.replayed) {
    dispatchExternalWebhook(result.leadRecord).catch(() => {});
  }
  return result;
}

// Update lead status or sales notes
export function updateLead(id: string, updates: Partial<Pick<LeadRecord, "status" | "salesNotes">>): LeadRecord | null {
  return exclusive(LEADS_FILE, () => updateLeadLocked(id, updates));
}

function updateLeadLocked(
  id: string,
  updates: Partial<Pick<LeadRecord, "status" | "salesNotes">>
): LeadRecord | null {
  try {
    const leads = consolidate();
    const index = leads.findIndex((l) => l.id === id);
    if (index === -1) return null;

    leads[index] = {
      ...leads[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    saveLeadsData(leads);
    return leads[index];
  } catch (err) {
    console.error("Error updating lead:", err);
    return null;
  }
}

// Delete a lead
export function deleteLead(id: string): boolean {
  return exclusive(LEADS_FILE, () => deleteLeadLocked(id));
}

function deleteLeadLocked(id: string): boolean {
  try {
    const leads = consolidate();
    const filtered = leads.filter((l) => l.id !== id);
    if (filtered.length === leads.length) return false;

    saveLeadsData(filtered);
    return true;
  } catch (err) {
    console.error("Error deleting lead:", err);
    return false;
  }
}

// Calculate dashboard KPIs and breakdowns
export function getLeadStats() {
  const leads = getAllLeads();
  const total = leads.length;

  const statusCount = {
    new: 0,
    contacted: 0,
    surveyed: 0,
    completed: 0,
    cskh: 0,
    cancelled: 0,
  };

  const packageBreakdown: Record<string, number> = {};
  const areaBreakdown: Record<string, number> = {};
  const utmBreakdown: Record<string, number> = {};

  // Today counter
  const todayStr = new Date().toISOString().slice(0, 10);
  let todayCount = 0;

  for (const lead of leads) {
    if (lead.createdAt && lead.createdAt.slice(0, 10) === todayStr) {
      todayCount++;
    }

    if (lead.status && statusCount[lead.status] !== undefined) {
      statusCount[lead.status]++;
    } else {
      statusCount.new++;
    }

    const pkg = lead.packageInterested || "Chưa rõ";
    packageBreakdown[pkg] = (packageBreakdown[pkg] || 0) + 1;

    // Group area broadly
    const areaName = lead.area || "Khác";
    const areaKey = areaName.includes("Cần Thơ")
      ? "Cần Thơ"
      : areaName.includes("Hậu Giang")
      ? "Hậu Giang"
      : areaName.includes("Sóc Trăng")
      ? "Sóc Trăng"
      : "Khu vực khác";
    areaBreakdown[areaKey] = (areaBreakdown[areaKey] || 0) + 1;

    const source = lead.utm_source || "Trực tiếp / Khác";
    utmBreakdown[source] = (utmBreakdown[source] || 0) + 1;
  }

  const conversionRate = total > 0 ? Math.round((statusCount.completed / total) * 100) : 0;

  return {
    total,
    todayCount,
    statusCount,
    conversionRate,
    packageBreakdown,
    areaBreakdown,
    utmBreakdown,
  };
}
