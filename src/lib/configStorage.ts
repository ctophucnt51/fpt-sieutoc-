import { writeAtomic } from "./fileTransaction";
import fs from "fs";
import path from "path";
import { siteConfig as defaultSiteConfig, PackageItem, AreaOption } from "@/config/siteConfig";

export type SiteConfigType = typeof defaultSiteConfig;

const PERSISTENT_DIR = path.join(process.cwd(), "data");
const SEED_DIR = path.join(process.cwd(), "src", "data");
const CONFIG_FILE = path.join(PERSISTENT_DIR, "siteConfig.json");
const SEED_CONFIG_FILE = path.join(SEED_DIR, "siteConfig.json");

function ensureConfigFile(): void {
  if (!fs.existsSync(PERSISTENT_DIR)) {
    fs.mkdirSync(PERSISTENT_DIR, { recursive: true });
  }

  // Several SSG/Passenger processes may initialize concurrently. Publish
  // a complete file once, without replacing a configuration created by a peer.
  if (!fs.existsSync(CONFIG_FILE)) {
    const initial = fs.existsSync(SEED_CONFIG_FILE)
      ? fs.readFileSync(SEED_CONFIG_FILE, "utf8")
      : JSON.stringify(defaultSiteConfig, null, 2);
    JSON.parse(initial);
    try {
      writeAtomic(CONFIG_FILE, initial, true);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
  }
}

/**
 * Read the current dynamic site configuration.
 * Falls back safely to default siteConfig if file is missing or corrupted.
 */
const ADS_STRING_REPLACEMENTS: [RegExp, string][] = [
  [/bảo\s*mật\s*tuyệt\s*đối/gi, "bảo mật an toàn"],
  [/an\s*toàn\s*tuyệt\s*đối/gi, "an toàn cao"],
  [/tuyệt\s*đối\s*cam\s*kết/gi, "cam kết rõ ràng"],
  [/bảo\s*hành\s*và\s*bảo\s*trì\s*trọn\s*đời/gi, "bảo hành và bảo trì trong suốt thời gian sử dụng"],
  [/bảo\s*hành\s*thiết\s*bị\s*trọn\s*đời/gi, "bảo hành thiết bị chính hãng từ FPT Telecom"],
  [/bảo\s*hành\s*trọn\s*đời/gi, "bảo hành chính hãng từ FPT Telecom"],
  [/bảo\s*trì\s*trọn\s*đời/gi, "bảo hành chính hãng từ FPT Telecom"],
  [/Bảo\s*hành\s*và\s*bảo\s*trì\s*đường\s*truyền\s*trong\s*suốt\s*thời\s*gian\s*sử\s*dụng/gi, "Bảo hành thiết bị chính hãng từ FPT Telecom"],
  [/Ưu\s*tiên\s*xử\s*lý\s*sự\s*cố\s*trong\s*vòng\s*60\s*phút/gi, "Hỗ trợ ưu tiên theo chính sách doanh nghiệp FPT Telecom"],
  [/\s*và\s*hỗ\s*trợ\s*kỹ\s*thuật\s*theo\s*chính\s*sách\s*gói\s*cước/gi, " theo chính sách gói cước"],
  [/hỗ\s*trợ\s*kỹ\s*thuật/gi, "tư vấn lắp mới"],
  [/bảo\s*trì/gi, "bảo hành chính hãng"],
  [/xử\s*lý\s*sự\s*cố/gi, "hỗ trợ theo chính sách nhà mạng"],
  [/số\s*1\s*(việt\s*nam|thị\s*trường|thế\s*giới)/gi, "hàng đầu"],
  [/tốt\s*nhất\s*(thị\s*trường|việt\s*nam)/gi, "chất lượng cao"],
];

function sanitizeAdsText(val: string): string {
  let out = val;
  for (const [re, rep] of ADS_STRING_REPLACEMENTS) {
    out = out.replace(re, rep);
  }
  return out;
}

function sanitizeConfigDeep<T>(obj: T): T {
  if (typeof obj === "string") return sanitizeAdsText(obj) as unknown as T;
  if (Array.isArray(obj)) return obj.map((item) => sanitizeConfigDeep(item)) as unknown as T;
  if (obj && typeof obj === "object") {
    const res: Record<string, any> = {};
    for (const [k, v] of Object.entries(obj)) {
      res[k] = sanitizeConfigDeep(v);
    }
    return res as T;
  }
  return obj;
}

export function getDynamicConfig(): SiteConfigType {
  ensureConfigFile();
  try {
    const raw = fs.readFileSync(CONFIG_FILE, "utf8");
    const parsed = JSON.parse(raw);
    const cleanContact = {
      ...defaultSiteConfig.contact,
      ...(parsed.contact || {}),
    };
    // Deep merge with defaults and sanitize Google Ads prohibited phrases
    return sanitizeConfigDeep({
      ...defaultSiteConfig,
      ...parsed,
      brand: { ...defaultSiteConfig.brand, ...(parsed.brand || {}) },
      contact: cleanContact,
      promo: { ...defaultSiteConfig.promo, ...(parsed.promo || {}) },
      tracking: { ...defaultSiteConfig.tracking, ...(parsed.tracking || {}) },
      telegram: { ...defaultSiteConfig.telegram, ...(parsed.telegram || {}) },
      disclaimer: { ...defaultSiteConfig.disclaimer, ...(parsed.disclaimer || {}) },
      packages: parsed.packages || defaultSiteConfig.packages,
      popularAreas: parsed.popularAreas || defaultSiteConfig.popularAreas,
    });
  } catch (error) {
    console.error("Error reading dynamic config file, falling back to defaults:", error);
    return defaultSiteConfig;
  }
}

/**
 * Save updated configuration to disk.
 */
export function saveDynamicConfig(updatedConfig: Partial<SiteConfigType>): SiteConfigType {
  ensureConfigFile();
  const current = getDynamicConfig();
  
  const cleanContact = {
    ...current.contact,
    ...(updatedConfig.contact || {}),
  };
  
  // Keep hotlineTel synced automatically with hotlineRaw
  if (cleanContact.hotlineRaw) {
    cleanContact.hotlineRaw = cleanContact.hotlineRaw.replace(/\D/g, "");
    cleanContact.hotlineTel = `tel:${cleanContact.hotlineRaw}`;
  }

  const merged: SiteConfigType = sanitizeConfigDeep({
    ...current,
    ...updatedConfig,
    brand: { ...current.brand, ...(updatedConfig.brand || {}) },
    contact: cleanContact,
    promo: { ...current.promo, ...(updatedConfig.promo || {}) },
    tracking: { ...current.tracking, ...(updatedConfig.tracking || {}) },
    telegram: { ...((current as any).telegram || {}), ...((updatedConfig as any).telegram || {}) },
    disclaimer: { ...current.disclaimer, ...(updatedConfig.disclaimer || {}) },
    packages: updatedConfig.packages || current.packages,
    popularAreas: updatedConfig.popularAreas || current.popularAreas,
  });

  writeAtomic(CONFIG_FILE, JSON.stringify(merged, null, 2));
  if (fs.existsSync(SEED_DIR)) {
    try {
      writeAtomic(SEED_CONFIG_FILE, JSON.stringify(merged, null, 2));
    } catch {}
  }
  return merged;
}

/**
 * Reset config back to default factory settings.
 */
export function resetDynamicConfig(): SiteConfigType {
  ensureConfigFile();
  writeAtomic(CONFIG_FILE, JSON.stringify(defaultSiteConfig, null, 2));
  if (fs.existsSync(SEED_DIR)) {
    try {
      writeAtomic(SEED_CONFIG_FILE, JSON.stringify(defaultSiteConfig, null, 2));
    } catch {}
  }
  return defaultSiteConfig;
}
