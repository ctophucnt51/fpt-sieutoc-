import { MetadataRoute } from "next";
import { siteConfig } from "@/config/siteConfig";
import { REDIRECTED_ARTICLE_SLUGS } from "@/config/seoRedirects";
import { getAllArticles } from "@/lib/articleStorage";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function validModifiedDate(value: string): Date | undefined {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp) : undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.brand.domain;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/lap-mang-fpt`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/fpt-can-tho`,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/fpt-soc-trang`,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/fpt-hau-giang`,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/wifi-6`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/combo-ngoai-hang-anh`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/truyen-hinh-fpt`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/camera-fpt`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/bang-gia`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/khuyen-mai`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/quy-trinh-lap-dat`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/hoi-dap`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/tin-tuc`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/chinh-sach-bao-mat`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/dieu-khoan`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  try {
    const articles = getAllArticles(false).filter(
      (a) => a.published && !REDIRECTED_ARTICLE_SLUGS.has(a.slug)
    );
    const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
      url: `${baseUrl}/tin-tuc/${a.slug}`,
      lastModified: validModifiedDate(a.updatedAt || a.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
    return [...staticRoutes, ...articleRoutes];
  } catch {
    return staticRoutes;
  }
}
