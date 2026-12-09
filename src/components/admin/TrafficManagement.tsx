"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import type { AdsLeadDays } from "@/lib/trafficLeadSummary";
import TrafficOverview from "./TrafficOverview";
import styles from "./SeoWorkspace.module.css";
import { getAdminHeaders } from "@/lib/clientAdminAuth";
import type {
  DailyTrafficBucket,
  RecentVisit,
  SuspiciousIpReport,
  FraudBlockPolicy,
} from "@/lib/trafficStorage";
import type { IpIntelResult } from "@/lib/ipIntel";
import {
  BarChart3,
  Smartphone,
  Monitor,
  RefreshCw,
  Trash2,
  Loader2,
  MapPin,
  ShieldAlert,
  Copy,
  Ban,
  ShieldCheck,
  Search,
  Wifi,
  List,
} from "lucide-react";

interface TrafficManagementProps {
  onOpenGoogleAds: () => void;
  showToast: (msg: string, type?: "success" | "error") => void;
}

function getVnDateKey(offsetDays = 0, now = new Date()): string {
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000 - offsetDays * 86400000);
  return vnTime.toISOString().slice(0, 10);
}

function formatRelativeMinutes(iso: string, now = Date.now()): string | null {
  const diffMs = now - Date.parse(iso);
  if (!Number.isFinite(diffMs) || diffMs < 0 || diffMs > 30 * 60 * 1000) return null;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Vừa xong";
  return `${mins} phút trước`;
}

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return "—";
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}p ${s}s` : `${m}p`;
}

export default function TrafficManagement({
  showToast,
  onOpenGoogleAds,
}: TrafficManagementProps) {
  const [daily, setDaily] = useState<Record<string, DailyTrafficBucket>>({});
  const [recent, setRecent] = useState<RecentVisit[]>([]);
  const [suspiciousIps, setSuspiciousIps] = useState<SuspiciousIpReport[]>([]);
  const [fraudPolicy, setFraudPolicy] = useState<FraudBlockPolicy>({
    blockForm: true,
    blockCall: true,
    blockZalo: true,
  });
  const [adsLeadDays, setAdsLeadDays] = useState<AdsLeadDays>({});
  const [section, setSection] = useState<"overview" | "visits" | "review">("overview");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [visitSearch, setVisitSearch] = useState("");
  const [visitLimit, setVisitLimit] = useState(25);
  const [updatedAt, setUpdatedAt] = useState<number>();
  const [fetchError, setFetchError] = useState(false);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const fetching = useRef(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rangeDays, setRangeDays] = useState<1 | 7 | 30>(7);
  const [ipLookupQuery, setIpLookupQuery] = useState("");
  const [ipLookupLoading, setIpLookupLoading] = useState(false);
  const [activeIpIntel, setActiveIpIntel] = useState<IpIntelResult | null>(null);
  const [ipIntelCache, setIpIntelCache] = useState<Record<string, IpIntelResult>>({});

  const handleLookupIp = async (targetIp: string) => {
    const clean = targetIp.trim();
    if (!clean) return;
    setIpLookupQuery(clean);
    if (ipIntelCache[clean]) {
      setActiveIpIntel(ipIntelCache[clean]);
      return;
    }
    setIpLookupLoading(true);
    try {
      const res = await fetch(`/api/admin/traffic/lookup?ip=${encodeURIComponent(clean)}`, {
        headers: getAdminHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.intel) {
          setActiveIpIntel(data.intel);
          setIpIntelCache((prev) => ({ ...prev, [clean]: data.intel }));
        }
      } else {
        showToast("Không thể tra cứu IP này.", "error");
      }
    } catch {
      showToast("Lỗi kết nối khi tra cứu IP.", "error");
    } finally {
      setIpLookupLoading(false);
    }
  };

  const fetchTraffic = useCallback(async (showLoading = true) => {
    if (fetching.current) return;
    fetching.current = true;
    if (showLoading) setIsLoading(true);
    try {
      const res = await fetch("/api/admin/traffic", {
        headers: getAdminHeaders(),
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Không thể tải số liệu.");
      const data = await res.json();
      setDaily(data.daily || {});
      setRecent(data.recent || []);
      setAdsLeadDays(data.adsLeadDays || {});
      setSuspiciousIps(data.suspiciousIps || []);
      if (data.fraudPolicy) setFraudPolicy(data.fraudPolicy);
      setUpdatedAt(Date.now());
      setFetchError(false);
    } catch {
      setFetchError(true);
    } finally {
      fetching.current = false;
      setIsLoading(false);
    }
  }, []);

  const handleTogglePolicy = async (key: keyof FraudBlockPolicy) => {
    setSavingPolicy(true);
    const next = { ...fraudPolicy, [key]: !fraudPolicy[key] };
    setFraudPolicy(next);
    try {
      const res = await fetch("/api/admin/traffic", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify({ type: "policy", fraudPolicy: next }),
      });
      if (!res.ok) throw new Error("Không thể cập nhật");
      const data = await res.json();
      if (data.fraudPolicy) setFraudPolicy(data.fraudPolicy);
      showToast("Đã cập nhật tùy chọn khóa thao tác.");
    } catch {
      setFraudPolicy(fraudPolicy);
      showToast("Không thể cập nhật tùy chọn khóa.", "error");
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleFraudAction = async (
    item: SuspiciousIpReport,
    action: "blocked" | "whitelisted" | "reset"
  ) => {
    const isVisitor = item.targetType === "visitor" && Boolean(item.visitorId);
    const label = isVisitor ? `thiết bị ${item.visitorId}` : `IP ${item.ip}`;
    try {
      const res = await fetch("/api/admin/traffic", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify(
          isVisitor ? { visitorId: item.visitorId, action } : { ip: item.ip, action }
        ),
      });
      if (!res.ok) throw new Error("Không thể cập nhật trạng thái");
      const data = await res.json();
      setSuspiciousIps(data.suspiciousIps || []);
      showToast(
        action === "blocked"
          ? `Đã khóa ${label}`
          : action === "whitelisted"
          ? `Đã đánh dấu ${label} an toàn`
          : `Đã đặt lại trạng thái ${label}`
      );
    } catch {
      showToast("Không thể cập nhật trạng thái.", "error");
    }
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Đã copy ${label} vào bộ nhớ tạm!`);
    } catch {
      showToast("Trình duyệt không cho phép copy tự động.", "error");
    }
  };

  const flaggedTargets = useMemo(() => {
    const ips = new Map<string, SuspiciousIpReport>();
    const visitors = new Map<string, SuspiciousIpReport>();
    for (const item of suspiciousIps) {
      if (item.status === "whitelisted") continue;
      if (item.targetType === "visitor" && item.visitorId) visitors.set(item.visitorId, item);
      else ips.set(item.ip, item);
    }
    return { ips, visitors };
  }, [suspiciousIps]);

  const dateKeys = useMemo(() => {
    const today = updatedAt ? new Date(updatedAt) : new Date();
    return Array.from({ length: rangeDays }, (_, index) => getVnDateKey(rangeDays - index - 1, today));
  }, [rangeDays, updatedAt]);

  const recent30m = recent.filter(visit => {
    const now = updatedAt ?? Date.now();
    const age = now - Date.parse(visit.timestamp);
    return age >= 0 && age < 30 * 60 * 1000;
  });
  const recentSessions = new Set(recent30m.map(visit => visit.sessionId).filter(Boolean)).size;
  const pendingCount = suspiciousIps.filter(item => item.status === "pending").length;

  const matchedVisits = useMemo(() => {
    const days = new Set(dateKeys);
    const query = visitSearch.trim().toLocaleLowerCase("vi");
    return recent.filter(visit => {
      const timestamp = Date.parse(visit.timestamp);
      if (!Number.isFinite(timestamp) || !days.has(getVnDateKey(0, new Date(timestamp)))) return false;
      if (sourceFilter !== "all" && visit.source !== sourceFilter) return false;
      const actions = visit.actions || [];
      if (actionFilter === "form" && !actions.includes("Gửi form")) return false;
      if (actionFilter === "contact" && !actions.some(action => ["Bấm gọi", "Bấm Zalo", "Bấm Messenger"].includes(action))) return false;
      if (actionFilter === "blocked" && !actions.some(action => action.startsWith("Chặn "))) return false;
      return !query || [visit.path, visit.campaign, visit.term, visit.ip, visit.location, visit.source]
        .some(value => value?.toLocaleLowerCase("vi").includes(query));
    });
  }, [actionFilter, dateKeys, recent, sourceFilter, visitSearch]);
  const displayedRecent = matchedVisits.slice(0, visitLimit);

  function openVisitLog() {
    setSourceFilter("all");
    setActionFilter("all");
    setVisitSearch("");
    setVisitLimit(25);
    setSection("visits");
  }

  useEffect(() => {
    void fetchTraffic();
    const refreshVisible = () => {
      if (document.visibilityState === "visible") void fetchTraffic(false);
    };
    const timer = window.setInterval(refreshVisible, 60_000);
    return () => window.clearInterval(timer);
  }, [fetchTraffic]);

  const handleClearTraffic = async () => {
    if (!window.confirm("Xóa toàn bộ thống kê và nhật ký truy cập, đồng thời đặt lại danh sách IP, thiết bị và tùy chọn khóa?")) {
      return;
    }
    try {
      const res = await fetch("/api/admin/traffic", {
        method: "DELETE",
        headers: getAdminHeaders(),
      });
      if (!res.ok) throw new Error("Không thể xóa dữ liệu");
      setDaily({});
      setRecent([]);
      setSuspiciousIps([]);
      setFraudPolicy({ blockForm: true, blockCall: true, blockZalo: true });
      showToast("Đã đặt lại dữ liệu lưu lượng truy cập.", "success");
    } catch {
      showToast("Không thể xóa dữ liệu.", "error");
    }
  };

  return (
    <div className="space-y-4" aria-busy={isLoading}>
      <section className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-black text-slate-950 sm:text-lg">
              <BarChart3 aria-hidden="true" className="size-5 text-fpt-dark" /> Theo dõi lưu lượng
            </h2>
            <p className="mt-1 text-xs text-slate-600" aria-live="polite">
              {fetchError ? "Cập nhật thất bại. Số liệu trên màn hình có thể chưa mới."
                : updatedAt ? `Cập nhật lúc ${new Intl.DateTimeFormat("vi-VN", { timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(updatedAt)} · Giờ Việt Nam`
                : isLoading ? "Đang tải dữ liệu…" : "Chưa tải dữ liệu"}
            </p>
          </div>
          <button type="button" onClick={() => void fetchTraffic()} disabled={isLoading} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
            <RefreshCw aria-hidden="true" className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} /> Làm mới
          </button>
        </div>
        <div className="mt-4 grid gap-3 lg:flex lg:items-center lg:justify-between">
          <div role="group" aria-label="Khu vực Lưu lượng" className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 lg:inline-grid">
            {([
              ["overview", "Tổng quan", BarChart3],
              ["visits", "Nhật ký", List],
              ["review", "Rà soát Ads", ShieldAlert],
            ] as const).map(([id, label, Icon]) => (
              <button key={id} type="button" aria-pressed={section === id} onClick={() => setSection(id)}
                className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg px-1.5 text-xs font-bold whitespace-nowrap sm:px-3 ${section === id ? "fpt-primary-action" : "text-slate-700 hover:bg-white"}`}>
                <Icon aria-hidden="true" className="hidden size-4 shrink-0 sm:block" />
                <span>{label}</span>
                {id === "review" && pendingCount > 0 && <span className="hidden rounded bg-white/20 px-1 font-black tabular-nums min-[420px]:inline-flex">{pendingCount}</span>}
              </button>
            ))}
          </div>
          {section !== "review" && (
            <div role="group" aria-label="Khoảng thời gian" className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 p-1 lg:inline-grid">
              {([[1, "Hôm nay"], [7, "7 ngày"], [30, "30 ngày"]] as const).map(([days, label]) => (
                <button key={days} type="button" aria-pressed={rangeDays === days}
                  onClick={() => { setRangeDays(days); setVisitLimit(25); }}
                  className={`min-h-10 rounded-lg px-2.5 text-xs font-bold whitespace-nowrap ${rangeDays === days ? "bg-fpt-light text-fpt-dark" : "text-slate-700 hover:bg-slate-50"}`}>
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      {section === "overview" && (
        <TrafficOverview dates={dateKeys} daily={daily} adsLeadDays={adsLeadDays}
          recentViews={recent30m.length} recentSessions={recentSessions}
          onOpenVisits={openVisitLog} onOpenGoogleAds={onOpenGoogleAds} />
      )}

      {section === "review" && (
      <section className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">IP và thiết bị cần rà soát</h3>
              <p className="mt-1 text-xs text-slate-600">{pendingCount} mục chờ xử lý. Tín hiệu từ nhật ký gần đây của website.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "blockForm", label: "Khóa gửi form" },
                { key: "blockCall", label: "Khóa bấm gọi" },
                { key: "blockZalo", label: "Khóa bấm Zalo" },
              ] as const
            ).map((opt) => {
              const active = fraudPolicy[opt.key];
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={savingPolicy}
                  aria-pressed={active}
                  onClick={() => handleTogglePolicy(opt.key)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? "bg-red-50 text-red-700 border-red-200"
                      : "bg-slate-50 text-slate-500 border-slate-200"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      active ? "bg-red-500" : "bg-slate-300"
                    }`}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}

            {suspiciousIps.some(item => item.status === "pending" && item.targetType !== "visitor") && (
              <button
                type="button"
                onClick={() =>
                  handleCopyText(
                    suspiciousIps
                      .filter((i) => i.status === "pending" && i.targetType !== "visitor")
                      .map((i) => i.ip)
                      .join("\n"),
                    "danh sách IP nghi vấn"
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép IP nghi vấn</span>
              </button>
            )}
          </div>
        </div>

        {suspiciousIps.length === 0 ? (
          <div className="py-5 px-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-800 flex items-center gap-2 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Chưa có IP hoặc thiết bị cần rà soát.
            </span>
          </div>
        ) : (
          <div role="region" aria-label="IP cần kiểm tra" tabIndex={0} className="overflow-x-auto overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600">
            <table role="table" className={`${styles.table} w-full md:min-w-[36rem] [&_th]:whitespace-nowrap text-left text-xs`}>
              <thead role="rowgroup">
                <tr role="row" className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <th role="columnheader" className="py-2.5 pr-3">IP / Thiết bị</th>
                  <th role="columnheader" className="py-2.5 px-3">Mức độ nghi vấn</th>
                  <th role="columnheader" className="py-2.5 px-3">Tần suất Ads</th>
                  <th role="columnheader" className="py-2.5 px-3">Từ khóa được gắn</th>
                  <th role="columnheader" className="py-2.5 px-3">Trạng thái</th>
                  <th role="columnheader" className="py-2.5 pl-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="divide-y divide-slate-100">
                {suspiciousIps.map((item) => (
                  <tr role="row"
                    key={
                      item.targetType === "visitor" && item.visitorId
                        ? `v_${item.visitorId}`
                        : `ip_${item.ip}`
                    }
                    className={
                      item.status === "pending" && item.riskLevel === "high"
                        ? "bg-red-50/40 hover:bg-red-50/70"
                        : "hover:bg-slate-50/70"
                    }
                  >
                    <td role="cell" data-label="IP / Thiết bị" className="py-2.5 pr-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs font-black text-slate-900">
                          {item.ip}
                        </span>
                        {item.targetType === "visitor" && (
                          <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[10px] font-bold">
                            Thiết bị lặp
                          </span>
                        )}
                        {item.hasConversion && (
                          <span
                            className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold"
                            title={(item.conversionActions || []).join(", ")}
                          >
                            Tương tác ({(item.conversionActions || []).join(", ")})
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {item.location} • {item.device}
                        {item.isp ? ` • ${item.isp}` : ""}
                        {item.visitorId ? ` • ${item.visitorId}` : ""}
                      </div>
                    </td>
                    <td role="cell" data-label="Mức độ" className="py-2.5 px-3">
                      {item.riskLevel === "high" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold text-[10.5px] border border-red-200">
                          🔴 Nghi vấn cao
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10.5px] border border-amber-200">
                          🟠 Cần theo dõi
                        </span>
                      )}
                      {item.reason && (
                        <div className="text-[10.5px] text-slate-600 mt-1 font-medium">
                          {item.reason}
                        </div>
                      )}
                    </td>
                    <td role="cell" data-label="Lượt Ads" className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">
                        {item.totalAdsClicks} lượt xem Ads
                      </div>
                      <div className="text-[10.5px] text-slate-500">
                        {item.uniqueGclids > 0
                          ? `${item.uniqueGclids} mã GCLID riêng`
                          : `${item.uniqueSessions} phiên`}
                      </div>
                    </td>
                    <td role="cell" data-label="Từ khóa" className="py-2.5 px-3">
                      {item.keywords.length > 0 ? (
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {item.keywords.map((kw) => (
                            <span
                              key={kw}
                              className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[10.5px] font-semibold"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td role="cell" data-label="Trạng thái" className="py-2.5 px-3">
                      {item.status === "blocked" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-white text-[10.5px] font-bold">
                          Đang khóa
                        </span>
                      ) : item.status === "whitelisted" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px] font-bold">
                          Đã bỏ qua
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 text-[10.5px] font-bold">
                          Chờ xử lý
                        </span>
                      )}
                    </td>
                    <td role="cell" data-label="Thao tác" className="py-2.5 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {item.targetType !== "visitor" && (
                          <button
                            type="button"
                            onClick={() => handleCopyText(item.ip, `IP ${item.ip}`)}
                            className="min-h-9 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                            title="Sao chép IP để kiểm tra"
                          >
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </button>
                        )}
                        {item.status !== "blocked" && (
                          <button
                            type="button"
                            onClick={() => handleFraudAction(item, "blocked")}
                            className="min-h-9 px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                            title="Khóa gửi form/bấm gọi/Zalo cho đối tượng này"
                          >
                            <Ban className="w-3 h-3" />
                            <span>Khóa</span>
                          </button>
                        )}
                        {item.status !== "whitelisted" ? (
                          <button
                            type="button"
                            onClick={() => handleFraudAction(item, "whitelisted")}
                            className="min-h-9 px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold text-[11px] cursor-pointer"
                            title="Đánh dấu an toàn"
                          >
                            Bỏ qua
                          </button>
                        ) : null}
                        {item.status !== "pending" && (
                          <button
                            type="button"
                            onClick={() => handleFraudAction(item, "reset")}
                            className="min-h-9 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-[11px] cursor-pointer"
                          >
                            Hoàn tác
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-4 text-xs text-slate-600">Khóa áp dụng trên website cho các thao tác đang bật. Đối chiếu mục Lượt nhấp không hợp lệ trong Google Ads trước khi loại trừ IP.</p>
      </section>
      )}

      {section === "visits" && (
      <section className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-950">Nhật ký truy cập</h3>
            <p className="mt-1 text-xs text-slate-600">{matchedVisits.length} lượt khớp bộ lọc · Lưu tối đa 500 lượt gần nhất</p>
          </div>
          <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">{recent30m.length} lượt trong 30 phút</span>
        </div>
        <div className="my-4 grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1fr)_minmax(9rem,auto)_minmax(9rem,auto)]">
          <label className="col-span-2 flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 px-3 md:col-span-1">
            <Search aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
            <input type="search" aria-label="Tìm nhật ký" placeholder="Tìm trang, chiến dịch, từ khóa hoặc IP"
              value={visitSearch} onChange={event => { setVisitSearch(event.target.value); setVisitLimit(25); }}
              className="min-h-11 min-w-0 w-full bg-transparent text-sm text-slate-900" />
          </label>
          <select aria-label="Nguồn truy cập" value={sourceFilter} onChange={event => { setSourceFilter(event.target.value); setVisitLimit(25); }}
            className="min-h-11 min-w-0 rounded-xl border border-slate-200 bg-white px-2 text-sm text-slate-800">
            <option value="all">Mọi nguồn</option><option>Google Ads</option><option>Google Search</option>
            {Array.from(new Set(recent.map(visit => visit.source))).filter(source => !["Google Ads", "Google Search"].includes(source)).sort().map(source => <option key={source}>{source}</option>)}
          </select>
          <select aria-label="Hành động" value={actionFilter} onChange={event => { setActionFilter(event.target.value); setVisitLimit(25); }}
            className="min-h-11 min-w-0 rounded-xl border border-slate-200 bg-white px-2 text-sm text-slate-800">
            <option value="all">Mọi hành động</option>
            <option value="form">Bấm gửi form</option>
            <option value="contact">Bấm liên hệ</option>
            <option value="blocked">Bị chặn</option>
          </select>
        </div>
        <details className="mb-4 rounded-xl border border-slate-200 px-3 text-xs">
          <summary className="cursor-pointer py-3 font-bold text-slate-700">Tra cứu IP và quản lý nhật ký</summary>
          <div className="flex flex-wrap items-center gap-2 pb-3">
            <form onSubmit={event => { event.preventDefault(); void handleLookupIp(ipLookupQuery); }} className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <input type="text" aria-label="Địa chỉ IP" value={ipLookupQuery} onChange={event => setIpLookupQuery(event.target.value)}
                placeholder="Địa chỉ IP" className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-2 font-mono" />
              <button type="submit" disabled={ipLookupLoading || !ipLookupQuery.trim()}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-slate-100 px-3 font-bold disabled:opacity-50">
                {ipLookupLoading ? <Loader2 aria-hidden="true" className="size-3.5 animate-spin" /> : <Search aria-hidden="true" className="size-3.5" />} Tra IP
              </button>
            </form>
            {recent.length > 0 && (
              <button type="button" onClick={handleClearTraffic} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 font-bold text-red-800 hover:bg-red-50">
                <Trash2 aria-hidden="true" className="size-3.5" /> Đặt lại lưu lượng
              </button>
            )}
          </div>
        </details>

        {activeIpIntel && (
          <div className="mb-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                {activeIpIntel.ip}
              </span>
              <span className="font-bold text-blue-700">
                {activeIpIntel.isp}
                {activeIpIntel.asn ? ` (${activeIpIntel.asn})` : ""}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-orange-50 text-fpt-orange border border-orange-200 font-bold text-[11px]">
                {activeIpIntel.connectionHint}
              </span>
              <span className="text-slate-600 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-fpt-orange" />
                {activeIpIntel.location}
              </span>
              {activeIpIntel.isHosting && (
                <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[10px]">
                  ⚠️ Datacenter / Bot
                </span>
              )}
              {activeIpIntel.isProxy && (
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                  🛡️ VPN / Proxy
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActiveIpIntel(null)}
              className="text-slate-400 hover:text-slate-700 text-xs font-bold cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}

        {displayedRecent.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
            {recent.length ? "Không có lượt truy cập khớp bộ lọc." : "Chưa có lượt truy cập được ghi nhận."}
          </p>
        ) : (
          <div role="region" aria-label="Nhật ký truy cập chi tiết" tabIndex={0} className="overflow-x-auto overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600">
            <table role="table" className={`${styles.table} w-full md:min-w-[36rem] [&_th]:whitespace-nowrap text-left text-xs`}>
              <thead role="rowgroup">
                <tr role="row" className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <th role="columnheader" className="py-2.5 pr-3">Thời gian &amp; Ở lại</th>
                  <th role="columnheader" className="py-2.5 px-3">IP &amp; Vị trí</th>
                  <th role="columnheader" className="py-2.5 px-3">Trang &amp; Hành động</th>
                  <th role="columnheader" className="py-2.5 px-3">Nguồn truy cập</th>
                  <th role="columnheader" className="py-2.5 pl-3">Thiết bị &amp; Mạng</th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="divide-y divide-slate-100">
                {displayedRecent.map((v) => {
                  const rel = formatRelativeMinutes(v.timestamp, updatedAt);
                  const fraudInfo = (v.visitorId ? flaggedTargets.visitors.get(v.visitorId) : undefined)
                    || (v.ip ? flaggedTargets.ips.get(v.ip) : undefined);
                  const actions = v.actions && v.actions.length > 0 ? v.actions : [];
                  return (
                    <tr role="row"
                      key={v.id}
                      className={
                        fraudInfo
                          ? "bg-red-50/35 hover:bg-red-50/60"
                          : "hover:bg-slate-50/70"
                      }
                    >
                      <td role="cell" data-label="Thời gian và ở lại" className="py-2.5 pr-3 whitespace-nowrap">
                        <div className="text-slate-700 font-medium">
                          {new Date(v.timestamp).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          {rel ? (
                            <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                              {rel}
                            </span>
                          ) : (
                            <span className="text-[10.5px] text-slate-400">
                              {new Date(v.timestamp).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                            </span>
                          )}
                          <span className="inline-block text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                            {formatDuration(v.durationSeconds)}
                          </span>
                        </div>
                      </td>
                      <td role="cell" data-label="IP và vị trí" className="py-2.5 px-3">
                        {(() => {
                          const cachedIntel = v.ip ? ipIntelCache[v.ip] : undefined;
                          const displayIsp = v.isp || cachedIntel?.isp;
                          const displayAsn = v.asn || cachedIntel?.asn;
                          const displayCat = v.ipCategory || cachedIntel?.category;
                          return (
                            <>
                              <div className="font-mono text-[11px] font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                                <span>{v.ip || "—"}</span>
                                {v.ip && !displayIsp && (
                                  <button
                                    type="button"
                                    onClick={() => handleLookupIp(v.ip!)}
                                    className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 font-sans text-[9.5px] font-bold cursor-pointer"
                                    title="Tra cứu nhà mạng & loại kết nối cho IP này"
                                  >
                                    Tra nhà mạng
                                  </button>
                                )}
                                {fraudInfo && (
                                  <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 border border-red-200 font-sans text-[9.5px] font-black">
                                    ⚠️ Lặp {fraudInfo.totalAdsClicks}x
                                  </span>
                                )}
                                {displayCat === "hosting" && (
                                  <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 border border-red-200 font-sans text-[9.5px] font-bold">
                                    Bot/Server
                                  </span>
                                )}
                                {displayCat === "proxy" && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 font-sans text-[9.5px] font-bold">
                                    VPN/Proxy
                                  </span>
                                )}
                              </div>
                              {displayIsp && displayIsp !== "Không xác định" && (
                                <div className="text-[10.5px] font-semibold text-blue-700 mt-0.5">
                                  {displayIsp}
                                  {displayAsn ? ` • ${displayAsn}` : ""}
                                </div>
                              )}
                              <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 text-fpt-orange shrink-0" />
                                <span>{cachedIntel?.location || v.location || "Không xác định"}</span>
                              </div>
                            </>
                          );
                        })()}
                      </td>
                      <td role="cell" data-label="Trang và hành động" className="py-2.5 px-3">
                        <div className="font-mono text-[11px] text-slate-800">{v.path}</div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {actions.length > 0 ? (
                            actions.map((act) => (
                              <span
                                key={act}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                  act.startsWith("Chặn ")
                                    ? "bg-red-50 text-red-700 border-red-200"
                                    : act === "Gửi form"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-blue-50 text-blue-700 border-blue-200"
                                }`}
                              >
                                {act === "Gửi form" ? "Bấm gửi form" : act}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-slate-400">Chỉ xem</span>
                          )}
                        </div>
                      </td>
                      <td role="cell" data-label="Nguồn truy cập" className="py-2.5 px-3">
                        <div className="font-bold text-slate-800">{v.source}</div>
                        <div className="text-[11px] text-slate-500">
                          {v.sourceDetail || "—"}
                        </div>
                        {(v.campaign || v.term) && (
                          <div className="text-[10.5px] text-blue-700 font-mono mt-0.5">
                            {v.campaign ? `Camp: ${v.campaign}` : ""}{" "}
                            {v.term ? `• KW: ${v.term}` : ""}
                          </div>
                        )}
                      </td>
                      <td role="cell" data-label="Thiết bị và mạng" className="py-2.5 pl-3 whitespace-nowrap">
                        {(() => {
                          const cachedIntel = v.ip ? ipIntelCache[v.ip] : undefined;
                          const netLabel =
                            v.networkType && v.networkType !== "Không rõ"
                              ? v.networkType
                              : cachedIntel?.connectionHint;
                          const isMobileNet =
                            netLabel?.includes("Di động") || netLabel?.includes("4G") || netLabel?.includes("3G");
                          const isBotNet =
                            netLabel?.includes("Bot") || netLabel?.includes("Proxy");
                          return (
                            <>
                              <div className="flex items-center gap-1 flex-wrap">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                                  {v.device === "mobile" ? (
                                    <>
                                      <Smartphone className="w-3 h-3" /> Mobile
                                    </>
                                  ) : (
                                    <>
                                      <Monitor className="w-3 h-3" /> Desktop
                                    </>
                                  )}
                                </span>
                                {netLabel && netLabel !== "Không rõ" && (
                                  <span
                                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border font-bold text-[10px] ${
                                      isBotNet
                                        ? "bg-red-50 text-red-700 border-red-200"
                                        : isMobileNet
                                        ? "bg-blue-50 text-blue-700 border-blue-200"
                                        : "bg-orange-50 text-fpt-orange border-orange-200"
                                    }`}
                                  >
                                    <Wifi className="w-2.5 h-2.5" />
                                    {netLabel}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10.5px] text-slate-500 mt-0.5">
                                {[v.browser, v.os].filter(Boolean).join(" • ") || "—"}
                                {v.visitorId ? ` • ${v.visitorId.slice(0, 8)}` : ""}
                                {v.networkDetail ? ` • ${v.networkDetail}` : ""}
                              </div>
                            </>
                          );
                        })()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {matchedVisits.length > visitLimit && (
          <button type="button" onClick={() => setVisitLimit(limit => limit + 25)}
            className="mt-3 min-h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-800 hover:bg-slate-50">
            Xem thêm lượt truy cập
          </button>
        )}
      </section>
      )}
    </div>
  );
}
