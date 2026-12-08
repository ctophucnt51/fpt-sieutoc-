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
  const metrics = [
    { label: "Lượt xem", value: totals.views, detail: totals.views ? `${Math.round(totals.mobile / totals.views * 100)}% trên mobile` : "Theo bộ đếm website", icon: Eye },
    { label: "Phiên truy cập", value: totals.sessions, detail: "Phiên mới được ghi nhận", icon: Users },
    { label: "Lượt xem Ads", value: totals.adsViews, detail: "Nguồn do website ghi nhận", icon: ChartNoAxesCombined },
    { label: "Lead Google Ads", value: leads.received, detail: `${number.format(leads.completed)} đã chốt hợp đồng`, icon: ContactRound },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {metrics.map(({ label, value, detail, icon: Icon }) => (
          <div key={label} className={panel}>
            <div className="flex items-center gap-2 text-slate-700">
              <Icon aria-hidden="true" className="size-4 shrink-0 text-fpt-dark" />
              <h3 className="text-xs font-bold sm:text-sm">{label}</h3>
            </div>
            <p className="mt-2 text-2xl font-black tabular-nums leading-none text-slate-950 sm:text-3xl">{number.format(value)}</p>
            <p className="mt-2 text-xs text-slate-600">{detail}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <section className={`${panel} xl:col-span-3`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-950">Lượt xem theo ngày</h3>
            <div className="flex flex-wrap gap-3 text-xs text-slate-600">
              <span><i className="mr-1 inline-block size-2.5 rounded-sm bg-fpt-orange" /> Google Ads</span>
              <span><i className="mr-1 inline-block size-2.5 rounded-sm bg-slate-300" /> Nguồn khác</span>
            </div>
          </div>
          {totals.views > 0 ? (
            <div>
              <div className="mt-5 flex h-32 items-end justify-around gap-px border-b border-slate-200 sm:h-40 sm:gap-1.5">
                {points.map(({ date, views, adsViews }) => (
                  <div key={date} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                    <div className="mx-auto flex w-full max-w-14 flex-col justify-end overflow-hidden rounded-t-sm"
                      title={`${shortDate(date)} · ${number.format(views)} lượt xem · ${number.format(adsViews)} từ Ads`}
                      style={{ height: `${views ? Math.max(3, views / maxViews * 100) : 0}%` }}
                      role="img" aria-label={`${shortDate(date)}, ${number.format(views)} lượt xem, ${number.format(adsViews)} từ Ads`}>
                      <div className="grow bg-slate-300" />
                      <div className="bg-fpt-orange" style={{ height: `${views ? adsViews / views * 100 : 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-xs tabular-nums text-slate-600">
                <span>{shortDate(dates[0])}</span>
                {dates.length > 1 && <span>{shortDate(dates[dates.length - 1])}</span>}
              </div>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-slate-600">Chưa có lượt xem trong kỳ này.</p>
          )}
        </section>

        <section className={`${panel} xl:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-950">Lead theo chiến dịch</h3>
            <button type="button" onClick={onOpenGoogleAds} className="inline-flex min-h-10 items-center gap-1 px-1 text-xs font-bold text-fpt-dark underline-offset-4 hover:underline">
              Mở Google Ads <ArrowUpRight aria-hidden="true" className="size-3.5" />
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
          <p className="mt-2 text-xs text-slate-600">Theo ngày nhận lead và trạng thái hiện tại.</p>
          {campaigns.size > 0 ? (
            <ul className="mt-3 divide-y divide-slate-100">
              {Array.from(campaigns.entries()).sort(([, a], [, b]) => b.received - a.received).slice(0, 5).map(([campaign, counts]) => (
                <li key={campaign} className="flex items-start justify-between gap-2 py-2 text-xs">
                  <span className="min-w-0 break-all font-semibold text-slate-800">{campaign}</span>
                  <span className="shrink-0 tabular-nums text-slate-700">{counts.received} lead · {counts.completed} chốt</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-sm text-slate-600">Chưa có lead từ Google Ads trong kỳ này.</p>}
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[{ heading: "Nguồn truy cập", entries: sources }, { heading: "Trang được xem nhiều", entries: pages }].map(({ heading, entries }) => (
          <section key={heading} className={panel}>
            <h3 className="text-sm font-bold text-slate-950">{heading}</h3>
            {entries.size ? (
              <ul className="mt-2 divide-y divide-slate-100">
                {Array.from(entries.entries()).sort(([, a], [, b]) => b - a).slice(0, 5).map(([label, value]) => (
                  <li key={label} className="flex items-start justify-between gap-3 py-2 text-xs">
                    <span className="min-w-0 break-all text-slate-700">{label}</span>
                    <span className="shrink-0 font-bold tabular-nums text-slate-950">{number.format(value)}</span>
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
          <p className="mt-3 text-sm text-slate-700">
            <strong className="font-black text-slate-950">{number.format(recentViews)}</strong> lượt xem · {number.format(recentSessions)} phiên có mã
          </p>
          <button type="button" onClick={onOpenVisits} className="mt-2 inline-flex min-h-10 items-center gap-1 text-xs font-bold text-fpt-dark underline-offset-4 hover:underline">
            Xem nhật ký <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </button>
        </section>
      </div>
    </div>
  );
}
