import type { PackageItem } from "@/config/siteConfig";

export type PricingPolicyId = "NATIONAL_DEFAULT" | "HCM_URBAN" | "HANOI_URBAN";

export type PricingPolicyStatus = "active" | "pending_data";

export interface PackageOverride {
  priceDisplay?: string;
  priceValue?: number;
  installationFee?: string;
  features?: string[];
  equipment?: string[];
  promoNote?: string;
}

export interface PricingPolicy {
  id: PricingPolicyId;
  label: string;
  description: string;
  status: PricingPolicyStatus;
  /** Keyed by PackageItem.id — only fields that differ from NATIONAL_DEFAULT */
  overrides?: Record<string, PackageOverride>;
}

/**
 * Confirmed business policy (GOFPT 2.2):
 * - NATIONAL_DEFAULT applies nationwide (Cần Thơ, Đồng Nai, An Giang, all other provinces,
 *   AND suburban TP.HCM / suburban Hà Nội) reading directly from siteConfig (Single Source of Truth).
 * - HCM_URBAN & HANOI_URBAN are reserved override policies for urban centers ONLY.
 *   Both remain `pending_data` until official business pricing & boundary lists are confirmed.
 */
export const PRICING_POLICIES: Record<PricingPolicyId, PricingPolicy> = {
  NATIONAL_DEFAULT: {
    id: "NATIONAL_DEFAULT",
    label: "Bảng giá chung toàn quốc",
    description:
      "Áp dụng cho Cần Thơ, các tỉnh/thành trên cả nước và khu vực ngoại thành TP.HCM, ngoại thành Hà Nội.",
    status: "active",
  },
  HCM_URBAN: {
    id: "HCM_URBAN",
    label: "Nội thành TP.HCM",
    description:
      "Chính sách giá ngoại lệ dành riêng cho nội thành TP.HCM. Chưa kích hoạt — cần danh sách khu vực và bảng giá chính thức.",
    status: "pending_data",
  },
  HANOI_URBAN: {
    id: "HANOI_URBAN",
    label: "Nội thành Hà Nội",
    description:
      "Chính sách giá ngoại lệ dành riêng cho nội thành Hà Nội. Chưa kích hoạt — cần danh sách khu vực và bảng giá chính thức.",
    status: "pending_data",
  },
};

export interface ResolvedPackagePrice {
  available: boolean;
  policyId: PricingPolicyId | "UNKNOWN";
  policyStatus: PricingPolicyStatus | "unknown";
  packageItem: PackageItem | null;
  message?: string;
}

const UNKNOWN_AREA_MESSAGE =
  "Vui lòng nhập địa chỉ hoặc liên hệ tư vấn để kiểm tra báo giá chính xác tại khu vực này.";

/**
 * Pure read-only resolver.
 * - `NATIONAL_DEFAULT`: returns live `basePackage` (Single Source of Truth) with optional field overrides.
 * - `HCM_URBAN` / `HANOI_URBAN` (`pending_data`): NEVER returns national price as a confirmed urban price (`packageItem: null`).
 * - Unknown / unconfigured policy IDs: fails safely (`available: false`, `packageItem: null`), never guesses urban vs suburban.
 */
export function resolvePackageForPolicy(
  basePackage: PackageItem,
  policyId: string | null | undefined = "NATIONAL_DEFAULT"
): ResolvedPackagePrice {
  if (!policyId) {
    return {
      available: false,
      policyId: "UNKNOWN",
      policyStatus: "unknown",
      packageItem: null,
      message: UNKNOWN_AREA_MESSAGE,
    };
  }

  const policy = Object.prototype.hasOwnProperty.call(PRICING_POLICIES, policyId)
    ? PRICING_POLICIES[policyId as PricingPolicyId]
    : null;

  if (!policy) {
    return {
      available: false,
      policyId: "UNKNOWN",
      policyStatus: "unknown",
      packageItem: null,
      message: UNKNOWN_AREA_MESSAGE,
    };
  }

  if (policy.status === "pending_data") {
    return {
      available: false,
      policyId: policy.id,
      policyStatus: policy.status,
      packageItem: null,
      message: UNKNOWN_AREA_MESSAGE,
    };
  }

  const override = policy.overrides?.[basePackage.id];
  if (!override) {
    return {
      available: true,
      policyId: policy.id,
      policyStatus: policy.status,
      packageItem: basePackage,
    };
  }

  return {
    available: true,
    policyId: policy.id,
    policyStatus: policy.status,
    packageItem: {
      ...basePackage,
      priceDisplay: override.priceDisplay ?? basePackage.priceDisplay,
      priceValue: override.priceValue ?? basePackage.priceValue,
      features: override.features ?? basePackage.features,
      equipment: override.equipment ?? basePackage.equipment,
    },
  };
}

/**
 * Safely resolve a region's pricing policy without guessing unconfigured regions.
 */
export function resolvePolicyForRegion(
  region: { pricingPolicy?: string } | null | undefined
): PricingPolicyId | "UNKNOWN" {
  if (!region || !region.pricingPolicy) return "UNKNOWN";
  return Object.prototype.hasOwnProperty.call(PRICING_POLICIES, region.pricingPolicy)
    ? (region.pricingPolicy as PricingPolicyId)
    : "UNKNOWN";
}
