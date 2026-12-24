import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { siteConfig } from "@/config/siteConfig";
import { exclusive } from "./fileTransaction";

export const SEO_MEMORY_DIR = path.join(process.cwd(), "data", "seo-memory");

export type AgentName =
  | "SEO Master Agent"
  | "Technical SEO Agent"
  | "Keyword & Competitor Research Agent"
  | "Content SEO Agent"
  | "Onpage Optimization Agent"
  | "Authority & Local SEO Agent"
  | "Analytics Agent"
  | "QA & Safety Agent";

export interface SeoInventoryItem {
  url: string;
  route: string;
  type: "static" | "ssg" | "dynamic";
  indexable: boolean;
  hasCanonical?: boolean;
  auditIssues?: string[];
  httpStatus?: number;
  internalLinks?: string[];
  googleIndex?: { checkedAt: string; verdict: string; coverage: string; lastCrawlAt?: string; googleCanonical?: string;
    userCanonical?: string; robotsTxtState?: string; indexingState?: string; pageFetchState?: string;
    previousVerdict?: string; changedAt?: string; lastIndexedAt?: string;
  };
  googleIndexError?: { at: string; message: string };
  title?: string;
  description?: string;
  verifiedMetaAt?: string;
  lastAuditedAt?: string;
  score?: number;
  googleAdsSafe?: boolean;
}

export interface SeoKeywordMapItem {
  id: string;
  keyword: string;
  targetUrl: string;
  intent: "transactional" | "local" | "informational";
  priority: "P0" | "P1" | "P2";
  currentPosition: number | null;
  lastCheckedAt?: string;
}

export interface SeoBaselineRecord {
  capturedAt: string;
  totalOrganicClicks28d: number;
  totalOrganicImpressions28d: number;
  avgPosition28d: number | null;
  totalOrganicLeads30d: number;
  mobilePageSpeedScore: number | null;
  desktopPageSpeedScore: number | null;
}

export interface SeoCompetitorRecord {
  keyword: string;
  checkedAt: string;
  topDomains: { position: number; domain: string; title: string; link: string }[];
}

export interface FptProductKnowledge {
  brandName: string;
  domain: string;
  hotline: string;
  zaloUrl: string;
  supportEmail: string;
  address: string;
  serviceAreas: string[];
  packages: { name: string; price: string; speed: string; highlight: string }[];
  policyNotice: string;
  syncedAt: string;
}

export interface SeoTaskItem {
  id: string;
  dedupKey: string;
  title: string;
  ownerAgent: AgentName;
  priority: "P0" | "P1" | "P2";
  status: "pending" | "in_progress" | "awaiting_approval" | "completed" | "rejected_by_qa" | "failed";
  evidence: string;
  estimatedCost: string;
  acceptanceCriteria: string;
  targetUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SeoApprovalItem {
  id: string;
  taskId?: string;
  sourceDraftId?: string;
  autoPilotEligible?: boolean;
  type: "meta_override" | "article_draft" | "technical_fix";
  target: string;
  proposedBy: AgentName;
  summary: string;
  beforeSnapshot: any;
  afterProposal: any;
  qaPassed: boolean;
  qaNotes?: string;
  status: "pending" | "approved" | "rejected" | "rolled_back";
  createdAt: string;
  decidedAt?: string;
}

export interface SeoChangeRecord {
  id: string;
  approvalId?: string;
  target: string;
  changeType: string;
  beforeSnapshot: any;
  afterSnapshot: any;
  appliedBy: string;
  appliedAt: string;
  rolledBack?: boolean;
  rolledBackAt?: string;
  evidencePage?: string;
  measuredDays?: number[];
  evaluatedForLearn?: boolean;
}

export interface SeoPerformanceEntry {
  date: string;
  clicks: number | null;
  impressions: number | null;
  avgPosition: number | null;
  organicSessions: number;
  organicLeads: number;
  schemaVersion?: 1 | 2;
  gscSource?: "gsc_daily" | "unfinalized" | "legacy_rolling";
  gscWindow?: string;
}

export interface SeoLessonEntry {
  id: string;
  category: string;
  lesson: string;
  evidence: string;
  createdAt: string;
}

export type GscInspectionUsageSource =
  | "auto_index_sync_cron"
  | "auto_index_sync_scheduler"
  | "daily_seo_cycle"
  | "manual_index_sync_batch"
  | "manual_single_inspection"
  | "manual_batch_inspection"
  | "retry_inspection"
  | "other";

export interface SeoApiUsageEvent {
  at: string;
  provider: string;
  source: string;
  route?: string;
  isRetry?: boolean;
  usedAfter: number;
  limitToday: number;
  allowed: boolean;
}

export interface SeoApiUsageStore {
  monthKey: string;
  dayKey: string;
  dailyCounts: Record<string, number>;
  monthlyCounts: Record<string, number>;
  dailyLimits: Record<string, number>;
  sourceCounts?: Record<string, Record<string, number>>;
  recentEvents?: SeoApiUsageEvent[];
}

function ensureSeoMemoryDir(): void {
  if (!fs.existsSync(SEO_MEMORY_DIR)) {
    fs.mkdirSync(SEO_MEMORY_DIR, { recursive: true });
  }
}

export function readMemoryFile<T>(filename: string, fallback: T): T {
  ensureSeoMemoryDir();
  const filePath = path.join(SEO_MEMORY_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2), "utf8");
    return fallback;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function writeMemoryFile<T>(filename: string, data: T): void {
  ensureSeoMemoryDir();
  const filePath = path.join(SEO_MEMORY_DIR, filename);
  const tempPath = `${filePath}.${randomUUID()}.tmp`;
  try {
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tempPath, filePath);
  } finally {
    fs.rmSync(tempPath, { force: true });
  }
}

