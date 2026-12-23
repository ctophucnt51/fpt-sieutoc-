import fs from "fs";
import path from "path";
import type { GscDailyRow, GscPeriodComparison } from "./gscDailyStore";

export interface SerpCompetitorItem {
  position: number;
  title: string;
  link: string;
  domain: string;
  snippet?: string;
}

export interface WatchlistKeyword {
  id: string;
  keyword: string;
  targetUrl: string;
  lastPosition: number | null;
  previousPosition: number | null;
  clicks: number;
  impressions: number;
  ctr: number;
  matchedQuery?: string;
  updatedAt?: string;
  // Real-time SERP (Serper.dev)
  serpPosition?: number | null;
  serpPreviousPosition?: number | null;
  serpMatchedUrl?: string;
  topCompetitors?: SerpCompetitorItem[];
  serpCheckedAt?: string;
}

export interface GscQueryRow {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscPageRow {
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscCacheData {
  dateRange: "7d" | "28d" | "90d";
  startDate: string;
  endDate: string;
  dataState?: "final" | "all";
  totals: {
    clicks: number;
    impressions: number;
    ctr: number; // Percentage 0..100
    position: number;
  };
  topQueries: GscQueryRow[];
  topPages: GscPageRow[];
  queryPages?: (GscQueryRow & { page: string })[];
  dailyRows?: GscDailyRow[];
  periodSummaries?: {
    d7: GscPeriodComparison;
    d28: GscPeriodComparison;
    d90: GscPeriodComparison;
  };
  fetchedAt: string;
}

export interface PageMetaOverride {
  route: string;
  title: string;
  description: string;
  keywords: string;
  updatedAt: string;
}

export interface AutoPilotSettings {
  enabled: boolean;
  autoApproveMeta: boolean;
  autoApproveArticles: boolean;
  autoGenerateImages: boolean;
  maxArticlesPerCycle: number;
  lastTechnicalAuditAt?: string;
  lastGa4SyncAt?: string;
}

export interface SeoConfigData {
  gscSettings: {
    siteUrl: string;
    serviceAccountEmail: string;
    privateKey: string;
    connected: boolean;
    lastSyncedAt?: string;
    lastError?: string;
  };
  serperSettings: {
    apiKey: string;
    targetDomain: string;
    location: string;
    connected: boolean;
    lastCheckedAt?: string;
    lastError?: string;
  };
  watchlistKeywords: WatchlistKeyword[];
  pageMetaOverrides: Record<string, PageMetaOverride>;
  gscCache: GscCacheData | null;
  ga4PropertyId?: string;
  ga4Cache?: {
    propertyId: string;
    sessions: number;
    organicSessions: number;
    conversions: number;
    fetchedAt: string;
  } | null;
  autoPilotSettings?: AutoPilotSettings;
}

const PERSISTENT_DIR = path.join(process.cwd(), "data");
const SEO_FILE = path.join(PERSISTENT_DIR, "seoConfig.json");

const defaultSeoConfig: SeoConfigData = {
  gscSettings: {
    siteUrl: "https://gofpt.vn/",
    serviceAccountEmail: "",
    privateKey: "",
    connected: false,
  },
  serperSettings: {
    apiKey: "",
    targetDomain: "gofpt.vn",
    location: "Can Tho, Vietnam",
    connected: false,
  },
  watchlistKeywords: [
    {
      id: "kw-1",
      keyword: "lắp mạng fpt cần thơ",
      targetUrl: "/fpt-can-tho",
      lastPosition: null,
      previousPosition: null,
      clicks: 0,
      impressions: 0,
      ctr: 0,
    },
    {
      id: "kw-2",
      keyword: "lắp wifi fpt",
      targetUrl: "/",
      lastPosition: null,
      previousPosition: null,
      clicks: 0,
      impressions: 0,
      ctr: 0,
    },
    {
      id: "kw-3",
      keyword: "combo ngoại hạng anh fpt",
      targetUrl: "/combo-ngoai-hang-anh",
      lastPosition: null,
      previousPosition: null,
      clicks: 0,
      impressions: 0,
      ctr: 0,
    },
    {
      id: "kw-4",
      keyword: "camera fpt ai",
      targetUrl: "/camera-fpt",
      lastPosition: null,
      previousPosition: null,
      clicks: 0,
      impressions: 0,
      ctr: 0,
    },
    {
      id: "kw-5",
      keyword: "bảng giá cước fpt",
      targetUrl: "/bang-gia",
      lastPosition: null,
      previousPosition: null,
      clicks: 0,
      impressions: 0,
      ctr: 0,
    },
    {
      id: "kw-6",
      keyword: "wifi 6 fpt",
      targetUrl: "/wifi-6",
      lastPosition: null,
      previousPosition: null,
      clicks: 0,
      impressions: 0,
      ctr: 0,
    },
  ],
  pageMetaOverrides: {},
  gscCache: null,
  ga4PropertyId: "",
  ga4Cache: null,
  autoPilotSettings: {
    enabled: true,
    autoApproveMeta: false,
    autoApproveArticles: false,
    autoGenerateImages: true,
    maxArticlesPerCycle: 1,
  },
};

function ensureSeoFile(): void {
  if (!fs.existsSync(PERSISTENT_DIR)) {
    fs.mkdirSync(PERSISTENT_DIR, { recursive: true });
  }
  if (!fs.existsSync(SEO_FILE)) {
    fs.writeFileSync(SEO_FILE, JSON.stringify(defaultSeoConfig, null, 2), "utf8");
  }
}

export function getSeoConfig(): SeoConfigData {
  ensureSeoFile();
  try {
    const raw = fs.readFileSync(SEO_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      ...defaultSeoConfig,
      ...parsed,
      gscSettings: {
        ...defaultSeoConfig.gscSettings,
        ...(parsed.gscSettings || {}),
      },
      serperSettings: {
        ...defaultSeoConfig.serperSettings,
        ...(parsed.serperSettings || {}),
      },
      watchlistKeywords: Array.isArray(parsed.watchlistKeywords)
        ? parsed.watchlistKeywords
        : defaultSeoConfig.watchlistKeywords,
      pageMetaOverrides: parsed.pageMetaOverrides || {},
      gscCache: parsed.gscCache || null,
      ga4PropertyId: parsed.ga4PropertyId || "",
      ga4Cache: parsed.ga4Cache || null,
      autoPilotSettings: {
        ...defaultSeoConfig.autoPilotSettings!,
        ...(parsed.autoPilotSettings || {}),
      },
    };
  } catch (err) {
    console.error("Error reading seoConfig.json:", err);
    return defaultSeoConfig;
  }
}

export function saveSeoConfig(next: SeoConfigData): SeoConfigData {
  ensureSeoFile();
  fs.writeFileSync(SEO_FILE, JSON.stringify(next, null, 2), "utf8");
  return next;
}

export function getPublicSafeSeoConfig(data: SeoConfigData) {
  return {
    gscSettings: {
      siteUrl: data.gscSettings.siteUrl,
      serviceAccountEmail: data.gscSettings.serviceAccountEmail,
      hasPrivateKey: Boolean(data.gscSettings.privateKey && data.gscSettings.privateKey.length > 20),
      connected: data.gscSettings.connected,
      lastSyncedAt: data.gscSettings.lastSyncedAt,
      lastError: data.gscSettings.lastError,
    },
    serperSettings: {
      hasApiKey: Boolean(data.serperSettings?.apiKey && data.serperSettings.apiKey.length > 10),
      targetDomain: data.serperSettings?.targetDomain || "gofpt.vn",
      location: data.serperSettings?.location || "Can Tho, Vietnam",
      connected: Boolean(data.serperSettings?.connected),
      lastCheckedAt: data.serperSettings?.lastCheckedAt,
      lastError: data.serperSettings?.lastError,
    },
    watchlistKeywords: data.watchlistKeywords,
    pageMetaOverrides: data.pageMetaOverrides,
    gscCache: data.gscCache,
    ga4PropertyId: data.ga4PropertyId || "",
    ga4Cache: data.ga4Cache || null,
    autoPilotSettings: data.autoPilotSettings,
  };
}
