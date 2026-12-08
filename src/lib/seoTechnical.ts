import sitemap from "@/app/sitemap";
import { getAllArticles } from "./articleStorage";
import { getGoogleAccessToken, inspectGoogleIndex } from "./googleSearchConsole";
import { AUDITED_ROUTES, auditSingleRoute, type PageAuditResult } from "./seoAuditor";
import { checkAndIncrementApiUsage, enqueueSeoTask, readMemoryFile, writeMemoryFile, type SeoInventoryItem } from "./seoMemory";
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
  const results: PageAuditResult[] = [];
  for (let offset = 0; offset < items.length; offset += 2) {
    const batch = items.slice(offset, offset + 2);
    results.push(...await Promise.all(batch.map(item =>
      auditSingleRoute(origin, { route: item.route, name: item.title || item.route })
    )));
  }
  const checkedAt = new Date().toISOString();
  updateInventory(new Map(results.map(result => [result.route, {
    score: result.score,
    hasCanonical: result.hasCanonical,
    googleAdsSafe: result.googleAdsSafe,
    lastAuditedAt: checkedAt,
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
  return { audited: results.length, unavailable: results.filter(result => !result.status || result.status >= 500).length };
}

export async function inspectSeoInventory(route?: string): Promise<number> {
  const gsc = getSeoConfig().gscSettings;
  if (!gsc?.connected || !gsc.serviceAccountEmail || !gsc.privateKey) {
    if (route) throw new Error("Kết nối Search Console trước khi kiểm tra URL.");
    return 0;
  }

  const inventory = getSeoInventory();
  const items = route
    ? inventory.filter(item => item.route === route)
    : inventory.sort((a, b) => (a.googleIndex?.checkedAt || "").localeCompare(b.googleIndex?.checkedAt || ""))
      .slice(0, 3).filter(item => !item.googleIndex ||
        Date.now() - Date.parse(item.googleIndex.checkedAt) >= 7 * 86400_000);
  if (route && !items.length) throw new Error("URL không có trong sitemap.");
  if (!items.length) return 0;

  if (!checkAndIncrementApiUsage("gsc_inspection").allowed) {
    throw new Error("Đã đạt giới hạn kiểm tra Google hôm nay.");
  }
  const token = await getGoogleAccessToken(gsc.serviceAccountEmail, gsc.privateKey);
  const results = await Promise.allSettled(items.map(async item => [
    item.route,
    { googleIndex: await inspectGoogleIndex(gsc.siteUrl, item.url, token) },
  ] as const));
  const updates = new Map(results.flatMap(result => result.status === "fulfilled" ? [result.value] : []));
  if (updates.size) updateInventory(updates);
  const failure = results.find(result => result.status === "rejected");
  if (failure) throw failure.reason;
  return updates.size;
}
