import type { LeadRecord } from "./types";

export interface AdsLeadCounts {
  received: number;
  withGclid: number;
  surveyed: number;
  completed: number;
}

export interface AdsLeadDay {
  total: AdsLeadCounts;
  campaigns: Record<string, AdsLeadCounts>;
}

export type AdsLeadDays = Record<string, AdsLeadDay>;

export function emptyAdsLeadCounts(): AdsLeadCounts {
  return { received: 0, withGclid: 0, surveyed: 0, completed: 0 };
}

function countLead(counts: AdsLeadCounts, lead: LeadRecord, hasGclid: boolean) {
  counts.received += 1;
  if (hasGclid) counts.withGclid += 1;
  if (lead.status === "surveyed") counts.surveyed += 1;
  if (lead.status === "completed") counts.completed += 1;
}

export function summarizeTrafficAdsLeads(leads: LeadRecord[], now = new Date()): AdsLeadDays {
  const localToday = now.getTime() + 7 * 3_600_000;
  const firstDay = new Date(localToday - 29 * 86_400_000).toISOString().slice(0, 10);
  const lastDay = new Date(localToday).toISOString().slice(0, 10);
  const days: AdsLeadDays = {};

  for (const lead of leads) {
    const time = Date.parse(lead.createdAt);
    if (!Number.isFinite(time)) continue;
    const day = new Date(time + 7 * 3_600_000).toISOString().slice(0, 10);
    if (day < firstDay || day > lastDay) continue;

    const hasGclid = Boolean(lead.gclid?.trim());
    const source = lead.utm_source?.trim().toLowerCase() || "";
    const medium = lead.utm_medium?.trim().toLowerCase() || "";
    const googleSource = ["google", "googleads", "google_ads", "google ads", "gads", "adwords"].includes(source);
    if (!hasGclid && !(googleSource && ["cpc", "ppc", "paidsearch", "paid_search"].includes(medium))) continue;

    const campaign = lead.utm_campaign?.trim() || "Chưa gắn chiến dịch";
    const bucket = days[day] ??= { total: emptyAdsLeadCounts(), campaigns: Object.create(null) };
    countLead(bucket.total, lead, hasGclid);
    countLead(bucket.campaigns[campaign] ??= emptyAdsLeadCounts(), lead, hasGclid);
  }
  return days;
}

export function addAdsLeadCounts(total: AdsLeadCounts, counts: AdsLeadCounts) {
  total.received += counts.received;
  total.withGclid += counts.withGclid;
  total.surveyed += counts.surveyed;
  total.completed += counts.completed;
}
