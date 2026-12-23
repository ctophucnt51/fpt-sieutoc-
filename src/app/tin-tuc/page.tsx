import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import Link from "next/link";
import { getAllArticles } from "@/lib/articleStorage";
import { siteConfig } from "@/config/siteConfig";
import OptPicture from "@/components/ui/OptPicture";
import { Clock, Eye, Calendar, ArrowRight, BookOpen, Phone } from "lucide-react";

export function generateMetadata(): Metadata {
  return publicMetadata("/tin-tuc");
}

export default function TinTucPage({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const currentCategory = searchParams.category || "all";
  const allArticles = getAllArticles(false);

  const filteredArticles =
    currentCategory === "all"
      ? allArticles
      : allArticles.filter((a) => a.category === currentCategory);

  const featuredArticle = allArticles.find((a) => a.featured) || allArticles[0];

  const categories = [
    { id: "all", name: "Tất cả" },
    { id: "khuyen-mai", name: "Khuyến Mãi" },
    { id: "huong-dan", name: "Hướng dẫn" },
    { id: "tin-tuc", name: "Tin tức" },
    { id: "goi-cuoc", name: "Gói cước" },
  ];

  return (
    <div className="bg-[#F7F8FA] min-h-screen py-6 sm:py-8 lg:py-10">
      <div className="max-w-[1200px] mx-auto px-4 min-[1240px]:px-0">
        {/* Section Header */}
        <div className="max-w-3xl mb-6 sm:mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#063865] sm:text-4xl">Tin tức &amp; cẩm nang FPT</h1>
        </div>

        {/* Category Filter Pills - Concept A Square */}
        <div className="grid grid-cols-6 items-center gap-1.5 mb-6 sm:flex sm:gap-2 sm:mb-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={cat.id === "all" ? "/tin-tuc" : `/tin-tuc?category=${cat.id}`}
              className={`col-span-2 inline-flex min-h-11 items-center justify-center px-1 rounded-[6px] text-xs font-bold whitespace-nowrap transition-colors [&:nth-child(n+4)]:col-span-3 sm:px-3 ${
                currentCategory === cat.id
                  ? "bg-[#063865] text-white"
                  : "bg-white text-[#334155] border border-[#D6DFE8] hover:border-[#0068B5] hover:text-[#063865]"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Featured Top Article (If on 'all' tab) */}
        {currentCategory === "all" && featuredArticle && (
          <div className="mb-8 rounded-[8px] bg-white border border-[#D6DFE8] overflow-hidden hover:border-[#0068B5] transition-colors group">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 overflow-hidden relative aspect-video self-center bg-gradient-to-br from-fpt-light via-slate-50 to-slate-100 flex items-center justify-center">
                <OptPicture
                  src={featuredArticle.thumbnail}
                  alt={featuredArticle.title}
                  width={800}
                  height={450}
                  sizes="(max-width: 1023px) 100vw, 680px"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-contain"
                />

              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[10px]">
                      Nổi bật · {featuredArticle.categoryName}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-slate-600">
                      <Clock className="w-3 h-3" />
                      {featuredArticle.readTimeMinutes} phút đọc
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug group-hover:text-fpt-dark transition-colors">
                    <Link href={`/tin-tuc/${featuredArticle.slug}`}>
                      {featuredArticle.title}
                    </Link>
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed font-normal">
                    {featuredArticle.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-600 font-normal">
                    {featuredArticle.author}
                  </span>
                  <Link
                    href={`/tin-tuc/${featuredArticle.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-fpt-dark transition-colors"
                  >
                    <span>Đọc tiếp</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Article Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.filter(item => currentCategory !== "all" || item.id !== featuredArticle?.id).map((article) => (
            <div
              key={article.id}
              className="bg-white rounded-[8px] border border-[#D6DFE8] hover:border-[#0068B5] transition-colors overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative overflow-hidden aspect-video bg-gradient-to-br from-fpt-light via-slate-50 to-slate-100 flex items-center justify-center">
                  <OptPicture
                    src={article.thumbnail}
                    alt={article.title}
                    width={800}
                    height={450}
                    sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 380px"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />

                </div>

                <div className="p-5 space-y-2">
                  <span className="text-xs font-semibold text-fpt-dark">{article.categoryName}</span>
                  <div className="flex items-center gap-3 text-[11px] text-slate-600">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(article.createdAt).toLocaleDateString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {article.readTimeMinutes} phút đọc
                    </span>
                  </div>

                  <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-fpt-dark transition-colors line-clamp-2 leading-snug">
                    <Link href={`/tin-tuc/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-normal">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-600 font-normal truncate max-w-[60%]">
                  {article.author}
                </span>
                <Link
                  href={`/tin-tuc/${article.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-fpt-dark transition-colors"
                >
                  <span>Chi tiết</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Fast Consultation Banner - Concept A */}
        <div className="mt-12 p-6 sm:p-8 rounded-[8px] bg-white text-[#0F172A] text-center sm:text-left flex flex-col lg:flex-row items-center justify-between gap-6 border border-[#D6DFE8]">
          <div className="space-y-2">
            <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900">
              Cần Tư Vấn Khảo Sát Tuyến Cáp Nhanh Chóng?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 font-normal">
              Đội ngũ chuyên viên hỗ trợ kiểm tra cổng quang tại nhà 0đ, báo giá minh bạch đã gồm 10% VAT.
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-xs font-semibold">
              <Link href="/fpt-can-tho" className="text-fpt-dark hover:underline">
                FPT Cần Thơ
              </Link>
              <span className="text-slate-300">•</span>
              <Link href="/fpt-soc-trang" className="text-fpt-dark hover:underline">
                FPT Sóc Trăng
              </Link>
              <span className="text-slate-300">•</span>
              <Link href="/fpt-hau-giang" className="text-fpt-dark hover:underline">
                FPT Hậu Giang
              </Link>
              <span className="text-slate-300">•</span>
              <Link href="/bang-gia" className="text-slate-700 hover:underline">
                Bảng Giá Cước
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={siteConfig.contact.hotlineTel}
              className="inline-flex min-h-[44px] px-5 rounded-[6px] bg-[#D04400] hover:bg-[#B93800] text-white font-semibold text-xs transition-colors items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 fill-current" />
              <span>Gọi {siteConfig.contact.hotlineDisplay}</span>
            </a>
            <Link
              href="/#lead-form"
              className="inline-flex min-h-[44px] items-center px-5 rounded-[6px] border border-[#78869B] bg-white hover:bg-[#EEF6FF] text-[#063865] font-semibold text-xs transition-colors whitespace-nowrap"
            >
              Đăng Ký Khảo Sát 0đ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
