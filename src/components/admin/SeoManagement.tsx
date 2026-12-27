"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { getAdminHeaders } from "@/lib/clientAdminAuth";
import type { WatchlistKeyword, GscCacheData } from "@/lib/seoStorage";
import type { PageAuditResult } from "@/lib/seoAuditor";
import {
  classifyAndSummarizeGscQueries,
  GSC_QUERY_CATEGORY_META,
  type GscQueryFilterMode,
} from "@/lib/gscQueryClassifier";
import SeoIntelligenceCenter from "@/components/admin/SeoIntelligenceCenter";
import styles from "./SeoWorkspace.module.css";
import {
  Search,
  TrendingUp,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Settings,
  BarChart3,
  Globe,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  FileSearch,
  Zap,
  Trophy,
  LayoutDashboard,
  MousePointer2,
  Eye,
  ChevronDown,
} from "lucide-react";

interface PublicSeoConfig {
  gscSettings: {
    siteUrl: string;
    serviceAccountEmail: string;
    hasPrivateKey: boolean;
    connected: boolean;
    lastSyncedAt?: string;
    lastError?: string;
  };
  serperSettings: {
    hasApiKey: boolean;
    targetDomain: string;
    location: string;
    connected: boolean;
    lastCheckedAt?: string;
    lastError?: string;
  };
  watchlistKeywords: WatchlistKeyword[];
  gscCache: GscCacheData | null;
}

interface SeoManagementProps {
  onShowToast: (msg: string, type?: "success" | "error") => void;
}

const sections = [
  { id: "workspace", title: "Vận hành SEO", icon: LayoutDashboard },
  { id: "ranks", title: "Thứ hạng", icon: TrendingUp },
  { id: "audit", title: "Kiểm tra trang", icon: FileSearch },
  { id: "settings", title: "Kết nối API", icon: Settings },
] as const;

