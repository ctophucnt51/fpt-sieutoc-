"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getAdminHeaders } from "@/lib/clientAdminAuth";
import {
  BACKLINK_LINK_TYPES,
  BACKLINK_STATUSES,
  BACKLINK_STEPS,
  ENTITY_BIOS,
  ENTITY_IMAGE_CHECKLIST,
  ENTITY_NAP_FIELDS,
  TOP_BACKLINK_TARGETS,
  buildBacklinkRemindersIcs,
  buildFullNapText,
  evaluateMissions,
  getVnTodayIso,
  type BacklinkLinkType,
  type BacklinkStatus,
  type BacklinkStep,
  type BacklinkTrackerItem,
  type BacklinkTrackerState,
  type EvaluatedMission,
  type MissionId,
} from "@/config/entityKit";
import {
  AlertTriangle,
  Bell,
  BellRing,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Unlock,
  X,
} from "lucide-react";

const STATUS_BADGE: Record<BacklinkStatus, string> = {
  "CHỜ LÀM": "bg-slate-100 text-slate-700 border-slate-200",
  "ĐANG LÀM": "bg-amber-100 text-amber-800 border-amber-200",
  PASS: "bg-emerald-100 text-emerald-800 border-emerald-200",
  FAIL: "bg-red-100 text-red-700 border-red-200",
};

interface FormDraft {
  id?: string;
  step: BacklinkStep;
  platform: string;
  linkType: BacklinkLinkType;
  targetUrl: string;
  anchorText: string;
  liveUrl: string;
  status: BacklinkStatus;
  indexed: boolean;
  following: boolean;
  nextCheckDate: string;
  followNote: string;
  notes: string;
}

const EMPTY_FORM: FormDraft = {
  step: "Bước 1",
  platform: "",
  linkType: "Local Entity",
  targetUrl: TOP_BACKLINK_TARGETS[0].url,
  anchorText: "",
  liveUrl: "",
  status: "CHỜ LÀM",
  indexed: false,
  following: false,
  nextCheckDate: "",
  followNote: "",
  notes: "",
};

