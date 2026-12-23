"use client";

import { useState } from "react";
import type { ContentRecoveryProposal } from "@/lib/seoRecovery";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";

const stageLabel = {
  "7d_technical": "≥ 7 ngày · Kỹ thuật",
  "14d_content": "≥ 14 ngày · Nội dung",
  "30d_decision": "≥ 30 ngày · Viết lại/Gộp",
};

const stageTone = {
  "7d_technical": "bg-blue-100 text-blue-700 border-blue-200",
  "14d_content": "bg-amber-100 text-amber-800 border-amber-200",
  "30d_decision": "bg-red-100 text-red-700 border-red-200",
};

export default function SeoRecoveryPanel({
  proposals,
  busy,
  onRefresh,
  onDecide,
}: {
  proposals: ContentRecoveryProposal[];
  busy: boolean;
  onRefresh: () => void;
  onDecide: (id: string, decision: "approved" | "dismissed") => void;
}) {
  const [stage, setStage] = useState<"all" | "7d_technical" | "14d_content" | "30d_decision">("all");
  const visible = proposals.filter((p) => stage === "all" || p.stage === stage);

  return (
    <section aria-label="Phục hồi bài viết chưa Index" className="space-y-3 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Content Recovery Agent (7 / 14 / 30 ngày)</h3>
          <p className="mt-1 text-slate-600 leading-relaxed">
            Phân tích bài viết chưa được Google Index. Mọi đề xuất chỉ lưu chờ Admin duyệt — không tự động xóa, đổi URL, redirect hay xuất bản lại.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={onRefresh}
          className="fpt-primary-action inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 font-bold disabled:opacity-50"
        >
          <RefreshCw aria-hidden="true" className={`size-3.5 ${busy ? "animate-spin" : ""}`} />
          Quét phân tích
        </button>
      </div>

      <div role="group" aria-label="Lọc mốc ngày" className="flex flex-wrap gap-1.5">
        {(["all", "7d_technical", "14d_content", "30d_decision"] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={stage === key}
            onClick={() => setStage(key)}
            className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50 aria-pressed:bg-fpt-orange aria-pressed:text-white aria-pressed:border-transparent"
          >
            {key === "all" ? `Tất cả (${proposals.length})` : stageLabel[key]}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-600">
          Chưa có đề xuất nào. Bấm “Quét phân tích” để rà soát toàn bộ bài viết chưa Index ≥ 7/14/30 ngày.
        </div>
      ) : (
        <div className="space-y-2.5">
          {visible.map((p) => (
            <article key={p.id} className="min-w-0 space-y-2 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 [overflow-wrap:anywhere]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1 basis-52">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded border px-2 py-0.5 font-bold ${stageTone[p.stage]}`}>
                      {stageLabel[p.stage]}
                    </span>
                    <span className="font-bold text-slate-900">{p.title}</span>
                  </div>
                  <p className="mt-1 font-mono text-slate-600">{p.route} · {p.daysUnindexed} ngày · {p.wordCount} từ</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 font-bold ${
                  p.status === "approved"
                    ? "bg-emerald-100 text-emerald-800"
                    : p.status === "dismissed"
                    ? "bg-slate-200 text-slate-600"
                    : "bg-amber-100 text-amber-800"
                }`}>
                  {p.status === "approved" ? "Đã duyệt đề xuất" : p.status === "dismissed" ? "Đã bỏ qua" : "Chờ duyệt"}
                </span>
              </div>

              <ul className="list-disc space-y-1 pl-4 text-slate-700">
                {p.findings.map((f, idx) => <li key={idx}>{f}</li>)}
              </ul>

              <p className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-800">
                <strong>Đề xuất:</strong> {p.recommendation}
              </p>

              {p.status === "pending" && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDecide(p.id, "approved")}
                    className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-emerald-600 px-3 font-bold text-white disabled:opacity-50"
                  >
                    <CheckCircle2 aria-hidden="true" className="size-3.5" /> Duyệt hướng xử lý
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDecide(p.id, "dismissed")}
                    className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <XCircle aria-hidden="true" className="size-3.5" /> Bỏ qua
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