function getDefaultFptKnowledge(): FptProductKnowledge {
  return {
    brandName: siteConfig.brand.name,
    domain: siteConfig.brand.domain,
    hotline: siteConfig.contact.hotlineDisplay,
    zaloUrl: siteConfig.contact.zaloUrl,
    supportEmail: "PhucNT51@fpt.com",
    address: "Số 10 Phan Văn Trị, Phường Ninh Kiều, Thành phố Cần Thơ",
    serviceAreas: [
      "Phường Ninh Kiều, TP. Cần Thơ",
      "Phường Cái Khế, TP. Cần Thơ",
      "Phường Tân An, TP. Cần Thơ",
      "Phường An Bình, TP. Cần Thơ",
      "Phường Cái Răng, TP. Cần Thơ",
      "Phường Hưng Phú, TP. Cần Thơ",
      "Phường Bình Thủy, TP. Cần Thơ",
      "Phường Long Tuyền, TP. Cần Thơ",
      "Phường Thới An Đông, TP. Cần Thơ",
      "Phường Ô Môn, TP. Cần Thơ",
      "Phường Phước Thới, TP. Cần Thơ",
      "Phường Thới Long, TP. Cần Thơ",
      "Phường Thốt Nốt, TP. Cần Thơ",
      "Phường Thuận Hưng, TP. Cần Thơ",
      "Phường Tân Lộc, TP. Cần Thơ",
      "Phường Sóc Trăng, TP. Cần Thơ",
      "Phường Vĩnh Châu, TP. Cần Thơ",
      "Phường Vị Thanh, TP. Cần Thơ",
      "Phường Ngã Bảy, TP. Cần Thơ",
      "Xã Phong Điền, TP. Cần Thơ",
      "Xã Nhơn Ái, TP. Cần Thơ",
      "Xã Thới Lai, TP. Cần Thơ",
      "Xã Đông Thuận, TP. Cần Thơ",
      "Xã Cờ Đỏ, TP. Cần Thơ",
      "Xã Vĩnh Thạnh, TP. Cần Thơ",
      "Xã Thạnh Lộc, TP. Cần Thơ",
    ],
    packages: [
      ...siteConfig.packages.internet,
      ...siteConfig.packages.combo,
      ...siteConfig.packages.camera,
    ].map((p) => ({
      name: p.name,
      price: p.priceDisplay,
      speed: p.speed,
      highlight: p.idealFor || p.badge || "",
    })),
    policyNotice: siteConfig.disclaimer.officialDisclaimer,
    syncedAt: new Date().toISOString(),
  };
}

