import { useState } from "react";
import { Activity, ArrowUpRight, ChartNoAxesCombined, ContactRound, Eye, Users } from "lucide-react";
import type { DailyTrafficBucket } from "@/lib/trafficStorage";
import { addAdsLeadCounts, emptyAdsLeadCounts, type AdsLeadCounts, type AdsLeadDays } from "@/lib/trafficLeadSummary";

interface TrafficOverviewProps {
  dates: string[];
  daily: Record<string, DailyTrafficBucket>;
  adsLeadDays: AdsLeadDays;
  recentViews: number;
  recentSessions: number;
  onOpenVisits: () => void;
  onOpenGoogleAds: () => void;
}

const number = new Intl.NumberFormat("vi-VN");
const panel = "min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5";

function shortDate(day: string) {
  return `${day.slice(8)}/${day.slice(5, 7)}`;
}

export default function TrafficOverview({
  dates, daily, adsLeadDays, recentViews, recentSessions, onOpenVisits, onOpenGoogleAds,
}: TrafficOverviewProps) {
  const [selectedDay, setSelectedDay] = useState<string>();
  const totals = { views: 0, sessions: 0, mobile: 0, adsViews: 0 };
  const leads = emptyAdsLeadCounts();
  const campaigns = new Map<string, AdsLeadCounts>();
  const sources = new Map<string, number>();
  const pages = new Map<string, number>();
  const points = dates.map(date => {
    const bucket = daily[date];
    const ads = adsLeadDays[date];
    if (ads) {
      addAdsLeadCounts(leads, ads.total);
      for (const [campaign, counts] of Object.entries(ads.campaigns)) {
        const sum = campaigns.get(campaign) ?? emptyAdsLeadCounts();
        addAdsLeadCounts(sum, counts);
        campaigns.set(campaign, sum);
      }
    }
    const views = bucket?.pageviews || 0;
    const adsViews = bucket?.sources?.["Google Ads"] || 0;
    totals.views += views;
    totals.adsViews += adsViews;
    totals.sessions += bucket?.sessions || 0;
    totals.mobile += bucket?.mobile || 0;
    for (const [source, count] of Object.entries(bucket?.sources || {})) {
      sources.set(source, (sources.get(source) || 0) + count);
    }
    for (const [page, count] of Object.entries(bucket?.pages || {})) {
      pages.set(page, (pages.get(page) || 0) + count);
    }
    return { date, views, adsViews: Math.min(adsViews, views) };
  });
  const maxViews = Math.max(1, ...points.map(point => point.views));
  const selected = points.find(p => p.date === selectedDay) ?? points[points.length - 1];
  const metrics = [
    { label: "Lượt xem", value: totals.views, detail: totals.views ? `${Math.round(totals.mobile / totals.views * 100)}% trên mobile` : "Chưa có lượt xem", icon: Eye },
    { label: "Phiên truy cập", value: totals.sessions, detail: "Phiên mới", icon: Users },
    { label: "Lượt xem Ads", value: totals.adsViews, detail: totals.views ? `${Math.round(100 * totals.adsViews / totals.views)}% tổng lượt xem` : "Google Ads", icon: ChartNoAxesCombined },
    { label: "Khách từ Ads", value: leads.received, detail: `${number.format(leads.completed)} đã chốt`, icon: ContactRound },
  ];

  return (
    <div className="space-y-4">
      <div className="admin-metrics grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {metrics.map(({ label, value, detail, icon: Icon }) => (
          <div key={label} className={`${panel} admin-kpi`}>
            <div className="flex items-center gap-2 text-slate-700">
              <span className="admin-kpi-icon"><Icon aria-hidden="true" className="size-4" /></span>
              <h3 className="text-xs font-bold sm:text-sm">{label}</h3>
            </div>
            <p className="mt-2 text-2xl font-black tabular-nums leading-none text-slate-950 sm:text-3xl">{number.format(value)}</p>
            <p className="mt-2 text-xs text-slate-600">{detail}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className={`${panel} lg:col-span-3`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold">Lượt xem theo ngày</h3>
            <div className="flex gap-3 text-xs text-slate-600">
              <span><i className="mr-1 inline-block size-2 rounded-full bg-[#ff9459]" />Google Ads</span>
              <span><i className="mr-1 inline-block size-2 rounded-full bg-[#6c9ae7]" />Nguồn khác</span>
            </div>
          </div>
          {totals.views > 0 && selected ? (
            <>
              <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-slate-600" aria-live="polite">
                {points.length > 7 ? (
                  <select aria-label="Xem lưu lượng ngày" value={selected.date} onChange={e => setSelectedDay(e.target.value)}
                    className="rounded-lg border px-1">
                    {points.map(point => <option key={point.date} value={point.date}>{shortDate(point.date)}</option>)}
                  </select>
                ) : <span>{shortDate(selected.date)}</span>}
                <strong className="text-sm text-slate-950">{number.format(selected.views)} lượt</strong>
                <span>· {number.format(selected.adsViews)} từ Ads</span>
              </div>
              <div className="traffic-plot mt-4 flex h-36 sm:h-44" role="group" aria-label="Chọn ngày để xem chi tiết">
                {points.map(({ date, views, adsViews }) => (
                  <button type="button" key={date}
                    className="traffic-bar"
                    onMouseEnter={() => setSelectedDay(date)}
                    onFocus={() => setSelectedDay(date)}
                    onClick={() => setSelectedDay(date)}
                    aria-pressed={date === selected.date}
                    aria-label={`${shortDate(date)}, ${number.format(views)} lượt xem, ${number.format(adsViews)} từ Ads`}>
                    <span style={{height: `${views ? Math.max(2, views / maxViews * 100) : 0}%`}}>
                      <i style={{height: `${views ? adsViews / views * 100 : 0}%`}} />
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-2 flex text-[11px] text-slate-600" aria-hidden="true">
                {points.map(({date}, i) => (
                  <span key={date} className="flex-1 text-center">
                    {points.length <= 7 || i % 5 === 2 ? shortDate(date) : ""}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-slate-600">Chưa có lượt xem trong kỳ này.</p>
          )}
        </section>

        <section className={`${panel} lg:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-950">Khách từ quảng cáo</h3>
            <button type="button" onClick={onOpenGoogleAds} className="inline-flex min-h-10 items-center gap-1 px-1 text-xs font-bold text-fpt-dark underline-offset-4 hover:underline">
              Google Ads <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </button>
          </div>
          <dl className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              ["Có GCLID", leads.withGclid],
              ["Đã khảo sát", leads.surveyed],
              ["Đã chốt", leads.completed],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-xl bg-slate-50 p-2.5">
                <dt className="text-xs text-slate-700">{label}</dt>
                <dd className="mt-1 text-lg font-black tabular-nums text-slate-950">{number.format(Number(value))}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-slate-600">Theo ngày nhận thông tin khách hàng.</p>
          {campaigns.size > 0 ? (
            <ul className="mt-3 divide-y divide-slate-100">
              {Array.from(campaigns.entries()).sort(([, a], [, b]) => b.received - a.received).slice(0, 5).map(([campaign, counts]) => (
                <li key={campaign} className="flex items-start justify-between gap-2 py-2 text-xs">
                  <span className="min-w-0 break-all font-semibold text-slate-800">{campaign}</span>
                  <span className="shrink-0 tabular-nums text-slate-700">{counts.received} lead · {counts.completed} chốt</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-sm text-slate-600">Chưa có khách từ Google Ads trong kỳ này.</p>}
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[{ heading: "Nguồn truy cập", entries: sources }, { heading: "Trang được xem nhiều", entries: pages }].map(({ heading, entries }) => (
          <section key={heading} className={panel}>
            <h3 className="text-sm font-bold text-slate-950">{heading}</h3>
            {entries.size ? (
              <ul className="mt-2 divide-y divide-slate-100">
                {Array.from(entries.entries()).sort(([, a], [, b]) => b - a).slice(0, 5).map(([label, value]) => (
                  <li key={label} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 py-2.5 text-xs">
                    <span className="min-w-0 break-all text-slate-700">{label}</span>
                    <span className="shrink-0 font-bold tabular-nums text-slate-950">{number.format(value)}</span>
                    <div aria-hidden="true" className="col-span-2 h-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[#679ff4]" style={{width: `${Math.min(100, 100 * value / Math.max(1, totals.views))}%`}} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3 text-sm text-slate-600">Chưa có dữ liệu trong kỳ này.</p>}
          </section>
        ))}
        <section className={panel}>
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-950">
            <Activity aria-hidden="true" className="size-4 text-emerald-700" /> 30 phút gần đây
          </h3>
          <dl className="mt-5 grid grid-cols-2 gap-4 text-xs text-slate-600">
            <div><dt>Lượt xem</dt><dd className="mt-1 text-2xl font-bold text-slate-950">{number.format(recentViews)}</dd></div>
            <div><dt>Phiên có mã</dt><dd className="mt-1 text-2xl font-bold text-slate-950">{number.format(recentSessions)}</dd></div>
          </dl>
          <button type="button" onClick={onOpenVisits} className="mt-2 inline-flex min-h-10 items-center gap-1 text-xs font-bold text-fpt-dark underline-offset-4 hover:underline">
            Xem nhật ký <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </button>
        </section>
      </div>
    </div>
  );
}
