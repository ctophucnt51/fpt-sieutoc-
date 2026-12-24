"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { getAdminHeaders } from "@/lib/clientAdminAuth";
import type { SeoInventoryItem, SeoTaskItem } from "@/lib/seoMemory";
import type { LucideIcon } from "lucide-react";
import SeoIndexReport from "./SeoIndexReport";
import SeoCadenceCard from "./SeoCadenceCard";
import SeoManualIndexQueue from "./SeoManualIndexQueue";
import SeoRecoveryPanel from "./SeoRecoveryPanel";
import SeoGrowthDashboard from "./SeoGrowthDashboard";
import SeoRejectedDraftsPanel from "./SeoRejectedDraftsPanel";
import SeoBacklinkKitPanel from "./SeoBacklinkKitPanel";
import { indexStatus, statusLabels } from "@/lib/seoIndexReport";
import styles from "./SeoWorkspace.module.css";
import {
  Brain,
  RefreshCw,
  Send,
  Globe,
  KeyRound,
  Swords,
  Wrench,
  FileText,
  FileWarning,
  Bot,
  ListTodo,
  CheckSquare,
  History,
  TrendingUp,
  Target,
  Gauge,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Link2,
} from "lucide-react";

interface SeoIntelligenceCenterProps {
  showToast: (msg: string, type?: "success" | "error") => void;
}

type SubModule =
  | "overview"
  | "inventory"
  | "indexing"
  | "manual_queue"
  | "recovery"
  | "backlinks"
  | "growth"
  | "keywords"
  | "competitors"
  | "technical"
  | "content"
  | "rejected_drafts"
  | "agents"
  | "tasks"
  | "approvals"
  | "changes"
  | "performance"
  | "conversions"
  | "api_usage";

const seoDate = (value: string) => new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh",
}).format(new Date(value));

const MODULE_GROUPS: {
  label: string;
  modules: { id: SubModule; label: string; icon: LucideIcon }[];
}[] = [
  { label: "Theo dõi", modules: [
    { id: "overview", label: "Tổng quan", icon: Brain },
    { id: "inventory", label: "Danh sách trang", icon: Globe },
    { id: "keywords", label: "Bản đồ từ khóa", icon: KeyRound },
    { id: "competitors", label: "Đối thủ", icon: Swords },
    { id: "technical", label: "Kỹ thuật SEO", icon: Wrench },
  ] },
  { label: "Vận hành", modules: [
    { id: "content", label: "Nội dung", icon: FileText },
    { id: "rejected_drafts", label: "Bản nháp cần xử lý", icon: FileWarning },
    { id: "manual_queue", label: "Hàng đợi Index", icon: Target },
    { id: "recovery", label: "Phục hồi bài", icon: RotateCcw },
    { id: "backlinks", label: "Entity & Backlink", icon: Link2 },
    { id: "agents", label: "Tác nhân AI", icon: Bot },
    { id: "tasks", label: "Hàng đợi", icon: ListTodo },
    { id: "approvals", label: "Chờ duyệt", icon: CheckSquare },
    { id: "changes", label: "Lịch sử thay đổi", icon: History },
  ] },
  { label: "Báo cáo", modules: [
    { id: "indexing", label: "Lập chỉ mục", icon: CheckCircle2 },
    { id: "growth", label: "Tăng trưởng SEO", icon: TrendingUp },
    { id: "performance", label: "Hiệu suất", icon: TrendingUp },
    { id: "conversions", label: "Chuyển đổi", icon: Target },
    { id: "api_usage", label: "Lượt dùng API", icon: Gauge },
  ] },
];

