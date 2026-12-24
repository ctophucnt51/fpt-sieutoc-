import { createHash } from "crypto";
import { getAllArticles, slugifyVietnamese } from "./articleStorage";
import {
  PROHIBITED_ADS_PATTERNS,
  runPrePublishContentGate,
  runQaSafetyCheck,
  type PrePublishGateResult,
} from "./seoAuditor";
import {
  readMemoryFile,
  writeMemoryFile,
  type SeoApprovalItem,
  type SeoTaskItem,
} from "./seoMemory";

export const REJECTED_DRAFTS_FILE = "rejected-drafts.json";

export type DraftQaIssueCategory =
  | "google_ads"
  | "pricing_fact"
  | "metadata"
  | "internal_link"
  | "duplicate_topic"
  | "search_intent"
  | "content_quality";

export type DraftQaSeverity = "critical" | "high" | "medium";

export interface DraftQaIssue {
  code: string;
  category: DraftQaIssueCategory;
  severity: DraftQaSeverity;
  blocking: boolean;
  message: string;
}

export type RejectedDraftStatus =
  | "needs_review"
  | "editing"
  | "qa_passed_ready"
  | "moved_to_approval"
  | "discarded";

export interface RejectedAiDraft {
  id: string;
  dedupKey: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: "tin-tuc" | "khuyen-mai" | "huong-dan";
  categoryName: string;
  thumbnail: string;
  imageGeneratedBy?: string;
  metadata: {
    keyword: string;
    areaName: string;
    isTopicalContent?: boolean;
    targetUrl?: string;
  };
  createdAt: string;
  updatedAt: string;
  lastQaCheckedAt: string;
  aiModel?: string;
  qaIssues: DraftQaIssue[];
  qaWarnings: string[];
  gateChecks?: PrePublishGateResult["checks"];
  qaPassed: boolean;
  hasBlockingPolicyViolation: boolean;
  taskId?: string;
  taskTitle?: string;
  priority: "P0" | "P1" | "P2";
  status: RejectedDraftStatus;
  retryCount: number;
  promotedApprovalId?: string;
  discardedAt?: string;
}

export interface DraftQaEvaluation {
  passed: boolean;
  hasBlockingPolicyViolation: boolean;
  issues: DraftQaIssue[];
  warnings: string[];
  gate: PrePublishGateResult;
  priority: "P0" | "P1" | "P2";
}

const UNDERPRICED_INTERNET_RE =
  /\b(?:1[0-8]\d)(?:\.000|k)\s*(?:đ|vnd|đồng)?\s*\/\s*tháng/i;
const UNDERPRICED_EPL_COMBO_RE =
  /(?:combo\s*(?:ngoại\s*hạng|epl|thể\s*thao)|ngoại\s*hạng\s*anh)[^.\n]{0,60}\b(?:1\d\d|20\d|21\d)(?:\.000|k)/i;
const OUTDATED_ADMIN_UNIT_RE =
  /\b(?:quận\s+(?:ninh\s*kiều|cái\s*răng|bình\s*thủy|ô\s*môn|thốt\s*nốt)|huyện\s+(?:phong\s*điền|cờ\s*đỏ|thới\s*lai|vĩnh\s*thạnh)|tỉnh\s+(?:sóc\s*trăng|hậu\s*giang))\b/i;
const CAMERA_GIFT_UNCONFIRMED_PKG_RE =
  /(?:(?:combo\s*(?:sky|meta)|f-?game|gói\s*meta|cả\s*3\s*gói\s*combo|tất\s*cả\s*(?:các\s*)?gói\s*(?:combo|internet)?|mọi\s*gói\s*(?:combo|internet)?)[^.\n]{0,60}tặng\s*(?:kèm\s*)?(?:1\s*)?camera|tặng\s*(?:kèm\s*)?(?:1\s*)?camera[^.\n]{0,60}(?:combo\s*(?:sky|meta)|f-?game|gói\s*meta|cả\s*3\s*gói\s*combo|tất\s*cả\s*(?:các\s*)?gói))/i;
const CAMERA_GIFT_FALSE_PREPAYMENT_RE =
  /(?:(?:trả|đóng)\s*trước\s*(?:6|12)\s*tháng[^.\n]{0,70}(?:được\s*tặng|tặng\s*(?:kèm\s*)?1?)\s*camera|(?:tặng\s*(?:kèm\s*)?1?\s*camera|camera\s*(?:fpt\s*)?(?:ai\s*)?(?:được\s*)?tặng)[^.\n]{0,70}(?:(?<!(?:không|chưa)\s+)(?:yêu\s*cầu|cần|phải)|khi)\s*(?:trả|đóng)\s*trước)/i;
