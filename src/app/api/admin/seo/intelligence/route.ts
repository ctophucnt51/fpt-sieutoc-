import { validMeta } from "@/lib/seoPages";
import { revalidatePath } from "next/cache";
import { syncGoogleSitemap } from "@/lib/seoIndexing";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/adminAuth";
import {
  getFullSeoIntelligenceState,
  runSeoMasterCycle,
  runSeoMasterCycleAsync,
  runKeywordResearchNow,
  runInternalLinkAuditAndFix,
  notifySearchEnginesOnPublish,
  decideSeoApproval,
  rollbackSeoChange,
  dispatchTelegramSeoSummary,
} from "@/lib/seoOrchestrator";
import {
  readMemoryFile,
  writeMemoryFile,
  SeoKeywordMapItem,
  SeoTaskItem,
  SeoApprovalItem,
  FptProductKnowledge,
} from "@/lib/seoMemory";
import { inspectSeoInventory } from "@/lib/seoTechnical";
import { runAutoIndexSyncBatch } from "@/lib/seoIndexScheduler";
import {
  decideRecoveryProposal,
  markManualIndexRequested,
  refreshRecoveryProposals,
} from "@/lib/seoRecovery";
import { recordGrowthSnapshotIfDue } from "@/lib/seoGrowth";
import { runLoggedSeoJob, SeoRunBusyError } from "@/lib/seoRun";
import { runQaSafetyCheck } from "@/lib/seoAuditor";
import { runPageSpeedCheck } from "@/lib/pageSpeedClient";
import { fetchGa4OrganicSummary } from "@/lib/ga4Client";
import { getSeoConfig, saveSeoConfig } from "@/lib/seoStorage";
import { generateSeoArticleDraft, pickThumbnail } from "@/lib/seoAiEngine";
import {
  discardRejectedAiDraft,
  promoteRejectedDraftToApproval,
  saveEditedRejectedDraft,
  saveRejectedAiDraft,
} from "@/lib/seoDraftRecovery";
import { generateArticleCoverImage } from "@/lib/seoImageGenerator";
import { syncFptVnImagePool } from "@/lib/fptImageFetcher";
import { getAllArticles, findSimilarArticle } from "@/lib/articleStorage";
import { isTechnicalGscQuery } from "@/lib/gscQueryClassifier";

export async function GET(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json(
      { success: false, message: "Chưa xác thực quyền quản trị." },
      { status: 401 }
    );
  }

  // Ensure initial sync of inventory/baseline/fptKnowledge if empty
  if (readMemoryFile("inventory.json", []).length === 0) {
    runSeoMasterCycle();
  }

  return NextResponse.json({
    success: true,
    intelligence: getFullSeoIntelligenceState(),
  });
}

