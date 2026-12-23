import crypto from "crypto";
import { GscCacheData, GscPageRow, GscQueryRow } from "./seoStorage";
import type { SeoInventoryItem } from "./seoMemory";
import { buildGscPeriodComparisons, type GscDailyRow } from "./gscDailyStore";

function base64UrlEncode(input: string | Buffer): string {
  const buf = typeof input === "string" ? Buffer.from(input, "utf8") : input;
  return buf.toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

/**
 * Generates an OAuth2 Access Token from a Google Cloud Service Account using Node.js native crypto (zero external deps).
 */
export async function getGoogleAccessToken(
  serviceAccountEmail: string,
  privateKeyPem: string,
  scope = "https://www.googleapis.com/auth/webmasters.readonly"
): Promise<string> {
  const normalizedKey = privateKeyPem.replace(/\\n/g, "\n").trim();
  const now = Math.floor(Date.now() / 1000);

  const header = {
    alg: "RS256",
    typ: "JWT",
  };

  const payload = {
    iss: serviceAccountEmail.trim(),
    scope,
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };

  const unsignedToken = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(
    JSON.stringify(payload)
  )}`;

  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsignedToken);
  signer.end();
  const signature = signer.sign(normalizedKey);
  const jwt = `${unsignedToken}.${base64UrlEncode(signature)}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    signal: AbortSignal.timeout(8000),
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  const tokenJson = await tokenRes.json();
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(
      tokenJson.error_description || tokenJson.error || "Không thể xác thực Google Service Account."
    );
  }

  return tokenJson.access_token;
}

