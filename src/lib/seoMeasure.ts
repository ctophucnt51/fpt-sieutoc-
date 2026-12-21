import { getGoogleAccessToken } from "./googleSearchConsole";
import { checkAndIncrementApiUsage, readMemoryFile, writeMemoryFile,
  type SeoChangeRecord, type SeoInventoryItem, type SeoLessonEntry } from "./seoMemory";
import { getSeoConfig } from "./seoStorage";
import { observedDays, routeOf } from "./seoTargets";

type Daily = { keys: string[]; impressions: number; clicks: number; position: number };
const offset = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10);
const pacificDate = (date: Date) => date.toLocaleDateString("sv-SE", { timeZone: "America/Los_Angeles" });

export function comparePeriods(rows: Daily[], date: string, days: number) {
  function sum(start: string, end: string) {
    const slice = rows.filter(r => r.keys[0] >= start && r.keys[0] <= end);
    const impressions = slice.reduce((n,r) => n + r.impressions, 0);
    const clicks = slice.reduce((n,r) => n + r.clicks, 0);
    if (impressions < 30) return null;
    const position = slice.reduce((n,r) => n + r.position * r.impressions, 0) / impressions;
    return `${clicks} nhấp / ${impressions} hiển thị, CTR ${(100 * clicks / impressions).toFixed(2)}%, vị trí ${position.toFixed(1)}`;
  }
  const before = sum(offset(date,-days), offset(date,-1));
  const after = sum(offset(date,1), offset(date,days));
  return before && after ? before + " → " + after : null;
}

// Exclude the change day and allow three days for reporting. Never infer a gain from missing rows.
export async function measureChanges(warnings: string[]) {
  const seo = getSeoConfig();
  const gsc = seo.gscSettings;
  if (!gsc.connected || !gsc.privateKey || !gsc.serviceAccountEmail) return 0;
  const inventory = readMemoryFile<SeoInventoryItem[]>("inventory.json", []);
  const changes = readMemoryFile<SeoChangeRecord[]>("changes.json", []);
  const cutoff = offset(pacificDate(new Date()), -3);
  let token = "", count = 0, requests = 0;
  for (const change of changes) {
    const { evidencePage, target, afterSnapshot: meta } = change;
    if (change.changeType !== "meta_override" || change.rolledBack || !evidencePage ||
        routeOf(evidencePage) !== target || !meta?.keywords || !meta.updatedAt ||
        seo.pageMetaOverrides[target]?.updatedAt !== meta.updatedAt ||
        !inventory.some(i => i.route === target && i.verifiedMetaAt === meta.updatedAt)) continue;
    const date = pacificDate(new Date(change.appliedAt));
    const due = observedDays.filter(n => !change.measuredDays?.includes(n) && offset(date,n) <= cutoff);
    if (!due.length) continue;
    if (requests++ >= 3 || !checkAndIncrementApiUsage("gsc").allowed) break;
    try {
      token ||= await getGoogleAccessToken(gsc.serviceAccountEmail, gsc.privateKey);
      const days = Math.max(...due);
      const res = await fetch("https://www.googleapis.com/webmasters/v3/sites/" +
        encodeURIComponent(gsc.siteUrl.trim()) + "/searchAnalytics/query", {
        method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({
          startDate: offset(date,-days), endDate: offset(date,days), dimensions: ["date"],
          dimensionFilterGroups: [{ filters: [
            { dimension: "page", operator: "equals", expression: evidencePage },
            { dimension: "query", operator: "equals", expression: meta.keywords },
          ] }],
        }),
      });
      if (!res.ok) throw new Error();
      const rows: Daily[] = (await res.json()).rows || [];
      const latest = readMemoryFile<SeoChangeRecord[]>("changes.json", []);
      const record = latest.find(r => r.id === change.id && !r.rolledBack);
      if (!record || getSeoConfig().pageMetaOverrides[target]?.updatedAt !== meta.updatedAt) continue;
      const lessons = readMemoryFile<SeoLessonEntry[]>("lessons.json", []);
      for (const n of due) {
        if (record.measuredDays?.includes(n)) continue;
        const comparison = comparePeriods(rows, date, n);
        const id = "gsc_" + record.id + "_" + n;
        if (comparison && !lessons.some(l => l.id === id)) {
          lessons.unshift({ id, category: "Onpage CTR",
            lesson: `${target} · "${meta.keywords}" · ${n} ngày trước và sau: ${comparison}.`,
            evidence: "GSC theo URL và truy vấn, loại ngày thay đổi " + date,
            createdAt: new Date().toISOString() });
          count++;
        }
        (record.measuredDays ||= []).push(n);
      }
      record.evaluatedForLearn = record.measuredDays?.includes(28);
      writeMemoryFile("lessons.json", lessons.slice(0, 50));
      writeMemoryFile("changes.json", latest);
    } catch {
      warnings.push("Chưa đo được thay đổi SEO trên " + target + ". Sẽ thử lại ở chu trình sau.");
      break;
    }
  }
  return count;
}
