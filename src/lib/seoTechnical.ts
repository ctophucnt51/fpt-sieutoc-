import sitemap from "@/app/sitemap";
import { getAllArticles } from "./articleStorage";
import { getGoogleAccessToken, inspectGoogleIndex } from "./googleSearchConsole";
import { AUDITED_ROUTES, auditSingleRoute, type PageAuditResult } from "./seoAuditor";
import { checkAndIncrementApiUsage, enqueueSeoTask, readMemoryFile, writeMemoryFile, type GscInspectionUsageSource, type SeoInventoryItem } from "./seoMemory";
import { getSeoConfig } from "./seoStorage";

export const SEO_AUDIT_BATCH_SIZE = 8;
const PRIORITY_ROUTES = ["/", "/lap-mang-fpt", "/fpt-can-tho", "/fpt-soc-trang", "/fpt-hau-giang"];

export function getSeoInventory(): SeoInventoryItem[] {
  const previous = new Map(readMemoryFile<SeoInventoryItem[]>("inventory.json", []).map(item => [item.route, item]));
  const articles = new Map(getAllArticles(false).map(article => [`/tin-tuc/${article.slug}`, article]));
  const routeNames = new Map(AUDITED_ROUTES.map(item => [item.route, item.name]));
  const overrides = getSeoConfig().pageMetaOverrides;

  return Array.from(new Map(sitemap().map(entry => [new URL(entry.url).pathname, entry.url])).entries())
    .map(([route, url]) => {
      const article = articles.get(route);
      return {
        ...previous.get(route),
        route,
        url,
        type: article ? "ssg" : route === "/tin-tuc" ? "dynamic" : "static",
        indexable: true,
        title: article?.title || overrides?.[route]?.title || routeNames.get(route) || route,
        description: article?.excerpt || overrides?.[route]?.description,
      };
    });
}

function updateInventory(updates: Map<string, Partial<SeoInventoryItem>>) {
  const inventory = getSeoInventory().map(item => ({ ...item, ...updates.get(item.route) }));
  writeMemoryFile("inventory.json", inventory);
}

export async function auditSeoRoutes(origin: string, items: SeoInventoryItem[]): Promise<PageAuditResult[]> {
  const overrides = getSeoConfig().pageMetaOverrides;
  const verified = new Set<string>();
  const clean = (s: string) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  const matches = (r: PageAuditResult) => {
    const meta = overrides[r.route];
    return meta && clean(r.title) === clean(meta.title || "") &&
      clean(r.description) === clean(meta.description || "");
  };
  const results: PageAuditResult[] = [];
  for (let offset = 0; offset < items.length; offset += 2) {
    const batch = items.slice(offset, offset + 2);
    results.push(...await Promise.all(batch.map(async item => {
      const info = { route: item.route, name: item.title || item.route };
      const first = await auditSingleRoute(origin, info);
      if (first.status !== 200 || !overrides[item.route] || matches(first)) return first;
      // ISR can serve the previous version while regenerating on first access.
      await new Promise(resolve => setTimeout(resolve, 1000));
      return auditSingleRoute(origin, info);
    })));
  }
  const checkedAt = new Date().toISOString();
  for (const result of results) {
    if (!overrides[result.route] || result.status !== 200) continue;
    if (matches(result)) {
      verified.add(result.route);
    } else {
      result.issues.unshift("HTML chưa khớp tiêu đề hoặc mô tả SEO đã duyệt.");
      result.score = Math.min(result.score, 79);
    }
  }
  updateInventory(new Map(results.map(result => [result.route, {
    score: result.score,
    hasCanonical: result.hasCanonical,
    googleAdsSafe: result.googleAdsSafe,
    lastAuditedAt: checkedAt,
    verifiedMetaAt: verified.has(result.route) ? overrides[result.route].updatedAt : undefined,
    httpStatus: result.status,
    auditIssues: result.issues,
    internalLinks: result.internalLinks,
  }])));
  return results;
}

export function getSeoInventoryWithLinkIssues() {
  const inventory = getSeoInventory();
  const brokenRoutes = new Set(inventory.filter(item => item.httpStatus !== undefined &&
    item.httpStatus >= 400).map(item => item.route));

  return inventory.map(({ internalLinks, ...item }) => {
    const brokenLinks = internalLinks?.filter(route => brokenRoutes.has(route)) || [];
    if (!brokenLinks.length) return item;
    return {
      ...item,
      auditIssues: [...(item.auditIssues || []), ...brokenLinks.map(route => `Liên kết nội bộ lỗi tới ${route}.`)],
    };
  });
}