function formatDateYMD(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Fetch Search Analytics data (Queries, Pages, Totals) from Google Search Console API.
 */
export async function fetchGscAnalytics(params: {
  siteUrl: string;
  serviceAccountEmail: string;
  privateKey: string;
  dateRange: "7d" | "28d" | "90d";
}): Promise<GscCacheData> {
  const { siteUrl, serviceAccountEmail, privateKey, dateRange } = params;
  const accessToken = await getGoogleAccessToken(serviceAccountEmail, privateKey);

  // GSC data typically has a 2-day lag
  const end = new Date();
  end.setDate(end.getDate() - 2);
  const start = new Date(end);
  const days = dateRange === "7d" ? 7 : dateRange === "90d" ? 90 : 28;
  start.setDate(start.getDate() - days + 1);

  const startDate = formatDateYMD(start);
  const endDate = formatDateYMD(end);

  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
    siteUrl.trim()
  )}/searchAnalytics/query`;

  const queryGsc = async (dimensions: string[], rowLimit: number) => {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        startDate,
        endDate,
        dimensions,
        rowLimit,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      const msg = data?.error?.message || `Google Search Console trả về lỗi (${res.status})`;
      throw new Error(msg);
    }
    return data.rows || [];
  };

  const [totalsRows, queryRowsRaw, pageRowsRaw, queryPageRows, dateRowsRaw] = await Promise.all([
    queryGsc([], 1),
    queryGsc(["query"], 100),
    queryGsc(["page"], 50),
    queryGsc(["query", "page"], 300).catch(() => []),
    queryGsc(["date"], Math.max(days, 90)).catch(() => []),
  ]);

  const fetchedAt = new Date().toISOString();
  const totalsRow = totalsRows[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };

  const topQueries: GscQueryRow[] = queryRowsRaw.map((r: any) => ({
    query: r.keys?.[0] || "",
    clicks: r.clicks || 0,
    impressions: r.impressions || 0,
    ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
    position: Number((r.position || 0).toFixed(1)),
  }));

  const topPages: GscPageRow[] = pageRowsRaw.map((r: any) => ({
    page: r.keys?.[0] || "",
    clicks: r.clicks || 0,
    impressions: r.impressions || 0,
    ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
    position: Number((r.position || 0).toFixed(1)),
  }));

  const dailyRows: GscDailyRow[] = dateRowsRaw
    .map((r: any) => {
      const clicks = Number(r.clicks || 0);
      const impressions = Number(r.impressions || 0);
      return {
        date: String(r.keys?.[0] || ""),
        clicks,
        impressions,
        ctr: impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
        position: Number((r.position || 0).toFixed(2)),
        dataState: "final" as const,
        fetchedAt,
        schemaVersion: 2 as const,
      };
    })
    .filter((r: GscDailyRow) => /^\d{4}-\d{2}-\d{2}$/.test(r.date))
    .sort((a: GscDailyRow, b: GscDailyRow) => a.date.localeCompare(b.date));

  const periodSummaries = dailyRows.length > 0 ? buildGscPeriodComparisons(dailyRows, endDate) : undefined;

  return {
    dateRange,
    startDate,
    endDate,
    dataState: "final",
    totals: {
      clicks: totalsRow.clicks || 0,
      impressions: totalsRow.impressions || 0,
      ctr: Number(((totalsRow.ctr || 0) * 100).toFixed(2)),
      position: Number((totalsRow.position || 0).toFixed(1)),
    },
    topQueries,
    topPages,
    queryPages: queryPageRows.map((row: any) => ({
      query: row.keys?.[0] || "",
      page: row.keys?.[1] || "",
      clicks: row.clicks || 0,
      impressions: row.impressions || 0,
      ctr: Number(((row.ctr || 0) * 100).toFixed(2)),
      position: Number((row.position || 0).toFixed(1)),
    })),
    dailyRows,
    periodSummaries,
    fetchedAt,
  };
}

/**
 * Fetch up to 180 days of daily property-level Search Analytics data in 1 request (0 URL Inspection quota used).
 * Does NOT write to disk automatically — caller decides dry-run vs upsert via gscDailyStore.
 */
export async function fetchGscDailyBackfill(params: {
  siteUrl: string;
  serviceAccountEmail: string;
  privateKey: string;
  days?: number;
}): Promise<{
  startDate: string;
  endDate: string;
  daysRequested: number;
  dailyRows: GscDailyRow[];
  quotaNote: string;
}> {
  const daysRequested = Math.min(180, Math.max(7, Math.round(params.days ?? 180)));
  const accessToken = await getGoogleAccessToken(params.serviceAccountEmail, params.privateKey);
  const end = new Date();
  end.setDate(end.getDate() - 2);
  const start = new Date(end);
  start.setDate(start.getDate() - daysRequested + 1);
  const startDate = formatDateYMD(start);
  const endDate = formatDateYMD(end);

  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
    params.siteUrl.trim()
  )}/searchAnalytics/query`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      startDate,
      endDate,
      dimensions: ["date"],
      rowLimit: 500,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Google Search Console trả về lỗi (${res.status})`);
  }
  const fetchedAt = new Date().toISOString();
  const dailyRows: GscDailyRow[] = (data.rows || [])
    .map((r: any) => {
      const clicks = Number(r.clicks || 0);
      const impressions = Number(r.impressions || 0);
      return {
        date: String(r.keys?.[0] || ""),
        clicks,
        impressions,
        ctr: impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
        position: Number((r.position || 0).toFixed(2)),
        dataState: "final" as const,
        fetchedAt,
        schemaVersion: 2 as const,
      };
    })
    .filter((r: GscDailyRow) => /^\d{4}-\d{2}-\d{2}$/.test(r.date))
    .sort((a: GscDailyRow, b: GscDailyRow) => a.date.localeCompare(b.date));

  return {
    startDate,
    endDate,
    daysRequested,
    dailyRows,
    quotaNote: "Chỉ dùng Search Analytics API (không tiêu hao hạn mức URL Inspection 120 lượt/ngày).",
  };
}

/**
 * Gửi lại sitemap.xml lên Google Search Console (yêu cầu Service Account có quyền Full/Owner trong GSC).
 */
export async function submitSitemapToGoogle(params: {
  siteUrl: string;
  serviceAccountEmail: string;
  privateKey: string;
  sitemapUrl?: string;
}): Promise<{ success: boolean; status?: number; error?: string }> {
  try {
    const accessToken = await getGoogleAccessToken(
      params.serviceAccountEmail,
      params.privateKey,
      "https://www.googleapis.com/auth/webmasters"
    );
    const sitemapUrl = params.sitemapUrl || "https://gofpt.vn/sitemap.xml";
    const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
      params.siteUrl.trim()
    )}/sitemaps/${encodeURIComponent(sitemapUrl)}`;

    const res = await fetch(endpoint, {
      method: "PUT",
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(10000),
    });

    if (res.ok || res.status === 204) {
      return { success: true, status: res.status };
    }
    const data = await res.json().catch(() => ({}));
    return {
      success: false,
      status: res.status,
      error: data?.error?.message || `GSC Sitemap API trả về HTTP ${res.status}`,
    };
  } catch (err: any) {
    return { success: false, error: err?.message || "Lỗi khi gửi Sitemap lên Google Search Console." };
  }
}

export async function inspectGoogleIndex(
  siteUrl: string,
  inspectionUrl: string,
  accessToken: string
): Promise<NonNullable<SeoInventoryItem["googleIndex"]>> {
  const response = await fetch("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ siteUrl: siteUrl.trim(), inspectionUrl, languageCode: "vi" }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    const hint = response.status === 403 ? "Kiểm tra quyền tài khoản dịch vụ và thuộc tính GSC."
      : response.status === 429 ? "Đã chạm giới hạn truy vấn Google."
      : response.status === 400 ? "Kiểm tra URL và thuộc tính GSC." : "Kiểm tra kết nối Google.";
    throw new Error(`URL Inspection HTTP ${response.status}. ${hint}`);
  }
  const data = await response.json();

  const status = data.inspectionResult?.indexStatusResult;
  if (!status || typeof status.verdict !== "string" || !status.verdict) {
    throw new Error("Search Console chưa trả về trạng thái lập chỉ mục.");
  }
  return {
    checkedAt: new Date().toISOString(),
    verdict: status.verdict || "VERDICT_UNSPECIFIED",
    coverage: status.coverageState || "",
    lastCrawlAt: status.lastCrawlTime,
    googleCanonical: status.googleCanonical,
    userCanonical: status.userCanonical,
    robotsTxtState: status.robotsTxtState,
    indexingState: status.indexingState,
    pageFetchState: status.pageFetchState,
  };
}
