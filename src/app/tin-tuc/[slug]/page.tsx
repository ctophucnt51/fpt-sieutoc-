import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import BreadcrumbTrail from "@/components/layout/BreadcrumbTrail";
import { getArticleBySlug, getAllArticles } from "@/lib/articleStorage";
import OptPicture from "@/components/ui/OptPicture";
import { siteConfig } from "@/config/siteConfig";
import CoverageCheckForm from "@/components/forms/CoverageCheckForm";
import {
  Calendar,
  Clock,
  Eye,
  Phone,
} from "lucide-react";

export function generateStaticParams() {
  const articles = getAllArticles(false);
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export const dynamicParams = true;
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const article = getArticleBySlug(params.slug);
  if (!article?.published) {
    return {
      title: "Không tìm thấy bài viết",
      robots: { index: false },
    };
  }

  // Strip any trailing brand suffix so root layout.tsx template applies it exactly once.
  const brandEscaped = siteConfig.brand.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const cleanTitle = article.title
    .replace(new RegExp(`(?:\\s*[|\\-–—]\\s*${brandEscaped})+\\s*$`, "i"), "")
    .trim();

  return {
    title: cleanTitle || article.title,
    description: article.excerpt,
    alternates: {
      canonical: `/tin-tuc/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      images: [article.thumbnail || "/images/banners/combo-epl-official.jpg"],
      type: "article",
    },
  };
}

export default function ArticleDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const article = getArticleBySlug(params.slug, process.env.NEXT_PHASE !== "phase-production-build");

  if (!article || !article.published) {
    notFound();
  }

  const allArticles = getAllArticles(false);
  const topic = (title: string) => /camera|giám sát/i.test(title) ? "camera" :
    /ngoại hạng|bóng đá|truyền hình|fpt play|premier league/i.test(title) ? "tv" : "internet";
  const subject = topic(article.title);
  const lowerTitle = article.title.toLowerCase();
  const isSocTrang = /sóc trăng|soc trang|vĩnh châu|ngã năm|kế sách|trần đề|long phú/.test(lowerTitle);
  const isHauGiang = /hậu giang|hau giang|vị thanh|ngã bảy|long mỹ|phụng hiệp|châu thành a/.test(lowerTitle);
  const isCanTho = /cần thơ|can tho|ninh kiều|cái răng|bình thủy|ô môn|thốt nốt|phong điền|cờ đỏ|thới lai/.test(lowerTitle);
  const isEpl = /ngoại hạng|premier league|bóng đá/.test(lowerTitle);
  const isTvOnly = /truyền hình|fpt play/.test(lowerTitle) && !isEpl;

  const suggestion: [string, string] = isSocTrang
    ? ["/fpt-soc-trang", "Xem thông tin lắp mạng FPT khu vực Sóc Trăng"]
    : isHauGiang
    ? ["/fpt-hau-giang", "Xem thông tin lắp mạng FPT khu vực Hậu Giang"]
    : isCanTho && subject === "internet"
    ? ["/fpt-can-tho", "Xem thông tin lắp mạng FPT khu vực Cần Thơ"]
    : subject === "camera"
    ? ["/camera-fpt", "So sánh camera trong nhà và ngoài trời"]
    : isTvOnly
    ? ["/truyen-hinh-fpt", "Xem chi tiết dịch vụ Truyền hình FPT Play"]
    : subject === "tv"
    ? ["/combo-ngoai-hang-anh", "Xem gói Internet kèm FPT Play và Ngoại hạng Anh"]
    : ["/lap-mang-fpt", "Xem hướng dẫn chọn gói Internet Wi-Fi 6 cho gia đình"];
  const relatedArticles = allArticles
    .filter((a) => a.id !== article.id && topic(a.title) === subject)
    .sort((a,b) => Number(b.category === article.category) - Number(a.category === article.category))
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt,
    image: [
      article.thumbnail?.startsWith("http")
        ? article.thumbnail
        : `${siteConfig.brand.domain}${article.thumbnail || "/images/banners/combo-epl-official.jpg"}`,
    ],
    datePublished: article.createdAt,
    dateModified: article.updatedAt || article.createdAt,
    author: {
      "@type": "Organization",
      name: article.author || siteConfig.brand.name,
      url: siteConfig.brand.domain,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.brand.name,
      logo: {
        "@type": "ImageObject",
        url: `${siteConfig.brand.domain}/images/logo-gofpt-square.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteConfig.brand.domain}/tin-tuc/${article.slug}`,
    },
  };

  return (
    <div className="bg-[#F7F8FA] min-h-screen pb-8 sm:pb-14">
      {/* Google Article Structured Data (JSON-LD) for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BreadcrumbTrail items={[
        { label: "Tin tức & Cẩm nang", href: "/tin-tuc" },
        { label: article.title },
      ]} />
      <div className="max-w-[1200px] mx-auto px-4 pt-6 sm:pt-8 min-[1240px]:px-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-start">
          {/* Main Article Content (8 cols) - Concept A */}
          <article className="lg:col-span-8 bg-white rounded-[8px] border border-[#D6DFE8] p-4 sm:p-8 space-y-5">
            {/* Header info */}
            <div className="space-y-3 border-b border-slate-100 pb-6">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  {article.categoryName}
                </span>
                <span className="text-xs text-slate-600">•</span>
                <span className="flex items-center gap-1 text-xs text-slate-600">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(article.createdAt).toLocaleDateString("vi-VN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </span>
                <span className="text-xs text-slate-600">•</span>
                <span className="flex items-center gap-1 text-xs text-slate-600">
                  <Clock className="w-3.5 h-3.5" />
                  {article.readTimeMinutes} phút đọc
                </span>
                <span className="text-xs text-slate-600">•</span>
                <span className="flex items-center gap-1 text-xs text-slate-600">
                  <Eye className="w-3.5 h-3.5" />
                  {article.views} lượt xem
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-snug sm:leading-tight">
                {article.title}
              </h1>

              <div className="text-xs text-slate-600 font-medium">
                Tác giả: <strong className="text-slate-800">{article.author}</strong>
              </div>
            </div>

            {/* Featured Image */}
            {article.thumbnail && (
              <div className="rounded-[8px] overflow-hidden border border-[#D6DFE8] bg-[#F7F8FA] flex items-center justify-center">
                <OptPicture
                  src={article.thumbnail}
                  alt={article.title}
                  width={800}
                  height={450}
                  sizes="(max-width: 1023px) 100vw, 760px"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className={
                    article.thumbnail.includes("/products/") ||
                    article.thumbnail.includes("vvip") ||
                    article.thumbnail.includes("vong-12")
                      ? "w-auto max-w-full max-h-[340px] object-contain p-4"
                      : "w-full h-auto max-h-[420px] object-contain"
                  }
                />
              </div>
            )}

            {/* Excerpt Summary Callout */}
            {article.excerpt && (
              <div className="p-4 sm:p-5 rounded-[6px] bg-[#FFF5ED] border-l-4 border-[#D04400] text-xs sm:text-sm text-[#334155] leading-relaxed font-medium">
                {article.excerpt}
              </div>
            )}

            {/* Rendered HTML Body with Clean Editorial Typography */}
            <div
              className="prose prose-slate max-w-none text-slate-700 text-base leading-[1.8]
                prose-headings:tracking-tight
                prose-h2:text-lg sm:prose-h2:text-xl prose-h2:font-black prose-h2:text-fpt-dark prose-h2:pt-6 prose-h2:pb-2 prose-h2:border-b prose-h2:border-slate-200 prose-h2:mt-6 prose-h2:mb-3
                prose-h3:text-base sm:prose-h3:text-lg prose-h3:font-bold prose-h3:text-slate-900 prose-h3:mt-5 prose-h3:mb-2
                prose-p:leading-relaxed prose-p:text-slate-700 prose-p:my-3
                prose-ul:my-3 prose-li:text-slate-700 prose-li:my-1
                prose-strong:text-slate-900 prose-strong:font-bold
                prose-a:text-fpt-dark prose-a:font-semibold hover:prose-a:underline"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {/* Direct Consultation Box in Article Body - Clean / Minimal */}
            <div className="mt-8 p-5 rounded-[8px] bg-[#F7F8FA] border border-[#D6DFE8] text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                  <Link href={suggestion[0]} className="text-fpt-dark underline">{suggestion[1]}</Link>
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  Kiểm tra giá và ưu đãi theo địa chỉ lắp đặt.
                </p>
              </div>
              <a
                href={siteConfig.contact.hotlineTel}
                className="px-4 py-2.5 rounded-xl fpt-primary-action font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5 fill-current" />
                <span>Gọi {siteConfig.contact.hotlineDisplay}</span>
              </a>
            </div>
          </article>

          {/* Sticky Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Embedded Lead Form in Sidebar */}
            <div className="bg-white rounded-[8px] border border-[#D6DFE8] p-5">
              <h3 className="font-black text-slate-900 text-sm mb-2 text-center">
                Đăng Ký Khảo Sát Tuyến Cáp 0đ
              </h3>
              <p className="text-[11px] text-slate-600 mb-4 text-center">
                Chuyên viên FPT sẽ liên hệ tư vấn vị trí lắp đặt và cổng quang gần nhất
              </p>
              <CoverageCheckForm
                id="news-lead-form"
                layout="compact"
                defaultPackage={subject === "camera" ? "Combo Camera" : subject === "tv" ? "Combo GIGA" : "SKY"}
                formLocation="news-sidebar-form"
              />
            </div>

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <div className="bg-white rounded-[8px] border border-[#D6DFE8] p-5 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-900 block border-b border-slate-100 pb-2">
                  Bài Viết Liên Quan
                </span>
                <div className="divide-y divide-slate-100">
                  {relatedArticles.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/tin-tuc/${rel.slug}`}
                      className="py-3 block group hover:text-fpt-dark transition-colors"
                    >
                      <h5 className="font-bold text-xs text-slate-800 group-hover:text-fpt-dark line-clamp-2 leading-snug">
                        {rel.title}
                      </h5>
                      <span className="text-[10px] text-slate-600 mt-1 block">
                        {new Date(rel.createdAt).toLocaleDateString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
