import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/adminAuth";
import { runSeoMasterCycleAsync, dispatchTelegramSeoSummary } from "@/lib/seoOrchestrator";
import { getSeoRunLog, runLoggedSeoJob, SeoRunBusyError } from "@/lib/seoRun";
import { checkAndIncrementApiUsage } from "@/lib/seoMemory";

/**
 * Lightweight Server Cron Endpoint for 1Panel / cPanel Cron Jobs (supports both GET & POST)
 * Trigger via:
 *   curl -X POST https://gofpt.vn/api/cron/seo-tick -H "Authorization: Bearer <CRON_SECRET>"
 *   or GET https://gofpt.vn/api/cron/seo-tick?secret=<CRON_SECRET>
 */
async function handleSeoTick(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET || "";
  const authHeader = request.headers.get("authorization") || "";
  const bearer = authHeader.replace(/^Bearer\s+/i, "").trim();
  const querySecret = (request.nextUrl.searchParams.get("secret") || "").trim();

  const isCronAuthorized = Boolean(
    cronSecret && (bearer === cronSecret || querySecret === cronSecret)
  );
  const isAdminAuthorized = verifyAdminAuth(request);

  if (!isCronAuthorized && !isAdminAuthorized) {
    return NextResponse.json(
      { success: false, message: "Không có quyền chạy SEO Cron." },
      { status: 401 }
    );
  }

  try {
    const monitorOnly = request.nextUrl.searchParams.get("mode") === "monitor";
    const previousRun = getSeoRunLog().entries.find(entry => entry.source === "cron");
    if (getSeoRunLog().running) throw new SeoRunBusyError("Một chu kỳ SEO đang chạy.");
    if (!checkAndIncrementApiUsage("cron_tick").allowed) throw new SeoCronQuotaError();
    const cycleResult = await runLoggedSeoJob("cron", () =>
      runSeoMasterCycleAsync({ collectLive: true, monitorOnly })
    );
    const repeatedWarning = previousRun?.status === "warning" && cycleResult.sourceWarnings.length > 0;
    const telegramSent = Boolean(
      (repeatedWarning || cycleResult.newTasksAdded > 0 || cycleResult.newApprovalsAdded > 0 ||
        cycleResult.autoApprovedCount > 0) && await dispatchTelegramSeoSummary(cycleResult.sourceWarnings)
    );
    return NextResponse.json({ success: true, ...cycleResult, telegramSent });
  } catch (error) {
    if (error instanceof SeoRunBusyError) {
      return NextResponse.json({ success: false, message: error.message }, { status: 409 });
    }
    if (error instanceof SeoCronQuotaError) {
      return NextResponse.json({ success: false, message: "Đã đạt giới hạn cron hôm nay." }, { status: 429 });
    }
    console.error("SEO cron error:", error);
    return NextResponse.json({ success: false, message: "Chu kỳ SEO thất bại." }, { status: 500 });
  }
}

class SeoCronQuotaError extends Error {}

export async function GET(request: NextRequest) {
  return handleSeoTick(request);
}

export async function POST(request: NextRequest) {
  return handleSeoTick(request);
}