export async function POST(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return NextResponse.json(
      { success: false, message: "Chưa xác thực quyền quản trị." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { action } = body;

    if (action === "run_orchestrator") {
      const result = await runLoggedSeoJob("manual", () => runSeoMasterCycleAsync({ collectLive: true, runAi: true }));
      return NextResponse.json({
        success: true,
        message: result.summary,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "add_keyword_map") {
      const keyword = String(body.keyword || "").trim();
      const targetUrl = String(body.targetUrl || "/").trim();
      const intent = (body.intent || "local") as "transactional" | "local" | "informational";
      const priority = (body.priority || "P1") as "P0" | "P1" | "P2";

      if (!keyword) {
        return NextResponse.json({ success: false, message: "Vui lòng nhập từ khóa." }, { status: 400 });
      }

      const list = readMemoryFile<SeoKeywordMapItem[]>("keywords.json", []);
      if (list.some((k) => k.keyword.toLowerCase() === keyword.toLowerCase())) {
        return NextResponse.json(
          { success: false, message: "Từ khóa này đã có trong Keyword Mapping." },
          { status: 400 }
        );
      }

      list.unshift({
        id: `kw_${Date.now()}`,
        keyword,
        targetUrl,
        intent,
        priority,
        currentPosition: null,
      });
      writeMemoryFile("keywords.json", list);
      return NextResponse.json({
        success: true,
        message: `Đã thêm từ khóa "${keyword}" → ${targetUrl}`,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "delete_keyword_map") {
      const id = String(body.id || "");
      const list = readMemoryFile<SeoKeywordMapItem[]>("keywords.json", []);
      writeMemoryFile("keywords.json", list.filter((k) => k.id !== id));
      return NextResponse.json({
        success: true,
        message: "Đã xóa từ khóa khỏi Mapping.",
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "propose_meta_approval") {
      const route = String(body.route || "/").trim();
      const title = String(body.title || "").trim();
      const description = String(body.description || "").trim();
      const keywords = String(body.keywords || "").trim();

      if (!validMeta(route, { route, title, description })) {
        return NextResponse.json({ success: false, message: "Chọn trang SEO được hỗ trợ, tiêu đề 25–75 ký tự và mô tả 80–175 ký tự phù hợp chính sách." }, { status: 400 });
      }
      const qa = runQaSafetyCheck({ title, description });
      const approvals = readMemoryFile<SeoApprovalItem[]>("approvals.json", []);
      approvals.unshift({
        id: `apr_${Date.now()}`,
        type: "meta_override",
        target: route,
        proposedBy: "Onpage Optimization Agent",
        summary: `Cập nhật Meta Title/Description cho ${route}`,
        beforeSnapshot: null,
        afterProposal: { route, title, description, keywords },
        qaPassed: qa.passed,
        qaNotes: qa.passed ? "Đạt chuẩn Google Ads & NAP" : qa.violations.join(" "),
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      writeMemoryFile("approvals.json", approvals.slice(0, 100));

      return NextResponse.json({
        success: true,
        message: qa.passed
          ? "Đã gửi đề xuất vào Approval Center (QA Google Ads: Đạt)."
          : "Đã gửi vào Approval Center (Cảnh báo QA không đạt).",
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "decide_approval") {
      const res = decideSeoApproval(String(body.id || ""), body.decision);
      if (res.updatedRoute) {
        if (res.updatedRoute.startsWith("/")) revalidatePath(res.updatedRoute);
        if (res.updatedRoute.startsWith("/tin-tuc/")) revalidatePath("/tin-tuc");
        await notifySearchEnginesOnPublish([res.updatedRoute]).catch(error =>
          console.error("SEO publication notification error:", error)
        );
      }
      return NextResponse.json(
        {
          ...res,
          intelligence: getFullSeoIntelligenceState(),
        },
        { status: res.success ? 200 : 400 }
      );
    }

    if (action === "rollback_change") {
      const res = rollbackSeoChange(String(body.id || ""));
      return NextResponse.json(
        {
          ...res,
          intelligence: getFullSeoIntelligenceState(),
        },
        { status: res.success ? 200 : 400 }
      );
    }

    if (action === "update_task_status") {
      const id = String(body.id || "");
      const status = body.status as SeoTaskItem["status"];
      const tasks = readMemoryFile<SeoTaskItem[]>("tasks.json", []);
      const found = tasks.find((t) => t.id === id);
      if (found) {
        found.status = status;
        found.updatedAt = new Date().toISOString();
        writeMemoryFile("tasks.json", tasks);
      }
      return NextResponse.json({
        success: true,
        message: "Đã cập nhật trạng thái nhiệm vụ.",
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "send_telegram_report") {
      const ok = await dispatchTelegramSeoSummary();
      return NextResponse.json({
        success: ok,
        message: ok
          ? "Đã gửi báo cáo SEO tổng hợp về Telegram!"
          : "Không thể gửi Telegram (kiểm tra cấu hình Bot Token / Chat ID).",
      });
    }

    if (action === "check_pagespeed") {
      const url = String(body.url || "https://gofpt.vn/").trim();
      const strategy = body.strategy === "desktop" ? "desktop" : "mobile";
      const psi = await runPageSpeedCheck(url, strategy);
      return NextResponse.json({
        success: psi.performanceScore !== null,
        message:
          psi.performanceScore !== null
            ? `PageSpeed (${strategy}): Hiệu năng ${psi.performanceScore}/100, SEO ${psi.seoScore}/100 (LCP: ${psi.lcpDisplay || "-"})`
            : psi.error || "Không thể đo PageSpeed.",
        pagespeed: psi,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "sync_ga4" || action === "save_ga4_property") {
      const seo = getSeoConfig();
      const rawId = String(body.propertyId || seo.ga4PropertyId || process.env.GA4_PROPERTY_ID || "")
        .replace(/^properties\//, "")
        .trim();
      if (!rawId) {
        return NextResponse.json(
          { success: false, message: "Vui lòng nhập GA4 Property ID (dạng số, vd: 412345678)." },
          { status: 400 }
        );
      }

      seo.ga4PropertyId = rawId;
      saveSeoConfig(seo);

      const ga4 = await fetchGa4OrganicSummary({
        propertyId: rawId,
        serviceAccountEmail: seo.gscSettings?.serviceAccountEmail || "",
        privateKey: seo.gscSettings?.privateKey || "",
      });

      if (!ga4.error) {
        seo.ga4Cache = {
          propertyId: ga4.propertyId,
          sessions: ga4.sessions,
          organicSessions: ga4.organicSessions,
          conversions: ga4.conversions,
          fetchedAt: ga4.fetchedAt,
        };
        saveSeoConfig(seo);
      }

      return NextResponse.json({
        success: !ga4.error,
        message: ga4.error
          ? `Đã lưu GA4 Property ID (${rawId}), nhưng đồng bộ gặp lỗi: ${ga4.error}`
          : `Kết nối GA4 thành công (28 ngày): ${ga4.organicSessions} phiên Organic / ${ga4.sessions} tổng phiên, ${ga4.conversions} chuyển đổi.`,
        ga4,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "ai_generate_article_draft") {
      const keyword = String(body.keyword || "").trim();
      const areaName = String(body.areaName || "Cần Thơ").trim();
      const generateImage = body.generateImage !== false;
      if (!keyword) {
        return NextResponse.json({ success: false, message: "Vui lòng nhập từ khóa mục tiêu." }, { status: 400 });
      }
      if (isTechnicalGscQuery(keyword)) {
        return NextResponse.json(
          {
            success: false,
            message: "Truy vấn kỹ thuật (chứa toán tử tìm kiếm hoặc chuỗi lọc domain) không được đưa vào đề xuất viết bài AI.",
          },
          { status: 400 }
        );
      }
      const existingArticles = getAllArticles(true);
      const dup = findSimilarArticle(keyword, existingArticles);
      if (dup && body.force !== true) {
        return NextResponse.json(
          {
            success: false,
            message: `Chủ đề/từ khóa này đã có bài viết tương tự: "${dup.title}" (/tin-tuc/${dup.slug}). Vui lòng chọn từ khóa khác để tránh trùng lặp nội dung.`,
          },
          { status: 400 }
        );
      }
      const knowledge = readMemoryFile<FptProductKnowledge | null>("fpt_knowledge.json", null);
      const draftRes = await generateSeoArticleDraft({
        keyword,
        areaName,
        knowledge,
        generateImage,
        existingTitles: existingArticles.map((a) => a.title),
      });
      if (!draftRes.success || !draftRes.article) {
        if (draftRes.rejectedDraft) {
          const saved = saveRejectedAiDraft({
            title: draftRes.rejectedDraft.title,
            slug: draftRes.rejectedDraft.slug,
            excerpt: draftRes.rejectedDraft.excerpt,
            content: draftRes.rejectedDraft.content,
            category: draftRes.rejectedDraft.category,
            categoryName: draftRes.rejectedDraft.categoryName,
            thumbnail: draftRes.rejectedDraft.thumbnail,
            keyword,
            areaName,
            aiModel: draftRes.aiModel,
            existingTitles: existingArticles.map((a) => a.title),
          });
          return NextResponse.json(
            {
              success: false,
              savedToDraftRecovery: true,
              rejectedDraftId: saved.draft.id,
              deduplicated: saved.deduplicated,
              message: `Bài viết AI chưa đạt QA (${saved.draft.qaIssues.length} lỗi) và đã được lưu đầy đủ vào mục "Bản nháp cần xử lý" để Admin chỉnh sửa.`,
              intelligence: getFullSeoIntelligenceState(),
            },
            { status: 422 }
          );
        }
        return NextResponse.json(
          { success: false, message: draftRes.error || "Không thể tạo bản nháp bài viết." },
          { status: 400 }
        );
      }

      const approvals = readMemoryFile<SeoApprovalItem[]>("approvals.json", []);
      approvals.unshift({
        id: `app_art_${Date.now()}`,
        type: "article_draft",
        target: `/tin-tuc/${draftRes.article.slug}`,
        proposedBy: "Content SEO Agent",
        summary: `AI soạn bài viết mới cho từ khóa "${keyword}" (${areaName}) — Ảnh: ${draftRes.article.imageGeneratedBy || "fallback"}`,
        beforeSnapshot: null,
        afterProposal: draftRes.article,
        qaPassed: true,
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      writeMemoryFile("approvals.json", approvals);

      return NextResponse.json({
        success: true,
        message: `Đã đưa bài nháp "${draftRes.article.title}" vào Approval Center chờ duyệt!`,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "ai_generate_image") {
      const keyword = String(body.keyword || "").trim();
      const areaName = String(body.areaName || "Cần Thơ").trim();
      const title = String(body.title || "").trim();
      const excludeUrl = String(body.excludeUrl || "").trim();
      if (!keyword) {
        return NextResponse.json({ success: false, message: "Vui lòng nhập từ khóa hoặc chủ đề ảnh." }, { status: 400 });
      }
      const usedThumbnails = getAllArticles(true)
        .map((a) => a.thumbnail)
        .filter(Boolean);
      if (excludeUrl) usedThumbnails.unshift(excludeUrl);
      const fallbackThumbnail = pickThumbnail(keyword);
      const imgRes = await generateArticleCoverImage({
        keyword,
        title: title || keyword,
        areaName,
        slugHint: keyword,
        usedUrls: usedThumbnails,
        fallbackThumbnail,
      });
      return NextResponse.json({
        success: true,
        image: imgRes,
        message: imgRes.success
          ? `Đã tạo ảnh (${imgRes.generatedBy}) thành công!`
          : imgRes.error || "Sử dụng ảnh dự phòng phù hợp chủ đề.",
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "sync_fpt_images") {
      const pool = await syncFptVnImagePool(true);
      return NextResponse.json({
        success: pool.length > 0,
        count: pool.length,
        pool,
        message:
          pool.length > 0
            ? `Đã đồng bộ ${pool.length} ảnh banner & sản phẩm mới nhất từ fpt.vn!`
            : "Không lấy được ảnh mới từ fpt.vn lúc này.",
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "ai_research_keywords") {
      const res = await runKeywordResearchNow();
      return NextResponse.json(
        {
          ...res,
          intelligence: getFullSeoIntelligenceState(),
        },
        { status: res.success ? 200 : 400 }
      );
    }

    if (action === "run_internal_link_audit") {
      const autoApply = Boolean(body.autoApply);
      const res = runInternalLinkAuditAndFix(autoApply);
      return NextResponse.json({
        success: true,
        ...res,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "inspect_google_index") {
      if (typeof body.route !== "string" || !body.route.startsWith("/")) {
        return NextResponse.json({ success: false, message: "URL cần kiểm tra không hợp lệ." }, { status: 400 });
      }
      try {
        await inspectSeoInventory(body.route, 1, undefined, undefined, { source: "manual_single_inspection" });
        return NextResponse.json({ success: true, message: "Đã cập nhật trạng thái Google.", intelligence: getFullSeoIntelligenceState() });
      } catch (error) {
        return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Không thể kiểm tra URL.", intelligence: getFullSeoIntelligenceState() }, { status: 422 });
      }
    }

    if (action === "submit_google_indexing") {
      const result = await syncGoogleSitemap(true);
      return NextResponse.json({
        success: result.status === "accepted" || result.status === "current",
        message: result.message || `Google đã nhận sitemap chứa ${result.urlCount} URL.`,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "inspect_google_batch") {
      const { routes } = body;
      if (routes !== undefined && (!Array.isArray(routes) || routes.length < 1 || routes.length > 4 ||
          new Set(routes).size !== routes.length || routes.some(path => typeof path !== "string" || !path.startsWith("/")))) {
        return NextResponse.json({ success: false, message: "Chọn từ 1 đến 4 URL khác nhau trong sitemap." }, { status: 400 });
      }
      const gsc = getSeoConfig().gscSettings;
      if (process.env.SEO_INDEXING_DISABLED === "1" || !gsc?.connected || !gsc.siteUrl?.trim() ||
        !gsc.serviceAccountEmail || !gsc.privateKey) {
        return NextResponse.json({ success: false, message: "Chưa thể kiểm tra. Xem lại kết nối Search Console." }, { status: 422 });
      }
      try {
        const warnings: string[] = [];
        const count = await inspectSeoInventory(undefined, 12, warnings, routes, { source: "manual_batch_inspection" });
        return NextResponse.json({
          success: true,
          count,
          message: count ? `Đã đọc trạng thái Google cho ${count} URL. ${warnings.join(" ")}`.trim() : "Chưa có URL đến lượt kiểm tra lại.",
          intelligence: getFullSeoIntelligenceState(),
        });
      } catch (error) {
        return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Không kiểm tra được Search Console.", intelligence: getFullSeoIntelligenceState() }, { status: 422 });
      }
    }

    if (action === "save_rejected_draft" || action === "recheck_rejected_draft") {
      const id = String(body.id || "").trim();
      if (!id) {
        return NextResponse.json({ success: false, message: "Thiếu mã bản nháp." }, { status: 400 });
      }
      const res = saveEditedRejectedDraft(
        id,
        {
          title: typeof body.title === "string" ? body.title : undefined,
          slug: typeof body.slug === "string" ? body.slug : undefined,
          excerpt: typeof body.excerpt === "string" ? body.excerpt : undefined,
          content: typeof body.content === "string" ? body.content : undefined,
          keyword: typeof body.keyword === "string" ? body.keyword : undefined,
          category: body.category,
          categoryName: typeof body.categoryName === "string" ? body.categoryName : undefined,
          thumbnail: typeof body.thumbnail === "string" ? body.thumbnail : undefined,
        },
        { runQa: action === "recheck_rejected_draft" }
      );
      return NextResponse.json(
        {
          ...res,
          intelligence: getFullSeoIntelligenceState(),
        },
        { status: res.success ? 200 : 400 }
      );
    }

    if (action === "promote_rejected_draft") {
      const id = String(body.id || "").trim();
      if (!id) {
        return NextResponse.json({ success: false, message: "Thiếu mã bản nháp." }, { status: 400 });
      }
      const res = promoteRejectedDraftToApproval(id);
      return NextResponse.json(
        {
          ...res,
          intelligence: getFullSeoIntelligenceState(),
        },
        { status: res.success ? 200 : 422 }
      );
    }

    if (action === "discard_rejected_draft") {
      const id = String(body.id || "").trim();
      if (!id || body.confirmed !== true) {
        return NextResponse.json(
          { success: false, message: "Cần xác nhận trước khi loại bỏ bản nháp." },
          { status: 400 }
        );
      }
      const res = discardRejectedAiDraft(id);
      return NextResponse.json(
        {
          ...res,
          intelligence: getFullSeoIntelligenceState(),
        },
        { status: res.success ? 200 : 400 }
      );
    }

    if (action === "run_index_sync_batch") {
      const res = await runAutoIndexSyncBatch({ source: "manual" });
      try {
        recordGrowthSnapshotIfDue();
      } catch {
        // non-fatal
      }
      return NextResponse.json(
        {
          success: res.success,
          message:
            res.state.stopReason ||
            `Đã đồng bộ lô tự động: ${res.succeededCount}/${res.batchRoutes.length} URL (hôm nay ${res.state.checkedTodayCount}/${res.state.totalInSitemap}).`,
          indexSync: res.state,
          intelligence: getFullSeoIntelligenceState(),
        },
        { status: res.state.lastStatus === "busy" ? 409 : 200 }
      );
    }

    if (action === "mark_manual_index_requested") {
      if (typeof body.route !== "string" || !body.route.startsWith("/")) {
        return NextResponse.json({ success: false, message: "Route không hợp lệ." }, { status: 400 });
      }
      markManualIndexRequested(body.route, typeof body.note === "string" ? body.note : undefined);
      return NextResponse.json({
        success: true,
        message: `Đã ghi nhận yêu cầu lập chỉ mục thủ công cho ${body.route}.`,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "refresh_recovery_proposals") {
      const proposals = refreshRecoveryProposals();
      return NextResponse.json({
        success: true,
        message: `Đã phân tích ${proposals.length} bài viết chưa Index (≥ 7/14/30 ngày).`,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "decide_recovery_proposal") {
      const decision = body.decision === "approved" || body.decision === "dismissed" ? body.decision : null;
      if (typeof body.id !== "string" || !decision) {
        return NextResponse.json({ success: false, message: "Thiếu id hoặc quyết định hợp lệ." }, { status: 400 });
      }
      const res = decideRecoveryProposal(body.id, decision);
      return NextResponse.json({
        success: res.success,
        message: res.message,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    if (action === "toggle_autopilot") {
      const seo = getSeoConfig();
      const current = seo.autoPilotSettings || {
        enabled: true,
        autoApproveMeta: false,
        autoApproveArticles: false,
        autoGenerateImages: true,
        maxArticlesPerCycle: 1,
      };
      seo.autoPilotSettings = {
        ...current,
        enabled: typeof body.enabled === "boolean" ? body.enabled : current.enabled,
        autoApproveMeta: typeof body.autoApproveMeta === "boolean" ? body.autoApproveMeta : current.autoApproveMeta,
        autoApproveArticles: typeof body.autoApproveArticles === "boolean" ? body.autoApproveArticles : current.autoApproveArticles,
        autoGenerateImages: typeof body.autoGenerateImages === "boolean" ? body.autoGenerateImages : current.autoGenerateImages,
      };
      saveSeoConfig(seo);
      return NextResponse.json({
        success: true,
        message: `Đã cập nhật chế độ Auto-Pilot (${seo.autoPilotSettings.enabled ? "Bật" : "Tắt"}).`,
        intelligence: getFullSeoIntelligenceState(),
      });
    }

    return NextResponse.json({ success: false, message: "Hành động không hợp lệ." }, { status: 400 });
  } catch (err: any) {
    if (err instanceof SeoRunBusyError) return NextResponse.json({ success: false, message: err.message }, { status: 409 });
    return NextResponse.json(
      { success: false, message: err?.message || "Lỗi xử lý SEO Intelligence." },
      { status: 500 }
    );
  }
}
