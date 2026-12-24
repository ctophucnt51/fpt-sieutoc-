import fs from "fs";
import path from "path";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/adminAuth";
import { withWriter, writeAtomic } from "@/lib/fileTransaction";
import {
  BACKLINK_LINK_TYPES,
  BACKLINK_STATUSES,
  BACKLINK_STEPS,
  DEFAULT_MISSION_CHECKS,
  DEFAULT_MISSION_DUE_DATES,
  ENTITY_IMAGE_CHECKLIST,
  MISSION_DEFINITIONS,
  createDefaultBacklinkTrackerState,
  type BacklinkLinkType,
  type BacklinkStatus,
  type BacklinkStep,
  type BacklinkTrackerItem,
  type BacklinkTrackerState,
  type MissionId,
} from "@/config/entityKit";

const TRACKER_FILE = path.join(process.cwd(), "data", "seo-memory", "backlink-tracker.json");
const VALID_CHECKLIST_IDS = new Set(ENTITY_IMAGE_CHECKLIST.map((c) => c.id));
const VALID_MISSION_IDS = new Set<string>(MISSION_DEFINITIONS.map((m) => m.id));
const VALID_MISSION_CHECKS = new Set<string>(Object.keys(DEFAULT_MISSION_CHECKS));
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function unauthorized() {
  return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
}

function cleanStr(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function isValidUrlOrEmpty(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/")) return true;
  return /^https?:\/\/[^\s]+$/i.test(value);
}

function isValidIsoDateOrEmpty(value: string): boolean {
  if (!value) return true;
  if (!ISO_DATE_RE.test(value)) return false;
  const parsed = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

function normalizeItem(raw: Partial<BacklinkTrackerItem>): BacklinkTrackerItem {
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : `bl-${crypto.randomUUID().slice(0, 8)}`,
    step: BACKLINK_STEPS.includes(raw.step as BacklinkStep) ? (raw.step as BacklinkStep) : "Bước 1",
    platform: cleanStr(raw.platform, 120),
    linkType: BACKLINK_LINK_TYPES.includes(raw.linkType as BacklinkLinkType)
      ? (raw.linkType as BacklinkLinkType)
      : "Local Entity",
    targetUrl: cleanStr(raw.targetUrl, 300),
    anchorText: cleanStr(raw.anchorText, 160),
    liveUrl: cleanStr(raw.liveUrl, 400),
    status: BACKLINK_STATUSES.includes(raw.status as BacklinkStatus)
      ? (raw.status as BacklinkStatus)
      : "CHỜ LÀM",
    indexed: Boolean(raw.indexed),
    following: Boolean(raw.following),
    nextCheckDate:
      typeof raw.nextCheckDate === "string" && isValidIsoDateOrEmpty(raw.nextCheckDate.trim())
        ? raw.nextCheckDate.trim()
        : "",
    followNote: cleanStr(raw.followNote, 200),
    notes: cleanStr(raw.notes, 400),
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date().toISOString(),
  };
}

function readTrackerState(): BacklinkTrackerState {
  const defaults = createDefaultBacklinkTrackerState();
  if (!fs.existsSync(TRACKER_FILE)) {
    return defaults;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(TRACKER_FILE, "utf8")) as Partial<BacklinkTrackerState>;
    const dueDates: Record<MissionId, string> = { ...DEFAULT_MISSION_DUE_DATES };
    if (parsed.missionDueDates && typeof parsed.missionDueDates === "object") {
      for (const id of Object.keys(DEFAULT_MISSION_DUE_DATES) as MissionId[]) {
        const val = parsed.missionDueDates[id];
        if (typeof val === "string" && isValidIsoDateOrEmpty(val.trim()) && val.trim()) {
          dueDates[id] = val.trim();
        }
      }
    }
    const missionChecks: Record<string, boolean> = { ...DEFAULT_MISSION_CHECKS };
    if (parsed.missionChecks && typeof parsed.missionChecks === "object") {
      for (const [k, v] of Object.entries(parsed.missionChecks)) {
        if (VALID_MISSION_CHECKS.has(k) && typeof v === "boolean") {
          missionChecks[k] = v;
        }
      }
    }
    return {
      items: Array.isArray(parsed.items) ? parsed.items.map(normalizeItem) : defaults.items,
      checklist:
        parsed.checklist && typeof parsed.checklist === "object"
          ? { ...defaults.checklist, ...parsed.checklist }
          : defaults.checklist,
      missionDueDates: dueDates,
      missionChecks,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : defaults.updatedAt,
    };
  } catch {
    return defaults;
  }
}

