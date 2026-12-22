import { NextRequest, NextResponse } from "next/server";
import { LeadPayload, ApiResponse } from "@/lib/types";
import { saveLead } from "@/lib/leadStorage";
import { checkCrossProcessRateLimit } from "@/lib/rateLimit";
import {
  createProductionSenders,
  deliverOutboxEvent,
  enqueueNotification,
} from "@/lib/notificationOutbox";
import { extractClientIp, getClientBlockStatus } from "@/lib/trafficStorage";
import { sendMetaConversionsApiEvent } from "@/lib/metaCapi";
import { sendTelegramNotification } from "@/lib/telegram";
import { getDynamicConfig } from "@/lib/configStorage";
import crypto from "crypto";

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    // 1. Extract client IP, Visitor ID & User Agent
    const clientIp = extractClientIp(request.headers);
    const visitorId = (request.headers.get("x-fpt-visitor-id") || "").trim();
    const userAgent = request.headers.get("user-agent") || "unknown";

    // 1b. Block fake conversions from blocked IPs/devices without breaking page load (Google Ads safe)
    const blockStatus = getClientBlockStatus(clientIp, visitorId);
    if (blockStatus.blocked && blockStatus.policy.blockForm) {
      return NextResponse.json(
        {
          success: false,
          blocked: true,
          message:
            "Hệ thống phát hiện bạn truy cập lặp lại nhiều lần (spam) nên đã chặn thao tác gửi đăng ký từ thiết bị/mạng này.",
        } as any,
        { status: 403 }
      );
    }

    // 2. Enforce Cross-Process Rate Limiting (shared across Passenger workers)
    const rate = await checkCrossProcessRateLimit(clientIp);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn. Vui lòng thử lại sau 10 phút hoặc gọi trực tiếp Hotline.",
        },
        {
          status: 429,
          headers: rate.retryAfterSeconds ? { "Retry-After": String(rate.retryAfterSeconds) } : undefined,
        }
      );
    }

    // 3. Parse JSON body
    const body: LeadPayload = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || (body.eventId !== undefined &&
        (typeof body.eventId !== "string" || !/^lead_[a-zA-Z0-9_-]{8,96}$/.test(body.eventId)))) {
      return NextResponse.json({ success: false, message: "Yêu cầu không hợp lệ." }, { status: 400 });
    }

    // 4. Ensure an eventId is assigned for Pixel / CAPI deduplication
    const eventId = body.eventId || `lead_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
    body.eventId = eventId;

    // 5. Save lead with pinned single notification channel (survives crash before outbox enqueue)
    const pinnedChannel: "worker" | "telegram" = getDynamicConfig().telegram?.notifyLeadsDirectly
      ? "telegram"
      : "worker";
    const result = await saveLead(body, clientIp, userAgent, { notificationChannel: pinnedChannel });

    if (result.writeFailed) {
      return NextResponse.json({ success: false, message: result.message, eventId, fallbackAllowed: false }, { status: 503 });
    }
    if (!result.success || !result.leadRecord?.id) {
      return NextResponse.json(
        {
          success: false,
          message: result.message,
        },
        { status: result.isDuplicate ? 409 : 400 }
      );
    }

    // 6. Enqueue durable notification outbox & dispatch single pinned channel + optional Meta CAPI
    let outboxStatus: "pending" | "enqueued_failed" | "replayed" = "replayed";
    if (!result.replayed) {
      // Create-only atomic outbox receipt keyed by sha256(eventId)
      try {
        enqueueNotification(result.leadRecord, pinnedChannel);
        outboxStatus = "pending";
        const senders = createProductionSenders(sendTelegramNotification);
        deliverOutboxEvent(eventId, senders).catch((err) =>
          console.warn("Outbox initial delivery deferred:", (err as Error)?.message)
        );
      } catch (err) {
        // Lead is already durable on disk with outboxExpected=true; reconcileMissingOutbox() will recover it.
        outboxStatus = "enqueued_failed";
        console.warn("Notification outbox enqueue deferred:", (err as Error)?.message);
      }

      // Meta Conversions API (strictly disabled unless both server env vars are configured)
      sendMetaConversionsApiEvent({
        eventId,
        phone: result.leadRecord.phone,
        clientIp,
        userAgent,
        fbc: body.fbc,
        fbp: body.fbp,
        sourceUrl: body.landingPage || request.url,
        packageName: body.packageInterested,
      }).catch((err) => console.warn("CAPI dispatch non-fatal error:", (err as Error)?.name));
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      leadId: result.leadRecord.id,
      replayed: !!result.replayed,
      recovered: !!result.recovered,
      outboxStatus,
      eventId,
    });
  } catch (error) {
    console.error("API /api/leads unavailable");
    return NextResponse.json(
      {
        success: false,
        message: "Có lỗi xảy ra trong quá trình xử lý yêu cầu. Vui lòng liên hệ Hotline 0878 800 400.",
      },
      { status: 500 }
    );
  }
}
