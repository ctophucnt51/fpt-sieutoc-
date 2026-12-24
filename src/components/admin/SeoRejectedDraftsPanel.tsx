"use client";

import { useState } from "react";
import type { RejectedAiDraft } from "@/lib/seoDraftRecovery";
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Eye,
  Lock,
  Save,
  Send,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";

const STATUS_META: Record<
  RejectedAiDraft["status"],
  { label: string; badgeClass: string }
> = {
  needs_review: {
    label: "Cần sửa QA",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
  },
  editing: {
    label: "Đang chỉnh sửa",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  qa_passed_ready: {
    label: "Đạt QA · Sẵn sàng chuyển duyệt",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  moved_to_approval: {
    label: "Đã chuyển hàng chờ duyệt",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  discarded: {
    label: "Đã loại bỏ",
    badgeClass: "bg-slate-200 text-slate-600 border-slate-300",
  },
};

const SEVERITY_META = {
  critical: { label: "Nghiêm trọng (Chặn cứng)", cls: "bg-red-600 text-white" },
  high: { label: "Cao", cls: "bg-amber-600 text-white" },
  medium: { label: "Trung bình", cls: "bg-slate-600 text-white" },
};

const PRIORITY_META = {
  P0: "bg-red-100 text-red-800 border-red-200",
  P1: "bg-amber-100 text-amber-800 border-amber-200",
  P2: "bg-slate-100 text-slate-700 border-slate-200",
};

function fmtDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(d);
}

export default function SeoRejectedDraftsPanel({
  drafts,
  loading,
  onAction,
}: {
  drafts: RejectedAiDraft[];
  loading: boolean;
  onAction: (action: string, payload?: Record<string, any>) => Promise<any>;
}) {
  const [filter, setFilter] = useState<"active" | "all" | "moved" | "discarded">("active");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [confirmDiscardId, setConfirmDiscardId] = useState<string | null>(null);

  const [editTitle, setEditTitle] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editKeyword, setEditKeyword] = useState("");
  const [editCategory, setEditCategory] = useState<"tin-tuc" | "khuyen-mai" | "huong-dan">("huong-dan");
  const [editCategoryName, setEditCategoryName] = useState("");
  const [editExcerpt, setEditExcerpt] = useState("");
  const [editContent, setEditContent] = useState("");

  const activeDrafts = drafts.filter(
    (d) => d.status === "needs_review" || d.status === "editing" || d.status === "qa_passed_ready"
  );
  const readyCount = drafts.filter((d) => d.status === "qa_passed_ready").length;
  const movedCount = drafts.filter((d) => d.status === "moved_to_approval").length;
  const discardedCount = drafts.filter((d) => d.status === "discarded").length;

  const visibleDrafts = drafts.filter((d) => {
    if (filter === "active") {
      return d.status === "needs_review" || d.status === "editing" || d.status === "qa_passed_ready";
    }
    if (filter === "moved") return d.status === "moved_to_approval";
    if (filter === "discarded") return d.status === "discarded";
    return true;
  });

  const selected = drafts.find((d) => d.id === selectedId) || null;

  const openDraft = (draft: RejectedAiDraft, nextMode: "view" | "edit") => {
    setSelectedId(draft.id);
    setMode(nextMode);
    setConfirmDiscardId(null);
    setEditTitle(draft.title);
    setEditSlug(draft.slug);
    setEditKeyword(draft.metadata?.keyword || "");
    setEditCategory(draft.category || "huong-dan");
    setEditCategoryName(draft.categoryName || "Hướng Dẫn Kỹ Thuật");
    setEditExcerpt(draft.excerpt || "");
    setEditContent(draft.content || "");
  };

  const handleSave = async (runQa: boolean) => {
    if (!selected) return;
    await onAction(runQa ? "recheck_rejected_draft" : "save_rejected_draft", {
      id: selected.id,
      title: editTitle,
      slug: editSlug,
      keyword: editKeyword,
      category: editCategory,
      categoryName: editCategoryName,
      excerpt: editExcerpt,
      content: editContent,
    });
  };

  const handlePromote = async (draft: RejectedAiDraft) => {
    if (!draft.qaPassed || draft.hasBlockingPolicyViolation) return;
    await onAction("promote_rejected_draft", { id: draft.id });
  };

  const handleDiscard = async (id: string) => {
    await onAction("discard_rejected_draft", { id, confirmed: true });
    setConfirmDiscardId(null);
    if (selectedId === id) setSelectedId(null);
  };

  return (
    <section aria-label="Bản nháp cần xử lý" className="space-y-4 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Bản nháp cần xử lý ({activeDrafts.length} chờ xử lý / {drafts.length} tổng)
          </h3>
          <p className="mt-1 text-slate-600">
            Các bài viết AI chưa đạt cổng QA được lưu riêng tại đây — hoàn toàn tách biệt với website công khai, sitemap, IndexNow và Auto-Pilot.
          </p>
        </div>
        <div role="group" aria-label="Lọc bản nháp" className="flex flex-wrap gap-1.5">
          {[
            { id: "active", label: `Cần xử lý (${activeDrafts.length})` },
            { id: "moved", label: `Đã chuyển duyệt (${movedCount})` },
            { id: "discarded", label: `Đã loại bỏ (${discardedCount})` },
            { id: "all", label: `Tất cả (${drafts.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={filter === tab.id}
              onClick={() => setFilter(tab.id as any)}
              className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50 aria-pressed:bg-fpt-orange aria-pressed:text-white aria-pressed:border-transparent"
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPI strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-slate-500">Tổng bản nháp</div>
          <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{drafts.length}</div>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50/70 p-3">
          <div className="text-red-700">Chờ sửa QA</div>
          <div className="mt-1 text-xl font-bold text-red-700 tabular-nums">
            {activeDrafts.length - readyCount}
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
          <div className="text-emerald-700">Đạt QA · Chờ chuyển</div>
          <div className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">{readyCount}</div>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
          <div className="text-blue-700">Đã chuyển duyệt</div>
          <div className="mt-1 text-xl font-bold text-blue-700 tabular-nums">{movedCount}</div>
        </div>
      </div>

      {/* Policy Lock Notice */}
      <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900">
        <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-600" />
        <p className="leading-5">
          <strong>Quy tắc bảo vệ bắt buộc:</strong> Không thể bỏ qua các lỗi nghiêm trọng về chính sách{" "}
          <strong>Google Ads</strong>, <strong>giá bán</strong> (Internet Wi-Fi 6 từ 195.000đ/tháng · Combo Ngoại Hạng Anh 220.000đ/tháng) hoặc{" "}
          <strong>thông tin hành chính / NAP sai lệch</strong>. Sau khi sửa và kiểm tra QA đạt, bài được chuyển vào hàng chờ duyệt thủ công (Auto-Pilot không tự xuất bản).
        </p>
      </div>

      {/* Draft list */}
      {visibleDrafts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-500">
          Không có bản nháp nào trong mục này.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleDrafts.map((draft) => {
            const st = STATUS_META[draft.status] || STATUS_META.needs_review;
            const isLocked = draft.status === "moved_to_approval" || draft.status === "discarded";
            const canPromote = !isLocked && draft.qaPassed && !draft.hasBlockingPolicyViolation;
            const isSelected = selectedId === draft.id;

            return (
              <article
                key={draft.id}
                className={`rounded-xl border p-3 sm:p-4 space-y-3 transition-colors ${
                  isSelected
                    ? "border-fpt-orange bg-orange-50/30"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-bold ${
                          PRIORITY_META[draft.priority] || PRIORITY_META.P1
                        }`}
                      >
                        {draft.priority}
                      </span>
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${st.badgeClass}`}
                      >
                        {st.label}
                      </span>
                      {draft.aiModel && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                          {draft.aiModel}
                        </span>
                      )}
                      {draft.retryCount > 0 && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                          Gộp trùng: {draft.retryCount} lần
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 break-words">
                      {draft.title}
                    </h4>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                      <span>
                        Từ khóa: <strong className="text-slate-900">{draft.metadata?.keyword || "—"}</strong>
                      </span>
                      <span>Ngày tạo: {fmtDate(draft.createdAt)}</span>
                      <span>Kiểm tra QA: {fmtDate(draft.lastQaCheckedAt)}</span>
                      {draft.taskId && (
                        <span className="font-mono text-slate-500">Task: {draft.taskId}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Rejection reasons */}
                {draft.qaIssues.length > 0 ? (
                  <div className="space-y-1.5 rounded-lg border border-red-200 bg-red-50/60 p-2.5">
                    <div className="flex items-center gap-1.5 font-bold text-red-800">
                      <ShieldAlert aria-hidden="true" className="size-3.5 shrink-0" />
                      <span>Lý do chưa đạt QA ({draft.qaIssues.length} lỗi):</span>
                    </div>
                    <ul className="space-y-1">
                      {draft.qaIssues.map((issue, idx) => {
                        const sev = SEVERITY_META[issue.severity] || SEVERITY_META.high;
                        return (
                          <li key={`${issue.code}-${idx}`} className="flex flex-wrap items-start gap-1.5 text-[11px] text-slate-800">
                            <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${sev.cls}`}>
                              {sev.label}
                            </span>
                            <span className="min-w-0 flex-1 leading-4">{issue.message}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-emerald-800 font-semibold">
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
                    <span>Bản nháp đã đạt toàn bộ 6 lớp QA &amp; chính sách Google Ads/Giá bán. Có thể chuyển sang hàng chờ duyệt.</span>
                  </div>
                )}

                {/* 6 Admin Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => openDraft(draft, "view")}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Eye aria-hidden="true" className="size-3.5" /> Xem nội dung
                  </button>

                  {!isLocked && (
                    <>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => openDraft(draft, "edit")}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <Edit3 aria-hidden="true" className="size-3.5" /> Chỉnh sửa
                      </button>

                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => onAction("recheck_rejected_draft", { id: draft.id })}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 px-3 font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-50"
                      >
                        <CheckCircle2 aria-hidden="true" className="size-3.5" /> Kiểm tra QA lại
                      </button>

                      <button
                        type="button"
                        disabled={loading || !canPromote}
                        title={
                          canPromote
                            ? "Chuyển vào hàng chờ duyệt thủ công"
                            : "Cần sửa hết lỗi QA và kiểm tra lại đạt chuẩn trước khi chuyển"
                        }
                        onClick={() => handlePromote(draft)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Send aria-hidden="true" className="size-3.5" /> Chuyển sang hàng chờ duyệt
                      </button>

                      {confirmDiscardId === draft.id ? (
                        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1">
                          <span className="font-semibold text-red-800">Xác nhận loại bỏ?</span>
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => handleDiscard(draft.id)}
                            className="min-h-8 rounded bg-red-600 px-2.5 font-bold text-white hover:bg-red-700"
                          >
                            Đồng ý loại bỏ
                          </button>
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => setConfirmDiscardId(null)}
                            className="min-h-8 rounded border border-slate-300 bg-white px-2.5 font-semibold text-slate-700"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => setConfirmDiscardId(draft.id)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" /> Loại bỏ
                        </button>
                      )}
                    </>
                  )}
                </div>

                {/* Inline Viewer / Editor Drawer */}
                {isSelected && (
                  <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                      <div className="flex items-center gap-2 font-bold text-slate-900">
                        {mode === "edit" ? "Chỉnh sửa bản nháp & Kiểm tra QA" : "Xem chi tiết bản nháp"}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedId(null)}
                        aria-label="Đóng chi tiết"
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-slate-700 hover:bg-slate-100"
                      >
                        <X aria-hidden="true" className="size-3.5" /> Đóng
                      </button>
                    </div>

                    {mode === "view" ? (
                      <div className="space-y-3">
                        <div className="grid gap-2 sm:grid-cols-2 text-[11px]">
                          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                            <span className="text-slate-500">Slug dự kiến:</span>{" "}
                            <code className="font-mono text-slate-800">/tin-tuc/{draft.slug}</code>
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                            <span className="text-slate-500">Chuyên mục:</span>{" "}
                            <strong className="text-slate-900">{draft.categoryName}</strong> ({draft.category})
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-3">
                          <div className="mb-1 text-[11px] font-bold text-slate-500">Mô tả ngắn (Excerpt / Meta Description)</div>
                          <p className="text-slate-800 leading-5">{draft.excerpt || "—"}</p>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-3">
                          <div className="mb-2 text-[11px] font-bold text-slate-500">Nội dung HTML gốc (chỉ hiển thị nội bộ Admin)</div>
                          <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-900 p-3 font-mono text-[11px] text-slate-100">
                            {draft.content}
                          </pre>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block space-y-1">
                            <span className="font-semibold text-slate-700">Tiêu đề (50–70 ký tự)</span>
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="w-full min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-slate-900"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="font-semibold text-slate-700">Từ khóa mục tiêu</span>
                            <input
                              type="text"
                              value={editKeyword}
                              onChange={(e) => setEditKeyword(e.target.value)}
                              className="w-full min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-slate-900"
                            />
                          </label>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <label className="block space-y-1">
                            <span className="font-semibold text-slate-700">Slug URL</span>
                            <input
                              type="text"
                              value={editSlug}
                              onChange={(e) => setEditSlug(e.target.value)}
                              className="w-full min-h-10 rounded-lg border border-slate-300 bg-white px-3 font-mono text-slate-900"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="font-semibold text-slate-700">Nhóm chuyên mục</span>
                            <select
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value as any)}
                              className="w-full min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-slate-900"
                            >
                              <option value="huong-dan">Hướng dẫn (huong-dan)</option>
                              <option value="tin-tuc">Tin tức (tin-tuc)</option>
                              <option value="khuyen-mai">Khuyến mãi (khuyen-mai)</option>
                            </select>
                          </label>
                          <label className="block space-y-1">
                            <span className="font-semibold text-slate-700">Tên chuyên mục</span>
                            <input
                              type="text"
                              value={editCategoryName}
                              onChange={(e) => setEditCategoryName(e.target.value)}
                              className="w-full min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-slate-900"
                            />
                          </label>
                        </div>

                        <label className="block space-y-1">
                          <span className="font-semibold text-slate-700">
                            Mô tả ngắn / Excerpt ({editExcerpt.length} ký tự · chuẩn 120–165)
                          </span>
                          <textarea
                            rows={2}
                            value={editExcerpt}
                            onChange={(e) => setEditExcerpt(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-slate-900"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="font-semibold text-slate-700">Nội dung HTML bài viết</span>
                          <textarea
                            rows={10}
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-[11px] text-slate-900"
                          />
                        </label>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => handleSave(false)}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                          >
                            <Save aria-hidden="true" className="size-3.5" /> Lưu lại để xử lý sau
                          </button>
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => handleSave(true)}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-fpt-orange px-3.5 font-bold text-white hover:opacity-95 disabled:opacity-50"
                          >
                            <CheckCircle2 aria-hidden="true" className="size-3.5" /> Lưu &amp; Kiểm tra QA lại
                          </button>
                          {draft.hasBlockingPolicyViolation && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700">
                              <AlertTriangle aria-hidden="true" className="size-3.5" />
                              Cần xử lý triệt để lỗi chính sách nghiêm trọng trước khi chuyển duyệt.
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
