"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { LeadRecord } from "@/lib/types";
import { SiteConfigType } from "@/lib/configStorage";
import { Article } from "@/lib/articleStorage";
import { getAdminHeaders, clearAdminToken } from "@/lib/clientAdminAuth";
import AdminLogin from "@/components/admin/AdminLogin";
import LeadManagement from "@/components/admin/LeadManagement";
import ArticleManagement from "@/components/admin/ArticleManagement";
import GeneralConfigEditor from "@/components/admin/GeneralConfigEditor";
import PricingConfigEditor from "@/components/admin/PricingConfigEditor";
import SeoManagement from "@/components/admin/SeoManagement";
import GoogleAdsManagement from "@/components/admin/GoogleAdsManagement";
import TrafficManagement from "@/components/admin/TrafficManagement";
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  DollarSign,
  ExternalLink,
  LogOut,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  RotateCcw,
  GitBranch,
  ChevronRight,
  TrendingUp,
  Target,
  Menu,
  X,
} from "lucide-react";

type AdminTab = "overview" | "leads" | "google-ads" | "articles" | "seo" | "config" | "pricing";

const TAB_LABELS: Record<AdminTab, string> = {
  overview: "Lưu lượng",
  leads: "Khách hàng",
  articles: "Bài viết",
  seo: "SEO",
  "google-ads": "Google Ads",
  pricing: "Gói cước",
  config: "Cài đặt",
};

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const activeMobileTab = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = drawer.current;
    if (!sidebarOpen) {
      if (dialog?.open) dialog.close();
      return;
    }
    if (!dialog) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setSidebarOpen(false);
    };
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [sidebarOpen]);

  useEffect(() => {
    const button = activeMobileTab.current;
    const nav = button?.parentElement;
    if (!button || !nav || nav.clientWidth === 0) return;
    const buttonRect = button.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    if (buttonRect.right > navRect.right) nav.scrollLeft += buttonRect.right - navRect.right + 12;
    if (buttonRect.left < navRect.left) nav.scrollLeft += buttonRect.left - navRect.left - 12;
  }, [activeTab, isAuthenticated]);
  const [leadsStatusFilter, setLeadsStatusFilter] = useState<string>("all");

  // Data states
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [config, setConfig] = useState<SiteConfigType | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Sync & Rollback state
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);
  const [commitInfo, setCommitInfo] = useState<string>("");
  const [recentCommits, setRecentCommits] = useState<
    { hash: string; subject: string; relativeDate: string }[]
  >([]);

  // Toast notification
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // 1. Check Authentication on Mount
  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth", {
        headers: getAdminHeaders(),
      });
      const data = await res.json();
      setIsAuthenticated(Boolean(data.authenticated));
    } catch {
      setIsAuthenticated(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // 2. Fetch Leads, Articles & Config
  const fetchData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const [leadsRes, configRes, articlesRes] = await Promise.all([
        fetch("/api/admin/leads", { headers: getAdminHeaders(), cache: "no-store" }),
        fetch("/api/admin/config", { headers: getAdminHeaders(), cache: "no-store" }),
        fetch("/api/admin/articles", { headers: getAdminHeaders(), cache: "no-store" }),
      ]);

      if (leadsRes.ok) {
        const leadsData = await leadsRes.json();
        setLeads(leadsData.leads || []);
        setStats(leadsData.stats || null);
      }

      if (configRes.ok) {
        const configData = await configRes.json();
        setConfig(configData.config || null);
      }

      if (articlesRes.ok) {
        const articlesData = await articlesRes.json();
        setArticles(articlesData.articles || []);
      }

      // Fetch git version
      try {
        const syncRes = await fetch("/api/admin/sync", { headers: getAdminHeaders() });
        if (syncRes.ok) {
          const syncData = await syncRes.json();
          if (syncData.commit) setCommitInfo(syncData.commit);
          if (Array.isArray(syncData.recentCommits)) setRecentCommits(syncData.recentCommits);
        }
      } catch {}
    } catch (err) {
      console.error("Failed to load admin data:", err);
      showToast("Không thể tải dữ liệu mới nhất.", "error");
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  // 3. Handle Logout
  const handleLogout = async () => {
    clearAdminToken();
    try {
      await fetch("/api/admin/auth", {
        method: "DELETE",
        headers: getAdminHeaders(),
      });
    } catch {
      // ignore
    }
    setIsAuthenticated(false);
  };

  // 4. Update Lead Action
  const handleUpdateLead = async (id: string, updates: Partial<LeadRecord>): Promise<boolean> => {
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: getAdminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ id, ...updates }),
      });
      if (res.ok) {
        const data = await res.json();
        setLeads((prev) => prev.map((l) => (l.id === id ? data.lead : l)));
        // Refresh stats
        fetchData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // 5. Delete Lead Action
  const handleDeleteLead = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/admin/leads?id=${id}`, {
        method: "DELETE",
        headers: getAdminHeaders(),
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
        fetchData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // 6. Update Config Action
  const handleSaveConfig = async (updatedConfig: Partial<SiteConfigType>): Promise<boolean> => {
    try {
      const res = await fetch("/api/admin/config", {
        method: "PUT",
        headers: getAdminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(updatedConfig),
      });
      if (res.ok) {
        const data = await res.json();
        setConfig(data.config);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // 7. Reset Config Action
  const handleResetConfig = async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/admin/config", {
        method: "POST",
        headers: getAdminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ action: "reset" }),
      });
      if (res.ok) {
        const data = await res.json();
        setConfig(data.config);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // 8. Sync GitHub Action
  const handleSyncGithub = async () => {
    if (isSyncing) return;
    const confirmed = window.confirm(
      "Hệ thống sẽ kéo phiên bản mới nhất từ GitHub về hosting và khởi động lại ứng dụng.\n\nBạn có muốn thực hiện ngay không?"
    );
    if (!confirmed) return;

    setIsSyncing(true);
    showToast("Đang kéo mã nguồn từ GitHub và cập nhật hệ thống...", "success");

    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: getAdminHeaders(),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast(data.message || "Đồng bộ thành công! Ứng dụng đã cập nhật.", "success");
        if (data.commit) setCommitInfo(data.commit);
        // Refresh data
        setTimeout(() => fetchData(), 2000);
      } else {
        showToast(data.message || "Đồng bộ thất bại.", "error");
      }
    } catch {
      showToast("Lỗi kết nối khi đồng bộ.", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  // 8B. Rollback to Previous Commit Action
  const handleRollbackCommit = async (targetCommit = "HEAD~1") => {
    if (isRollingBack || isSyncing) return;
    const label = targetCommit === "HEAD~1" ? "phiên bản ngay trước đó" : `phiên bản ${targetCommit}`;
    const confirmed = window.confirm(
      `Hệ thống sẽ khôi phục mã nguồn về ${label} và khởi động lại ứng dụng.\nDữ liệu Lead, Cấu hình & Bài viết vẫn được giữ nguyên 100%.\n\nBạn có chắc chắn muốn quay lại không?`
    );
    if (!confirmed) return;

    setIsRollingBack(true);
    showToast(`Đang quay về ${label}...`, "success");

    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: getAdminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ action: "rollback", targetCommit }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast(data.message || `Đã quay về ${label}! Ứng dụng đang khởi động lại.`, "success");
        if (data.commit) setCommitInfo(data.commit);
        setTimeout(() => fetchData(), 2000);
      } else {
        showToast(data.message || "Không thể quay về phiên bản trước.", "error");
      }
    } catch {
      showToast("Lỗi kết nối khi khôi phục phiên bản.", "error");
    } finally {
      setIsRollingBack(false);
    }
  };

  // 8.1. Giải phóng & dọn dẹp bảng tiến trình (Processes) trên hosting cPanel
  const [isCleaningProcesses, setIsCleaningProcesses] = useState(false);
  const handleCleanupProcesses = async () => {
    if (isCleaningProcesses) return;
    setIsCleaningProcesses(true);
    showToast("Đang quét và giải phóng các tiến trình treo trên hosting cPanel...", "success");

    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { ...getAdminHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cleanup" }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast(data.message || "Đã giải phóng các tiến trình treo thành công!", "success");
      } else {
        showToast(data.message || "Không thể dọn dẹp tiến trình.", "error");
      }
    } catch {
      showToast("Lỗi kết nối khi giải phóng tiến trình.", "error");
    } finally {
      setIsCleaningProcesses(false);
    }
  };

  // Switch to Leads tab from Dashboard shortcut
  const handleNavigateToLeads = (filter = "all") => {
    setLeadsStatusFilter(filter);
    setActiveTab("leads");
  };

  // Loading Screen
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-fpt-orange" />
          <p className="text-xs font-medium text-slate-400">Đang khởi tạo hệ thống quản trị...</p>
        </div>
      </div>
    );
  }

  // Login Screen if not authenticated
  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    if (tab !== activeTab) window.scrollTo(0, 0);
  };

  const navGroups: {
    label: string;
    items: {
      id: AdminTab;
      icon: React.ReactNode;
      badge?: string | number;
      badgeColor?: string;
    }[];
  }[] = [
    {
      label: "Kinh doanh & Khách hàng",
      items: [
        {
          id: "overview",
          icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
          badge: "LIVE",
          badgeColor: "bg-emerald-100 text-emerald-700",
        },
        {
          id: "leads",
          icon: <Users className="w-4 h-4 shrink-0" />,
          badge: leads.length,
          badgeColor: "bg-[#F37021] text-white",
        },
      ],
    },
    {
      label: "Nội dung & Tăng trưởng",
      items: [
        {
          id: "articles",
          icon: <FileText className="w-4 h-4 shrink-0" />,
          badge: articles.length,
          badgeColor: "bg-slate-800 text-white",
        },
        {
          id: "seo",
          icon: <TrendingUp className="w-4 h-4 shrink-0" />,
          badge: "GSC",
          badgeColor: "bg-emerald-100 text-emerald-700",
        },
        {
          id: "google-ads",
          icon: <Target className="w-4 h-4 shrink-0" />,
          badge: config?.tracking.enableGoogleAds ? "ON" : "OFF",
          badgeColor: config?.tracking.enableGoogleAds
            ? "bg-blue-100 text-blue-700"
            : "bg-slate-100 text-slate-500",
        },
      ],
    },
    {
      label: "Cấu hình Hệ thống",
      items: [
        {
          id: "pricing",
          icon: <DollarSign className="w-4 h-4 shrink-0" />,
        },
        {
          id: "config",
          icon: <Settings className="w-4 h-4 shrink-0" />,
        },
      ],
    },
  ];

  const renderSidebarContent = (mobile = false) => (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto overscroll-contain">
      <div className="flex h-[72px] shrink-0 items-center justify-between gap-2 border-b border-slate-700/70 px-4">
        <Link href="/admin" className="flex min-w-0 items-center gap-3" aria-label="GoFPT · Quản trị">
          <div className="rounded-lg bg-white px-2 py-1.5">
            <img src="/images/logo-ftel.svg" alt="" width={65} height={21} className="h-5 w-auto" />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-sm font-bold text-white">GoFPT</span>
            <span className="block truncate text-[11px] text-slate-400">Quản trị website</span>
          </div>
        </Link>
        {mobile && (
          <button
            type="button"
            autoFocus
            onClick={() => setSidebarOpen(false)}
            className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-300 hover:bg-slate-800"
            aria-label="Đóng menu"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Điều hướng quản trị" className="flex-1 space-y-5 px-3 py-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-[13px] font-semibold transition-colors ${
                      isActive
                        ? "bg-orange-400/15 text-orange-200"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={isActive ? "text-orange-300" : "text-slate-400"}>
                        {item.icon}
                      </span>
                      <span className="truncate">{TAB_LABELS[item.id]}</span>
                    </div>
                    {item.badge !== undefined && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                          item.badgeColor || "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom System Actions */}
      <div className="space-y-2 border-t border-slate-700/70 p-3 shrink-0">
        {commitInfo && (
          <div className="px-2.5 py-1.5 rounded-lg bg-slate-800 flex items-center gap-1.5 text-[10px] font-mono text-slate-300">
            <GitBranch className="w-3 h-3 text-[#F37021] shrink-0" />
            <span className="truncate">{commitInfo}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleSyncGithub}
          disabled={isSyncing}
          className="w-full min-h-10 whitespace-nowrap px-3 rounded-lg bg-white hover:bg-orange-50 border border-slate-200 hover:border-orange-200 text-slate-700 hover:text-[#C44D06] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin text-[#F37021]" : ""}`} />
          <span>{isSyncing ? "Đang đồng bộ..." : "Đồng Bộ GitHub"}</span>
        </button>

        <button
          type="button"
          onClick={() => handleRollbackCommit("HEAD~1")}
          disabled={isRollingBack || isSyncing}
          className="w-full min-h-10 whitespace-nowrap px-3 rounded-lg bg-amber-50/90 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
          title="Phục hồi mã nguồn về phiên bản ngay trước đó (giữ nguyên dữ liệu Lead & Cài đặt)"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isRollingBack ? "animate-spin" : ""}`} />
          <span>{isRollingBack ? "Đang phục hồi..." : "Quay Về Bản Trước"}</span>
        </button>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            href="/"
            target="_blank"
            className="min-h-10 whitespace-nowrap px-2.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            <span>Xem Web</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-10 whitespace-nowrap px-2.5 rounded-lg bg-slate-200/70 hover:bg-red-50 hover:text-red-600 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Thoát</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-slate-900 flex font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed inset-x-3 top-3 sm:left-auto sm:right-5 sm:max-w-md z-[100] animate-in slide-in-from-top duration-200">
          <div
            role={toast.type === "success" ? "status" : "alert"}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-bold ${
              toast.type === "success"
                ? "bg-slate-900 text-white border border-emerald-500/40"
                : "bg-red-600 text-white"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-white shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col bg-slate-900 text-white lg:flex">
        {renderSidebarContent()}
      </aside>

      <dialog
        ref={drawer}
        id="admin-mobile-menu"
        aria-label="Menu quản trị"
        onClose={() => {
          setSidebarOpen(false);
          menuButton.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSidebarOpen(false);
        }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(18rem,90vw)] max-w-none bg-slate-900 p-0 text-white backdrop:bg-slate-950/60 lg:hidden"
      >
        {sidebarOpen && renderSidebarContent(true)}
      </dialog>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between gap-2 px-3 sm:px-6 lg:h-[72px] lg:px-8">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <button
                ref={menuButton}
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="grid size-11 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
                aria-label="Mở menu quản trị"
                aria-controls="admin-mobile-menu"
                aria-expanded={sidebarOpen}
              >
                <Menu className="size-5" />
              </button>
              <span className="hidden whitespace-nowrap text-sm text-slate-500 sm:inline">Quản trị</span>
              <ChevronRight aria-hidden="true" className="hidden size-4 shrink-0 text-slate-400 sm:block" />
              <h1 className="truncate text-base font-bold tracking-tight text-slate-900 lg:text-xl">
                {TAB_LABELS[activeTab]}
              </h1>
            </div>
            <button
              type="button"
              onClick={fetchData}
              disabled={isLoadingData}
              className="inline-flex size-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 sm:w-auto sm:px-3"
              aria-label="Làm mới dữ liệu"
              title="Làm mới dữ liệu"
            >
              <RefreshCw className={`size-4 ${isLoadingData ? "animate-spin text-orange-700" : ""}`} />
              <span className="hidden whitespace-nowrap sm:inline">Làm mới</span>
            </button>
          </div>

          <nav aria-label="Điều hướng nhanh" className="relative flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain px-3 pb-2 lg:hidden">
            {navGroups.flatMap((group) => group.items).map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  ref={isActive ? activeMobileTab : undefined}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors ${isActive
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"}`}
                >
                  {item.icon}
                  {TAB_LABELS[item.id]}
                </button>
              );
            })}
          </nav>
        </header>

        <main id="admin-content" className="mx-auto w-full min-w-0 max-w-screen-2xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        {isLoadingData && !config && (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-fpt-orange" />
            <p className="text-xs text-slate-500">Đang đồng bộ dữ liệu...</p>
          </div>
        )}

        {/* Tab 1: Overview (Traffic Focused, no Leads) */}
        {activeTab === "overview" && config && (
          <TrafficManagement
            config={config}
            onSaveConfig={handleSaveConfig}
            showToast={showToast}
          />
        )}

        {/* Tab 2: Leads Management */}
        {activeTab === "leads" && (
          <LeadManagement
            leads={leads}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
            onRefresh={fetchData}
            initialStatusFilter={leadsStatusFilter}
            showToast={showToast}
          />
        )}

        {/* Tab 3: Articles & CMS Management */}
        {activeTab === "articles" && (
          <ArticleManagement
            articles={articles}
            onRefresh={fetchData}
            showToast={showToast}
          />
        )}

        {/* Tab 3B: SEO Center & Google Search Console */}
        {activeTab === "seo" && <SeoManagement onShowToast={showToast} />}

        {/* Tab 3C: Google Ads Conversion Center */}
        {activeTab === "google-ads" && config && (
          <GoogleAdsManagement
            config={config}
            leads={leads}
            onSaveConfig={handleSaveConfig}
            showToast={showToast}
          />
        )}

        {/* Tab 4: General Config Editor */}
        {activeTab === "config" && config && (
          <GeneralConfigEditor
            config={config}
            onSave={handleSaveConfig}
            onReset={handleResetConfig}
            showToast={showToast}
            onSyncGithub={handleSyncGithub}
            isSyncing={isSyncing}
            onRollbackCommit={handleRollbackCommit}
            isRollingBack={isRollingBack}
            recentCommits={recentCommits}
            onCleanupProcesses={handleCleanupProcesses}
            isCleaningProcesses={isCleaningProcesses}
            commitInfo={commitInfo}
          />
        )}

        {/* Tab 4: Pricing Packages Editor */}
        {activeTab === "pricing" && config && (
          <PricingConfigEditor
            config={config}
            onSave={handleSaveConfig}
            showToast={showToast}
          />
        )}
        </main>
      </div>
    </div>
  );
}
