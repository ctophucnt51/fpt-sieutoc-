import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/adminAuth";
import { getAllLeads } from "@/lib/leadStorage";
import { getDynamicConfig } from "@/lib/configStorage";
import { sendTelegramNotification } from "@/lib/telegram";
import {
  createProductionSenders,
  deliverOutboxEvent,
  getOutboxStats,
  listOutboxEntries,
  processDueOutbox,
  reconcileMissingOutbox,
} from "@/lib/notificationOutbox";

export async function GET(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json({ success: false, message: "Chưa xác thực quyền quản trị." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status");
  let entries = listOutboxEntries();
  if (statusFilter && statusFilter !== "all") {
    entries = entries.filter((item) => item.status === statusFilter);
  }
  // Redact phone digits in admin outbox summary? Wait: Admin is authenticated (same as GET /api/admin/leads).
  return NextResponse.json({
    success: true,
    stats: getOutboxStats(),
    entries,
  });
}

export async function POST(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json({ success: false, message: "Chưa xác thực quyền quản trị." }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => ({}));
    const action = body?.action || "drain";
    const defaultChannel = getDynamicConfig().telegram?.notifyLeadsDirectly ? "telegram" : "worker";
    const senders = createProductionSenders(sendTelegramNotification);

    if (action === "reconcile") {
      const res = reconcileMissingOutbox(getAllLeads(), defaultChannel);
      return NextResponse.json({ success: true, ...res, stats: getOutboxStats() });
    }

    if (action === "retry" && typeof body?.eventId === "string" && body.eventId.trim()) {
      reconcileMissingOutbox(getAllLeads(), defaultChannel);
      const res = await deliverOutboxEvent(body.eventId.trim(), senders, { force: true });
      return NextResponse.json({ success: true, result: res, stats: getOutboxStats() });
    }

    if (action === "drain") {
      reconcileMissingOutbox(getAllLeads(), defaultChannel);
      const limit = Math.min(Math.max(Number(body?.limit) || 10, 1), 50);
      const summary = await processDueOutbox(senders, limit);
      return NextResponse.json({ success: true, summary, stats: getOutboxStats() });
    }

    return NextResponse.json({ success: false, message: "Hành động không hợp lệ." }, { status: 400 });
  } catch (err) {
    console.error("Outbox API error:", err);
    return NextResponse.json({ success: false, message: "Lỗi xử lý hàng đợi thông báo." }, { status: 500 });
  }
}