const CAMERA_CLOUD_WRONG_PRICE_RE =
  /(?:cloud\s*(?:7\s*ngày)?|lưu\s*trữ\s*cloud)[^.\n]{0,45}\b(?:40|44|66|99)(?:\.000|k)\s*(?:đ|vnd)?\s*\/\s*tháng/i;

export function buildRejectedDraftDedupKey(params: {
  taskId?: string;
  keyword: string;
  slug?: string;
  title?: string;
}): string {
  if (params.taskId) return `task:${params.taskId}`;
  const normKw = slugifyVietnamese(params.keyword || "");
  const normSlug = slugifyVietnamese(params.slug || params.title || "");
  const raw = `${normKw}|${normSlug}`;
  const hash = createHash("sha1").update(raw).digest("hex").slice(0, 12);
  return `kw:${normKw.slice(0, 40)}:${hash}`;
}

/**
 * Evaluates a draft against the 6-stage Pre-Publish Content Gate plus strict non-bypassable
 * Google Ads, pricing, and factual integrity checks.
 */
export function evaluateDraftForRecovery(input: {
  title: string;
  excerpt: string;
  content: string;
  keyword: string;
  existingTitles?: string[];
  excludeSlug?: string;
}): DraftQaEvaluation {
  const existingTitles =
    input.existingTitles ??
    getAllArticles(false)
      .filter((a) => !input.excludeSlug || a.slug !== input.excludeSlug)
      .map((a) => a.title);

  const gate = runPrePublishContentGate({
    title: input.title,
    excerpt: input.excerpt,
    contentHtml: input.content,
    keyword: input.keyword,
    existingTitles,
  });

  const combined = `${input.title}\n${input.excerpt}\n${input.content}`;
  const issues: DraftQaIssue[] = [];

  // 1. Critical Google Ads & NAP compliance (cannot be bypassed)
  const safety = runQaSafetyCheck({
    title: input.title,
    description: input.excerpt,
    contentHtml: input.content,
  });
  if (!safety.googleAdsSafe) {
    for (const pattern of PROHIBITED_ADS_PATTERNS) {
      if (pattern.test(combined)) {
        issues.push({
          code: "GOOGLE_ADS_PROHIBITED",
          category: "google_ads",
          severity: "critical",
          blocking: true,
          message: `Vi phạm chính sách Google Ads (không thể bỏ qua): chứa cụm từ cấm khớp mẫu (${pattern.source}).`,
        });
      }
    }
  }
  for (const v of safety.violations) {
    if (v.includes("thông tin liên hệ cũ")) {
      issues.push({
        code: "OUTDATED_NAP_CONTACT",
        category: "pricing_fact",
        severity: "critical",
        blocking: true,
        message: `${v} (không thể bỏ qua).`,
      });
    } else if (v.includes("văn phong AI")) {
      issues.push({
        code: "AI_SLOP_STYLE",
        category: "content_quality",
        severity: "high",
        blocking: true,
        message: v,
      });
    }
  }

  // 2. Critical Pricing & Factual Accuracy checks (cannot be bypassed)
  if (UNDERPRICED_INTERNET_RE.test(combined)) {
    issues.push({
      code: "PRICING_INTERNET_BELOW_POLICY",
      category: "pricing_fact",
      severity: "critical",
      blocking: true,
      message:
        "Sai lệch giá cước (không thể bỏ qua): Internet Wi-Fi 6 thực tế từ 195.000đ/tháng (đã gồm 10% VAT).",
    });
  }
  if (UNDERPRICED_EPL_COMBO_RE.test(combined)) {
    issues.push({
      code: "PRICING_COMBO_EPL_BELOW_POLICY",
      category: "pricing_fact",
      severity: "critical",
      blocking: true,
      message:
        "Sai lệch giá cước (không thể bỏ qua): Combo Ngoại Hạng Anh thực tế từ 220.000đ/tháng (đã gồm 10% VAT).",
    });
  }
  if (OUTDATED_ADMIN_UNIT_RE.test(combined)) {
    issues.push({
      code: "OUTDATED_ADMIN_UNIT_07_2025",
      category: "pricing_fact",
      severity: "critical",
      blocking: true,
      message:
        "Thông tin địa giới hành chính sai chuẩn sau 07/2025 (không thể bỏ qua): dùng tên Phường/Xã thuộc TP. Cần Thơ thay vì Quận/Huyện/Tỉnh cũ.",
    });
  }
  if (CAMERA_GIFT_UNCONFIRMED_PKG_RE.test(combined)) {
    issues.push({
      code: "CAMERA_GIFT_UNCONFIRMED_PACKAGE",
      category: "pricing_fact",
      severity: "critical",
      blocking: true,
      message:
        "Sai chính sách Camera (không thể bỏ qua): ưu đãi tặng 1 Camera FPT AI chỉ xác nhận áp dụng cho gói SKY (195.000đ/tháng) và Combo GIGA (220.000đ/tháng).",
    });
  }
  if (CAMERA_GIFT_FALSE_PREPAYMENT_RE.test(combined)) {
    issues.push({
      code: "CAMERA_GIFT_FALSE_PREPAYMENT",
      category: "pricing_fact",
      severity: "critical",
      blocking: true,
      message:
        "Sai chính sách Camera (không thể bỏ qua): ưu đãi tặng 1 Camera AI của gói SKY 195K và Combo GIGA 220K không yêu cầu trả trước.",
    });
  }
  if (CAMERA_CLOUD_WRONG_PRICE_RE.test(combined)) {
    issues.push({
      code: "CAMERA_CLOUD_PRICING_MISMATCH",
      category: "pricing_fact",
      severity: "critical",
      blocking: true,
      message:
        "Sai giá Cloud Camera (không thể bỏ qua): gói Cloud 7 ngày mua riêng là 35.000đ/tháng (1 thiết bị) hoặc 50.000đ/tháng (từ 2 thiết bị trở lên); riêng Camera được tặng miễn phí Cloud trọn đời 7 ngày chuyển động.",
    });
  }

  // 3. Remaining 6-stage gate checks
  if (!gate.checks.searchIntent.passed) {
    issues.push({
      code: "SEARCH_INTENT_MISMATCH",
      category: "search_intent",
      severity: "high",
      blocking: true,
      message: gate.checks.searchIntent.note,
    });
  }
  if (!gate.checks.duplicateTopic.passed) {
    issues.push({
      code: "DUPLICATE_TOPIC",
      category: "duplicate_topic",
      severity: "high",
      blocking: true,
      message: gate.checks.duplicateTopic.note,
    });
  }
  if (!gate.checks.internalLinkRelevance.passed) {
    issues.push({
      code: "IRRELEVANT_INTERNAL_LINK",
      category: "internal_link",
      severity: "high",
      blocking: true,
      message: gate.checks.internalLinkRelevance.note,
    });
  }
  if (!gate.checks.metadata.passed) {
    issues.push({
      code: "METADATA_INVALID",
      category: "metadata",
      severity: "high",
      blocking: true,
      message: gate.checks.metadata.note,
    });
  }
  if (!gate.checks.contentQuality.passed) {
    issues.push({
      code: "CONTENT_STRUCTURE_MISSING",
      category: "content_quality",
      severity: "high",
      blocking: true,
      message: gate.checks.contentQuality.note,
    });
  }

  const hasBlockingPolicyViolation = issues.some(
    (i) => i.severity === "critical" || i.category === "google_ads" || i.category === "pricing_fact"
  );
  const passed = issues.filter((i) => i.blocking).length === 0 && gate.passed;
  const priority: "P0" | "P1" | "P2" = hasBlockingPolicyViolation
    ? "P0"
    : issues.some((i) => i.severity === "high")
    ? "P1"
    : "P2";

  return {
    passed,
    hasBlockingPolicyViolation,
    issues,
    warnings: gate.warnings,
    gate,
    priority,
  };
}

