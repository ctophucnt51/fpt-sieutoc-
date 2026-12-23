"use client";

import type { AutoPublishCadenceResult } from "@/lib/seoCadence";
import type { IndexSyncState } from "@/lib/seoIndexScheduler";
import { indexTime } from "@/lib/seoIndexReport";
import { RefreshCw, ShieldCheck } from "lucide-react";

export default function SeoCadenceCard({
  cadence,
  indexSync,
  ready,
  busy,
  onSyncBatch,
}: {
  cadence?: AutoPublishCadenceResult | null;
  indexSync?: IndexSyncState | null;
  ready: boolean;
  busy: boolean;
  onSyncBatch: () => void;
}) {
  if (!cadence) return null;

  const tierTone =
    cadence.tier === "scale"
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : cadence.tier === "balanced"
      ? "bg-blue-100 text-blue-800 border-blue-200"
      : "bg-amber-100 text-amber-800 border-amber-200";

  const pct = (v: number | null) =>
    v === null ? "—" : `${Math.round(v * 1000) / 10}%`;

  return (
    <section
      aria-label="Tần suất xuất bản thích ứng và tiến độ đồng bộ Index"
      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4 text-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-fpt-orange" />
            <h4 className="text-sm font-bold text-slate-900">Chế độ xuất bản thích ứng (Adaptive Publishing)</h4>
            <span className={`rounded-full border px-2.5 py-0.5 font-bold ${tierTone}`}>
              {cadence.tierLabel}
            </span>
          </div>
          <p className="text-slate-700 leading-relaxed">{cadence.reason}</p>
        </div>
        {indexSync && (
          <button
            type="button"
            disabled={!ready || busy}
            onClick={onSyncBatch}
            className="min-h-10 shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw aria-hidden="true" className={`size-3.5 ${busy ? "animate-spin" : ""}`} />
            Đồng bộ lô Index
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <p className="text-slate-500">Đã đăng / Cho phép (7d)</p>
          <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
            {cadence.publishedLast7d} / {cadence.maxPer7Days} bài
          </p>
          <p className="mt-0.5 text-slate-600">Giãn cách tối thiểu {cadence.minHoursBetween}h</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <p className="text-slate-500">Lượt đăng tiếp theo</p>
          <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
            {cadence.allowed ? "Sẵn sàng ngay" : indexTime(cadence.nextEligibleAt || undefined)}
          </p>
          <p className="mt-0.5 text-slate-600">
            {cadence.hoursSinceLast !== null ? `Bài gần nhất: ${Math.floor(cadence.hoursSinceLast)}h trước` : "Chưa có bài mới"}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <p className="text-slate-500">Tỷ lệ Index (toàn site)</p>
          <p className="mt-1 text-base font-bold text-emerald-700 tabular-nums">
            {pct(cadence.siteIndexedRate)}
          </p>
          <p className="mt-0.5 text-slate-600">
            {cadence.indexedCount}/{cadence.checkedCount} đã kiểm tra · {cadence.uncheckedCount} chưa đo
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-2.5">
          <p className="text-slate-500">Tỷ lệ Index (bài viết)</p>
          <p className="mt-1 text-base font-bold text-blue-700 tabular-nums">
            {pct(cadence.articleIndexedRate)}
          </p>
          <p className="mt-0.5 text-slate-600">
            {cadence.articleIndexed}/{cadence.articleChecked} có kết luận · {cadence.articleTotal} bài
          </p>
        </div>
      </div>

      <div className="grid gap-2 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1">
          <p className="font-bold text-slate-900">Điều kiện nâng cấp chế độ</p>
          <p className="text-slate-700 leading-relaxed">{cadence.upgradeCondition}</p>
          {(cadence.apiErrorCount > 0 || cadence.staleCount > 0) && (
            <p className="text-amber-700 font-semibold">
              Lưu ý dữ liệu: {cadence.staleCount} URL quá 7 ngày · {cadence.apiErrorCount} lỗi API (không tính là thất bại Index).
            </p>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-2.5 space-y-1.5">
          <p className="font-bold text-slate-900">Hiệu quả nhóm bài mới (Cohort)</p>
          <div className="grid grid-cols-3 gap-2">
            {cadence.cohorts.map((c) => (
              <div key={c.days} className="rounded border border-slate-200 bg-slate-50 p-1.5 text-center">
                <p className="font-bold text-slate-900">{c.days} ngày</p>
                <p className="text-emerald-700 font-bold tabular-nums">{c.indexed}/{c.total} PASS</p>
                <p className="text-slate-500">{c.unchecked} chưa đo</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {indexSync && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700">
          <span>
            Tiến độ đồng bộ hôm nay ({indexSync.dayKey}):{" "}
            <strong className="text-slate-900 tabular-nums">
              {indexSync.checkedTodayCount}/{indexSync.totalInSitemap} URL ({indexSync.coveragePercent}%)
            </strong>
            {" · "}{indexSync.batchesToday} lô
            {indexSync.lastBatchAt ? ` · Cập nhật ${indexTime(indexSync.lastBatchAt)}` : ""}
          </span>
          {indexSync.stopReason && (
            <span className="font-semibold text-amber-700">{indexSync.stopReason}</span>
          )}
        </div>
      )}
    </section>
  );
}
