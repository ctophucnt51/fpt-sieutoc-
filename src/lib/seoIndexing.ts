import { createHash } from "crypto";
import sitemap from "@/app/sitemap";
import { getSeoConfig } from "./seoStorage";
import { readMemoryFile, writeMemoryFile } from "./seoMemory";
import { submitSitemapToGoogle } from "./googleSearchConsole";

const STATE_FILE = "google-sitemap.json";

interface SitemapSubmission {
  attemptedAt: string;
  acceptedAt?: string;
  urlCount: number;
  acceptedRevision?: string;
  status: "accepted" | "error";
  message?: string;
}

interface SubmissionResult {
  status: "accepted" | "current" | "disconnected" | "error";
  urlCount: number;
  message?: string;
}

function getSitemapVersion() {
  const entries = sitemap();
  const revision = createHash("sha256")
    .update(JSON.stringify(entries.map(({ url, lastModified }) => [url, lastModified]).sort()))
    .digest("hex");
  return { revision, urlCount: entries.length };
}

export function getGoogleSitemapStatus() {
  const { revision, urlCount } = getSitemapVersion();
  const state = readMemoryFile<SitemapSubmission | null>(STATE_FILE, null);
  return {
    urlCount,
    needsSubmission: state?.acceptedRevision !== revision,
    attemptedAt: state?.attemptedAt,
    acceptedAt: state?.acceptedAt,
    status: state?.status,
    message: state?.message,
  };
}

let activeSubmission: Promise<SubmissionResult> | undefined;

export async function syncGoogleSitemap(force = false): Promise<SubmissionResult> {
  if (activeSubmission) {
    const result = await activeSubmission;
    // A second article can be published during the existing request.
    if (result.status !== "accepted" || !getGoogleSitemapStatus().needsSubmission) return result;
    return syncGoogleSitemap();
  }

  const { revision, urlCount } = getSitemapVersion();
  if (process.env.SEO_INDEXING_DISABLED === "1") {
    return { status: "disconnected", urlCount, message: "Gửi sitemap đang tắt ở môi trường này." };
  }
  const gsc = getSeoConfig().gscSettings;
  if (!gsc?.connected || !gsc.serviceAccountEmail || !gsc.privateKey) {
    return { status: "disconnected", urlCount, message: "Kết nối Search Console để tự động gửi sitemap." };
  }

  const previous = readMemoryFile<SitemapSubmission | null>(STATE_FILE, null);
  if (!force && previous?.acceptedRevision === revision) return { status: "current", urlCount };

  activeSubmission = (async () => {
    const result = await submitSitemapToGoogle({
      siteUrl: gsc.siteUrl,
      serviceAccountEmail: gsc.serviceAccountEmail!,
      privateKey: gsc.privateKey!,
      sitemapUrl: "https://gofpt.vn/sitemap.xml",
    });
    const attemptedAt = new Date().toISOString();
    const message = result.success ? undefined : result.status === 403
      ? "Search Console chưa cấp quyền gửi sitemap."
      : `Không gửi được sitemap${result.status ? ` (HTTP ${result.status})` : ""}. Hệ thống sẽ thử lại trong chu kỳ SEO.`;
    writeMemoryFile<SitemapSubmission>(STATE_FILE, {
      attemptedAt,
      urlCount,
      acceptedAt: result.success ? attemptedAt : previous?.acceptedAt,
      acceptedRevision: result.success ? revision : previous?.acceptedRevision,
      status: result.success ? "accepted" : "error",
      message,
    });
    return { status: result.success ? "accepted" : "error", urlCount, message };
  })();

  try {
    return await activeSubmission;
  } finally {
    activeSubmission = undefined;
  }
}