function validateItemPayload(
  raw: Record<string, unknown>,
  existing?: BacklinkTrackerItem
): { ok: true; item: BacklinkTrackerItem } | { ok: false; error: string } {
  const step = (raw.step ?? existing?.step ?? "Bước 1") as BacklinkStep;
  const status = (raw.status ?? existing?.status ?? "CHỜ LÀM") as BacklinkStatus;
  const linkType = (raw.linkType ?? existing?.linkType ?? "Local Entity") as BacklinkLinkType;

  if (!BACKLINK_STEPS.includes(step)) {
    return { ok: false, error: "Bước không hợp lệ (chỉ chấp nhận Bước 1..Bước 5)." };
  }
  if (!BACKLINK_STATUSES.includes(status)) {
    return { ok: false, error: "Trạng thái không hợp lệ (CHỜ LÀM | ĐANG LÀM | PASS | FAIL)." };
  }
  if (!BACKLINK_LINK_TYPES.includes(linkType)) {
    return {
      ok: false,
      error: "Loại link không hợp lệ (Dofollow | Nofollow | Local Entity | Local Citation | Social Profile).",
    };
  }

  const platform = cleanStr(raw.platform ?? existing?.platform, 120);
  if (!platform) {
    return { ok: false, error: "Tên kênh / nền tảng không được để trống." };
  }

  const targetUrl = cleanStr(raw.targetUrl ?? existing?.targetUrl, 300);
  if (!targetUrl || !isValidUrlOrEmpty(targetUrl)) {
    return { ok: false, error: "URL đích không hợp lệ." };
  }

  const anchorText = cleanStr(raw.anchorText ?? existing?.anchorText, 160);
  const liveUrl = cleanStr(raw.liveUrl ?? existing?.liveUrl, 400);
  if (!isValidUrlOrEmpty(liveUrl)) {
    return { ok: false, error: "URL bài viết / hồ sơ live phải bắt đầu bằng http:// hoặc https://." };
  }

  const nextCheckDate = cleanStr(raw.nextCheckDate ?? existing?.nextCheckDate ?? "", 10);
  if (!isValidIsoDateOrEmpty(nextCheckDate)) {
    return { ok: false, error: "Ngày kiểm tra tiếp theo phải đúng định dạng YYYY-MM-DD." };
  }

  const followNote = cleanStr(raw.followNote ?? existing?.followNote ?? "", 200);
  const notes = cleanStr(raw.notes ?? existing?.notes, 400);
  const indexed = typeof raw.indexed === "boolean" ? raw.indexed : Boolean(existing?.indexed);
  const following = typeof raw.following === "boolean" ? raw.following : Boolean(existing?.following);

  return {
    ok: true,
    item: {
      id: existing?.id || `bl-${crypto.randomUUID().slice(0, 8)}`,
      step,
      platform,
      linkType,
      targetUrl,
      anchorText,
      liveUrl,
      status,
      indexed,
      following,
      nextCheckDate,
      followNote,
      notes,
      updatedAt: new Date().toISOString(),
    },
  };
}

export async function GET(request: NextRequest) {
  if (!verifyAdminAuth(request)) return unauthorized();
  const state = readTrackerState();
  return NextResponse.json({ success: true, data: state });
}

