import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/adminAuth";
import { DEFAULT_AUTO_BATCH_SIZE, runAutoIndexSyncBatch } from "@/lib/seoIndexScheduler";
import { recordGrowthSnapshotIfDue } from "@/lib/seoGrowth";

function safeMatch(expected: string, actual: string): boolean {
  if (!expected || !actual) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(actual, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Dedicated lightweight Google URL Inspection cron endpoint for iNET cPanel / 1Panel.
 * Does NOT trigger article drafting and does NOT send Telegram reports.
 *
 * Suggested schedule (every 30 minutes or every hour):
 *   curl -sS -X POST https://gofpt.vn/api/cron/seo-index-sync -H "Authorization: Bearer <CRON_SECRET>"
 */
async function handleIndexSync(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET || "";
  const authHeader = request.headers.get("authorization") || "";
  const bearer = authHeader.replace(/^Bearer\s+/i, "").trim();
  const querySecret = (request.nextUrl.searchParams.get("secret") || "").trim();

  const isCronAuthorized = Boolean(
    cronSecret && (safeMatch(cronSecret, bearer) || safeMatch(cronSecret, querySecret))
  );
  const isAdminAuthorized = verifyAdminAuth(request);

  if (!isCronAuthorized && !isAdminAuthorized) {
    return NextResponse.json(
      { success: false, message: "Không có quyền chạy SEO Index Sync." },
      { status: 401 }
    );
  }

  const rawBatch = Number(request.nextUrl.searchParams.get("batchSize") || DEFAULT_AUTO_BATCH_SIZE);
  const batchSize = Number.isFinite(rawBatch) ? Math.max(1, Math.min(12, Math.floor(rawBatch))) : DEFAULT_AUTO_BATCH_SIZE;

  const result = await runAutoIndexSyncBatch({
    source: "cron",
    batchSize,
    onBatchComplete: () => {
      try {
        recordGrowthSnapshotIfDue();
      } catch {
        // non-fatal snapshot error
      }
    },
  });

  const status =
    result.state.lastStatus === "busy" ? 409
      : result.state.lastStatus === "stopped_rate_limit" ? 429
      : result.success ? 200 : 422;

  return NextResponse.json(result, { status });
}

export async function GET(request: NextRequest) {
  return handleIndexSync(request);
}

export async function POST(request: NextRequest) {
  return handleIndexSync(request);
}