function csvEscape(v: string): string {
  const s = String(v ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

function addDaysFromIso(baseIso: string, days: number): string {
  const ms = Date.parse(`${baseIso}T00:00:00Z`);
  if (!Number.isFinite(ms)) return baseIso;
  return new Date(ms + days * 86400000).toISOString().slice(0, 10);
}

function formatDueText(mission: EvaluatedMission): string {
  if (mission.status === "PASS") return `Hoàn thành · Hạn ${mission.dueDate}`;
  if (mission.daysRemaining < 0) return `Quá hạn ${Math.abs(mission.daysRemaining)} ngày (${mission.dueDate})`;
  if (mission.daysRemaining === 0) return `Đến hạn hôm nay (${mission.dueDate})`;
  if (mission.daysRemaining <= 2) return `Còn ${mission.daysRemaining} ngày (${mission.dueDate})`;
  return `Hạn ${mission.dueDate}`;
}

export default function SeoBacklinkKitPanel({
  showToast,
}: {
  showToast: (msg: string, type?: "success" | "error") => void;
}) {
  const [section, setSection] = useState<"tracker" | "kit">("tracker");
  const [state, setState] = useState<BacklinkTrackerState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [selectedMissionId, setSelectedMissionId] = useState<MissionId | null>(null);
  const [stepFilter, setStepFilter] = useState<"all" | BacklinkStep>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | BacklinkStatus>("all");
  const [followFilter, setFollowFilter] = useState<"all" | "following" | "due">("all");
  const [followNoteDrafts, setFollowNoteDrafts] = useState<Record<string, string>>({});

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormDraft>(EMPTY_FORM);

  const todayIso = useMemo(() => getVnTodayIso(), []);

  const fetchTracker = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/seo/backlinks", { headers: getAdminHeaders() });
      const json = await res.json();
      if (res.ok && json.success) {
        setState(json.data);
      } else {
        showToast(json.message || "Không tải được dữ liệu Entity & Backlink.", "error");
      }
    } catch {
      showToast("Lỗi kết nối API Backlink Tracker.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchTracker();
  }, [fetchTracker]);

  const missions = useMemo(
    () => (state ? evaluateMissions(state, todayIso) : []),
    [state, todayIso]
  );

  const activeMission = useMemo(
    () => missions.find((m) => m.status === "ACTIVE") || missions[missions.length - 1] || null,
    [missions]
  );

  const effectiveMissionId: MissionId =
    selectedMissionId || activeMission?.id || "M1";

  const selectedMission = useMemo(
    () => missions.find((m) => m.id === effectiveMissionId) || activeMission || null,
    [missions, effectiveMissionId, activeMission]
  );

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`Đã sao chép: ${label}`);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      showToast("Trình duyệt chưa cấp quyền sao chép.", "error");
    }
  };

  const postAction = async (
    payload: Record<string, unknown>,
    successMsg?: string,
    errorFallback = "Thao tác thất bại."
  ) => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/seo/backlinks", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAdminHeaders() },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setState(json.data);
        if (successMsg) showToast(successMsg);
        return true;
      }
      showToast(json.message || errorFallback, "error");
      return false;
    } catch {
      showToast("Lỗi kết nối API Backlink Tracker.", "error");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toggleChecklist = (id: string, checked: boolean) =>
    postAction({ action: "toggle_checklist", id, checked }, undefined, "Không lưu được checklist.");

  const updateMissionDueDate = (missionId: MissionId, dueDate: string) => {
    if (!dueDate) return;
    postAction(
      { action: "update_mission_due_date", missionId, dueDate },
      `Đã cập nhật hạn ${missionId}: ${dueDate}`,
      "Không cập nhật được ngày hạn nhiệm vụ."
    );
  };

  const toggleMissionCheck = (checkId: string, checked: boolean) =>
    postAction(
      { action: "toggle_mission_check", checkId, checked },
      checked ? "Đã xác nhận tiêu chí nhiệm vụ." : "Đã bỏ xác nhận tiêu chí nhiệm vụ.",
      "Không lưu được xác nhận nhiệm vụ."
    );

  const toggleFollow = (
    item: BacklinkTrackerItem,
    patch: { following?: boolean; nextCheckDate?: string; followNote?: string },
    toastMsg?: string
  ) => {
    const nextFollowing = patch.following !== undefined ? patch.following : item.following;
    const nextDate =
      patch.nextCheckDate !== undefined
        ? patch.nextCheckDate
        : nextFollowing && !item.nextCheckDate
          ? addDaysFromIso(todayIso, 7)
          : item.nextCheckDate;
    return postAction(
      {
        action: "toggle_follow",
        id: item.id,
        following: nextFollowing,
        nextCheckDate: nextDate,
        followNote: patch.followNote !== undefined ? patch.followNote : item.followNote,
      },
      toastMsg,
      "Không cập nhật được trạng thái Follow."
    );
  };

  const saveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const isEdit = Boolean(form.id);
      const res = await fetch("/api/admin/seo/backlinks", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", ...getAdminHeaders() },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setState(json.data);
        setShowForm(false);
        setForm(EMPTY_FORM);
        showToast(isEdit ? "Đã cập nhật bản ghi backlink." : "Đã thêm backlink mới.");
      } else {
        showToast(json.message || "Dữ liệu không hợp lệ.", "error");
      }
    } catch {
      showToast("Lỗi kết nối khi lưu bản ghi.", "error");
    } finally {
      setBusy(false);
    }
  };

  const quickUpdate = async (item: BacklinkTrackerItem, patch: Partial<BacklinkTrackerItem>) => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/seo/backlinks", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...getAdminHeaders() },
        body: JSON.stringify({ ...item, ...patch }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setState(json.data);
      } else {
        showToast(json.message || "Cập nhật nhanh thất bại.", "error");
      }
    } catch {
      showToast("Lỗi kết nối khi cập nhật nhanh.", "error");
    } finally {
      setBusy(false);
    }
  };

  const deleteItem = async (item: BacklinkTrackerItem) => {
    if (!window.confirm(`Xóa bản ghi "${item.platform}" khỏi Backlink Tracker?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/seo/backlinks?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
        headers: getAdminHeaders(),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setState(json.data);
        showToast("Đã xóa bản ghi backlink.");
      } else {
        showToast(json.message || "Không xóa được bản ghi.", "error");
      }
    } catch {
      showToast("Lỗi kết nối khi xóa bản ghi.", "error");
    } finally {
      setBusy(false);
    }
  };

  const downloadIcs = () => {
    if (!state) return;
    const ics = buildBacklinkRemindersIcs(state, missions);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gofpt-seo-reminders-${todayIso}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Đã tải lịch nhắc (.ics) — mở bằng Google Calendar / Apple Calendar.");
  };

  const exportCsv = () => {
    const list = state?.items || [];
    const header = [
      "ID",
      "Bước",
      "Kênh / Nền tảng",
      "Loại link",
      "URL đích",
      "Anchor text",
      "URL live",
      "Trạng thái",
      "Đã Index",
      "Đang Follow",
      "Ngày kiểm tra",
      "Ghi chú Follow",
      "Ghi chú",
      "Cập nhật",
    ];
    const rows = list.map((i) =>
      [
        i.id,
        i.step,
        i.platform,
        i.linkType,
        i.targetUrl,
        i.anchorText,
        i.liveUrl,
        i.status,
        i.indexed ? "YES" : "NO",
        i.following ? "YES" : "NO",
        i.nextCheckDate || "",
        i.followNote || "",
        i.notes,
        i.updatedAt,
      ]
        .map(csvEscape)
        .join(",")
    );
    const csv = "\uFEFF" + [header.map(csvEscape).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gofpt-backlink-tracker-${todayIso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${list.length} dòng ra CSV.`);
  };

  const items = state?.items || [];
  const checklist = state?.checklist || {};
  const missionChecks = state?.missionChecks || {};
  const checklistDone = ENTITY_IMAGE_CHECKLIST.filter((c) => Boolean(checklist[c.id])).length;
  const passCount = items.filter((i) => i.status === "PASS").length;
  const indexedCount = items.filter((i) => i.indexed).length;
  const followingCount = items.filter((i) => i.following).length;
  const dueCheckItems = useMemo(
    () => items.filter((i) => i.following && Boolean(i.nextCheckDate) && i.nextCheckDate <= todayIso),
    [items, todayIso]
  );

  const urgentMissions = useMemo(
    () => missions.filter((m) => m.status !== "PASS" && (m.dueAlert === "OVERDUE" || m.dueAlert === "DUE_SOON")),
    [missions]
  );
  const hasOverdue = urgentMissions.some((m) => m.dueAlert === "OVERDUE");

  const filteredItems = useMemo(
    () =>
      items.filter((i) => {
        if (stepFilter !== "all" && i.step !== stepFilter) return false;
        if (statusFilter !== "all" && i.status !== statusFilter) return false;
        if (followFilter === "following" && !i.following) return false;
        if (followFilter === "due" && !(i.following && i.nextCheckDate && i.nextCheckDate <= todayIso)) return false;
        return true;
      }),
    [items, stepFilter, statusFilter, followFilter, todayIso]
  );

  if (loading && !state) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-6 text-xs text-slate-600">
        <Loader2 className="size-4 animate-spin text-fpt-orange" />
        Đang tải Bộ Kit Entity &amp; Backlink Tracker...
      </div>
    );
  }

  return (
    <section aria-label="Bộ Kit Entity & Backlink Tracker" className="space-y-4 text-xs">
      {/* Header & Section Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Link2 className="size-4 text-fpt-orange" />
            Bộ Kit Entity &amp; Backlink Tracker (SEO 3.8)
          </h3>
          <p className="mt-1 text-slate-600 leading-relaxed">
            Lộ trình 6 nhiệm vụ có cổng khóa (M1→M6), theo dõi Follow từng backlink, đồng bộ NAP chuẩn &amp; 5 mẫu giới thiệu SALES-POLICY.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSection("tracker")}
            aria-pressed={section === "tracker"}
            className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 font-bold text-slate-800 hover:bg-slate-50 aria-pressed:border-transparent aria-pressed:bg-fpt-orange aria-pressed:text-white"
          >
            Backlink Tracker ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setSection("kit")}
            aria-pressed={section === "kit"}
            className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 font-bold text-slate-800 hover:bg-slate-50 aria-pressed:border-transparent aria-pressed:bg-fpt-orange aria-pressed:text-white"
          >
            Bộ Kit Entity &amp; Ảnh ({checklistDone}/{ENTITY_IMAGE_CHECKLIST.length})
          </button>
          <button
            type="button"
            disabled={loading || busy}
            onClick={fetchTracker}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Tải lại
          </button>
        </div>
      </div>

      {/* Top Reminder Alert Banner */}
      {(urgentMissions.length > 0 || dueCheckItems.length > 0) && (
        <div
          role="status"
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${
            hasOverdue
              ? "border-red-300 bg-red-50 text-red-900"
              : "border-amber-300 bg-amber-50 text-amber-950"
          }`}
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className={`mt-0.5 size-4 shrink-0 ${hasOverdue ? "text-red-600" : "text-amber-600"}`} />
            <div className="space-y-0.5">
              <p className="font-bold">
                Nhắc lịch SEO 3.8 ({todayIso}):
                {urgentMissions.length > 0 && ` ${urgentMissions.length} nhiệm vụ sắp/quá hạn`}
                {urgentMissions.length > 0 && dueCheckItems.length > 0 && " ·"}
                {dueCheckItems.length > 0 && ` ${dueCheckItems.length} backlink đang Follow đến hạn kiểm tra`}
              </p>
              {urgentMissions.length > 0 && (
                <p className="text-[11px] opacity-90">
                  {urgentMissions.map((m) => `${m.code}: ${formatDueText(m)}`).join(" | ")}
                </p>
              )}
            </div>
          </div>
          {dueCheckItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSection("tracker");
                setFollowFilter("due");
              }}
              className="rounded-lg border border-current/25 bg-white/80 px-2.5 py-1.5 font-bold hover:bg-white"
            >
              Xem {dueCheckItems.length} mục đến hạn
            </button>
          )}
        </div>
      )}

      {/* KHỐI 1: LỘ TRÌNH NHIỆM VỤ CÓ CỔNG KHÓA (M1 -> M6) */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Calendar className="size-4 text-fpt-orange" />
              Lộ trình Nhiệm vụ SEO 3.8 (Cổng khóa tuần tự M1 → M6)
            </h4>
            <p className="mt-0.5 text-[11px] text-slate-600">
              Hoàn tất 100% tiêu chí PASS của nhiệm vụ trước để tự động mở khóa nhiệm vụ kế tiếp.
            </p>
          </div>
          <button
            type="button"
            onClick={downloadIcs}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-50"
          >
            <BellRing className="size-3.5 text-fpt-orange" />
            Tải lịch nhắc (.ics)
          </button>
        </div>

        {/* 6-step Mission Rail */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {missions.map((m) => {
            const isSelected = m.id === selectedMission?.id;
            const badgeClass =
              m.status === "PASS"
                ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                : m.status === "ACTIVE"
                  ? "bg-orange-100 text-fpt-orange border-orange-200"
                  : "bg-slate-100 text-slate-500 border-slate-200";
            const statusText =
              m.status === "PASS" ? "PASS" : m.status === "ACTIVE" ? "ĐANG LÀM" : "ĐÃ KHÓA";
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMissionId(m.id)}
                className={`flex flex-col items-start gap-1 rounded-xl border p-2.5 text-left transition-all ${
                  isSelected
                    ? "border-fpt-orange bg-orange-50/50 ring-1 ring-fpt-orange"
                    : m.status === "LOCKED"
                      ? "border-slate-200 bg-slate-50/70 opacity-80 hover:opacity-100"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="font-extrabold text-slate-900">{m.code}</span>
                  <span className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[10px] font-bold ${badgeClass}`}>
                    {m.status === "LOCKED" && <Lock className="size-2.5" />}
                    {m.status === "PASS" && <CheckCircle2 className="size-2.5" />}
                    {statusText}
                  </span>
                </div>
                <span className="line-clamp-1 font-semibold text-slate-800">{m.shortTitle}</span>
                <div className="flex w-full items-center justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>{m.completedCriteria}/{m.totalCriteria} tiêu chí</span>
                  <span
                    className={
                      m.dueAlert === "OVERDUE"
                        ? "font-bold text-red-600"
                        : m.dueAlert === "DUE_SOON"
                          ? "font-bold text-amber-700"
                          : ""
                    }
                  >
                    {m.dueDate.slice(5)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Mission Detail Card */}
        {selectedMission && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2 py-1 text-[11px] font-extrabold text-white">
                  {selectedMission.status === "LOCKED" ? <Lock className="size-3" /> : <Unlock className="size-3" />}
                  {selectedMission.code}
                </span>
                <h5 className="text-xs font-bold text-slate-900 sm:text-sm">{selectedMission.title}</h5>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    selectedMission.dueAlert === "DONE"
                      ? "bg-emerald-100 text-emerald-800"
                      : selectedMission.dueAlert === "OVERDUE"
                        ? "bg-red-100 text-red-700"
                        : selectedMission.dueAlert === "DUE_SOON"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {formatDueText(selectedMission)}
                </span>
              </div>
              {selectedMission.status !== "LOCKED" && (
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                  <span>Đổi hạn:</span>
                  <input
                    type="date"
                    disabled={busy}
                    value={selectedMission.dueDate}
                    onChange={(e) => updateMissionDueDate(selectedMission.id, e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900"
                  />
                </label>
              )}
            </div>

            {selectedMission.status === "LOCKED" ? (
              <div className="rounded-lg border border-slate-300 bg-white p-3 text-slate-700 space-y-2">
                <p className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Lock className="size-3.5 text-slate-500" />
                  Hoàn thành 100% tiêu chí PASS của {selectedMission.previousMissionId} để mở khóa nhiệm vụ này.
                </p>
                <ul className="space-y-1 pl-5 list-disc text-[11px] text-slate-500">
                  {selectedMission.criteria.map((c) => (
                    <li key={c.id}>{c.label}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="space-y-2">
                <ul className="space-y-1.5">
                  {selectedMission.criteria.map((c) => (
                    <li
                      key={c.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 ${
                        c.passed
                          ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                          : "border-slate-200 bg-white text-slate-800"
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        {c.passed ? (
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                        ) : (
                          <Circle className="size-4 shrink-0 text-slate-400" />
                        )}
                        {c.label}
                      </span>
                      <span className="shrink-0 rounded bg-white/80 px-2 py-0.5 font-bold tabular-nums border border-current/15">
                        {c.progressText}
                      </span>
                    </li>
                  ))}
                </ul>

                {selectedMission.checkKey && selectedMission.checkLabel && (
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-orange-200 bg-orange-50/60 px-3 py-2 font-semibold text-slate-900">
                    <input
                      type="checkbox"
                      disabled={busy}
                      checked={Boolean(missionChecks[selectedMission.checkKey])}
                      onChange={(e) => toggleMissionCheck(selectedMission.checkKey!, e.target.checked)}
                      className="size-4 accent-fpt-orange"
                    />
                    <span>{selectedMission.checkLabel}</span>
                  </label>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Summary KPI Bar */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] font-semibold text-slate-500">Tổng mục theo dõi</p>
          <p className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">{items.length}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
          <p className="text-[11px] font-semibold text-emerald-700">Đạt PASS</p>
          <p className="mt-1 text-lg font-extrabold text-emerald-800 tabular-nums">{passCount}</p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3">
          <p className="text-[11px] font-semibold text-blue-700">Đã Index (GSC)</p>
          <p className="mt-1 text-lg font-extrabold text-blue-900 tabular-nums">{indexedCount}</p>
        </div>
        <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-3">
          <p className="text-[11px] font-semibold text-orange-800">Đang Follow / Đến hạn</p>
          <p className="mt-1 text-lg font-extrabold text-fpt-orange tabular-nums">
            {followingCount} / {dueCheckItems.length}
          </p>
        </div>
      </div>

      {/* PHẦN A: BỘ KIT ENTITY & CHECKLIST ẢNH */}
      {section === "kit" && (
        <div className="space-y-4">
          {/* 1. Bảng NAP chuẩn */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">1. Thông tin NAP chuẩn (đọc trực tiếp từ siteConfig.ts)</h4>
              <button
                type="button"
                onClick={() => copyText("nap-all", buildFullNapText(), "Toàn bộ thông tin NAP")}
                className="fpt-primary-action inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 font-bold"
              >
                {copiedKey === "nap-all" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                Copy toàn bộ NAP
              </button>
            </div>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {ENTITY_NAP_FIELDS.map((field) => (
                <div key={field.key} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-slate-600">{field.label}: </span>
                    <span className="font-medium text-slate-900 break-all">{field.value}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(`nap-${field.key}`, field.value, field.label)}
                    className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded border border-slate-300 bg-white px-2.5 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {copiedKey === `nap-${field.key}` ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                    Copy
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 2. 5 mẫu giới thiệu thương hiệu */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <h4 className="text-sm font-bold text-slate-900">2. 5 mẫu giới thiệu thương hiệu (chuẩn SALES-POLICY.md)</h4>
            <div className="grid gap-3 md:grid-cols-2">
              {ENTITY_BIOS.map((bio) => (
                <article key={bio.id} className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{bio.channel}</span>
                      <span className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 border border-slate-200 tabular-nums">
                        {bio.text.length} / {bio.recommendedMax} ký tự
                      </span>
                    </div>
                    <p className="mt-2 leading-relaxed text-slate-700">{bio.text}</p>
                  </div>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => copyText(bio.id, bio.text, bio.channel)}
                      className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      {copiedKey === bio.id ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                      Copy mẫu này
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 3. Checklist 6 ảnh gốc + Fanpage */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <ImageIcon className="size-4 text-fpt-orange" />
              3. Checklist 6 ảnh gốc chuẩn tên file SEO &amp; đồng bộ Fanpage
            </h4>
            <div className="space-y-2">
              {ENTITY_IMAGE_CHECKLIST.map((item) => {
                const checked = Boolean(checklist[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors ${
                      checked ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={busy}
                      checked={checked}
                      onChange={(e) => toggleChecklist(item.id, e.target.checked)}
                      className="mt-0.5 size-4 rounded border-slate-300 accent-fpt-orange"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`font-bold ${checked ? "text-emerald-900 line-through" : "text-slate-900"}`}>
                          {item.label}
                        </span>
                        {item.filename && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              copyText(`fn-${item.id}`, item.filename!, item.filename!);
                            }}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700 hover:bg-slate-200"
                          >
                            {item.filename}
                            {copiedKey === `fn-${item.id}` ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                          </button>
                        )}
                      </div>
                      <p className="mt-0.5 text-slate-600">{item.hint}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 4. Ma trận Top 7 URL mục tiêu */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <h4 className="text-sm font-bold text-slate-900">4. Top 7 URL mục tiêu nhận backlink &amp; Anchor text an toàn</h4>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="p-2 font-bold">Tỷ lệ</th>
                    <th className="p-2 font-bold">URL đích</th>
                    <th className="p-2 font-bold">Anchor text gợi ý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {TOP_BACKLINK_TARGETS.map((t) => (
                    <tr key={t.route}>
                      <td className="p-2 font-bold text-fpt-orange whitespace-nowrap">{t.share}</td>
                      <td className="p-2">
                        <div className="font-bold text-slate-900">{t.label}</div>
                        <div className="font-mono text-[11px] text-slate-600">{t.url}</div>
                      </td>
                      <td className="p-2 text-slate-700">{t.anchors.join(" · ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PHẦN B: BACKLINK TRACKER + FOLLOW */}
      {section === "tracker" && (
        <div className="space-y-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Lọc theo bước"
                value={stepFilter}
                onChange={(e) => setStepFilter(e.target.value as "all" | BacklinkStep)}
                className="min-h-9 rounded-lg border border-slate-300 bg-white px-2.5 font-semibold text-slate-800"
              >
                <option value="all">Tất cả bước</option>
                {BACKLINK_STEPS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                aria-label="Lọc theo trạng thái"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | BacklinkStatus)}
                className="min-h-9 rounded-lg border border-slate-300 bg-white px-2.5 font-semibold text-slate-800"
              >
                <option value="all">Tất cả trạng thái</option>
                {BACKLINK_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button
                type="button"
                aria-pressed={followFilter === "following"}
                onClick={() => setFollowFilter((prev) => (prev === "following" ? "all" : "following"))}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-semibold text-slate-800 hover:bg-slate-100 aria-pressed:border-fpt-orange aria-pressed:bg-orange-50 aria-pressed:text-fpt-orange"
              >
                <Bell className="size-3.5" />
                Đang Follow ({followingCount})
              </button>
              <button
                type="button"
                aria-pressed={followFilter === "due"}
                onClick={() => setFollowFilter((prev) => (prev === "due" ? "all" : "due"))}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-semibold text-slate-800 hover:bg-slate-100 aria-pressed:border-red-400 aria-pressed:bg-red-50 aria-pressed:text-red-700"
              >
                <BellRing className="size-3.5" />
                Đến hạn kiểm tra ({dueCheckItems.length})
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-800 hover:bg-slate-100"
              >
                <Download className="size-3.5" />
                Xuất CSV
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm(EMPTY_FORM);
                  setShowForm(true);
                }}
                className="fpt-primary-action inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 font-bold"
              >
                <Plus className="size-3.5" />
                Thêm Backlink
              </button>
            </div>
          </div>

          {/* Inline Add/Edit Form */}
          {showForm && (
            <form onSubmit={saveForm} className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/40 p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900">
                  {form.id ? "Chỉnh sửa bản ghi Backlink" : "Thêm Backlink / Entity mới"}
                </h4>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
                  className="rounded p-1 text-slate-500 hover:bg-slate-200"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Bước</span>
                  <select
                    value={form.step}
                    onChange={(e) => setForm({ ...form, step: e.target.value as BacklinkStep })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                  >
                    {BACKLINK_STEPS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Kênh / Nền tảng *</span>
                  <input
                    required
                    maxLength={120}
                    placeholder="VD: Google Business Profile, Trang Vàng..."
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Loại link</span>
                  <select
                    value={form.linkType}
                    onChange={(e) => setForm({ ...form, linkType: e.target.value as BacklinkLinkType })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                  >
                    {BACKLINK_LINK_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">URL đích (gofpt.vn) *</span>
                  <input
                    required
                    list="gofpt-top-targets"
                    maxLength={300}
                    value={form.targetUrl}
                    onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono"
                  />
                  <datalist id="gofpt-top-targets">
                    {TOP_BACKLINK_TARGETS.map((t) => (
                      <option key={t.route} value={t.url}>{t.label} ({t.share})</option>
                    ))}
                  </datalist>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Anchor text</span>
                  <input
                    maxLength={160}
                    placeholder="VD: lắp mạng FPT Cần Thơ"
                    value={form.anchorText}
                    onChange={(e) => setForm({ ...form, anchorText: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">URL hồ sơ / bài live</span>
                  <input
                    maxLength={400}
                    placeholder="https://..."
                    value={form.liveUrl}
                    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Trạng thái</span>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as BacklinkStatus })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                  >
                    {BACKLINK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Ngày kiểm tra Follow</span>
                  <input
                    type="date"
                    value={form.nextCheckDate}
                    onChange={(e) => setForm({ ...form, nextCheckDate: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Ghi chú Follow</span>
                  <input
                    maxLength={200}
                    placeholder="VD: Kiểm tra lại xác minh GBP"
                    value={form.followNote}
                    onChange={(e) => setForm({ ...form, followNote: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                  />
                </label>
                <label className="space-y-1 sm:col-span-2 lg:col-span-3">
                  <span className="font-semibold text-slate-700">Ghi chú</span>
                  <input
                    maxLength={400}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={form.indexed}
                      onChange={(e) => setForm({ ...form, indexed: e.target.checked })}
                      className="size-4 accent-fpt-orange"
                    />
                    Đã xác nhận Index trên GSC
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={form.following}
                      onChange={(e) => setForm({ ...form, following: e.target.checked })}
                      className="size-4 accent-fpt-orange"
                    />
                    Theo dõi (Follow)
                  </label>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
                    className="min-h-9 rounded-lg border border-slate-300 bg-white px-3 font-semibold text-slate-700"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="fpt-primary-action min-h-9 rounded-lg px-4 font-bold disabled:opacity-50"
                  >
                    {busy ? "Đang lưu..." : form.id ? "Cập nhật" : "Lưu Backlink"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Table */}
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-600">
              Không có bản ghi nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                    <th className="p-2.5 font-bold">Bước / Kênh</th>
                    <th className="p-2.5 font-bold">URL đích &amp; Anchor</th>
                    <th className="p-2.5 font-bold">Trạng thái</th>
                    <th className="p-2.5 font-bold text-center">Index</th>
                    <th className="p-2.5 font-bold text-center">Follow</th>
                    <th className="p-2.5 font-bold text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((item) => {
                    const isDue = item.following && Boolean(item.nextCheckDate) && item.nextCheckDate <= todayIso;
                    const noteValue =
                      followNoteDrafts[item.id] !== undefined ? followNoteDrafts[item.id] : item.followNote || "";
                    return (
                      <tr key={item.id} className="align-top hover:bg-slate-50/70">
                        <td className="p-2.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-700">
                              {item.step}
                            </span>
                            <span className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                              {item.linkType}
                            </span>
                            {isDue && (
                              <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                                Đến hạn kiểm tra
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-bold text-slate-900">{item.platform}</p>
                          {item.liveUrl && (
                            <a
                              href={item.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-blue-700 hover:underline break-all"
                            >
                              {item.liveUrl}
                              <ExternalLink className="size-3 shrink-0" />
                            </a>
                          )}
                          {item.notes && <p className="mt-1 text-[11px] text-slate-500">{item.notes}</p>}

                          {item.following && (
                            <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50/60 p-2">
                              <input
                                type="date"
                                aria-label={`Ngày kiểm tra ${item.platform}`}
                                disabled={busy}
                                value={item.nextCheckDate || ""}
                                onChange={(e) =>
                                  toggleFollow(item, { nextCheckDate: e.target.value }, "Đã cập nhật ngày kiểm tra.")
                                }
                                className="rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] text-slate-800"
                              />
                              {[3, 7, 14].map((d) => (
                                <button
                                  key={d}
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    toggleFollow(
                                      item,
                                      { nextCheckDate: addDaysFromIso(todayIso, d) },
                                      `Đã hẹn kiểm tra sau ${d} ngày.`
                                    )
                                  }
                                  className="rounded border border-orange-300 bg-white px-1.5 py-1 text-[10px] font-bold text-fpt-orange hover:bg-orange-100"
                                >
                                  +{d}N
                                </button>
                              ))}
                              <input
                                type="text"
                                maxLength={200}
                                placeholder="Ghi chú nhắc..."
                                value={noteValue}
                                onChange={(e) =>
                                  setFollowNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                                }
                                onBlur={() => {
                                  if (noteValue !== (item.followNote || "")) {
                                    toggleFollow(item, { followNote: noteValue }, "Đã lưu ghi chú Follow.");
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    (e.currentTarget as HTMLInputElement).blur();
                                  }
                                }}
                                className="min-w-[140px] flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-800"
                              />
                            </div>
                          )}
                        </td>
                        <td className="p-2.5">
                          <p className="font-mono text-[11px] text-slate-800 break-all">{item.targetUrl}</p>
                          {item.anchorText && (
                            <p className="mt-1 text-slate-600">
                              Anchor: <strong className="text-slate-900">{item.anchorText}</strong>
                            </p>
                          )}
                        </td>
                        <td className="p-2.5">
                          <select
                            aria-label={`Đổi trạng thái ${item.platform}`}
                            disabled={busy}
                            value={item.status}
                            onChange={(e) => quickUpdate(item, { status: e.target.value as BacklinkStatus })}
                            className={`rounded-lg border px-2 py-1 font-bold ${STATUS_BADGE[item.status]}`}
                          >
                            {BACKLINK_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2.5 text-center">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => quickUpdate(item, { indexed: !item.indexed })}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-bold ${
                              item.indexed
                                ? "border-emerald-300 bg-emerald-100 text-emerald-800"
                                : "border-slate-200 bg-slate-100 text-slate-600"
                            }`}
                          >
                            {item.indexed && <CheckCircle2 className="size-3" />}
                            {item.indexed ? "Đã Index" : "Chưa"}
                          </button>
                        </td>
                        <td className="p-2.5 text-center whitespace-nowrap">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              toggleFollow(
                                item,
                                { following: !item.following },
                                !item.following ? "Đã bật Follow (hẹn kiểm tra +7 ngày)." : "Đã tắt Follow."
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-bold ${
                              item.following
                                ? "border-orange-300 bg-orange-100 text-fpt-orange"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {item.following ? <BellRing className="size-3" /> : <Bell className="size-3" />}
                            {item.following ? "Đang Follow" : "Follow"}
                          </button>
                        </td>
                        <td className="p-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            title="Chỉnh sửa"
                            onClick={() => {
                              setForm({ ...item });
                              setShowForm(true);
                            }}
                            className="mr-1 inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Xóa"
                            disabled={busy}
                            onClick={() => deleteItem(item)}
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
