import { NextRequest, NextResponse } from "next/server";
import { appendGoogleAdsEvent } from "@/lib/googleAdsStorage";
import { getAllLeads } from "@/lib/leadStorage";
import { sendHeldConversionTelegramAlert } from "@/lib/telegram";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const eventType = body.eventType;
    if (eventType !== "form_submit" && eventType !== "test") {
      return NextResponse.json({ success: true, ignored: "form_submit_only" });
    }
    if (eventType === "form_submit") {
      if (typeof body.leadId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_-]{2,79}$/.test(body.leadId)) {
        return NextResponse.json({ success: false }, { status: 400 });
      }
      if (!getAllLeads().some(row => row.id === body.leadId)) {
        return NextResponse.json({ success: false }, { status: 400 });
      }
    }

    if (!body.sendTo || typeof body.sendTo !== "string") {
      return NextResponse.json({ success: false, message: "Missing sendTo" }, { status: 400 });
    }

    const isIncognito = Boolean(body.isIncognito);
    const status =
      body.status === "held_incognito" || isIncognito ? "held_incognito" : "sent";

    const record = await appendGoogleAdsEvent({
      eventType,
      sendTo: String(body.sendTo).slice(0, 120),
      conversionLabel: body.conversionLabel ? String(body.conversionLabel).slice(0, 120) : undefined,
      leadId: body.leadId ? String(body.leadId).slice(0, 80) : undefined,
      packageName: body.packageName ? String(body.packageName).slice(0, 160) : undefined,
      value: Number(body.value) || 1,
      currency: "VND",
      gclid: body.gclid ? String(body.gclid).slice(0, 200) : undefined,
      utm_source: body.utm_source ? String(body.utm_source).slice(0, 100) : undefined,
      utm_campaign: body.utm_campaign ? String(body.utm_campaign).slice(0, 160) : undefined,
      utm_term: body.utm_term ? String(body.utm_term).slice(0, 160) : undefined,
      pagePath: body.pagePath ? String(body.pagePath).slice(0, 200) : "/",
      gtagReady: Boolean(body.gtagReady),
      isIncognito,
      status,
    });

    if (!record) return NextResponse.json({ success: true, ignored: "duplicate" });
    if (status === "held_incognito") {
      sendHeldConversionTelegramAlert({
        id: record.id,
        eventType: record.eventType,
        pagePath: record.pagePath || "/",
        packageName: record.packageName,
        leadId: record.leadId,
        gclid: record.gclid,
        utm_source: record.utm_source,
        utm_campaign: record.utm_campaign,
        utm_term: record.utm_term,
      }).catch((err) =>
        console.warn("Telegram held conversion alert non-fatal error:", err)
      );
    }

    return NextResponse.json({ success: true, event: record });
  } catch (error) {
    console.error("Error logging Google Ads conversion:", error);
    return NextResponse.json({ success: false, message: "Invalid payload" }, { status: 400 });
  }
}