function getDefaultKeywords(): SeoKeywordMapItem[] {
  return [
    {
      id: "kw-lap-mang-fpt-can-tho",
      keyword: "lắp mạng fpt cần thơ",
      targetUrl: "/fpt-can-tho",
      intent: "local",
      priority: "P0",
      currentPosition: null,
    },
    {
      id: "kw-lap-mang-fpt",
      keyword: "lắp mạng fpt",
      targetUrl: "/",
      intent: "transactional",
      priority: "P0",
      currentPosition: null,
    },
    {
      id: "kw-combo-ngoai-hang-anh-fpt",
      keyword: "combo ngoại hạng anh fpt",
      targetUrl: "/combo-ngoai-hang-anh",
      intent: "transactional",
      priority: "P0",
      currentPosition: null,
    },
    {
      id: "kw-bang-gia-cuoc-fpt",
      keyword: "bảng giá cước fpt",
      targetUrl: "/bang-gia",
      intent: "transactional",
      priority: "P1",
      currentPosition: null,
    },
    {
      id: "kw-wifi-6-fpt",
      keyword: "wifi 6 fpt",
      targetUrl: "/wifi-6",
      intent: "informational",
      priority: "P1",
      currentPosition: null,
    },
    {
      id: "kw-fpt-ninh-kieu",
      keyword: "lắp mạng fpt ninh kiều",
      targetUrl: "/tin-tuc/lap-mang-fpt-ninh-kieu-can-tho",
      intent: "local",
      priority: "P0",
      currentPosition: null,
    },
    {
      id: "kw-fpt-cai-rang",
      keyword: "lắp mạng fpt cái răng",
      targetUrl: "/tin-tuc/lap-mang-fpt-cai-rang-can-tho",
      intent: "local",
      priority: "P1",
      currentPosition: null,
    },
    {
      id: "kw-fpt-binh-thuy",
      keyword: "lắp mạng fpt bình thủy",
      targetUrl: "/tin-tuc/lap-mang-fpt-binh-thuy-can-tho",
      intent: "local",
      priority: "P1",
      currentPosition: null,
    },
    {
      id: "kw-fpt-soc-trang",
      keyword: "lắp mạng fpt sóc trăng",
      targetUrl: "/fpt-soc-trang",
      intent: "local",
      priority: "P0",
      currentPosition: null,
    },
    {
      id: "kw-fpt-hau-giang",
      keyword: "lắp mạng fpt hậu giang",
      targetUrl: "/fpt-hau-giang",
      intent: "local",
      priority: "P1",
      currentPosition: null,
    },
    {
      id: "kw-fpt-o-mon",
      keyword: "lắp mạng fpt ô môn",
      targetUrl: "/tin-tuc/lap-mang-fpt-o-mon-can-tho",
      intent: "local",
      priority: "P1",
      currentPosition: null,
    },
    {
      id: "kw-fpt-thot-not",
      keyword: "lắp mạng fpt thốt nốt",
      targetUrl: "/tin-tuc/lap-mang-fpt-thot-not-can-tho",
      intent: "local",
      priority: "P1",
      currentPosition: null,
    },
  ];
}

export function initializeSeoMemory(): void {
  readMemoryFile<SeoInventoryItem[]>("inventory.json", []);
  const defaults = getDefaultKeywords();
  const currentKeywords = readMemoryFile<SeoKeywordMapItem[]>("keywords.json", defaults);
  let kwChanged = false;
  for (const dk of defaults) {
    if (!currentKeywords.some((ck) => ck.id === dk.id || ck.keyword.toLowerCase() === dk.keyword.toLowerCase())) {
      currentKeywords.push(dk);
      kwChanged = true;
    }
  }
  if (kwChanged) {
    writeMemoryFile("keywords.json", currentKeywords);
  }
  readMemoryFile<SeoBaselineRecord | null>("baseline.json", null);
  readMemoryFile<SeoCompetitorRecord[]>("competitors.json", []);
  writeMemoryFile<FptProductKnowledge>("fpt_knowledge.json", getDefaultFptKnowledge());
  readMemoryFile<SeoTaskItem[]>("tasks.json", []);
  readMemoryFile<SeoApprovalItem[]>("approvals.json", []);
  readMemoryFile<SeoChangeRecord[]>("changes.json", []);
  readMemoryFile<SeoPerformanceEntry[]>("performance.json", []);
  readMemoryFile<SeoLessonEntry[]>("lessons.json", [
    {
      id: "lesson-init-1",
      category: "Google Ads & Editorial",
      lesson:
        "Bài viết tin tức sử dụng bố cục Clean & Minimal Editorial (H2 cam, H3 đen đậm, nền sáng, bảng thanh lịch) và tránh từ cấm Google Ads ('tuyệt đối', 'trọn đời').",
      evidence: "AGENTS.md & Commit 8cffc1a",
      createdAt: new Date().toISOString(),
    },
  ]);

  const now = new Date();
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const dayKey = vnTime.toISOString().slice(0, 10);
  const monthKey = dayKey.slice(0, 7);

  readMemoryFile<SeoApiUsageStore>("api_usage.json", {
    monthKey,
    dayKey,
    dailyCounts: {},
    monthlyCounts: {},
    dailyLimits: { serper: 30, pagespeed: 20, gsc: 50, ga4: 50, ai_llm: 60, ai_image: 20 },
  });
}