export default function SeoIntelligenceCenter({ showToast }: SeoIntelligenceCenterProps) {
  const [activeModule, setActiveModule] = useState<SubModule>("overview");
  const [doneTasks, setDoneTasks] = useState(false);
  const [showAllRuns, setShowAllRuns] = useState(false);
  const [googleFilter, setGoogleFilter] = useState("all");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [runningCycle, setRunningCycle] = useState(false);

  // Add Từ khóa form
  const [newKw, setNewKw] = useState("");
  const [newUrl, setNewUrl] = useState("/lap-mang-fpt");
  const [newIntent, setNewIntent] = useState<"local" | "transactional" | "informational">("local");
  const [newPriority, setNewPriority] = useState<"P0" | "P1" | "P2">("P1");

  // Propose Meta Override form (for Chờ duyệt)
  const [metaRoute, setMetaRoute] = useState("/lap-mang-fpt");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDesc, setMetaDesc] = useState("");

  // AI Article Draft form
  const [draftKw, setDraftKw] = useState("");
  const [draftArea, setDraftArea] = useState("Cần Thơ");
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  const requestVersion = useRef(0);
  const fetchIntelligence = useCallback(async () => {
    const version = ++requestVersion.current;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/seo/intelligence", {
        headers: getAdminHeaders(),
      });
      if (res.ok) {
        const json = await res.json();
        if (requestVersion.current === version) setData(json.intelligence);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIntelligence();
  }, [fetchIntelligence]);

  // Read the saved result after returning from Search Console or another Admin tab.
  useEffect(() => {
    if (runningCycle) return;
    const refresh = () => { if (!document.hidden) void fetchIntelligence(); };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [fetchIntelligence, runningCycle]);

  const postAction = async (payload: Record<string, unknown>) => {
    ++requestVersion.current;
    const res = await fetch("/api/admin/seo/intelligence", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAdminHeaders() },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (json.intelligence) setData(json.intelligence);
    return { ...json, success: res.ok && json.success };
  };

  const refreshSelection = async (routes: string[], signal: AbortSignal, progress: (done: number) => void) => {
    if (runningCycle || !routes.length) return;
    let done = 0;
    setRunningCycle(true);
    try {
      for (let i = 0; i < routes.length && !signal.aborted; i += 4) {
        const batch = routes.slice(i, i + 4);
        const result = await postAction({ action: "inspect_google_batch", routes: batch });
        if (result.success && Number.isInteger(result.count)) done += result.count;
        progress(done);
        if (!result.success || result.count !== batch.length) {
          showToast(`Đã cập nhật ${done}/${routes.length} URL. ${result.message || "Kiểm tra lại kết nối."}`, "error");
          return;
        }
      }
      showToast(`Đã cập nhật ${done}/${routes.length} URL từ Search Console.`);
    } catch {
      showToast(`Đã cập nhật ${done}/${routes.length} URL. Mất kết nối máy chủ.`, "error");
    } finally {
      setRunningCycle(false);
    }
  };

  const callAction = async (payload: Record<string, any>, successFallback?: string) => {
    setRunningCycle(true);
    try {
      const json = await postAction(payload);
      if (json.success) {
        showToast(json.message || successFallback || "Thành công!");
      } else {
        showToast(json.message || "Có lỗi xảy ra.", "error");
      }
    } catch {
      showToast("Không thể kết nối máy chủ.", "error");
    } finally {
      setRunningCycle(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-fpt-orange" />
        <span>Đang tải dữ liệu vận hành SEO…</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.empty}>
        <p>Chưa tải được dữ liệu vận hành SEO.</p>
        <button type="button" onClick={fetchIntelligence} className="mt-2 min-h-10 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50">Thử lại</button>
      </div>
    );
  }

  const tasks: SeoTaskItem[] = data.tasks || [];
  const openTasks = tasks.filter(t => t.status !== "completed")
    .sort((a, b) => a.priority.localeCompare(b.priority));
  const pendingTasksCount = openTasks.length;
  const visibleTasks = doneTasks ? tasks.filter(t => t.status === "completed") : openTasks;
  const pendingApprovalsCount = (data.approvals || []).filter((a: any) => a.status === "pending").length;
  const pendingRejectedDraftsCount = (data.rejectedDrafts || []).filter(
    (d: any) => d.status === "needs_review" || d.status === "editing" || d.status === "qa_passed_ready"
  ).length;

  const activeSection = MODULE_GROUPS.flatMap(({ modules }) => modules).find(({ id }) => id === activeModule);
  const countFor = (id: SubModule) =>
    id === "tasks"
      ? pendingTasksCount
      : id === "approvals"
      ? pendingApprovalsCount
      : id === "rejected_drafts"
      ? pendingRejectedDraftsCount
      : id === "manual_queue"
      ? (data.manualIndexQueue || []).filter((q: any) => q.priority === "P0").length
      : id === "recovery"
      ? (data.recoveryProposals || []).filter((p: any) => p.status === "pending").length
      : 0;

  const allPages: SeoInventoryItem[] = data.inventory;
  const indexedPages = allPages.filter(item => item.googleIndex?.verdict === "PASS").length;
  const uncheckedPages = allPages.filter(item => !item.googleIndex).length;
  const indexStatusPages = allPages.filter(item => {
    if (googleFilter === "unchecked") return !item.googleIndex;
    if (googleFilter === "indexed") return item.googleIndex?.verdict === "PASS";
    if (googleFilter === "review") return item.googleIndex && item.googleIndex.verdict !== "PASS";
    return true;
  });

  return (
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[12.5rem_minmax(0,1fr)]">
      <nav aria-label="Mô-đun vận hành SEO" className="hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm xl:block">
        {MODULE_GROUPS.map(({ label, modules }) => (
          <div key={label} className="space-y-1 px-1 py-2">
            <p className="px-2 pb-1 text-xs font-semibold text-slate-600">{label}</p>
            {modules.map(({ id, label: name, icon: Icon }) => {
              const count = countFor(id);
              return (
                <button key={id} type="button" aria-pressed={activeModule === id} onClick={() => setActiveModule(id)} className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 aria-pressed:bg-fpt-orange aria-pressed:text-white aria-pressed:hover:bg-fpt-hover">
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1">{name}</span>
                  {count > 0 && <span className="rounded-full bg-slate-100 px-1.5 tabular-nums text-slate-800">{count}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-1.5 border-b border-slate-100 bg-slate-50/70 p-3 xl:hidden">
          <label htmlFor="seo-module" className="block text-xs font-semibold text-slate-700">Mô-đun vận hành SEO</label>
          <select id="seo-module" value={activeModule} onChange={(event) => setActiveModule(event.target.value as SubModule)} className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base font-semibold text-slate-900">
            {MODULE_GROUPS.map(({ label, modules }) => (
              <optgroup key={label} label={label}>
                {modules.map(({ id, label: name }) => <option key={id} value={id}>{name}{countFor(id) > 0 ? ` (${countFor(id)})` : ""}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-3 sm:px-5">
          <h3 className="hidden text-lg font-bold text-slate-950 xl:block">{activeSection?.label}</h3>
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            <button type="button" disabled={runningCycle} onClick={() => callAction({ action: "run_orchestrator" })} className="fpt-primary-action flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-bold disabled:opacity-60">
              <RefreshCw aria-hidden="true" className={`size-4 shrink-0 ${runningCycle ? "animate-spin" : ""}`} />
              Chạy chu trình
            </button>
            <button type="button" disabled={runningCycle} onClick={() => callAction({ action: "send_telegram_report" })} className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60">
              <Send aria-hidden="true" className="size-4 shrink-0" /> Gửi Telegram
            </button>
          </div>
        </div>
        <div className="min-w-0 p-3 text-xs sm:p-5">
        {activeModule === "overview" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {([
                ["inventory", "Trang theo dõi", data.inventory.length, "text-slate-900"],
                ["keywords", "Từ khóa", data.keywords.length, "text-blue-700"],
                ["conversions", "Tự nhiên / tổng", `${data.conversions.organicLeads} / ${data.conversions.totalLeads}`, "text-emerald-700"],
                ["tasks", "Cần xử lý", pendingTasksCount, pendingTasksCount ? "text-amber-700" : "text-slate-900"],
              ] as const).map(([id, label, value, color]) => (
                <button type="button" key={id} onClick={() => { setDoneTasks(false); setActiveModule(id); }}
                  className="flex min-w-0 flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:bg-slate-100">
                  <span className="font-semibold text-slate-600">{label}</span>
                  <span className={`text-xl font-bold ${color}`}>{value}</span>
                </button>
              ))}
            </div>
            <button type="button" className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-4 text-left hover:bg-slate-50" onClick={()=>setActiveModule("indexing")}>
              <span className="font-semibold text-slate-800">Google · {indexedPages} đã lập chỉ mục · {uncheckedPages} chưa có kết quả</span>
              <span className="font-bold text-fpt-orange">Báo cáo lập chỉ mục →</span>
            </button>
            <SeoCadenceCard
              cadence={data.cadence}
              indexSync={data.indexSync}
              ready={Boolean(data.connections.inspectionReady)}
              busy={runningCycle}
              onSyncBatch={() => callAction({ action: "run_index_sync_batch" })}
            />
            {data.seoRunLog && (
              <section className="space-y-2 rounded-xl border border-slate-200 p-3" aria-label="Nhật ký tự động hóa">
                <h3 className="text-sm font-bold text-slate-900">Nhật ký tự động hóa</h3>
                <p className="text-slate-700">
                  {data.seoRunLog.running ? "Đang chạy chu kỳ SEO. " : ""}
                  {data.seoRunLog.lastScheduledSuccess
                    ? `Lần tự động thành công gần nhất lúc ${seoDate(data.seoRunLog.lastScheduledSuccess)}.`
                    : "Chưa ghi nhận lần tự động hoàn tất thành công."}
                </p>
                <p className="text-slate-700">
                  Báo cáo Telegram 8 giờ · {data.dailySeoReport?.sentAt
                    ? `Lần gửi thành công gần nhất ${seoDate(data.dailySeoReport.sentAt)}`
                    : "Chưa ghi nhận lần gửi thành công"}
                  {data.dailySeoReport?.status === "failed" && data.dailySeoReport.attemptedAt
                    ? ` · Lần thử lúc ${seoDate(data.dailySeoReport.attemptedAt)} chưa thành công` : ""}
                </p>
                {data.seoRunLog.lastScheduledSuccess &&
                  Date.now() - Date.parse(data.seoRunLog.lastScheduledSuccess) > 36 * 3600_000 && (
                    <p className="font-semibold text-amber-800">Đã quá 36 giờ kể từ lần thành công gần nhất. Kiểm tra lịch chạy.</p>
                  )}
                <ul className="divide-y divide-slate-100">
                  {data.seoRunLog.entries.slice(0, showAllRuns ? undefined : 3).map((entry: {
                    startedAt: string; finishedAt: string; source: string; status: string;
                    summary: string; audited: number; inspected: number;
                  }) => (
                    <li key={entry.startedAt} className="space-y-1 py-2 text-slate-700">
                      <p className="font-semibold text-slate-900">
                        <span className={`mr-2 inline-block size-2 rounded-full ${entry.status === "success" ? "bg-emerald-500" : entry.status === "warning" ? "bg-amber-400" : "bg-red-500"}`} />
                        {seoDate(entry.finishedAt)} · {entry.source === "manual" ? "Thủ công" : entry.source === "cron" ? "Cron" : "Lịch Node"}
                        {" · "}{entry.status === "success" ? "Hoàn tất" : entry.status === "warning" ? "Có cảnh báo" : "Thất bại"}
                      </p>
                      <p>{entry.audited} URL đã audit · {entry.inspected} URL đã kiểm tra Google</p>
                      <p>{entry.summary}</p>
                    </li>
                  ))}
                </ul>
                {data.seoRunLog.entries.length > 3 && (
                  <button type="button" className="min-h-10 font-semibold text-fpt-dark"
                    aria-expanded={showAllRuns} onClick={() => setShowAllRuns(!showAllRuns)}>
                    {showAllRuns ? "Thu gọn" : `Xem đủ ${data.seoRunLog.entries.length} lần chạy`}
                  </button>
                )}
              </section>
            )}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900">Trạng thái kết nối</div>
              <div className="flex flex-wrap gap-2">
                <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${data.connections.gscConnected ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                  GSC API: {data.connections.gscConnected ? "Đã kết nối" : "Chưa kết nối"}
                </span>
                <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${data.connections.serperConnected ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                  Serper.dev SERP: {data.connections.serperConnected ? "Đã kết nối" : "Chưa kết nối"}
                </span>
                <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${data.connections.ga4Configured ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>
                  GA4 Property: {data.connections.ga4Configured ? "Đã gắn ID" : "Chưa cấu hình"}
                </span>
                <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${data.baseline?.mobilePageSpeedScore != null ? "bg-blue-100 text-blue-800" : "bg-slate-200 text-slate-700"}`}>
                  PageSpeed (M / D): {data.baseline?.mobilePageSpeedScore ?? "—"} / {data.baseline?.desktopPageSpeedScore ?? "—"}
                </span>
                <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${data.connections.aiConfigured || data.connections.geminiConfigured ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                  AI Engine (Gemini / ChatGPT): {data.connections.aiConfigured || data.connections.geminiConfigured ? "Đã bật" : "Chưa gắn API Key"}
                </span>
              </div>
              {data.ga4Cache ? (
                <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-emerald-800">
                  <span>
                    GA4 (28 ngày): {data.ga4Cache.organicSessions} phiên Organic / {data.ga4Cache.sessions} tổng phiên • {data.ga4Cache.conversions} chuyển đổi
                  </span>
                  <button
                    type="button"
                    disabled={runningCycle}
                    onClick={() => callAction({ action: "sync_ga4" })}
                    className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 font-bold hover:bg-emerald-50 disabled:opacity-50 cursor-pointer"
                  >
                    Đồng Bộ GA4
                  </button>
                </div>
              ) : (
                data.connections.ga4Configured && (
                  <div className="pt-2 border-t border-slate-200 flex justify-end">
                    <button
                      type="button"
                      disabled={runningCycle}
                      onClick={() => callAction({ action: "sync_ga4" })}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold text-[11px] hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                    >
                      Đồng Bộ GA4 Ngay
                    </button>
                  </div>
                )
              )}
            </div>

            {/* Auto-Pilot Controls */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-slate-900">Chế độ Auto-Pilot</div>
                <button
                  type="button"
                  disabled={runningCycle}
                  onClick={() =>
                    callAction({
                      action: "toggle_autopilot",
                      enabled: !(data.autoPilotSettings?.enabled ?? true),
                    })
                  }
                  className={`px-3 py-1.5 rounded-lg font-bold text-[11px] cursor-pointer ${
                    data.autoPilotSettings?.enabled ?? true
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {data.autoPilotSettings?.enabled ?? true ? "Auto-Pilot: ĐANG BẬT" : "Auto-Pilot: ĐANG TẮT"}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={runningCycle}
                  onClick={() =>
                    callAction({
                      action: "toggle_autopilot",
                      autoApproveMeta: !(data.autoPilotSettings?.autoApproveMeta ?? false),
                    })
                  }
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    data.autoPilotSettings?.autoApproveMeta ?? false
                      ? "bg-white border-emerald-300 text-emerald-800"
                      : "bg-white border-slate-200 text-slate-500"
                  }`}
                >
                  {data.autoPilotSettings?.autoApproveMeta ?? false ? "✓" : "○"} Tự duyệt Meta Title/Desc
                </button>
                <button
                  type="button"
                  disabled={runningCycle}
                  onClick={() =>
                    callAction({
                      action: "toggle_autopilot",
                      autoApproveArticles: !(data.autoPilotSettings?.autoApproveArticles ?? false),
                    })
                  }
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    data.autoPilotSettings?.autoApproveArticles ?? false
                      ? "bg-white border-emerald-300 text-emerald-800"
                      : "bg-white border-slate-200 text-slate-500"
                  }`}
                >
                  {data.autoPilotSettings?.autoApproveArticles ?? false ? "✓" : "○"} Tự xuất bản Bài viết (QA Đạt)
                </button>
                <button
                  type="button"
                  disabled={runningCycle}
                  onClick={() =>
                    callAction({
                      action: "toggle_autopilot",
                      autoGenerateImages: !(data.autoPilotSettings?.autoGenerateImages ?? true),
                    })
                  }
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    data.autoPilotSettings?.autoGenerateImages ?? true
                      ? "bg-white border-emerald-300 text-emerald-800"
                      : "bg-white border-slate-200 text-slate-500"
                  }`}
                >
                  {data.autoPilotSettings?.autoGenerateImages ?? true ? "✓" : "○"} Tự tạo ảnh bìa AI theo nội dung
                </button>
              </div>
            </div>
          </div>
        )}

        {activeModule === "indexing" && (
          <SeoIndexReport refreshSelection={refreshSelection} pages={allPages} ready={data.connections.inspectionReady} busy={runningCycle}
            sitemapAt={data.googleSitemap?.acceptedAt} usage={data.apiUsage}
            inspect={route => callAction(route ? { action: "inspect_google_index", route } : { action: "inspect_google_batch" })}/>
        )}
        {activeModule === "manual_queue" && (
          <SeoManualIndexQueue
            items={data.manualIndexQueue || []}
            ready={Boolean(data.connections.inspectionReady)}
            busy={runningCycle}
            onMarkRequested={(route) => callAction({ action: "mark_manual_index_requested", route })}
            onRecheck={(route) => callAction({ action: "inspect_google_index", route })}
            onCopyToast={(msg) => showToast(msg)}
          />
        )}
        {activeModule === "recovery" && (
          <SeoRecoveryPanel
            proposals={data.recoveryProposals || []}
            busy={runningCycle}
            onRefresh={() => callAction({ action: "refresh_recovery_proposals" })}
            onDecide={(id, decision) => callAction({ action: "decide_recovery_proposal", id, decision })}
          />
        )}
        {activeModule === "backlinks" && (
          <SeoBacklinkKitPanel showToast={showToast} />
        )}
        {activeModule === "growth" && (
          <SeoGrowthDashboard growth={data.growthDashboard} />
        )}
        {activeModule === "rejected_drafts" && (
          <SeoRejectedDraftsPanel
            drafts={data.rejectedDrafts || []}
            loading={runningCycle}
            onAction={(action, payload) => callAction({ action, ...(payload || {}) })}
          />
        )}
        {activeModule === "inventory" && (
          <section className="space-y-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-950">Lập chỉ mục Google</h3>
                  <p className="mt-1 text-xs text-slate-700">
                    {data.googleSitemap?.urlCount ?? allPages.length} URL trong sitemap · {indexedPages} đã lập chỉ mục theo lần kiểm tra · {uncheckedPages} chưa có kết quả
                  </p>
                  <p className="mt-1 text-xs text-slate-700">
                    {data.googleSitemap?.acceptedAt
                      ? `Google nhận sitemap lần cuối lúc ${seoDate(data.googleSitemap.acceptedAt)}.`
                      : "Chưa ghi nhận lần gửi sitemap thành công."}
                    {data.googleSitemap?.needsSubmission ? " Sitemap hiện có thay đổi chưa gửi." : ""}
                  </p>
                  {data.googleSitemap?.message && <p className="mt-1 text-xs text-amber-900">{data.googleSitemap.message}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={runningCycle || !data.connections.gscConnected}
                    onClick={() => callAction({ action: "submit_google_indexing" })}
                    className="fpt-primary-action min-h-11 rounded-lg px-3 text-xs font-bold disabled:opacity-50">
                    Gửi sitemap
                  </button>
                  <button type="button" disabled={runningCycle || !data.connections.inspectionReady}
                    onClick={() => callAction({ action: "inspect_google_batch" })}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 disabled:opacity-50">
                    Kiểm tra theo lô
                  </button>
                </div>
              </div>
              {!data.connections.gscConnected && <p className="mt-2 text-xs text-amber-900">Kết nối Search Console để gửi sitemap và đọc trạng thái từng URL.</p>}
            </div>
            <label className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700">
              Trạng thái Google
              <select value={googleFilter} onChange={event => setGoogleFilter(event.target.value)}
                className="min-h-10 rounded-lg border border-slate-300 bg-white px-2">
                <option value="all">Tất cả URL</option>
                <option value="unchecked">Chưa kiểm tra</option>
                <option value="indexed">Đã lập chỉ mục</option>
                <option value="review">Cần xem lại</option>
              </select>
            </label>
          <div role="region" aria-label="Trang đang theo dõi" tabIndex={0} className="overflow-x-auto overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600">
            <table role="table" className={`${styles.table} w-full min-w-[52rem] [&_th]:whitespace-nowrap text-left border-collapse`}>
                <thead role="rowgroup">
                <tr role="row" className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <th role="columnheader" className="py-2 pr-3">Route</th>
                  <th role="columnheader" className="py-2 px-3">Loại</th>
                  <th role="columnheader" className="py-2 px-3">Canonical</th>
                  <th role="columnheader" className="py-2 px-3">Điểm Audit</th>
                  <th role="columnheader" className="py-2 px-3">Google</th>
                  <th role="columnheader" className="py-2 pl-3">Tiêu đề</th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="divide-y divide-slate-100">
                {indexStatusPages.length === 0 && <tr role="row"><td role="cell" colSpan={6} className="p-3 text-slate-600">Không có URL khớp trạng thái đã chọn.</td></tr>}
                {indexStatusPages.map((item: SeoInventoryItem) => (
                  <tr role="row" key={item.route}>
                    <td data-label="Đường dẫn" role="cell" className="py-2 pr-3 font-mono font-bold text-slate-800">{item.route}</td>
                    <td data-label="Loại" role="cell" className="py-2 px-3 uppercase text-[10px] font-bold text-slate-500">{item.type}</td>
                    <td data-label="Canonical" role="cell" className="py-2 px-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                        {item.hasCanonical === undefined ? "Chưa kiểm tra" : item.hasCanonical ? "Có" : "Thiếu"}
                      </span>
                    </td>
                    <td data-label="Điểm kiểm tra" role="cell" className="py-2 px-3">
                      {item.score != null ? (
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${item.score >= 85 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                          {item.score}/100
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">Chưa audit</span>
                      )}
                      {item.lastAuditedAt && <p className="mt-1 text-slate-600">{seoDate(item.lastAuditedAt)}{item.httpStatus ? ` · HTTP ${item.httpStatus}` : ""}</p>}
                      {Boolean(item.auditIssues?.length) && (
                        <details className="mt-1 max-w-56 break-words text-amber-900">
                          <summary className="cursor-pointer font-semibold">{item.auditIssues!.length} vấn đề</summary>
                          <ul className="list-disc space-y-1 pl-4">{item.auditIssues!.map(issue => <li key={issue}>{issue}</li>)}</ul>
                        </details>
                      )}
                    </td>
                    <td data-label="Google" role="cell" className="py-2 px-3 text-slate-700">
                      <p className="font-semibold">{statusLabels[indexStatus(item.googleIndex?.verdict)]}</p>
                      {item.googleIndex && (
                        <p className="mt-1 max-w-52 break-words">
                          {seoDate(item.googleIndex.checkedAt)}{item.googleIndex.coverage ? ` · ${item.googleIndex.coverage}` : ""}
                        </p>
                      )}
                      {item.googleIndex?.lastCrawlAt && <p className="mt-1">Google quét lúc {seoDate(item.googleIndex.lastCrawlAt)}</p>}
                      {item.googleIndex?.googleCanonical && item.googleIndex.googleCanonical.replace(/\/$/, "") !== item.url.replace(/\/$/, "") && (
                        <p className="mt-1 max-w-52 break-all text-amber-900">Canonical Google chọn {item.googleIndex.googleCanonical}</p>
                      )}
                      {data.connections.inspectionReady && (
                        <button type="button" disabled={runningCycle} className="mt-1 min-h-9 font-semibold text-orange-800 underline disabled:opacity-50"
                          aria-label={`Kiểm tra Google cho ${item.route}`}
                          onClick={() => callAction({ action: "inspect_google_index", route: item.route })}>
                          Kiểm tra URL
                        </button>
                      )}
                    </td>
                    <td data-label="Tiêu đề" role="cell" className="py-2 pl-3 text-slate-700">{item.title}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </section>
        )}

        {activeModule === "keywords" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <input
                type="text"
                value={newKw}
                onChange={(e) => setNewKw(e.target.value)}
                placeholder="Từ khóa (VD: lắp mạng fpt ninh kiều)"
                className="w-full min-w-0 flex-1 basis-48 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="/url-dich"
                className="w-full min-w-0 sm:w-44 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              />
              <select
                value={newIntent}
                onChange={(e) => setNewIntent(e.target.value as any)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
              >
                <option value="local">Local</option>
                <option value="transactional">Transactional</option>
                <option value="informational">Informational</option>
              </select>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as any)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
              >
                <option value="P0">P0</option>
                <option value="P1">P1</option>
                <option value="P2">P2</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  callAction({
                    action: "add_keyword_map",
                    keyword: newKw,
                    targetUrl: newUrl,
                    intent: newIntent,
                    priority: newPriority,
                  });
                  setNewKw("");
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm
              </button>
              <button
                type="button"
                disabled={runningCycle}
                onClick={() => callAction({ action: "ai_research_keywords" })}
                className="px-3 py-1.5 rounded-lg fpt-primary-action font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Brain className="w-3.5 h-3.5" /> {runningCycle ? "Đang tìm..." : "AI Tìm Từ Khóa Mới"}
              </button>
            </div>

            <div role="region" aria-label="Danh sách từ khóa" tabIndex={0} className="overflow-x-auto overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600">
              <table role="table" className={`${styles.table} w-full min-w-[52rem] [&_th]:whitespace-nowrap text-left`}>
                <thead role="rowgroup">
                  <tr role="row" className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                    <th role="columnheader" className="py-2 pr-3">Từ khóa</th>
                    <th role="columnheader" className="py-2 px-3">URL Đích (1:1)</th>
                    <th role="columnheader" className="py-2 px-3">Intent</th>
                    <th role="columnheader" className="py-2 px-3">Ưu tiên</th>
                    <th role="columnheader" className="py-2 pl-3 text-right">Xóa</th>
                  </tr>
                </thead>
                <tbody role="rowgroup" className="divide-y divide-slate-100">
                  {data.keywords.length === 0 && <tr role="row"><td role="cell" colSpan={5} className="p-3 text-slate-600">Chưa có từ khóa trong bản đồ.</td></tr>}
                {data.keywords.map((k: any) => (
                    <tr role="row" key={k.id}>
                      <td data-label="Từ khóa" role="cell" className="py-2 pr-3 font-bold text-slate-900">{k.keyword}</td>
                      <td data-label="URL đích" role="cell" className="py-2 px-3 font-mono text-blue-700">{k.targetUrl}</td>
                      <td data-label="Ý định" role="cell" className="py-2 px-3 uppercase text-[10px] font-bold">{k.intent}</td>
                      <td data-label="Ưu tiên" role="cell" className="py-2 px-3">
                        <span className="px-2 py-0.5 rounded bg-orange-50 text-fpt-orange font-black text-[10px]">
                          {k.priority}
                        </span>
                      </td>
                      <td data-label="Thao tác" role="cell" className="py-2 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => callAction({ action: "delete_keyword_map", id: k.id })}
                          className="text-red-600 hover:text-red-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeModule === "competitors" && (
          <div>
            {data.competitors.length === 0 ? (
              <p className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-slate-600">
                Chưa có dữ liệu đối thủ. Kết nối Serper.dev trong mục Kết nối API để bắt đầu.
              </p>
            ) : (
              <div className="space-y-3">
                {data.competitors.map((c: any) => (
                  <div key={c.keyword} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                    <div className="font-bold text-slate-900 mb-2">Từ khóa: {c.keyword}</div>
                    <div className="space-y-1">
                      {c.topDomains.map((d: any) => (
                        <div key={d.position} className="flex items-center gap-2 text-[11px]">
                          <span className="font-black text-fpt-orange">#{d.position}</span>
                          <span className="font-bold text-slate-800">{d.domain}</span>
                          <span className="text-slate-500 truncate">— {d.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeModule === "technical" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-slate-900">Technical SEO &amp; Indexing</div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={runningCycle}
                    onClick={() => callAction({ action: "run_internal_link_audit", autoApply: true })}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-[11px] hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                  >
                    {runningCycle ? "Đang tối ưu..." : "Tối Ưu Internal Link Tự Động"}
                  </button>
                  <button
                    type="button"
                    disabled={runningCycle}
                    onClick={() => callAction({ action: "submit_google_indexing" })}
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold text-[11px] hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                  >
                    Gửi sitemap Google
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">Canonical: Đã bật</span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">Robots &amp; Noindex: Đã bật</span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">Schema JSON-LD: Đã bật</span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">QA Guard: Đã bật</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-slate-900">Google PageSpeed Insights</div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => callAction({ action: "check_pagespeed", url: "https://gofpt.vn", strategy: "mobile" })}
                    disabled={runningCycle}
                    className="px-3 py-1.5 rounded-lg fpt-primary-action font-bold text-[11px] disabled:opacity-50"
                  >
                    {runningCycle ? "Đang đo..." : "Đo Mobile"}
                  </button>
                  <button
                    onClick={() => callAction({ action: "check_pagespeed", url: "https://gofpt.vn", strategy: "desktop" })}
                    disabled={runningCycle}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-[11px] hover:bg-slate-800 disabled:opacity-50"
                  >
                    {runningCycle ? "Đang đo..." : "Đo Desktop"}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-semibold">Mobile Performance Score</div>
                  <div className="break-words text-xl font-extrabold tabular-nums text-slate-900 mt-0.5">
                    {data.baseline?.mobilePageSpeedScore != null ? `${data.baseline.mobilePageSpeedScore} / 100` : "Chưa đo"}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-semibold">Desktop Performance Score</div>
                  <div className="break-words text-xl font-extrabold tabular-nums text-slate-900 mt-0.5">
                    {data.baseline?.desktopPageSpeedScore != null ? `${data.baseline.desktopPageSpeedScore} / 100` : "Chưa đo"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeModule === "content" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-orange-50/50 border border-orange-200 space-y-2.5">
              <div className="font-bold text-slate-900">AI Content &amp; Image Agent — Tự Soạn Bài + Tạo Ảnh Bìa Theo Nội Dung</div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  value={draftKw}
                  onChange={(e) => setDraftKw(e.target.value)}
                  placeholder="Từ khóa (vd: lắp mạng fpt phong điền)"
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <input
                  value={draftArea}
                  onChange={(e) => setDraftArea(e.target.value)}
                  placeholder="Khu vực (vd: Phong Điền, Cần Thơ)"
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <button
                  type="button"
                  disabled={runningCycle || !draftKw.trim()}
                  onClick={() => callAction({ action: "ai_generate_article_draft", keyword: draftKw, areaName: draftArea, generateImage: true })}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  {runningCycle ? "AI đang soạn..." : "AI Soạn Bài + Tạo Ảnh"}
                </button>
                <button
                  type="button"
                  disabled={runningCycle || !draftKw.trim()}
                  onClick={async () => {
                    setRunningCycle(true);
                    try {
                      const res = await fetch("/api/admin/seo/intelligence", {
                        method: "POST",
                        headers: { "Content-Type": "application/json", ...getAdminHeaders() },
                        body: JSON.stringify({
                          action: "ai_generate_image",
                          keyword: draftKw,
                          areaName: draftArea,
                          excludeUrl: previewImageUrl || "",
                        }),
                      });
                      const json = await res.json();
                      if (json.intelligence) setData(json.intelligence);
                      if (json.image?.url) setPreviewImageUrl(json.image.url);
                      showToast(json.message || "Đã tạo ảnh!", res.ok ? "success" : "error");
                    } catch {
                      showToast("Lỗi tạo ảnh AI.", "error");
                    } finally {
                      setRunningCycle(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg fpt-primary-action font-bold text-xs hover:bg-fpt-hover disabled:opacity-50 cursor-pointer"
                >
                  Tạo Ảnh AI Thử Nghiệm
                </button>
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={runningCycle}
                  onClick={() => callAction({ action: "sync_fpt_images" })}
                  className="px-2.5 py-1 rounded-lg border border-orange-300 bg-white text-fpt-orange font-bold text-[11px] hover:bg-orange-50 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  Đồng Bộ Kho Ảnh fpt.vn
                </button>
              </div>
              {previewImageUrl && (
                <div className="mt-2 flex items-center gap-3 p-2 rounded-lg bg-white border border-slate-200">
                  <img src={previewImageUrl} alt="AI Preview" className="w-32 h-18 object-cover rounded-md border border-slate-200" />
                  <div className="text-[11px] text-slate-600 font-mono break-all">{previewImageUrl}</div>
                </div>
              )}
            </div>
            <div className="font-bold text-slate-900">
              Bài viết hiện có ({data.inventory.filter((i: any) => i.route.startsWith("/tin-tuc/")).length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {data.inventory
                .filter((i: any) => i.route.startsWith("/tin-tuc/"))
                .map((art: any) => (
                  <div key={art.route} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="font-bold text-slate-900">{art.title}</div>
                    <div className="font-mono text-[11px] text-slate-500 mt-1">{art.route}</div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeModule === "agents" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.agents.map((ag: any) => (
              <div key={ag.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-900">{ag.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      ag.status === "active"
                        ? "bg-emerald-100 text-emerald-800"
                        : ag.status === "ready"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {ag.status === "active" ? "Hoạt động" : ag.status === "ready" ? "Sẵn sàng" : "Chờ API Key"}
                  </span>
                </div>
                <div className="text-slate-700">{ag.role}</div>
                <div className="text-[11px] text-slate-500">Quyền: {ag.permissions}</div>
              </div>
            ))}
          </div>
        )}

        {activeModule === "tasks" && (
          <div className="space-y-2.5">
            <div role="group" aria-label="Lọc công việc" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-50 p-1">
              <button type="button" aria-pressed={!doneTasks} onClick={() => setDoneTasks(false)}
                className="min-h-11 rounded-lg font-bold">Cần xử lý ({pendingTasksCount})</button>
              <button type="button" aria-pressed={doneTasks} onClick={() => setDoneTasks(true)}
                className="min-h-11 rounded-lg font-bold">Đã xong ({tasks.length - pendingTasksCount})</button>
            </div>
            {visibleTasks.length === 0 ? (
              <p className="p-4 text-center text-slate-500">{doneTasks ? "Chưa có việc hoàn tất." : "Không còn việc cần xử lý."}</p>
            ) : (
              visibleTasks.map(t => (
                <div key={t.id} className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`rounded px-2 py-1 font-bold ${t.priority === "P0" ? "bg-red-100 text-red-700" : t.priority === "P1" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"}`}>
                        {t.priority}
                      </span>
                      {!doneTasks && t.status !== "pending" && (
                        <span className="text-slate-600">{{ in_progress: "Đang làm", awaiting_approval: "Chờ duyệt", failed: "Lỗi", rejected_by_qa: "Cần sửa", completed: "Đã xong" }[t.status]}</span>
                      )}
                      <span className="font-bold text-slate-900">{t.title}</span>
                      <span className="text-[10.5px] font-semibold text-slate-500">({t.ownerAgent})</span>
                    </div>
                    <div className="text-xs text-slate-600">Bằng chứng: {t.evidence} • Chi phí: {t.estimatedCost}</div>
                    <div className="text-xs text-emerald-700">Tiêu chí: {t.acceptanceCriteria}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {t.status !== "completed" ? (
                      <button
                        type="button"
                        onClick={() => callAction({ action: "update_task_status", id: t.id, status: "completed" })}
                        className="min-h-10 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 font-bold text-emerald-700"
                      >
                        Hoàn tất
                      </button>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                        Đã xong
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeModule === "approvals" && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900">Tạo đề xuất tối ưu Meta Title / Description (Đi qua QA Gate trước khi duyệt):</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={metaRoute}
                  onChange={(e) => setMetaRoute(e.target.value)}
                  placeholder="/lap-mang-fpt"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono"
                />
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="Title mới (55-65 ký tự)"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                />
                <input
                  type="text"
                  value={metaDesc}
                  onChange={(e) => setMetaDesc(e.target.value)}
                  placeholder="Description mới (150-160 ký tự)"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  callAction({
                    action: "propose_meta_approval",
                    route: metaRoute,
                    title: metaTitle,
                    description: metaDesc,
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold cursor-pointer"
              >
                Gửi vào Chờ duyệt
              </button>
            </div>

            {data.approvals.length === 0 ? (
              <p className="text-slate-500">Chưa có đề xuất nào đang chờ duyệt.</p>
            ) : (
              data.approvals.map((a: any) => (
                <div key={a.id} className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {a.type === "article_draft" && a.afterProposal?.thumbnail && (
                      <img
                        src={a.afterProposal.thumbnail}
                        alt={a.afterProposal.title || "Thumbnail"}
                        className="w-20 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
                      />
                    )}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900">{a.summary}</span>
                        {a.qaPassed ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">QA Đạt</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> QA Cảnh báo
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">{a.qaNotes} • Trạng thái: <strong>{a.status}</strong></div>
                    </div>
                  </div>
                  {a.status === "pending" && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => callAction({ action: "decide_approval", id: a.id, decision: "approve" })}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Duyệt
                      </button>
                      <button
                        type="button"
                        onClick={() => callAction({ action: "decide_approval", id: a.id, decision: "reject" })}
                        className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Từ chối
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeModule === "changes" && (
          <div className="space-y-2.5">
            {data.changes.length === 0 ? (
              <p className="text-slate-500">Chưa có thay đổi nào được áp dụng qua Chờ duyệt.</p>
            ) : (
              data.changes.map((c: any) => (
                <div key={c.id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900">{c.changeType} → {c.target}</div>
                    <div className="text-[11px] text-slate-500">Áp dụng bởi {c.appliedBy} lúc {new Date(c.appliedAt).toLocaleString("vi-VN")}</div>
                  </div>
                  {!c.rolledBack ? (
                    <button
                      type="button"
                      onClick={() => callAction({ action: "rollback_change", id: c.id })}
                      className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Rollback
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600 font-bold">Đã Rollback</span>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeModule === "performance" && (
          <div className="space-y-3">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
              <strong>Đối chiếu nguồn dữ liệu:</strong> Số liệu GSC tổng hợp chuẩn 7 / 28 / 90 ngày nằm ở tab{" "}
              <button type="button" onClick={() => setActiveModule("growth")} className="font-bold underline">
                Tăng trưởng SEO
              </button>{" "}
              (từ <code>gsc-daily.json</code>). Bảng bên dưới ghi nhận nhật ký theo ngày; các dòng gắn nhãn{" "}
              <strong>Legacy rolling</strong> là dữ liệu cũ trước SEO 3.3 và <strong>không được cộng dồn</strong>.
            </div>
            <div role="region" aria-label="Nhật ký SEO" tabIndex={0} className="overflow-x-auto overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600">
              <table role="table" className={`${styles.table} w-full min-w-[52rem] [&_th]:whitespace-nowrap text-left`}>
                <thead role="rowgroup">
                  <tr role="row" className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                    <th role="columnheader" className="py-2 pr-3">Ngày</th>
                    <th role="columnheader" className="py-2 px-3">Nguồn GSC</th>
                    <th role="columnheader" className="py-2 px-3">GSC Clicks</th>
                    <th role="columnheader" className="py-2 px-3">Impressions</th>
                    <th role="columnheader" className="py-2 px-3">Organic Sessions</th>
                    <th role="columnheader" className="py-2 pl-3">Organic Leads</th>
                  </tr>
                </thead>
                <tbody role="rowgroup" className="divide-y divide-slate-100">
                  {data.performance.length === 0 && <tr role="row"><td role="cell" colSpan={6} className="p-3 text-slate-600">Chưa có dữ liệu hiệu suất.</td></tr>}
                  {data.performance.map((p: any) => {
                    const isV2 = p.schemaVersion === 2;
                    const badge = isV2
                      ? p.gscSource === "gsc_daily"
                        ? { text: "GSC từng ngày (v2)", cls: "bg-emerald-100 text-emerald-800" }
                        : { text: "Chưa chốt ngày (v2)", cls: "bg-slate-100 text-slate-600" }
                      : { text: "Legacy rolling", cls: "bg-amber-100 text-amber-800" };
                    return (
                      <tr role="row" key={p.date}>
                        <td data-label="Ngày" role="cell" className="py-2 pr-3 font-mono font-bold">{p.date}</td>
                        <td data-label="Nguồn GSC" role="cell" className="py-2 px-3">
                          <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                            {badge.text}
                          </span>
                        </td>
                        <td data-label="Lượt nhấp GSC" role="cell" className="py-2 px-3">{p.clicks ?? "—"}</td>
                        <td data-label="Hiển thị" role="cell" className="py-2 px-3">{p.impressions ?? "—"}</td>
                        <td data-label="Phiên tự nhiên" role="cell" className="py-2 px-3 font-bold text-blue-700">{p.organicSessions}</td>
                        <td data-label="Lead tự nhiên" role="cell" className="py-2 pl-3 font-bold text-emerald-700">{p.organicLeads}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeModule === "conversions" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-900 mb-2">Chuyển đổi theo Trang đích (Ẩn danh PII)</div>
              {data.conversions.byLandingPage.length === 0 ? (
                <p className="text-slate-500">Chưa có dữ liệu đơn.</p>
              ) : (
                <div className="space-y-1.5">
                  {data.conversions.byLandingPage.map((row: any) => (
                    <div key={row.path} className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-slate-800">{row.path}</span>
                      <span className="font-bold text-emerald-700">{row.organicLeads} organic / {row.totalLeads} tổng</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-900 mb-2">Từ khóa mang lại đơn đăng ký</div>
              {data.conversions.topKeywords.length === 0 ? (
                <p className="text-slate-500">Chưa có từ khóa chuyển đổi.</p>
              ) : (
                <div className="space-y-1.5">
                  {data.conversions.topKeywords.map((kw: any) => (
                    <div key={kw.keyword} className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-800">{kw.keyword}</span>
                      <span className="font-bold text-fpt-orange">{kw.count} đơn</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeModule === "api_usage" && (
          <div className="space-y-3">
            <div className="font-bold text-slate-900">
              Hạn mức API nội bộ GOFPT ngày {data.apiUsage?.dayKey} (Tháng {data.apiUsage?.monthKey})
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-700">
              <strong>Lưu ý phân biệt hạn mức:</strong> Hạn mức <code>gsc_inspection</code> của GOFPT khóa ở{" "}
              <strong>120 lượt/ngày</strong> (tối đa <strong>100 lượt tự động</strong> + <strong>20 lượt dự phòng thủ công</strong>),{" "}
              thấp hơn nhiều so với hạn mức gốc của Google URL Inspection API (<strong>2.000 lượt/ngày/property</strong>).
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Object.entries(data.apiUsage?.dailyLimits || {}).map(([k, limit]: any) => {
                const used = data.apiUsage?.dailyCounts?.[k] || 0;
                return (
                  <div key={k} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="uppercase font-bold text-[10.5px] text-slate-500">{k}</div>
                    <div className="text-base font-black text-slate-900 mt-1">
                      {used} / {limit} <span className="text-[11px] font-normal text-slate-500">lượt/ngày</span>
                    </div>
                  </div>
                );
              })}
            </div>
            {data.apiUsage?.sourceCounts?.gsc_inspection &&
              Object.keys(data.apiUsage.sourceCounts.gsc_inspection).length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                <div className="font-bold text-slate-900">Phân bổ nguồn sử dụng URL Inspection hôm nay</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                  {Object.entries(data.apiUsage.sourceCounts.gsc_inspection).map(([src, cnt]: any) => (
                    <div key={src} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                      <span className="font-mono text-slate-700">{src}</span>
                      <strong className="tabular-nums text-slate-900">{typeof cnt === "number" ? cnt : 0}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
