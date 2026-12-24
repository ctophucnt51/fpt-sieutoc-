"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import type { SeoInventoryItem } from "@/lib/seoMemory";
import { detailedStatusLabels, indexCsv, indexRow, indexStatus, indexTime, statusLabels } from "@/lib/seoIndexReport";

const colors = {
  indexed: "text-emerald-300", excluded: "text-amber-300", invalid: "text-red-300",
  unknown: "text-sky-300", unchecked: "text-slate-300",
};
const control = "min-h-11 min-w-0 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50";
const normalize = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");

export default function SeoIndexReport({ pages, ready, busy, inspect, sitemapAt, usage, refreshSelection }: {
  refreshSelection: (routes: string[], signal: AbortSignal, progress: (done: number) => void) => Promise<void>;
  pages: SeoInventoryItem[];
  ready: boolean;
  busy: boolean;
  inspect: (route?: string) => void;
  sitemapAt?: string;
  usage?: import("@/lib/seoMemory").SeoApiUsageStore;
}) {
  const [filter, setFilter] = useState("all");
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");
  const controller = useRef<AbortController | null>(null);
  const [sync, setSync] = useState<{done:number; total:number; stopping:boolean} | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const now = Date.now();
  const today = new Date(now + 7 * 3600000).toISOString().slice(0,10);
  const used = usage?.dayKey === today ? usage.dailyCounts.gsc_inspection || 0 : 0;
  const limit = usage?.dailyLimits.gsc_inspection ?? 120;
  const rows = pages.map(p => indexRow(p, now));
  const counts = (key: string) => rows.filter(r => r.status === key).length;
  const errors = rows.filter(r => r.item.googleIndexError).length;
  const stale = rows.filter(r => r.stale).length;
  const lost = rows.filter(r => r.lost).length;
  const confirmed = counts("indexed");
  const known = confirmed + counts("excluded") + counts("invalid");
  const matches = rows.filter(({status,item,stale,lost}) => {
    if (group === "articles" && !item.route.startsWith("/tin-tuc/")) return false;
    if (group === "pages" && item.route.startsWith("/tin-tuc/")) return false;
    if (filter === "errors" ? !item.googleIndexError : filter === "old" ? !stale :
      filter === "lost" ? !lost : filter !== "all" && filter !== status) return false;
    return normalize([item.url,item.title,item.googleIndex?.coverage,item.googleIndexError?.message].join(" ")).includes(normalize(query.trim()));
  }).sort((a,b) => a.priority - b.priority ||
    (a.item.googleIndex?.checkedAt || "").localeCompare(b.item.googleIndex?.checkedAt || "") ||
    a.item.route.localeCompare(b.item.route));
  const refreshCount = Math.min(matches.length, Math.max(0,limit-used));
  const refresh = async () => {
    if (!refreshCount || controller.current || busy) return;
    // Freeze the requested routes. Their status and sort order can change after every batch.
    const routes = matches.slice(0, refreshCount).map(row => row.item.route);
    const run = new AbortController();
    controller.current = run;
    setSync({ done:0, total:routes.length, stopping:false });
    try {
      await refreshSelection(routes, run.signal, done => setSync(prev => prev && { ...prev, done }));
    } finally {
      controller.current = null;
      setSync(null);
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([indexCsv(matches)], {type:"text/csv;charset=utf-8"}));
    const a = document.createElement("a");
    a.href = url;
    a.download = "gofpt-index-" + new Date().toISOString().slice(0,10) + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <section className="space-y-4 text-sm text-slate-700" aria-label="Báo cáo lập chỉ mục">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 className="font-bold text-slate-950">Google Search Console · URL Inspection</h3>
        <p className="mt-1 text-xs text-slate-500">Lần nhận sitemap gần nhất (giờ Việt Nam) · {indexTime(sitemapAt)}</p>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <button type="button" disabled={!ready || busy || used >= limit} onClick={() => inspect()} className="fpt-primary-action flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold disabled:opacity-50">
          <RefreshCw size={15} className={busy ? "animate-spin" : ""}/> Kiểm tra lô tiếp theo
        </button>
        <button type="button" className={control+" flex items-center gap-2"} disabled={!matches.length} onClick={download}><Download size={15}/> Xuất CSV ({matches.length})</button>
      </div>
    </div>
    {ready && (
      <p className="text-xs text-slate-600">
        Hạn mức nội bộ GOFPT hôm nay · <strong>{used}/{limit}</strong> lượt (tự động tối đa 100 lượt, dự phòng thủ công 20 lượt · hạn mức Google API gốc là 2.000 lượt/ngày/property). Lô định kỳ chỉ đọc tối đa 12 URL đến hạn.
      </p>
    )}
    {!ready && <p className="rounded-lg border border-amber-500/40 p-3 text-amber-200">Chưa thể kiểm tra trực tiếp. Kiểm tra kết nối Search Console, quyền truy cập và cấu hình URL Inspection. Bên dưới là dữ liệu đã lưu.</p>}
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <strong className="text-base text-slate-950">{known ? "Đã lập chỉ mục · "+confirmed+"/"+known+" URL" : "Chưa có kết luận từ Google"}</strong>
        <strong className="text-lg text-emerald-300">{known ? (100*confirmed/known).toLocaleString("vi-VN",{maximumFractionDigits:1})+"%" : "—"}</strong>
      </div>
      <p className="mt-1 text-xs leading-5 text-slate-600">Tỷ lệ chỉ tính trên URL có kết luận gần nhất từ Google (toàn sitemap, gồm cả trang pháp lý). Chế độ xuất bản, Dashboard và Telegram tính riêng trên URL SEO đủ điều kiện (đã loại trang pháp lý &amp; 301). Gửi sitemap, IndexNow và kiểm tra kỹ thuật là các bước riêng.</p>
    </div>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {Object.entries({all:"URL trong sitemap", ...statusLabels}).map(([key,label]) =>
        <button key={key} type="button" aria-pressed={filter===key} onClick={()=>setFilter(key)} className="min-w-0 rounded-xl border border-slate-200 p-3 text-left hover:bg-slate-50 aria-pressed:ring-2 aria-pressed:ring-orange-400">
          <span className={'block text-xl font-bold '+(key==="all"?"text-slate-950":colors[key as keyof typeof colors])}>{key==="all"?pages.length:counts(key)}</span>
          <span className="text-xs font-semibold">{label}</span>
        </button>)}
    </div>
    <div className="flex flex-wrap gap-2 text-xs">
      {([["lost","Mất chỉ mục",lost],["errors","Lỗi kiểm tra",errors],["old","Dữ liệu ≥ 7 ngày",stale]] as const).map(([key,title,n]) =>
        <button key={key} type="button" className={control+" aria-pressed:ring-2 aria-pressed:ring-orange-400"} aria-pressed={filter===key} onClick={()=>setFilter(filter===key?"all":key)}>{title} · {n}</button>)}
    </div>
    <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
      <input className={control+" font-normal"} type="search" aria-label="Tìm trang" placeholder="Tìm URL, tiêu đề hoặc lý do" value={query} onChange={e=>setQuery(e.target.value)}/>
      <select className={control} value={group} aria-label="Nhóm trang" onChange={e=>setGroup(e.target.value)}>
        <option value="all">Mọi loại trang</option><option value="articles">Bài viết</option><option value="pages">Các trang khác</option>
      </select>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
      <span aria-live="polite">{matches.length} / {pages.length} URL · Ưu tiên trang mất chỉ mục và lỗi</span>
      <button type="button" className="min-h-11 font-semibold text-fpt-orange" onClick={()=>{setQuery("");setFilter("all");setGroup("all")}}>Xóa bộ lọc</button>
    </div>
    {ready && <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
      {sync ? <div className="flex flex-wrap items-center justify-between gap-2">
        <span role="status">Đang cập nhật từ Google · {sync.done}/{sync.total} URL</span>
        <button type="button" className={control} disabled={sync.stopping} onClick={() => {
          controller.current?.abort();
          setSync({ ...sync, stopping:true });
        }}>{sync.stopping ? "Đang dừng…" : "Dừng sau lô này"}</button>
      </div> : <button type="button" className={control} disabled={busy || !refreshCount} onClick={refresh}>
        Cập nhật từ Google ({refreshCount} URL)
      </button>}
      <p className="leading-5 text-slate-600">Đọc lại ngay các URL theo bộ lọc, kể cả khi chưa đến hạn. Mỗi URL dùng ít nhất 1 lượt. Giữ trang mở đến khi xong.</p>
    </div>}
    <div className="divide-y divide-slate-100 border-y border-slate-200">
      {!matches.length && <p className="py-5">Không có trang phù hợp.</p>}
      {matches.map(({item,status,detailedState,tip,stale,lost})=>{
        const g=item.googleIndex;
        return <article key={item.route} className="min-w-0 space-y-2 py-4 [overflow-wrap:anywhere]">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1 basis-52">
              <h4 className="font-bold text-slate-950">{item.title || item.route}</h4>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-300 underline-offset-2 hover:underline">{item.route}</a>
            </div>
            <strong className={colors[status]}>{detailedStatusLabels[detailedState]}</strong>
          </div>
          {lost && <p className="font-semibold text-red-300">Đã từng được lập chỉ mục{g?.lastIndexedAt ? " · Xác nhận gần nhất "+indexTime(g.lastIndexedAt) : ""}</p>}
          {item.googleIndexError && <p className="text-amber-200">Lỗi kiểm tra {indexTime(item.googleIndexError.at)} · {item.googleIndexError.message}</p>}
          {g?.coverage && <p>{g.coverage}</p>}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span>Kết quả lúc · {indexTime(g?.checkedAt)}</span>
            <span>Google thu thập · {indexTime(g?.lastCrawlAt)}</span>
            {stale && <span className="text-amber-300">Cần cập nhật</span>}
          </div>
          <p className="text-xs leading-5">{tip}</p>
          <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
            <details className="min-w-0 flex-1 basis-32 leading-6">
              <summary className="min-h-11 cursor-pointer py-2.5 font-semibold text-slate-800">Chi tiết Google</summary>
              <p>Canonical khai báo · {g?.userCanonical || "—"}</p>
              <p>Canonical Google · {g?.googleCanonical || "—"}</p>
              <p>Robots · {g?.robotsTxtState || "—"} · Lập chỉ mục · {g?.indexingState || "—"} · Tải trang · {g?.pageFetchState || "—"}</p>
              {g?.previousVerdict && <p>Thay đổi gần nhất · {statusLabels[indexStatus(g.previousVerdict)]} → {statusLabels[status]} · {indexTime(g.changedAt)}</p>}
            </details>
            <button type="button" className={control} disabled={!ready || busy || used >= limit} onClick={()=>inspect(item.route)}>{g?"Kiểm tra lại":"Kiểm tra URL"}</button>
          </div>
        </article>
      })}
    </div>
    <p className="text-xs text-slate-500">Kết quả là dữ liệu tại lần kiểm tra gần nhất. Lỗi kiểm tra giữ nguyên kết quả trước. Các bộ lọc bổ sung có thể trùng nhau.</p>
  </section>;
}