export function enqueueSeoTask(
  input: Omit<SeoTaskItem, "id" | "createdAt" | "updatedAt" | "status">
): { added: boolean; task: SeoTaskItem } {
  const tasks = readMemoryFile<SeoTaskItem[]>("tasks.json", []);
  const existing = tasks.find(
    (t) =>
      t.dedupKey === input.dedupKey &&
      (t.status === "pending" || t.status === "in_progress" || t.status === "awaiting_approval")
  );
  if (existing) {
    return { added: false, task: existing };
  }

  const now = new Date().toISOString();
  const newTask: SeoTaskItem = {
    ...input,
    id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
  tasks.unshift(newTask);
  writeMemoryFile("tasks.json", tasks.slice(0, 200));
  return { added: true, task: newTask };
}

const SYNC_SLEEP_BUF = new Int32Array(new SharedArrayBuffer(4));

function withSyncWriterLock<T>(filePath: string, work: () => T): T {
  for (let i = 0; ; i++) {
    let entered = false;
    try {
      return exclusive(filePath, () => {
        entered = true;
        return work();
      });
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (entered || code !== "EEXIST" || i >= 80) throw e;
      Atomics.wait(SYNC_SLEEP_BUF, 0, 0, 10 + Math.floor(Math.random() * 15));
    }
  }
}

export function checkAndIncrementApiUsage(
  provider: string,
  options?: {
    source?: string;
    route?: string;
    isRetry?: boolean;
    maxAllowed?: number;
  }
): {
  allowed: boolean;
  usedToday: number;
  limitToday: number;
} {
  ensureSeoMemoryDir();
  const usageFilePath = path.join(SEO_MEMORY_DIR, "api_usage.json");
  return withSyncWriterLock(usageFilePath, () => {
    const now = new Date();
    const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
    const dayKey = vnTime.toISOString().slice(0, 10);
    const monthKey = dayKey.slice(0, 7);

    const usage = readMemoryFile<SeoApiUsageStore>("api_usage.json", {
      monthKey,
      dayKey,
      dailyCounts: {},
      monthlyCounts: {},
      dailyLimits: { serper: 30, pagespeed: 20, gsc: 50, ga4: 50, ai_llm: 60, ai_image: 20 },
      sourceCounts: {},
      recentEvents: [],
    });

    if (usage.dayKey !== dayKey) {
      usage.dayKey = dayKey;
      usage.dailyCounts = {};
      usage.sourceCounts = {};
      usage.recentEvents = [];
    }
    if (usage.monthKey !== monthKey) {
      usage.monthKey = monthKey;
      usage.monthlyCounts = {};
    }

    if ((usage.dailyLimits.ai_llm ?? 0) < 60) usage.dailyLimits.ai_llm = 60;
    if ((usage.dailyLimits.ai_image ?? 0) < 20) usage.dailyLimits.ai_image = 20;
    if (usage.dailyLimits.gsc_inspection === undefined) {
      usage.dailyLimits.gsc_inspection = 120;
    }

    const limitToday = usage.dailyLimits[provider] ?? (provider === "gsc_inspection" ? 120 : 50);
    const effectiveLimit =
      typeof options?.maxAllowed === "number" && Number.isFinite(options.maxAllowed)
        ? Math.max(0, Math.min(limitToday, Math.floor(options.maxAllowed)))
        : limitToday;
    const usedToday = usage.dailyCounts[provider] ?? 0;
    const sourceKey = options?.isRetry ? "retry_inspection" : (options?.source || "other");

    if (usedToday >= effectiveLimit) {
      if (provider === "gsc_inspection") {
        usage.recentEvents = [
          {
            at: now.toISOString(),
            provider,
            source: sourceKey,
            route: options?.route,
            isRetry: Boolean(options?.isRetry),
            usedAfter: usedToday,
            limitToday: effectiveLimit,
            allowed: false,
          },
          ...(usage.recentEvents || []),
        ].slice(0, 100);
        writeMemoryFile("api_usage.json", usage);
      }
      return { allowed: false, usedToday, limitToday: effectiveLimit };
    }

    const nextUsed = usedToday + 1;
    usage.dailyCounts[provider] = nextUsed;
    usage.monthlyCounts[provider] = (usage.monthlyCounts[provider] ?? 0) + 1;
    if (!usage.sourceCounts) usage.sourceCounts = {};
    if (!usage.sourceCounts[provider]) usage.sourceCounts[provider] = {};
    usage.sourceCounts[provider][sourceKey] = (usage.sourceCounts[provider][sourceKey] ?? 0) + 1;
    if (provider === "gsc_inspection") {
      usage.recentEvents = [
        {
          at: now.toISOString(),
          provider,
          source: sourceKey,
          route: options?.route,
          isRetry: Boolean(options?.isRetry),
          usedAfter: nextUsed,
          limitToday: effectiveLimit,
          allowed: true,
        },
        ...(usage.recentEvents || []),
      ].slice(0, 100);
    }
    writeMemoryFile("api_usage.json", usage);
    return { allowed: true, usedToday: nextUsed, limitToday: effectiveLimit };
  });
}
