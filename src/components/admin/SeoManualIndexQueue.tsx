"use client";

import { useState } from "react";
import type { ManualIndexQueueItem } from "@/lib/seoRecovery";
import { indexTime } from "@/lib/seoIndexReport";
import { Check, Copy, ExternalLink, RefreshCw } from "lucide-react";

const priorityTone = {
  P0: "bg-red-100 text-red-700 border-red-200",
  P1: "bg-amber-100 text-amber-800 border-amber-200",
  P2: "bg-blue-100 text-blue-700 border-blue-200",
};

export default function SeoManualIndexQueue({
  items,
  ready,
  busy,
  onMarkRequested,
  onRecheck,
  onCopyToast,
}: {
  items: ManualIndexQueueItem[];
  ready: boolean;
  busy: boolean;
  onMarkRequested: (route: string) => void;
  onRecheck: (route: string) => void;
  onCopyToast: (msg: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "P0" | "P1" | "P2">("all");
  const [copied, setCopied] = useState<string | null>(null);

  const visible = items.filter((item) => filter === "all" || item.priority === filter);
  const p0Count = items.filter((i) => i.priority === "P0").length;

  const copyUrl = async (item: ManualIndexQueueItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(item.route);
      onCopyToast(`Đã sao chép: ${item.url}`);
      setTimeout(() => setCopied((prev) => (prev === item.route ? null : prev)), 1800);
    } catch {
      onCopyToast("Trình duyệt chưa cấp quyền sao chép.");
    }
  };

  return (
    <section aria-label="Hàng đợi yêu cầu lập chỉ mục thủ công" className="space-y-3 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Hàng đợi yêu cầu Index thủ công (Google Search Console)</h3>
          <p className="mt-1 text-slate-600 leading-relaxed">
            Google không cung cấp API cho nút Request Indexing; hàng đợi chỉ gồm URL chưa PASS (đã loại URL chuyển hướng và noindex có chủ đích).
          </p>
        </div>
        <div role="group" aria-label="Lọc mức độ ưu tiên" className="flex flex-wrap gap-1.5">
          {(["all", "P0", "P1", "P2"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 font-bold text-slate-800 hover:bg-slate-50 aria-pressed:bg-fpt-orange aria-pressed:text-white aria-pressed:border-transparent"
            >
              {key === "all" ? `Tất cả (${items.length})` : key === "P0" ? `P0 (${p0Count})` : key}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-semibold text-emerald-800">
          Không còn URL nào cần yêu cầu lập chỉ mục trong nhóm này.
        </div>
      ) : (
        <div className="space-y-2.5">
          {visible.map((item) => (
            <article
              key={item.route}
              className="min-w-0 space-y-2 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 [overflow-wrap:anywhere]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1 basis-52">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded border px-2 py-0.5 font-bold ${priorityTone[item.priority]}`}>
                      {item.priority}
                    </span>
                    <h4 className="font-bold text-slate-900">{item.title}</h4>
                  </div>
                  <p className="mt-1 font-mono text-slate-600">{item.url}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-semibold text-slate-800">
                    {item.googleStateLabel}
                  </span>
                  {item.daysUnindexed !== null && (
                    <p className="mt-1 text-slate-500 tabular-nums">{item.daysUnindexed} ngày chưa Index</p>
                  )}
                </div>
              </div>

              <div className="grid gap-1 text-slate-700">
                <p><strong>Nguyên nhân:</strong> {item.reason}</p>
                <p><strong>Hướng xử lý:</strong> {item.action}</p>
                <p className="text-slate-500">
                  <strong>Yêu cầu Index gần nhất:</strong> {item.requestedAt ? indexTime(item.requestedAt) : "Chưa ghi nhận"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => copyUrl(item)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50"
                >
                  {copied === item.route ? <Check aria-hidden="true" className="size-3.5 text-emerald-700" /> : <Copy aria-hidden="true" className="size-3.5" />}
                  {copied === item.route ? "Đã chép" : "Sao chép URL"}
                </button>
                <a
                  href={item.gscInspectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <ExternalLink aria-hidden="true" className="size-3.5" />
                  Mở Search Console
                </a>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onMarkRequested(item.route)}
                  className="fpt-primary-action inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 font-bold disabled:opacity-50"
                >
                  Đã yêu cầu Index
                </button>
                <button
                  type="button"
                  disabled={!ready || busy}
                  onClick={() => onRecheck(item.route)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  Kiểm tra lại
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