export async function POST(request: NextRequest) {
  if (!verifyAdminAuth(request)) return unauthorized();

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "JSON không hợp lệ." }, { status: 400 });
  }

  if (body.action === "toggle_checklist") {
    const id = cleanStr(body.id, 60);
    if (!VALID_CHECKLIST_IDS.has(id) || typeof body.checked !== "boolean") {
      return NextResponse.json({ success: false, message: "Mục checklist không hợp lệ." }, { status: 400 });
    }
    const nextState = await withWriter(TRACKER_FILE, () => {
      const state = readTrackerState();
      state.checklist[id] = body.checked as boolean;
      state.updatedAt = new Date().toISOString();
      writeAtomic(TRACKER_FILE, JSON.stringify(state, null, 2));
      return state;
    });
    return NextResponse.json({ success: true, data: nextState });
  }

  if (body.action === "toggle_follow") {
    const id = cleanStr(body.id, 60);
    if (!id) {
      return NextResponse.json({ success: false, message: "Thiếu ID bản ghi." }, { status: 400 });
    }
    const nextCheckDateRaw = body.nextCheckDate !== undefined ? cleanStr(body.nextCheckDate, 10) : undefined;
    if (nextCheckDateRaw !== undefined && !isValidIsoDateOrEmpty(nextCheckDateRaw)) {
      return NextResponse.json({ success: false, message: "Ngày kiểm tra phải đúng định dạng YYYY-MM-DD." }, { status: 400 });
    }
    const followNoteRaw = body.followNote !== undefined ? cleanStr(body.followNote, 200) : undefined;

    let notFound = false;
    const nextState = await withWriter(TRACKER_FILE, () => {
      const state = readTrackerState();
      const idx = state.items.findIndex((i) => i.id === id);
      if (idx === -1) {
        notFound = true;
        return null;
      }
      const cur = state.items[idx];
      state.items[idx] = {
        ...cur,
        following: typeof body.following === "boolean" ? body.following : cur.following,
        nextCheckDate: nextCheckDateRaw !== undefined ? nextCheckDateRaw : cur.nextCheckDate,
        followNote: followNoteRaw !== undefined ? followNoteRaw : cur.followNote,
        updatedAt: new Date().toISOString(),
      };
      state.updatedAt = new Date().toISOString();
      writeAtomic(TRACKER_FILE, JSON.stringify(state, null, 2));
      return state;
    });
    if (notFound || !nextState) {
      return NextResponse.json({ success: false, message: "Không tìm thấy bản ghi." }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: nextState });
  }

  if (body.action === "update_mission_due_date") {
    const missionId = cleanStr(body.missionId, 10) as MissionId;
    const dueDate = cleanStr(body.dueDate, 10);
    if (!VALID_MISSION_IDS.has(missionId) || !dueDate || !isValidIsoDateOrEmpty(dueDate)) {
      return NextResponse.json({ success: false, message: "Mã nhiệm vụ hoặc ngày hạn (YYYY-MM-DD) không hợp lệ." }, { status: 400 });
    }
    const nextState = await withWriter(TRACKER_FILE, () => {
      const state = readTrackerState();
      state.missionDueDates[missionId] = dueDate;
      state.updatedAt = new Date().toISOString();
      writeAtomic(TRACKER_FILE, JSON.stringify(state, null, 2));
      return state;
    });
    return NextResponse.json({ success: true, data: nextState });
  }

  if (body.action === "toggle_mission_check") {
    const checkId = cleanStr(body.checkId, 60);
    if (!VALID_MISSION_CHECKS.has(checkId) || typeof body.checked !== "boolean") {
      return NextResponse.json({ success: false, message: "Điều kiện xác nhận nhiệm vụ không hợp lệ." }, { status: 400 });
    }
    const nextState = await withWriter(TRACKER_FILE, () => {
      const state = readTrackerState();
      state.missionChecks[checkId] = body.checked as boolean;
      state.updatedAt = new Date().toISOString();
      writeAtomic(TRACKER_FILE, JSON.stringify(state, null, 2));
      return state;
    });
    return NextResponse.json({ success: true, data: nextState });
  }

  const validated = validateItemPayload(body);
  if (!validated.ok) {
    return NextResponse.json({ success: false, message: validated.error }, { status: 400 });
  }

  const nextState = await withWriter(TRACKER_FILE, () => {
    const state = readTrackerState();
    if (state.items.length >= 500) {
      throw new Error("LIMIT_EXCEEDED");
    }
    state.items.unshift(validated.item);
    state.updatedAt = new Date().toISOString();
    writeAtomic(TRACKER_FILE, JSON.stringify(state, null, 2));
    return state;
  }).catch((err: Error) => {
    if (err.message === "LIMIT_EXCEEDED") return null;
    throw err;
  });

  if (!nextState) {
    return NextResponse.json({ success: false, message: "Đã đạt giới hạn 500 bản ghi." }, { status: 400 });
  }
  return NextResponse.json({ success: true, data: nextState, item: validated.item }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  if (!verifyAdminAuth(request)) return unauthorized();

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "JSON không hợp lệ." }, { status: 400 });
  }

  const id = cleanStr(body.id, 60);
  if (!id) {
    return NextResponse.json({ success: false, message: "Thiếu ID bản ghi." }, { status: 400 });
  }

  let errorMsg: string | null = null;
  const nextState = await withWriter(TRACKER_FILE, () => {
    const state = readTrackerState();
    const idx = state.items.findIndex((i) => i.id === id);
    if (idx === -1) {
      errorMsg = "Không tìm thấy bản ghi cần cập nhật.";
      return null;
    }
    const validated = validateItemPayload(body, state.items[idx]);
    if (!validated.ok) {
      errorMsg = validated.error;
      return null;
    }
    state.items[idx] = validated.item;
    state.updatedAt = new Date().toISOString();
    writeAtomic(TRACKER_FILE, JSON.stringify(state, null, 2));
    return state;
  });

  if (!nextState) {
    return NextResponse.json({ success: false, message: errorMsg || "Cập nhật thất bại." }, { status: 400 });
  }
  return NextResponse.json({ success: true, data: nextState });
}

export async function DELETE(request: NextRequest) {
  if (!verifyAdminAuth(request)) return unauthorized();

  let id = cleanStr(request.nextUrl.searchParams.get("id"), 60);
  if (!id) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      id = cleanStr(body.id, 60);
    } catch {
      // ignore
    }
  }
  if (!id) {
    return NextResponse.json({ success: false, message: "Thiếu ID bản ghi cần xóa." }, { status: 400 });
  }

  const nextState = await withWriter(TRACKER_FILE, () => {
    const state = readTrackerState();
    const before = state.items.length;
    state.items = state.items.filter((i) => i.id !== id);
    if (state.items.length === before) return null;
    state.updatedAt = new Date().toISOString();
    writeAtomic(TRACKER_FILE, JSON.stringify(state, null, 2));
    return state;
  });

  if (!nextState) {
    return NextResponse.json({ success: false, message: "Không tìm thấy bản ghi để xóa." }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: nextState });
}