export async function auditSeoBatch(origin: string) {
  const changedAt = new Map(getAllArticles(false).map(article => [
    `/tin-tuc/${article.slug}`, Date.parse(article.updatedAt || article.createdAt),
  ]));
  for (const meta of Object.values(getSeoConfig().pageMetaOverrides)) {
    changedAt.set(meta.route, Date.parse(meta.updatedAt));
  }
  const requiresAudit = (item: SeoInventoryItem) => !item.lastAuditedAt ||
    (changedAt.get(item.route) || 0) > Date.parse(item.lastAuditedAt);
  const inventory = getSeoInventory().sort((a, b) => {
    const byFreshness = Number(requiresAudit(b)) - Number(requiresAudit(a));
    const byLastAudit = (a.lastAuditedAt || "").localeCompare(b.lastAuditedAt || "");
    const priority = Number(PRIORITY_ROUTES.includes(b.route)) - Number(PRIORITY_ROUTES.includes(a.route));
    return byFreshness || byLastAudit || priority;
  });
  const results = await auditSeoRoutes(origin, inventory.slice(0, SEO_AUDIT_BATCH_SIZE));
  for (const result of results) {
    if (result.score >= 80 && result.googleAdsSafe && result.hasCanonical) continue;
    enqueueSeoTask({
      dedupKey: `tech-audit-${result.route}`,
      title: `Kiểm tra lỗi SEO kỹ thuật trên ${result.route}`,
      ownerAgent: "Technical SEO Agent",
      priority: result.status !== 200 || !result.googleAdsSafe ? "P0" : "P1",
      evidence: result.issues.slice(0, 3).join(" · "),
      estimatedCost: "0đ",
      acceptanceCriteria: "Trang trả HTTP 200, canonical hợp lệ và đạt kiểm tra Google Ads.",
      targetUrl: result.route,
    });
  }
  const mismatches = results.filter(r => r.issues.some(i => i.startsWith("HTML chưa khớp"))).map(r => r.route);
  return { mismatches, audited: results.length, unavailable: results.filter(result => !result.status || result.status >= 500).length };
}

const inFlightInspectionRoutes = new Set<string>();

