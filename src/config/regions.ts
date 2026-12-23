import type { PricingPolicyId } from "@/lib/pricingPolicy";

export type RegionLevel = "province" | "local";
export type RegionStatus = "active" | "draft" | "paused";

export interface RegionFaqItem {
  question: string;
  answer: string;
}

export interface RegionConfig {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  route: string;
  parentId?: string | null;
  level: RegionLevel;
  status: RegionStatus;
  indexable: boolean;
  pricingPolicy: PricingPolicyId;
  serviceScope: string;
  /** Optional overrides; when omitted, inherit from siteConfig.contact */
  hotlineDisplay?: string;
  zaloUrl?: string;
  /** Reserved for GOFPT 2.5 regional lead routing */
  assignee?: string;
  seo?: {
    title?: string;
    description?: string;
    h1?: string;
  };
  faqs?: RegionFaqItem[];
  image?: string;
}

/**
 * Only currently active, verified regions are listed here.
 * New provinces/local areas will be activated in GOFPT 2.3/2.4 once verified.
 */
export const ACTIVE_REGIONS: RegionConfig[] = [
  {
    id: "can-tho",
    name: "TP. Cần Thơ",
    shortName: "Cần Thơ",
    slug: "fpt-can-tho",
    route: "/fpt-can-tho",
    parentId: null,
    level: "province",
    status: "active",
    indexable: true,
    pricingPolicy: "NATIONAL_DEFAULT",
    serviceScope: "103 phường, xã thuộc TP. Cần Thơ (sau sáp nhập 07/2025)",
  },
  {
    id: "soc-trang",
    name: "Khu vực Sóc Trăng",
    shortName: "Sóc Trăng",
    slug: "fpt-soc-trang",
    route: "/fpt-soc-trang",
    parentId: "can-tho",
    level: "province",
    status: "active",
    indexable: true,
    pricingPolicy: "NATIONAL_DEFAULT",
    serviceScope: "Khu vực Sóc Trăng thuộc TP. Cần Thơ",
  },
  {
    id: "hau-giang",
    name: "Khu vực Hậu Giang",
    shortName: "Hậu Giang",
    slug: "fpt-hau-giang",
    route: "/fpt-hau-giang",
    parentId: "can-tho",
    level: "province",
    status: "active",
    indexable: true,
    pricingPolicy: "NATIONAL_DEFAULT",
    serviceScope: "Khu vực Hậu Giang thuộc TP. Cần Thơ",
  },
];

export function getRegionBySlug(slug: string): RegionConfig | undefined {
  return ACTIVE_REGIONS.find((r) => r.slug === slug);
}

export function getActiveProvinceRegions(): RegionConfig[] {
  return ACTIVE_REGIONS.filter((r) => r.status === "active" && r.level === "province");
}
