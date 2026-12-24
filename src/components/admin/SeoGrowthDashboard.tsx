"use client";

import { useState } from "react";
import type {
  GscDailyCoverageSummary,
  SeoGrowthSnapshot,
} from "@/lib/seoGrowth";
import type { GscPeriodComparison } from "@/lib/gscDailyStore";
import { AlertTriangle, Download } from "lucide-react";

function growthCsv(snapshots: SeoGrowthSnapshot[]): string {
  const cell = (raw: string | number | null | undefined) => {
    const s = raw === null || raw === undefined ? "" : String(raw);
    const safe = /^[\s\uFEFF]*[=+@-]/.test(s) ? "'" + s : s;
    return '"' + safe.replace(/"/g, '""') + '"';
  };
  return (
    "\uFEFF" +
    [
      [
        "Ngày",
        "Khung dữ liệu GSC",
        "Sitemap URL",
        "Đã kiểm tra",
        "Đã Index",
        "Độ phủ (%)",
        "Tỷ lệ Index (%)",
        "Clicks (GSC Window)",
        "Impressions (GSC Window)",
        "CTR (%)",
        "Vị trí TB",
        "Phiên Organic",
        "Lead Organic",
        "CVR Organic (%)",
        "Bài mới 7d",
        "Core Index",
        "Tỉnh Index",
        "Bài viết Index",
      ],
      ...snapshots.map((s) => [
        s.date,
        s.gscWindow || "rolling_cache",
        s.sitemapTotal,
        s.checkedCount,
        s.indexedCount,
        s.coveragePct,
        s.indexedRatePct,
        s.clicks,
        s.impressions,
        s.ctr,
        s.avgPosition,
        s.organicSessions,
        s.organicLeads,
        s.conversionRatePct,
        s.newArticles7d,
        `${s.groups.core.indexed}/${s.groups.core.checked}`,
        `${s.groups.province.indexed}/${s.groups.province.checked}`,
        `${s.groups.article.indexed}/${s.groups.article.checked}`,
      ]),
    ]
      .map((row) => row.map(cell).join(","))
      .join("\r\n")
  );
}

type Range = 7 | 28 | 90;

function MiniBars({
  items,
  valueOf,
  label,
  colorClass,
  unit = "",
}: {
  items: SeoGrowthSnapshot[];
  valueOf: (s: SeoGrowthSnapshot) => number;
  label: string;
  colorClass: string;
  unit?: string;
}) {
  const max = Math.max(1, ...items.map(valueOf));
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-bold text-slate-900">{label}</span>
        <span className="text-sm font-bold text-slate-800 tabular-nums">
          {items.length ? `${valueOf(items[items.length - 1])}${unit}` : "—"}
        </span>
      </div>
      <div className="flex h-16 items-end gap-1 border-t border-slate-100 pt-2">
        {items.map((s) => {
          const val = valueOf(s);
          const h = Math.max(4, Math.round((val / max) * 100));
          return (
            <div key={s.date} title={`${s.date}: ${val}${unit}`} className="flex h-full min-w-0 flex-1 items-end">
              <div className={`w-full rounded-t ${colorClass}`} style={{ height: `${h}%` }} />
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>{items[0]?.date || "—"}</span>
        <span>{items[items.length - 1]?.date || "—"}</span>
      </div>
    </div>
  );
}

export default function SeoGrowthDashboard({
  growth,
}: {
  growth?: {
    current: SeoGrowthSnapshot;
    snapshots: SeoGrowthSnapshot[];
    collectingHistory: boolean;
    gscPeriods?: {
      d7: GscPeriodComparison;
      d28: GscPeriodComparison;
      d90: GscPeriodComparison;
    } | null;
    gscDailyCoverage?: GscDailyCoverageSummary;
  } | null;
}) {
  const [range, setRange] = useState<Range>(28);
  if (!growth) return null;

  const visible = growth.snapshots.slice(-range);
  const c = growth.current;
  const periods = growth.gscPeriods || null;
  const coverage = growth.gscDailyCoverage;
  const selectedPeriod: GscPeriodComparison | null = periods
    ? range === 7
      ? periods.d7
      : range === 90
      ? periods.d90
      : periods.d28
    : null;

  const displayClicks = selectedPeriod ? selectedPeriod.clicks : c.clicks;
  const displayImpressions = selectedPeriod ? selectedPeriod.impressions : c.impressions;
  const displayCtr = selectedPeriod ? selectedPeriod.ctr : c.ctr;
  const displayAvgPos = selectedPeriod ? selectedPeriod.avgPosition : c.avgPosition;

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([growthCsv(visible)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `gofpt-seo-growth-${range}d-${c.date}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const groupRows = [
    { key: "core", label: "Trang dịch vụ cốt lõi", data: c.groups.core },
    { key: "province", label: "Trang tỉnh (Cần Thơ / Sóc Trăng / Hậu Giang)", data: c.groups.province },
    { key: "article", label: "Bài viết tin tức & hướng dẫn", data: c.groups.article },
  ];

  const periodRows = periods
    ? [
        { key: "d7", label: "7 ngày gần nhất", p: periods.d7 },
        { key: "d28", label: "28 ngày gần nhất", p: periods.d28 },
        { key: "d90", label: "90 ngày gần nhất", p: periods.d90 },
      ]
    : [];

  return (
    <section aria-label="Bảng theo dõi tăng trưởng SEO" className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Dashboard Tăng trưởng SEO ({range} ngày)</h3>
          <p className="mt-1 text-slate-600">
            Đối chiếu trực tiếp từ <code>gsc-daily.json</code> (tổng theo ngày cấp property, không cộng trùng rolling window), GA4/Traffic &amp; Leads.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <div role="group" aria-label="Khung thời gian" className="flex gap-1">
            {([7, 28, 90] as Range[]).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={range === d}
                onClick={() => setRange(d)}
                className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 font-bold text-slate-800 aria-pressed:bg-fpt-orange aria-pressed:text-white aria-pressed:border-transparent"
              >
                {d}d
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download aria-hidden="true" className="size-3.5" /> Xuất CSV
          </button>
        </div>
      </div>

      {range === 90 && selectedPeriod && selectedPeriod.missingDays > 0 && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <div className="space-y-0.5">
            <p className="font-bold">
              Khung 90 ngày chưa đủ dữ liệu lịch sử ({selectedPeriod.daysWithData}/90 ngày có dữ liệu · thiếu {selectedPeriod.missingDays} ngày).
            </p>
            <p>
              Phạm vi GSC thực tế hiện có trong <code>gsc-daily.json</code>:{" "}
              <strong>{coverage?.earliestDate || "—"}</strong> đến <strong>{coverage?.latestDate || "—"}</strong>{" "}
              ({coverage?.totalDaysWithData || 0} ngày ghi nhận impressions/clicks). Các ngày trống được giữ nguyên 0, không nội suy giả.
            </p>
          </div>
        </div>
      )}

      {growth.collectingHistory && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-blue-800">
          <strong>Đang thu thập dữ liệu lịch sử:</strong> Hệ thống bắt đầu lưu snapshot thật hằng ngày từ{" "}
          <strong>{growth.snapshots[0]?.date || c.date}</strong>. Biểu đồ sẽ đầy dần sau mỗi ngày vận hành.
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-slate-500">URL đã Index</p>
          <p className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">
            {c.indexedCount}/{c.sitemapTotal}
          </p>
          <p className="text-slate-600">Độ phủ đo: {c.coveragePct}%</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-slate-500">
            GSC {range}d Clicks / Imp
            {selectedPeriod ? ` (${selectedPeriod.startDate}..${selectedPeriod.endDate})` : ""}
          </p>
          <p className="mt-1 text-xl font-bold text-blue-700 tabular-nums">
            {displayClicks ?? "—"} / {displayImpressions ?? "—"}
          </p>
          <p className="text-slate-600">
            CTR: {displayCtr !== null && displayCtr !== undefined ? `${displayCtr}%` : "—"} · Top TB: {displayAvgPos ?? "—"}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-slate-500">Organic Leads / CVR</p>
          <p className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">{c.organicLeads}</p>
          <p className="text-slate-600">
            CVR: {c.conversionRatePct !== null ? `${c.conversionRatePct}%` : "—"} ({c.organicSessions} phiên)
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-slate-500">Bài mới (7 ngày)</p>
          <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{c.newArticles7d}</p>
          <p className="text-slate-600">
            Bài đã Index: {c.groups.article.indexed}/{c.groups.article.total}
          </p>
        </div>
      </div>

      {periodRows.length > 0 && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-slate-900">Đối chiếu GSC thực tế (7 / 28 / 90 ngày &amp; kỳ liền trước)</h4>
            <span className="text-[11px] text-slate-500">
              Dữ liệu gốc: {coverage?.earliestDate || "—"} → {coverage?.latestDate || "—"} ({coverage?.totalDaysWithData || 0} ngày)
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Khung thời gian</th>
                  <th className="py-2 pr-3 font-semibold">Phạm vi ngày</th>
                  <th className="py-2 pr-3 font-semibold text-right">Clicks</th>
                  <th className="py-2 pr-3 font-semibold text-right">Impressions</th>
                  <th className="py-2 pr-3 font-semibold text-right">CTR</th>
                  <th className="py-2 pr-3 font-semibold text-right">Vị trí TB</th>
                  <th className="py-2 pr-3 font-semibold">Kỳ liền trước</th>
                  <th className="py-2 font-semibold">Độ phủ ngày</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {periodRows.map(({ key, label, p }) => (
                  <tr key={key} className={p.days === range ? "bg-orange-50/40" : ""}>
                    <td className="py-2 pr-3 font-bold text-slate-900">{label}</td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-slate-600">
                      {p.startDate} → {p.endDate}
                    </td>
                    <td className="py-2 pr-3 text-right font-bold text-blue-700 tabular-nums">{p.clicks}</td>
                    <td className="py-2 pr-3 text-right font-bold text-slate-900 tabular-nums">{p.impressions}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{p.ctr}%</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{p.avgPosition ?? "—"}</td>
                    <td className="py-2 pr-3 text-[11px] text-slate-600 tabular-nums">
                      {p.previous.hasData
                        ? `${p.previous.impressions} imp · TB ${p.previous.avgPosition ?? "—"} (${p.previous.startDate}..${p.previous.endDate})`
                        : `Chưa có dữ liệu (${p.previous.startDate}..${p.previous.endDate})`}
                    </td>
                    <td className="py-2 text-[11px]">
                      <span
                        className={
                          p.missingDays > 0
                            ? "font-semibold text-amber-700"
                            : "font-semibold text-emerald-700"
                        }
                      >
                        {p.daysWithData}/{p.days} ngày{p.missingDays > 0 ? ` (thiếu ${p.missingDays}d)` : " (đủ)"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <MiniBars items={visible} valueOf={(s) => s.indexedCount} label="Google Indexed URLs" colorClass="bg-emerald-500" />
        <MiniBars items={visible} valueOf={(s) => s.clicks ?? 0} label="Organic Clicks" colorClass="bg-blue-500" />
        <MiniBars items={visible} valueOf={(s) => s.impressions ?? 0} label="Impressions" colorClass="bg-purple-500" />
        <MiniBars items={visible} valueOf={(s) => s.organicLeads} label="Organic Leads" colorClass="bg-emerald-400" />
        <MiniBars items={visible} valueOf={(s) => s.coveragePct} label="Độ phủ kiểm tra (%)" colorClass="bg-amber-400" unit="%" />
        <MiniBars items={visible} valueOf={(s) => s.newArticles7d} label="Bài mới trong 7 ngày" colorClass="bg-orange-400" />
      </div>

      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
        <h4 className="font-bold text-slate-900">Tỷ lệ Index theo nhóm nội dung</h4>
        <div className="space-y-2.5">
          {groupRows.map(({ key, label, data }) => {
            const pct = data.ratePct ?? 0;
            return (
              <div key={key} className="space-y-1">
                <div className="flex flex-wrap justify-between gap-2 text-slate-700">
                  <span className="font-semibold">{label}</span>
                  <span className="tabular-nums">
                    {data.indexed}/{data.checked} có kết luận ({data.total} tổng) ·{" "}
                    <strong className="text-emerald-700">{data.ratePct !== null ? `${data.ratePct}%` : "—"}</strong>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
