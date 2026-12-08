import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/adminAuth";
import { auditSeoRoutes, getSeoInventory, SEO_AUDIT_BATCH_SIZE } from "@/lib/seoTechnical";

export async function POST(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json(
      { success: false, message: "Chưa xác thực quyền quản trị." },
      { status: 401 }
    );
  }

  try {
    const origin = process.env.INTERNAL_ORIGIN || "https://gofpt.vn";
    const offset = Number(request.nextUrl.searchParams.get("offset") || 0);
    if (!Number.isSafeInteger(offset) || offset < 0) {
      return NextResponse.json({ success: false, message: "Vị trí audit không hợp lệ." }, { status: 400 });
    }
    const items = getSeoInventory();
    const results = await auditSeoRoutes(origin, items.slice(offset, offset + SEO_AUDIT_BATCH_SIZE));
    const nextOffset = offset + results.length;
    const avgScore =
      results.length > 0
        ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length)
        : 0;

    return NextResponse.json({
      success: true,
      avgScore,
      results,
      nextOffset: nextOffset < items.length ? nextOffset : null,
      total: items.length,
      auditedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("SEO Audit error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể chạy kiểm tra SEO On-Page." },
      { status: 500 }
    );
  }
}