export async function inspectSeoInventory(
  route?: string,
  limit = 8,
  warnings?: string[],
  selected?: string[],
  options?: { source?: GscInspectionUsageSource; maxAllowed?: number }
): Promise<number> {
  if (process.env.SEO_INDEXING_DISABLED === "1") {
    if (route) throw new Error("Kiểm tra Google đang tắt ở môi trường này.");
    return 0;
  }
  const gsc = getSeoConfig().gscSettings;
  if (!gsc?.connected || !gsc.serviceAccountEmail || !gsc.privateKey || !gsc.siteUrl?.trim()) {
    if (route) throw new Error("Kết nối Search Console trước khi kiểm tra URL.");
    return 0;
  }

  const now = Date.now();
  const modified = new Map(sitemap().map(entry => [
    new URL(entry.url).pathname, Date.parse(String(entry.lastModified || "")) || 0,
  ]));
  const inventory = getSeoInventory();
  const day = 86_400_000;
  // Explicit refresh uses only server-side sitemap URLs, never client-supplied origins.
  const selection = selected && new Set(selected);
  if (selection && (!selection.size || selection.size > 4 ||
      inventory.filter(item => selection.has(item.route)).length !== selection.size)) {
    throw new Error("Danh sách URL không còn khớp sitemap. Hãy tải lại báo cáo.");
  }
  const eligible = inventory.filter(item => {
    if (selection) return selection.has(item.route);
    if (route) return item.route === route;
    const checkedAt = Date.parse(item.googleIndex?.checkedAt || "") || 0;
    const changedAt = modified.get(item.route) || 0;
    if (!checkedAt) return true;
    if (changedAt > checkedAt && now - changedAt >= day) return true;
    const pending = item.googleIndex?.verdict !== "PASS" || item.googleIndexError;
    return now - checkedAt >= (pending ? day : 7 * day);
  });
  if (route && !eligible.length) throw new Error("URL không có trong sitemap.");
  eligible.sort((a, b) => {
    // Give unattempted URLs a turn before repeatedly failing ones.
    const checkOrder = (a.googleIndexError?.at || a.googleIndex?.checkedAt || "")
      .localeCompare(b.googleIndexError?.at || b.googleIndex?.checkedAt || "");
    return checkOrder || Number(PRIORITY_ROUTES.includes(b.route)) - Number(PRIORITY_ROUTES.includes(a.route)) ||
      (modified.get(b.route) || 0) - (modified.get(a.route) || 0);
  });
  const items = eligible.slice(0, route ? 1 : limit);
  if (!items.length) return 0;

  const updates = new Map<string, Partial<SeoInventoryItem>>();
  const failures: string[] = [];
  const failed = (item: SeoInventoryItem, message: string) => {
    failures.push(item.route + " · " + message);
    // Merge only the error so a failed request never erases the last inspection.
    updates.set(item.route, { googleIndexError: { at: new Date().toISOString(), message } });
  };
  let token: string;
  try {
    token = await getGoogleAccessToken(gsc.serviceAccountEmail, gsc.privateKey);
  } catch {
    throw new Error("Không xác thực được Search Console. Kiểm tra kết nối và tài khoản dịch vụ.");
  }
  let succeeded = 0;
  let stopped = false;
  let quotaReached = false;
  const usageSource: GscInspectionUsageSource =
    options?.source ?? (route ? "manual_single_inspection" : "manual_batch_inspection");
  const inspectBatch = async (candidates: SeoInventoryItem[], retry: boolean) => {
    const batch = candidates.filter(item => {
      if (inFlightInspectionRoutes.has(item.route)) {
        warnings?.push(`Bỏ qua kiểm tra trùng đồng thời cho ${item.route}.`);
        return false;
      }
      if (!stopped && !quotaReached) {
        if (
          checkAndIncrementApiUsage("gsc_inspection", {
            source: usageSource,
            route: item.route,
            isRetry: retry,
            maxAllowed: options?.maxAllowed,
          }).allowed
        ) {
          inFlightInspectionRoutes.add(item.route);
          return true;
        }
        quotaReached = true;
      }
      if (retry) failed(item, "Kết nối lỗi, chưa thể thử lại trong lượt này.");
      return false;
    });
    const again: SeoInventoryItem[] = [];
    try {
      const results = await Promise.allSettled(batch.map(item => inspectGoogleIndex(gsc.siteUrl, item.url, token)));
      results.forEach((result, index) => {
        const item = batch[index];
        if (result.status === "fulfilled") {
          const current = result.value;
          const old = item.googleIndex;
          const changed = old && current.verdict !== old.verdict;
          updates.set(item.route, { googleIndexError: undefined, googleIndex: {
            ...current,
            lastIndexedAt: current.verdict === "PASS" ? current.checkedAt
              : old?.verdict === "PASS" ? old.checkedAt : old?.lastIndexedAt,
            previousVerdict: changed ? old.verdict : old?.previousVerdict,
            changedAt: changed ? current.checkedAt : old?.changedAt,
          } });
          succeeded++;
          return;
        }
        const msg = result.reason instanceof Error ? result.reason.message : "";
        const known = /^(URL Inspection HTTP |Search Console chưa)/.test(msg);
        if (/HTTP (401|403|429)/.test(msg)) stopped = true;
        if (!retry && (!known || /HTTP 5\d\d/.test(msg))) again.push(item);
        else failed(item, known ? msg : "Kết nối lỗi hoặc quá thời gian.");
      });
    } finally {
      batch.forEach(item => inFlightInspectionRoutes.delete(item.route));
    }
    return again;
  };
  const retryItems: SeoInventoryItem[] = [];
  for (let offset = 0; offset < items.length && !stopped && !quotaReached; offset += 4) {
    retryItems.push(...await inspectBatch(items.slice(offset, offset + 4), false));
  }
  if (retryItems.length && !stopped && !quotaReached) await new Promise(resolve => setTimeout(resolve, 2000));
  for (let offset = 0; offset < retryItems.length; offset += 4) {
    await inspectBatch(retryItems.slice(offset, offset + 4), true);
  }
  if (quotaReached) {
    const notice = "Đã đạt hạn mức kiểm tra Google trong ngày.";
    if (!updates.size) throw new Error(notice);
    warnings?.push(notice);
  }
  if (updates.size) updateInventory(updates);
  if (failures.length) {
    const note = "URL Inspection gặp " + failures.length + " lỗi. " + failures.slice(0, 2).join(" · ");
    if (!succeeded) throw new Error(note);
    warnings?.push(note);
  }
  return succeeded;
}