export function listRejectedAiDrafts(): RejectedAiDraft[] {
  return readMemoryFile<RejectedAiDraft[]>(REJECTED_DRAFTS_FILE, []);
}

/**
 * Persists a rejected AI draft to private storage with deduplication on retry.
 * Never writes to articles.json, sitemap, IndexNow, or Auto-Pilot approvals.
 */
export function saveRejectedAiDraft(input: {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  category?: "tin-tuc" | "khuyen-mai" | "huong-dan";
  categoryName?: string;
  thumbnail?: string;
  imageGeneratedBy?: string;
  keyword: string;
  areaName?: string;
  isTopicalContent?: boolean;
  targetUrl?: string;
  aiModel?: string;
  taskId?: string;
  taskTitle?: string;
  existingTitles?: string[];
  now?: number;
}): { draft: RejectedAiDraft; deduplicated: boolean } {
  const nowIso = new Date(input.now ?? Date.now()).toISOString();
  const cleanTitle = (input.title || "").trim() || `Bản nháp cho "${input.keyword}"`;
  const cleanSlug =
    slugifyVietnamese(input.slug || "") ||
    slugifyVietnamese(cleanTitle) ||
    slugifyVietnamese(input.keyword || "ban-nhap-seo");
  const evaluation = evaluateDraftForRecovery({
    title: cleanTitle,
    excerpt: (input.excerpt || "").trim(),
    content: (input.content || "").trim(),
    keyword: input.keyword,
    existingTitles: input.existingTitles,
  });

  const dedupKey = buildRejectedDraftDedupKey({
    taskId: input.taskId,
    keyword: input.keyword,
    slug: cleanSlug,
    title: cleanTitle,
  });

  const list = listRejectedAiDrafts();
  const existingIdx = list.findIndex(
    (d) =>
      d.dedupKey === dedupKey &&
      d.status !== "discarded" &&
      d.status !== "moved_to_approval"
  );

  if (existingIdx !== -1) {
    const prev = list[existingIdx];
    const updated: RejectedAiDraft = {
      ...prev,
      title: cleanTitle,
      slug: cleanSlug,
      excerpt: (input.excerpt || "").trim(),
      content: (input.content || "").trim(),
      category: input.category || prev.category,
      categoryName: input.categoryName || prev.categoryName,
      thumbnail: input.thumbnail || prev.thumbnail,
      imageGeneratedBy: input.imageGeneratedBy || prev.imageGeneratedBy,
      metadata: {
        keyword: input.keyword.trim(),
        areaName: (input.areaName || prev.metadata.areaName || "Cần Thơ").trim(),
        isTopicalContent: input.isTopicalContent ?? prev.metadata.isTopicalContent,
        targetUrl: input.targetUrl || prev.metadata.targetUrl,
      },
      aiModel: input.aiModel || prev.aiModel,
      qaIssues: evaluation.issues,
      qaWarnings: evaluation.warnings,
      gateChecks: evaluation.gate.checks,
      qaPassed: evaluation.passed,
      hasBlockingPolicyViolation: evaluation.hasBlockingPolicyViolation,
      priority: evaluation.priority,
      status: evaluation.passed ? "qa_passed_ready" : "needs_review",
      retryCount: (prev.retryCount || 0) + 1,
      updatedAt: nowIso,
      lastQaCheckedAt: nowIso,
    };
    list[existingIdx] = updated;
    writeMemoryFile(REJECTED_DRAFTS_FILE, list.slice(0, 100));
    return { draft: updated, deduplicated: true };
  }

  const created: RejectedAiDraft = {
    id: `rej_draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    dedupKey,
    title: cleanTitle,
    slug: cleanSlug,
    excerpt: (input.excerpt || "").trim(),
    content: (input.content || "").trim(),
    category: input.category || "huong-dan",
    categoryName: input.categoryName || "Hướng Dẫn Kỹ Thuật",
    thumbnail: input.thumbnail || "/images/banners/fpt-official-banner.jpg",
    imageGeneratedBy: input.imageGeneratedBy,
    metadata: {
      keyword: input.keyword.trim(),
      areaName: (input.areaName || "Cần Thơ").trim(),
      isTopicalContent: input.isTopicalContent,
      targetUrl: input.targetUrl,
    },
    createdAt: nowIso,
    updatedAt: nowIso,
    lastQaCheckedAt: nowIso,
    aiModel: input.aiModel,
    qaIssues: evaluation.issues,
    qaWarnings: evaluation.warnings,
    gateChecks: evaluation.gate.checks,
    qaPassed: evaluation.passed,
    hasBlockingPolicyViolation: evaluation.hasBlockingPolicyViolation,
    taskId: input.taskId,
    taskTitle: input.taskTitle,
    priority: evaluation.priority,
    status: evaluation.passed ? "qa_passed_ready" : "needs_review",
    retryCount: 0,
  };

  list.unshift(created);
  writeMemoryFile(REJECTED_DRAFTS_FILE, list.slice(0, 100));
  return { draft: created, deduplicated: false };
}

export function saveEditedRejectedDraft(
  id: string,
  patch: {
    title?: string;
    slug?: string;
    excerpt?: string;
    content?: string;
    keyword?: string;
    category?: "tin-tuc" | "khuyen-mai" | "huong-dan";
    categoryName?: string;
    thumbnail?: string;
  },
  options?: { runQa?: boolean }
): { success: boolean; draft?: RejectedAiDraft; message: string } {
  const list = listRejectedAiDrafts();
  const idx = list.findIndex((d) => d.id === id);
  if (idx === -1) {
    return { success: false, message: "Không tìm thấy bản nháp cần xử lý." };
  }
  const current = list[idx];
  if (current.status === "moved_to_approval" || current.status === "discarded") {
    return {
      success: false,
      message: "Bản nháp này đã chuyển hàng chờ duyệt hoặc đã loại bỏ.",
    };
  }

  const nextTitle = patch.title !== undefined ? patch.title.trim() : current.title;
  const nextSlug =
    patch.slug !== undefined && patch.slug.trim()
      ? slugifyVietnamese(patch.slug.trim()) || current.slug
      : current.slug;
  const nextExcerpt = patch.excerpt !== undefined ? patch.excerpt.trim() : current.excerpt;
  const nextContent = patch.content !== undefined ? patch.content.trim() : current.content;
  const nextKeyword =
    patch.keyword !== undefined ? patch.keyword.trim() : current.metadata.keyword;
  const nextCategory =
    patch.category === "tin-tuc" ||
    patch.category === "khuyen-mai" ||
    patch.category === "huong-dan"
      ? patch.category
      : current.category;
  const nextCategoryName =
    patch.categoryName !== undefined && patch.categoryName.trim()
      ? patch.categoryName.trim()
      : current.categoryName;
  const nextThumbnail =
    patch.thumbnail !== undefined && patch.thumbnail.trim()
      ? patch.thumbnail.trim()
      : current.thumbnail;

  const nowIso = new Date().toISOString();
  const updated: RejectedAiDraft = {
    ...current,
    title: nextTitle,
    slug: nextSlug,
    excerpt: nextExcerpt,
    content: nextContent,
    category: nextCategory,
    categoryName: nextCategoryName,
    thumbnail: nextThumbnail,
    metadata: {
      ...current.metadata,
      keyword: nextKeyword,
    },
    updatedAt: nowIso,
    status: "editing",
  };

  if (options?.runQa) {
    const evaluation = evaluateDraftForRecovery({
      title: updated.title,
      excerpt: updated.excerpt,
      content: updated.content,
      keyword: updated.metadata.keyword,
    });
    updated.qaIssues = evaluation.issues;
    updated.qaWarnings = evaluation.warnings;
    updated.gateChecks = evaluation.gate.checks;
    updated.qaPassed = evaluation.passed;
    updated.hasBlockingPolicyViolation = evaluation.hasBlockingPolicyViolation;
    updated.priority = evaluation.priority;
    updated.lastQaCheckedAt = nowIso;
    updated.status = evaluation.passed ? "qa_passed_ready" : "needs_review";
  }

  list[idx] = updated;
  writeMemoryFile(REJECTED_DRAFTS_FILE, list);
  return {
    success: true,
    draft: updated,
    message: options?.runQa
      ? updated.qaPassed
        ? "Kiểm tra QA lại: ĐẠT. Bản nháp sẵn sàng chuyển sang hàng chờ duyệt."
        : `Kiểm tra QA lại: CHƯA ĐẠT (${updated.qaIssues.length} lỗi cần sửa).`
      : "Đã lưu bản nháp để xử lý sau.",
  };
}

/**
 * Promotes a QA-passed rejected draft into the manual Approval Center queue.
 * Strictly re-runs QA on the server so critical Google Ads / pricing / factual checks can NEVER be bypassed.
 * Sets autoPilotEligible: false so Auto-Pilot will never auto-publish it without explicit Admin approval.
 */
export function promoteRejectedDraftToApproval(id: string): {
  success: boolean;
  draft?: RejectedAiDraft;
  approval?: SeoApprovalItem;
  message: string;
} {
  const list = listRejectedAiDrafts();
  const idx = list.findIndex((d) => d.id === id);
  if (idx === -1) {
    return { success: false, message: "Không tìm thấy bản nháp cần xử lý." };
  }
  const draft = list[idx];
  if (draft.status === "moved_to_approval") {
    return { success: false, message: "Bản nháp này đã được chuyển sang hàng chờ duyệt trước đó." };
  }
  if (draft.status === "discarded") {
    return { success: false, message: "Không thể chuyển bản nháp đã loại bỏ." };
  }

  // Server-side non-bypassable QA re-verification
  const evaluation = evaluateDraftForRecovery({
    title: draft.title,
    excerpt: draft.excerpt,
    content: draft.content,
    keyword: draft.metadata.keyword,
  });

  const nowIso = new Date().toISOString();
  draft.qaIssues = evaluation.issues;
  draft.qaWarnings = evaluation.warnings;
  draft.gateChecks = evaluation.gate.checks;
  draft.qaPassed = evaluation.passed;
  draft.hasBlockingPolicyViolation = evaluation.hasBlockingPolicyViolation;
  draft.priority = evaluation.priority;
  draft.lastQaCheckedAt = nowIso;
  draft.updatedAt = nowIso;

  if (!evaluation.passed || evaluation.hasBlockingPolicyViolation) {
    draft.status = "needs_review";
    list[idx] = draft;
    writeMemoryFile(REJECTED_DRAFTS_FILE, list);
    return {
      success: false,
      draft,
      message: `Không thể bỏ qua kiểm tra QA (${evaluation.issues.length} lỗi chặn): ${evaluation.issues
        .slice(0, 2)
        .map((i) => i.message)
        .join(" ")}`,
    };
  }

  const approvals = readMemoryFile<SeoApprovalItem[]>("approvals.json", []);
  const approval: SeoApprovalItem = {
    id: `app_art_rec_${Date.now()}`,
    taskId: draft.taskId,
    sourceDraftId: draft.id,
    autoPilotEligible: false,
    type: "article_draft",
    target: `/tin-tuc/${draft.slug}`,
    proposedBy: "Content SEO Agent",
    summary: `[Đã sửa từ Bản nháp] "${draft.title}" (${draft.metadata.areaName})`,
    beforeSnapshot: null,
    afterProposal: {
      title: draft.title,
      slug: draft.slug,
      excerpt: draft.excerpt,
      content: draft.content,
      thumbnail: draft.thumbnail,
      imageGeneratedBy: draft.imageGeneratedBy || "manual_recovery",
      category: draft.category,
      categoryName: draft.categoryName,
    },
    qaPassed: true,
    qaNotes: "Đã sửa thủ công và vượt qua kiểm tra QA 6 lớp + chính sách Google Ads/Giá bán.",
    status: "pending",
    createdAt: nowIso,
  };

  approvals.unshift(approval);
  writeMemoryFile("approvals.json", approvals.slice(0, 100));

  draft.status = "moved_to_approval";
  draft.promotedApprovalId = approval.id;
  list[idx] = draft;
  writeMemoryFile(REJECTED_DRAFTS_FILE, list);

  if (draft.taskId) {
    const tasks = readMemoryFile<SeoTaskItem[]>("tasks.json", []);
    const linked = tasks.find((t) => t.id === draft.taskId);
    if (linked && linked.status === "rejected_by_qa") {
      linked.status = "awaiting_approval";
      linked.updatedAt = nowIso;
      writeMemoryFile("tasks.json", tasks);
    }
  }

  return {
    success: true,
    draft,
    approval,
    message: `Đã chuyển "${draft.title}" sang hàng chờ duyệt (Auto-Pilot sẽ không tự xuất bản; Admin duyệt thủ công).`,
  };
}

export function discardRejectedAiDraft(id: string): {
  success: boolean;
  draft?: RejectedAiDraft;
  message: string;
} {
  const list = listRejectedAiDrafts();
  const idx = list.findIndex((d) => d.id === id);
  if (idx === -1) {
    return { success: false, message: "Không tìm thấy bản nháp cần loại bỏ." };
  }
  const nowIso = new Date().toISOString();
  list[idx] = {
    ...list[idx],
    status: "discarded",
    discardedAt: nowIso,
    updatedAt: nowIso,
  };
  writeMemoryFile(REJECTED_DRAFTS_FILE, list);
  return {
    success: true,
    draft: list[idx],
    message: `Đã loại bỏ bản nháp "${list[idx].title}".`,
  };
}