export default function SeoManagement({ onShowToast }: SeoManagementProps) {
  const [subTab, setSubTab] = useState<(typeof sections)[number]["id"]>("workspace");
  const [seoData, setSeoData] = useState<PublicSeoConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isCheckingAllSerp, setIsCheckingAllSerp] = useState(false);
  const [checkingSingleId, setCheckingSingleId] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<"7d" | "28d" | "90d">("28d");

  // Watchlist add & collapse state (default collapsed)
  const [showWatchlistPanel, setShowWatchlistPanel] = useState(false);
  const [newKeyword, setNewKeyword] = useState("");
  const [newTargetUrl, setNewTargetUrl] = useState("/");
  const [querySearch, setQuerySearch] = useState("");
  const [queryFilter, setQueryFilter] = useState<GscQueryFilterMode>("business");

  // GSC Settings state
  const [siteUrl, setSiteUrl] = useState("https://gofpt.vn/");
  const [serviceAccountEmail, setServiceAccountEmail] = useState("");
  const [serviceAccountJson, setServiceAccountJson] = useState("");
  const [isSavingGsc, setIsSavingGsc] = useState(false);

  // Serper.dev Settings state
  const [serperApiKey, setSerperApiKey] = useState("");
  const [serperDomain, setSerperDomain] = useState("gofpt.vn");
  const [serperLocation, setSerperLocation] = useState("Can Tho, Vietnam");
  const [isSavingSerper, setIsSavingSerper] = useState(false);

  // Site Audit state
  const [auditResults, setAuditResults] = useState<PageAuditResult[]>([]);
  const [avgAuditScore, setAvgAuditScore] = useState<number | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditFilter, setAuditFilter] = useState<"all" | "issues" | "ads">("all");

  const onShowToastRef = useRef(onShowToast);
  onShowToastRef.current = onShowToast;

  const loadSeoData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/seo", { headers: getAdminHeaders() });
      const data = await res.json();
      if (res.ok && data.seo) {
        setSeoData(data.seo);
        setSiteUrl(data.seo.gscSettings.siteUrl || "https://gofpt.vn/");
        setServiceAccountEmail(data.seo.gscSettings.serviceAccountEmail || "");
        if (data.seo.serperSettings) {
          setSerperDomain(data.seo.serperSettings.targetDomain || "gofpt.vn");
          setSerperLocation(data.seo.serperSettings.location || "Can Tho, Vietnam");
        }
        if (data.seo.gscCache?.dateRange) {
          setDateRange(data.seo.gscCache.dateRange);
        }
      }
    } catch {
      onShowToastRef.current("Không thể tải dữ liệu SEO.", "error");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSeoData();
  }, [loadSeoData]);

  const handleSyncGsc = async (range = dateRange) => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify({ action: "sync_gsc", dateRange: range }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSeoData(data.seo);
        onShowToast(data.message || "Đồng bộ Google Search Console thành công!", "success");
      } else {
        if (!seoData?.gscSettings.connected) {
          setSubTab("settings");
        }
        onShowToast(data.message || "Chưa thể đồng bộ Google Search Console.", "error");
      }
    } catch {
      onShowToast("Lỗi kết nối tới máy chủ.", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCheckAllSerp = async () => {
    if (!seoData?.serperSettings?.connected) {
      setSubTab("settings");
      onShowToast("Vui lòng nhập Serper.dev API Key trước khi quét Top đối thủ!", "error");
      return;
    }
    setIsCheckingAllSerp(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify({ action: "check_serp_all" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSeoData(data.seo);
        onShowToast(data.message || "Đã check Top đối thủ thành công!", "success");
      } else {
        onShowToast(data.message || "Lỗi khi check Top đối thủ.", "error");
      }
    } catch {
      onShowToast("Lỗi kết nối tới máy chủ.", "error");
    } finally {
      setIsCheckingAllSerp(false);
    }
  };

  const handleCheckSingleSerp = async (id: string) => {
    if (!seoData?.serperSettings?.connected) {
      setSubTab("settings");
      onShowToast("Vui lòng nhập Serper.dev API Key trước khi quét!", "error");
      return;
    }
    setCheckingSingleId(id);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify({ action: "check_serp_single", id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSeoData(data.seo);
        onShowToast(data.message, "success");
      } else {
        onShowToast(data.message || "Lỗi khi check từ khóa.", "error");
      }
    } catch {
      onShowToast("Lỗi kết nối tới máy chủ.", "error");
    } finally {
      setCheckingSingleId(null);
    }
  };

  const handleSaveGscSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingGsc(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify({
          action: "save_gsc_settings",
          siteUrl,
          serviceAccountEmail,
          serviceAccountJson: serviceAccountJson.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSeoData(data.seo);
        setServiceAccountJson("");
        onShowToast("Đã lưu cấu hình Google Search Console API!", "success");
      } else {
        onShowToast(data.message || "Lỗi lưu cấu hình.", "error");
      }
    } catch {
      onShowToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setIsSavingGsc(false);
    }
  };

  const handleSaveSerperSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSerper(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify({
          action: "save_serper_settings",
          apiKey: serperApiKey.trim() || undefined,
          targetDomain: serperDomain.trim(),
          location: serperLocation.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSeoData(data.seo);
        setSerperApiKey("");
        onShowToast("Đã lưu cấu hình Serper.dev SERP API!", "success");
      } else {
        onShowToast(data.message || "Lỗi lưu cấu hình Serper.dev.", "error");
      }
    } catch {
      onShowToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setIsSavingSerper(false);
    }
  };

  const handleAddKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyword.trim()) return;
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify({
          action: "add_keyword",
          keyword: newKeyword.trim(),
          targetUrl: newTargetUrl.trim() || "/",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSeoData(data.seo);
        setNewKeyword("");
        onShowToast(data.message, "success");
      } else {
        onShowToast(data.message || "Không thể thêm từ khóa.", "error");
      }
    } catch {
      onShowToast("Lỗi kết nối máy chủ.", "error");
    }
  };

  const handleRemoveKeyword = async (id: string) => {
    try {
      const res = await fetch("/api/admin/seo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAdminHeaders(),
        },
        body: JSON.stringify({ action: "remove_keyword", id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSeoData(data.seo);
        onShowToast("Đã xóa từ khóa.", "success");
      }
    } catch {
      onShowToast("Lỗi kết nối máy chủ.", "error");
    }
  };

  const handleRunAudit = async () => {
    setIsAuditing(true);
    try {
      let offset: number | null = 0;
      const results: NonNullable<typeof auditResults> = [];
      while (offset !== null) {
        const res: Response = await fetch(`/api/admin/seo/audit?offset=${offset}`, {
          method: "POST",
          headers: getAdminHeaders(),
        });
        const data: { success: boolean; message?: string; results: typeof results; nextOffset: number | null } =
          await res.json();
        if (!res.ok || !data.success) {
          onShowToast(data.message || "Lỗi kiểm tra SEO On-Page.", "error");
          return;
        }
        results.push(...data.results);
        setAuditResults([...results]);
        setAvgAuditScore(results.length
          ? Math.round(results.reduce((total, result) => total + result.score, 0) / results.length)
          : 0);
        offset = data.nextOffset;
      }
      onShowToast(`Đã kiểm tra xong ${results.length} trang.`, "success");
    } catch {
      onShowToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setIsAuditing(false);
    }
  };

  const renderPositionBadge = (
    pos: number | null | undefined,
    emptyLabel = "Chưa có",
    mode: "avg" | "serp" = "avg"
  ) => {
    if (pos === null || pos === undefined || pos === 0) {
      return (
        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-semibold whitespace-nowrap">
          {emptyLabel}
        </span>
      );
    }
    const label = mode === "serp" ? `Hạng #${pos}` : `Vị trí TB ${pos}`;
    if (pos <= 3) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-black whitespace-nowrap">
          {label}
        </span>
      );
    }
    if (pos <= 10) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 text-xs font-black whitespace-nowrap">
          {label}
        </span>
      );
    }
    if (pos <= 30) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold whitespace-nowrap">
          {label}
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold whitespace-nowrap">
        {label}
      </span>
    );
  };

  const gscCache = seoData?.gscCache;
  const gscSettings = seoData?.gscSettings;
  const serperSettings = seoData?.serperSettings;
  const watchlist = seoData?.watchlistKeywords || [];

  const gscQuerySummary = useMemo(
    () => classifyAndSummarizeGscQueries(gscCache?.topQueries || []),
    [gscCache?.topQueries]
  );

  const filteredQueries = useMemo(() => {
    const searchNorm = querySearch.toLowerCase().trim();
    return gscQuerySummary.classifiedRows.filter((q) => {
      if (queryFilter === "business" && q.classification.isTechnical) return false;
      if (queryFilter !== "business" && queryFilter !== "all" && q.classification.category !== queryFilter) {
        return false;
      }
      if (searchNorm && !q.query.toLowerCase().includes(searchNorm)) return false;
      return true;
    });
  }, [gscQuerySummary.classifiedRows, queryFilter, querySearch]);

  if (isLoading) {
    return (
      <div className="py-16 flex items-center justify-center text-slate-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-fpt-orange" />
        <span className="text-sm font-medium">Đang tải trung tâm SEO...</span>
      </div>
    );
  }

  const visibleAuditResults = auditResults.filter((item) => {
    if (auditFilter === "ads") return !item.googleAdsSafe;
    if (auditFilter === "issues") return item.issues.length > 0;
    return true;
  });

  return (
    <section aria-label="Trung tâm SEO" className={`min-w-0 space-y-4 sm:space-y-5 ${styles.workspace}`}>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="hidden items-center justify-between gap-3 px-5 py-4 sm:flex sm:flex-wrap">
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight text-slate-950">Trung tâm SEO</h2>
            <p className="mt-1 text-sm text-slate-600">Theo dõi thứ hạng, lập chỉ mục và các việc cần xử lý.</p>
          </div>
          <ul aria-label="Trạng thái nguồn dữ liệu" className="flex flex-wrap gap-2 text-xs font-semibold">
            {[
              { label: "Search Console", connected: gscSettings?.connected },
              { label: "Serper", connected: serperSettings?.connected },
            ].map(({ label, connected }) => (
              <li key={label} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 ${connected ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-slate-50 text-slate-700"}`}>
                <span aria-hidden="true" className={`size-2 rounded-full ${connected ? "bg-emerald-600" : "bg-slate-400"}`} />
                {label}: {connected ? "Đã kết nối" : "Chưa kết nối"}
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Khu vực SEO" className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-50/70 p-2 sm:grid-cols-4">
          {sections.map(({ id, title, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={subTab === id}
              onClick={() => setSubTab(id)}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold text-slate-700 hover:bg-white aria-pressed:bg-fpt-orange aria-pressed:text-white aria-pressed:hover:bg-fpt-hover sm:text-sm"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span>{title}</span>
            </button>
          ))}
        </nav>
      </div>

      <div hidden={subTab !== "workspace"}>
        <SeoIntelligenceCenter showToast={onShowToast} />
      </div>

      {/* SUBTAB 1: KEYWORD RANK TRACKER & SERP COMPETITORS */}
      {subTab === "ranks" && (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-600">Khung GSC:</span>
              {(["7d", "28d", "90d"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setDateRange(r);
                    if (gscSettings?.connected) handleSyncGsc(r);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    dateRange === r
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {r === "7d" ? "7 ngày" : r === "28d" ? "28 ngày" : "90 ngày"}
                </button>
              ))}
              {serperSettings?.lastCheckedAt && (
                <span className="text-[11px] text-slate-600">
                  • Check SERP lúc {new Date(serperSettings.lastCheckedAt).toLocaleTimeString("vi-VN")}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleCheckAllSerp}
                disabled={isCheckingAllSerp}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-60"
              >
                <Zap className={`w-3.5 h-3.5 text-amber-400 ${isCheckingAllSerp ? "animate-spin" : ""}`} />
                <span>
                  {isCheckingAllSerp ? "Đang quét Google..." : "Kiểm tra đối thủ"}
                </span>
              </button>

              <button
                onClick={() => handleSyncGsc(dateRange)}
                disabled={isSyncing}
                className="px-4 py-2 rounded-xl fpt-primary-action text-xs font-extrabold flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                <span>{isSyncing ? "Đang đồng bộ..." : "Đồng bộ GSC"}</span>
              </button>
            </div>
          </div>

          {gscCache && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] text-slate-700">
              <span>
                Phạm vi GSC đang hiển thị: <strong>{gscCache.startDate}</strong> → <strong>{gscCache.endDate}</strong>{" "}
                ({gscCache.dateRange === "7d" ? "7 ngày" : gscCache.dateRange === "90d" ? "90 ngày" : "28 ngày"} · tổng cấp property, không cộng trùng truy vấn).
              </span>
              {gscCache.dateRange === "90d" && (
                <span className="font-semibold text-amber-800">
                  Khung 90 ngày chỉ tính các ngày Google có dữ liệu thực tế ({gscCache.dailyRows?.length ?? 0}/90 ngày có ghi nhận).
                </span>
              )}
            </div>
          )}

          <dl className="grid grid-cols-2 gap-2.5 xl:grid-cols-4 sm:gap-3">
            {[
              { label: "Lượt nhấp", value: gscCache?.totals.clicks.toLocaleString("vi-VN"), icon: MousePointer2 },
              { label: "Lượt hiển thị", value: gscCache?.totals.impressions.toLocaleString("vi-VN"), icon: Eye },
              { label: "Tỷ lệ nhấp", value: gscCache ? `${gscCache.totals.ctr}%` : null, icon: TrendingUp },
              { label: "Vị trí trung bình", value: gscCache && gscCache.totals.position > 0 ? `#${gscCache.totals.position}` : null, icon: Trophy },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className={styles.metric}>
                <Icon aria-hidden="true" className="mb-2 size-4 text-fpt-dark" />
                <dt className="text-xs font-medium text-slate-600">{label}</dt>
                <dd className="mt-1 break-words text-xl font-extrabold tabular-nums text-slate-950 sm:text-2xl">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>

          {/* Watchlist Target Keywords + Top 1-3 Competitors (Collapsible, collapsed by default) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className={`p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${showWatchlistPanel ? "border-b border-slate-100" : ""}`}>
              <button
                type="button"
                onClick={() => setShowWatchlistPanel((prev) => !prev)}
                aria-expanded={showWatchlistPanel}
                className="flex items-start sm:items-center justify-between gap-3 text-left flex-1 group cursor-pointer"
              >
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2 group-hover:text-fpt-orange transition-colors">
                    <Trophy className="w-4 h-4 text-fpt-orange shrink-0" />
                    <span>Từ khóa và top 3 đối thủ ({watchlist.length})</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                      {showWatchlistPanel ? "Thu gọn" : "Sổ ra xem"}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Thứ hạng và đối thủ trong khu vực{" "}
                    <strong>{serperSettings?.location || "Can Tho, Vietnam"}</strong>
                    {!showWatchlistPanel && watchlist.length > 0 && (
                      <span>
                        {" "}
                        • Đã vào Top 10:{" "}
                        <strong className="text-emerald-700">
                          {watchlist.filter((k) => k.serpPosition && k.serpPosition <= 10).length}/{watchlist.length}
                        </strong>
                      </span>
                    )}
                    .
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 group-hover:bg-orange-50 text-slate-700 group-hover:text-fpt-orange text-xs font-bold shrink-0 transition-colors">
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      showWatchlistPanel ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {showWatchlistPanel && (
                <form onSubmit={handleAddKeyword} className="flex flex-wrap items-center gap-2 shrink-0">
                  <input
                    type="text"
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="Nhập từ khóa mới..."
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-fpt-orange min-w-[180px]"
                  />
                  <input
                    type="text"
                    value={newTargetUrl}
                    onChange={(e) => setNewTargetUrl(e.target.value)}
                    placeholder="URL đích (VD: /bang-gia)"
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-fpt-orange w-[130px]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm Key</span>
                  </button>
                </form>
              )}
            </div>

            {showWatchlistPanel && (
              <div role="region" aria-label="Thứ hạng và đối thủ" tabIndex={0} className="overflow-x-auto overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600">
              <table role="table" className={`${styles.table} w-full min-w-[36rem] [&_th]:whitespace-nowrap text-left text-xs`}>
                <thead role="rowgroup" className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                  <tr role="row">
                    <th role="columnheader" className="py-3 px-4">Từ khóa mục tiêu</th>
                    <th role="columnheader" className="py-3 px-4">Hạng Live (SERP)</th>
                    <th role="columnheader" className="py-3 px-4">Top 1–3 Đối Thủ Đang Đứng Đầu</th>
                    <th role="columnheader" className="py-3 px-4">Vị trí TB (GSC)</th>
                    <th role="columnheader" className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody role="rowgroup" className="divide-y divide-slate-100">
                  {watchlist.map((kw) => {
                    const serpDiff =
                      kw.serpPosition !== null &&
                      kw.serpPosition !== undefined &&
                      kw.serpPreviousPosition !== null &&
                      kw.serpPreviousPosition !== undefined
                        ? kw.serpPreviousPosition - kw.serpPosition
                        : null;

                    return (
                      <tr role="row" key={kw.id} className="hover:bg-slate-50/60 align-top">
                        <td data-label="Từ khóa" role="cell" className="py-3 px-4">
                          <div className="font-bold text-slate-900 text-xs sm:text-[13px]">
                            {kw.keyword}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                            Đích: {kw.targetUrl}
                          </div>
                          {kw.serpMatchedUrl && (
                            <a
                              href={kw.serpMatchedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-medium hover:underline mt-0.5"
                            >
                              <span>URL lên top: {kw.serpMatchedUrl.replace(/^https?:\/\/[^/]+/, "") || "/"}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </td>

                        <td data-label="Vị trí SERP" role="cell" className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            {renderPositionBadge(
                              kw.serpPosition,
                              kw.serpCheckedAt ? "Ngoài Top 30" : "Chưa check",
                              "serp"
                            )}
                            {serpDiff !== null && serpDiff !== 0 && (
                              <span
                                className={`inline-flex items-center text-[11px] font-bold ${
                                  serpDiff > 0 ? "text-emerald-600" : "text-red-600"
                                }`}
                              >
                                {serpDiff > 0 ? (
                                  <>
                                    <ArrowUpRight className="w-3 h-3" />+{serpDiff}
                                  </>
                                ) : (
                                  <>
                                    <ArrowDownRight className="w-3 h-3" />
                                    {serpDiff}
                                  </>
                                )}
                              </span>
                            )}
                          </div>
                          {kw.serpCheckedAt && (
                            <span className="block text-[10px] text-slate-400 mt-1">
                              {new Date(kw.serpCheckedAt).toLocaleTimeString("vi-VN")}
                            </span>
                          )}
                        </td>

                        <td data-label="Top 3 đối thủ" role="cell" className="py-3 px-4 min-w-[260px]">
                          {kw.topCompetitors && kw.topCompetitors.length > 0 ? (
                            <div className="space-y-1">
                              {kw.topCompetitors.map((comp) => (
                                <a
                                  key={comp.position}
                                  href={comp.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={comp.title}
                                  className="flex items-center gap-1.5 group text-[11px]"
                                >
                                  <span
                                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black shrink-0 ${
                                      comp.position === 1
                                        ? "bg-amber-400 text-slate-900"
                                        : comp.position === 2
                                        ? "bg-slate-300 text-slate-800"
                                        : "bg-orange-200 text-orange-900"
                                    }`}
                                  >
                                    {comp.position}
                                  </span>
                                  <span className="font-bold text-slate-700 group-hover:text-fpt-orange truncate max-w-[140px]">
                                    {comp.domain}
                                  </span>
                                  <span className="text-slate-400 truncate max-w-[160px] hidden sm:inline">
                                    — {comp.title}
                                  </span>
                                </a>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px]">
                              Bấm &quot;Check&quot; để xem Top 1–3 đối thủ
                            </span>
                          )}
                        </td>

                        <td data-label="Vị trí TB (GSC)" role="cell" className="py-3 px-4">
                          <div>{renderPositionBadge(kw.lastPosition, "Chưa có", "avg")}</div>
                          <div className="text-[11px] text-slate-500 mt-1 whitespace-nowrap">
                            {kw.clicks} click • {kw.impressions.toLocaleString("vi-VN")} hiển thị
                          </div>
                        </td>

                        <td data-label="Thao tác" role="cell" className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleCheckSingleSerp(kw.id)}
                              disabled={checkingSingleId === kw.id}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                              title="Check Top 1-3 từ khóa này ngay"
                            >
                              {checkingSingleId === kw.id ? "..." : "Check"}
                            </button>
                            <button
                              onClick={() => handleRemoveKeyword(kw.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Xóa từ khóa"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            )}
          </div>

          {/* All Top Queries from GSC + Top Pages */}
          {gscCache && (
            <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-12">
              {/* Top Queries */}
              <div className="2xl:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                        <BarChart3 className="w-4 h-4 text-fpt-orange shrink-0" />
                        <span>Top Từ Khóa Thực Tế (GSC)</span>
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Mặc định chỉ hiển thị từ khóa kinh doanh ({gscQuerySummary.breakdown.business.queryCount}/{gscQuerySummary.breakdown.totalReturnedQueries} truy vấn GSC trả về). Dữ liệu GSC gốc và tổng chỉ số chính thức ở trên được giữ nguyên.
                      </p>
                    </div>
                    <div className="relative shrink-0">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={querySearch}
                        onChange={(e) => setQuerySearch(e.target.value)}
                        placeholder="Lọc từ khóa..."
                        className="w-full sm:w-48 pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-fpt-orange"
                      />
                    </div>
                  </div>

                  {/* Separate stats: Business vs Technical queries on returned GSC query set */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-emerald-800">Truy vấn kinh doanh</span>
                        <span className="text-xs font-black tabular-nums text-emerald-800">
                          {gscQuerySummary.breakdown.business.queryCount} truy vấn
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-700 tabular-nums">
                        <span>
                          <strong>{gscQuerySummary.breakdown.business.clicks.toLocaleString("vi-VN")}</strong> click
                        </span>
                        <span>
                          <strong>{gscQuerySummary.breakdown.business.impressions.toLocaleString("vi-VN")}</strong> hiển thị
                        </span>
                        <span>
                          Vị trí TB: <strong>{gscQuerySummary.breakdown.business.avgPosition ?? "—"}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-700">Truy vấn kỹ thuật (ẩn mặc định)</span>
                        <span className="text-xs font-black tabular-nums text-slate-700">
                          {gscQuerySummary.breakdown.technical.queryCount} truy vấn
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 tabular-nums">
                        <span>
                          <strong>{gscQuerySummary.breakdown.technical.clicks.toLocaleString("vi-VN")}</strong> click
                        </span>
                        <span>
                          <strong>{gscQuerySummary.breakdown.technical.impressions.toLocaleString("vi-VN")}</strong> hiển thị
                        </span>
                        <span>
                          Vị trí TB: <strong>{gscQuerySummary.breakdown.technical.avgPosition ?? "—"}</strong>
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-500 leading-snug">
                        Chứa toán tử tìm kiếm (-site:, site:, inurl:, intitle:, lọc domain) — có thể phát sinh từ thao tác kiểm tra SERP/SEO, không mặc định là bot. Không đưa vào AI, cơ hội từ khóa hay Auto-Pilot.
                      </p>
                    </div>
                  </div>

                  {/* Category filter pills */}
                  <div role="group" aria-label="Lọc nhóm truy vấn GSC" className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: "business", label: "Từ khóa kinh doanh", count: gscQuerySummary.breakdown.business.queryCount },
                        { id: "all", label: "Xem tất cả", count: gscQuerySummary.breakdown.totalReturnedQueries },
                        { id: "lead", label: GSC_QUERY_CATEGORY_META.lead.label, count: gscQuerySummary.breakdown.byCategory.lead },
                        { id: "product_research", label: GSC_QUERY_CATEGORY_META.product_research.label, count: gscQuerySummary.breakdown.byCategory.product_research },
                        { id: "support", label: GSC_QUERY_CATEGORY_META.support.label, count: gscQuerySummary.breakdown.byCategory.support },
                        { id: "brand", label: GSC_QUERY_CATEGORY_META.brand.label, count: gscQuerySummary.breakdown.byCategory.brand },
                        { id: "technical", label: GSC_QUERY_CATEGORY_META.technical.label, count: gscQuerySummary.breakdown.byCategory.technical },
                        { id: "unclassified", label: GSC_QUERY_CATEGORY_META.unclassified.label, count: gscQuerySummary.breakdown.byCategory.unclassified },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={queryFilter === opt.id}
                        onClick={() => setQueryFilter(opt.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
                      >
                        {opt.label} ({opt.count})
                      </button>
                    ))}
                  </div>
                </div>

                <div role="region" aria-label="Truy vấn tìm kiếm" tabIndex={0} className="overflow-x-auto max-h-[420px] overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600">
                  {filteredQueries.length === 0 ? (
                    <div className="p-6 text-center space-y-2">
                      <p className="text-xs text-slate-500">
                        {queryFilter === "business" && gscQuerySummary.breakdown.technical.queryCount > 0 && !querySearch.trim()
                          ? `Không có truy vấn kinh doanh phù hợp (đang ẩn ${gscQuerySummary.breakdown.technical.queryCount} truy vấn kỹ thuật).`
                          : "Không có truy vấn nào khớp bộ lọc hiện tại."}
                      </p>
                      {queryFilter !== "all" && gscQuerySummary.breakdown.totalReturnedQueries > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setQueryFilter("all");
                            setQuerySearch("");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          Xem tất cả ({gscQuerySummary.breakdown.totalReturnedQueries})
                        </button>
                      )}
                    </div>
                  ) : (
                    <table role="table" className={`${styles.table} w-full min-w-[38rem] [&_th]:whitespace-nowrap text-left text-xs`}>
                      <thead role="rowgroup" className="bg-slate-50 text-slate-600 font-bold sticky top-0">
                        <tr role="row">
                          <th role="columnheader" className="py-2.5 px-4">Từ khóa tìm kiếm</th>
                          <th role="columnheader" className="py-2.5 px-3">Phân loại</th>
                          <th role="columnheader" className="py-2.5 px-3">Vị trí TB</th>
                          <th role="columnheader" className="py-2.5 px-3">Clicks</th>
                          <th role="columnheader" className="py-2.5 px-3">Hiển thị</th>
                        </tr>
                      </thead>
                      <tbody role="rowgroup" className="divide-y divide-slate-100">
                        {filteredQueries.slice(0, 50).map((q, idx) => {
                          const meta = GSC_QUERY_CATEGORY_META[q.classification.category];
                          return (
                            <tr role="row" key={`${q.query}-${idx}`} className="hover:bg-slate-50">
                              <td data-label="Truy vấn" role="cell" className="py-2.5 px-4 font-medium text-slate-800 break-words">
                                <div>{q.query}</div>
                                {q.classification.isTechnical && q.classification.signals.length > 0 && (
                                  <div className="mt-1 text-[11px] text-slate-500 font-normal">
                                    {q.classification.signals.join(" · ")}
                                  </div>
                                )}
                              </td>
                              <td data-label="Phân loại" role="cell" className="py-2.5 px-3">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap ${meta.badgeClass}`}>
                                  {meta.label}
                                </span>
                              </td>
                              <td data-label="Vị trí TB" role="cell" className="py-2.5 px-3">
                                {renderPositionBadge(q.position, "Chưa có", "avg")}
                              </td>
                              <td data-label="Lượt nhấp" role="cell" className="py-2.5 px-3 font-bold text-slate-900">
                                {q.clicks}
                              </td>
                              <td data-label="Hiển thị" role="cell" className="py-2.5 px-3 text-slate-600">
                                {q.impressions.toLocaleString("vi-VN")}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Top Pages */}
              <div className="2xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="p-4 border-b border-slate-100">
                  <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-blue-600" />
                    <span>Top Trang Đang Lên Hạng</span>
                  </h3>
                </div>
                <div role="region" aria-label="Trang từ Search Console" tabIndex={0} className="overflow-x-auto max-h-[420px] overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600">
                  <table role="table" className={`${styles.table} w-full min-w-[36rem] [&_th]:whitespace-nowrap text-left text-xs`}>
                    <thead role="rowgroup" className="bg-slate-50 text-slate-600 font-bold sticky top-0">
                      <tr role="row">
                        <th role="columnheader" className="py-2.5 px-4">Đường dẫn (URL)</th>
                        <th role="columnheader" className="py-2.5 px-3">Vị trí TB</th>
                        <th role="columnheader" className="py-2.5 px-3">Clicks</th>
                      </tr>
                    </thead>
                    <tbody role="rowgroup" className="divide-y divide-slate-100">
                      {gscCache.topPages.slice(0, 25).map((p, idx) => (
                        <tr role="row" key={idx} className="hover:bg-slate-50">
                          <td data-label="Đường dẫn" role="cell" className="py-2.5 px-4 font-mono text-[11px] text-blue-700 truncate max-w-[220px]">
                            {p.page.replace(/^https?:\/\/[^/]+/, "") || "/"}
                          </td>
                          <td data-label="Vị trí TB" role="cell" className="py-2.5 px-3">{renderPositionBadge(p.position, "Chưa có", "avg")}</td>
                          <td data-label="Lượt nhấp" role="cell" className="py-2.5 px-3 font-bold text-slate-900">{p.clicks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: ON-PAGE SEO AUDITOR */}
      {subTab === "audit" && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-black text-slate-900">
                Kiểm Tra Sức Khỏe SEO On-Page &amp; Google Ads
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Quét các trang trong danh sách kiểm tra để rà tiêu đề, mô tả, H1, ảnh, Open Graph và nội dung Google Ads.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {avgAuditScore !== null && (
                <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black">
                  Điểm TB: {avgAuditScore}/100
                </div>
              )}
              <button
                onClick={handleRunAudit}
                disabled={isAuditing}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <FileSearch className={`w-4 h-4 ${isAuditing ? "animate-pulse" : ""}`} />
                <span>{isAuditing ? "Đang quét…" : "Chạy kiểm tra"}</span>
              </button>
            </div>
          </div>

          {auditResults.length === 0 ? (
            <p className={styles.empty}>Chưa có kết quả. Chọn Chạy kiểm tra để xem tình trạng các trang.</p>
          ) : (
            <div className="grid min-w-0 grid-cols-1 gap-3">
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
                <label htmlFor="seo-audit-filter" className="text-sm font-semibold text-slate-700">Hiển thị</label>
                <select id="seo-audit-filter" value={auditFilter} onChange={(event) => setAuditFilter(event.target.value as typeof auditFilter)} className="min-h-10 max-w-full rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-900">
                  <option value="all">Tất cả</option>
                  <option value="issues">Có vấn đề</option>
                  <option value="ads">Cảnh báo Google Ads</option>
                </select>
                <span role="status" className="text-xs text-slate-600">{visibleAuditResults.length}/{auditResults.length} trang</span>
              </div>
              {visibleAuditResults.length === 0 && <p className={styles.empty}>Không có trang khớp bộ lọc.</p>}
              {visibleAuditResults.map((item) => (
                <div
                  key={item.route}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                          item.score >= 90
                            ? "bg-emerald-100 text-emerald-800"
                            : item.score >= 70
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {item.score}/100đ
                      </span>
                      <span className="font-bold text-sm text-slate-900">{item.name}</span>
                      <span className="break-all font-mono text-xs text-blue-700">{item.route}</span>
                      {item.googleAdsSafe ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                          <ShieldCheck className="w-3 h-3" />
                          Qua bộ lọc Google Ads
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[10px] font-bold border border-red-200">
                          Cảnh báo Google Ads
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-700 break-words">
                      <strong>Title ({item.titleLength}):</strong> {item.title || "—"}
                    </p>
                    <p className="text-xs text-slate-600 break-words">
                      <strong>Desc ({item.descriptionLength}):</strong> {item.description || "—"}
                    </p>

                    {item.issues.length > 0 && (
                      <ul className="mt-1.5 space-y-0.5 text-[11px] text-amber-700 font-medium">
                        {item.issues.map((iss, i) => (
                          <li key={i}>• {iss}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">
                      H1: {item.h1Count} • Thiếu Alt: {item.imagesWithoutAlt}
                    </span>
                    <a
                      href={item.route}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      title="Mở trang"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: API SETTINGS (SERPER.DEV + GOOGLE SEARCH CONSOLE) */}
      {subTab === "settings" && (
        <div className="space-y-6">
          {/* 1. SERPER.DEV REAL-TIME SERP API CARD */}
          <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-12">
            <form
              onSubmit={handleSaveSerperSettings}
              className="2xl:col-span-7 bg-white rounded-2xl border border-blue-200/80 p-5 space-y-4 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span>Serper.dev</span>
                </h3>
                {serperSettings?.connected && (
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold">
                    Đã kết nối
                  </span>
                )}
              </div>

              {serperSettings?.lastError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  <strong>Lỗi Serper gần nhất:</strong> {serperSettings.lastError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Serper.dev API Key{" "}
                  {serperSettings?.hasApiKey && (
                    <span className="text-emerald-600 font-bold">(Đã lưu API Key an toàn)</span>
                  )}
                </label>
                <input
                  type="password"
                  value={serperApiKey}
                  onChange={(e) => setSerperApiKey(e.target.value)}
                  placeholder={
                    serperSettings?.hasApiKey
                      ? "•••••••••••••••••••••••• (Để trống nếu giữ key cũ)"
                      : "Dán API Key từ serper.dev vào đây..."
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-mono outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên miền của bạn (để dò Top)
                  </label>
                  <input
                    type="text"
                    required
                    value={serperDomain}
                    onChange={(e) => setSerperDomain(e.target.value)}
                    placeholder="VD: gofpt.vn"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Khu vực tìm kiếm Google
                  </label>
                  <input
                    type="text"
                    value={serperLocation}
                    onChange={(e) => setSerperLocation(e.target.value)}
                    placeholder="VD: Can Tho, Vietnam"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isSavingSerper}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {isSavingSerper ? "Đang lưu..." : "Lưu Serper API"}
                </button>
                <button
                  type="button"
                  onClick={handleCheckAllSerp}
                  disabled={isCheckingAllSerp}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isCheckingAllSerp ? "Đang quét..." : "Quét Top Đối Thủ Ngay"}
                </button>
              </div>
            </form>

            <div className="2xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
              <h3 className="text-sm font-black text-slate-900">
                Thiết lập Serper.dev
              </h3>
              <ol className="space-y-2 text-xs text-slate-600 list-decimal list-inside leading-relaxed">
                <li>
                  Truy cập{" "}
                  <a
                    href="https://serper.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 font-bold underline"
                  >
                    https://serper.dev
                  </a>{" "}
                  và đăng nhập nhanh bằng tài khoản Google.
                </li>
                <li>
                  Vào mục <strong>API Key</strong>, copy mã key dán vào ô bên trái và bấm{" "}
                  <strong>Lưu Serper API</strong>.
                </li>
              </ol>
            </div>
          </div>

          {/* 2. GOOGLE SEARCH CONSOLE API CARD */}
          <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-12">
            <form
              onSubmit={handleSaveGscSettings}
              className="2xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs"
            >
              <h3 className="text-base font-black text-slate-900">
                Google Search Console
              </h3>

              {gscSettings?.lastError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  <strong>Lỗi GSC gần nhất:</strong> {gscSettings.lastError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Site URL trên Google Search Console *
                </label>
                <input
                  type="text"
                  required
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  placeholder="VD: https://gofpt.vn/ hoặc sc-domain:gofpt.vn"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-fpt-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Service Account Email (client_email)
                </label>
                <input
                  type="text"
                  value={serviceAccountEmail}
                  onChange={(e) => setServiceAccountEmail(e.target.value)}
                  placeholder="VD: fpt-seo@my-project.iam.gserviceaccount.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-fpt-orange font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Dán toàn bộ nội dung file JSON Service Account{" "}
                  {gscSettings?.hasPrivateKey && (
                    <span className="text-emerald-600 font-bold">(Đã lưu Private Key an toàn)</span>
                  )}
                </label>
                <textarea
                  rows={5}
                  value={serviceAccountJson}
                  onChange={(e) => setServiceAccountJson(e.target.value)}
                  placeholder='Dán nội dung file .json tải từ Google Cloud Console vào đây...'
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-fpt-orange"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isSavingGsc}
                  className="px-5 py-2.5 rounded-xl fpt-primary-action text-xs font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {isSavingGsc ? "Đang lưu..." : "Lưu Cấu Hình GSC"}
                </button>

                <button
                  type="button"
                  onClick={() => handleSyncGsc(dateRange)}
                  disabled={isSyncing}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSyncing ? "Đang kiểm tra..." : "Đồng Bộ GSC Ngay"}
                </button>
              </div>
            </form>

            <div className="2xl:col-span-5 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
                <h3 className="text-sm font-black text-slate-900">
                  Sitemap &amp; Robots.txt
                </h3>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="/sitemap.xml"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <span>Xem sitemap.xml</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="/robots.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <span>Xem robots.txt</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
