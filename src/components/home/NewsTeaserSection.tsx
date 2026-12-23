import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NewsTeaserSection() {
  return (
    <section
      id="tin-tuc-tu-van"
      className="border-b border-[#D6DFE8] bg-[#F7F8FA] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[24px] font-extrabold tracking-tight text-[#063865] sm:text-[28px]">
            Tin tức &amp; tư vấn
          </h2>
          <Link
            href="/tin-tuc"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-[14.5px] font-semibold text-[#0068B5] transition-colors hover:text-[#063865] hover:underline underline-offset-4"
          >
            <span>Xem tất cả bài viết</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <article className="overflow-hidden rounded-[8px] border border-[#D6DFE8] bg-white">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#F7F8FA]">
              <picture>
                <source
                  type="image/avif"
                  srcSet="/images/lifestyle/football-home-480.avif 480w, /images/lifestyle/football-home-800.avif 800w"
                  sizes="(max-width: 767px) 100vw, 580px"
                />
                <source
                  type="image/webp"
                  srcSet="/images/lifestyle/football-home-480.webp 480w, /images/lifestyle/football-home-800.webp 800w"
                  sizes="(max-width: 767px) 100vw, 580px"
                />
                <img
                  src="/images/lifestyle/football-home-480.webp"
                  alt="Gia đình và bạn bè xem bóng đá tại nhà"
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </picture>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-[13px] font-semibold text-[#0068B5]">
                Kinh nghiệm chọn gói
              </p>
              <h3 className="mt-1.5 text-[18px] font-bold leading-snug text-[#0F172A]">
                Chọn Internet SKY 195K hay Combo GIGA 220K?
              </h3>
              <Link
                href="/tin-tuc/so-sanh-goi-sky-fpt-195k-va-combo-ngoai-hang-anh-220k"
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[14.5px] font-semibold text-[#0068B5] hover:text-[#063865] hover:underline underline-offset-4"
              >
                <span>Đọc bài viết</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </article>

          <div className="flex flex-col justify-between gap-4">
            <Link
              href="/tin-tuc/bang-gia-lap-mang-fpt-can-tho-khuyen-mai-moi-nhat"
              className="flex flex-1 items-center gap-4 rounded-[8px] border border-[#D6DFE8] bg-white p-4 transition-colors hover:border-[#0068B5] sm:p-5"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-[#0068B5]">Bảng giá khu vực</p>
                <h3 className="mt-1 text-[16px] font-bold leading-snug text-[#0F172A] sm:text-[17px]">
                  Bảng giá lắp mạng FPT Cần Thơ &amp; ưu đãi mới nhất
                </h3>
                <p className="mt-1.5 line-clamp-2 text-[13.5px] text-[#475569]">
                  Cập nhật gói cước Wi-Fi 6 đã gồm VAT, quy trình khảo sát tận nơi và lắp đặt 24 giờ.
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0068B5]">
                  Đọc chi tiết <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </span>
              </div>
              <picture className="hidden h-[84px] w-[108px] shrink-0 overflow-hidden rounded-[6px] bg-[#F7F8FA] sm:block">
                <source type="image/avif" srcSet="/images/lifestyle/cantho-home-480.avif" />
                <img
                  src="/images/lifestyle/cantho-home-480.webp"
                  alt=""
                  width={108}
                  height={84}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </picture>
            </Link>

            <Link
              href="/tin-tuc/lich-thi-dau-ngoai-hang-anh-vong-12-truc-tiep-fpt-play"
              className="flex flex-1 items-center gap-4 rounded-[8px] border border-[#D6DFE8] bg-white p-4 transition-colors hover:border-[#0068B5] sm:p-5"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-[#0068B5]">Truyền hình FPT Play</p>
                <h3 className="mt-1 text-[16px] font-bold leading-snug text-[#0F172A] sm:text-[17px]">
                  Xem Ngoại hạng Anh bản quyền trên Smart TV &amp; FPT Play
                </h3>
                <p className="mt-1.5 line-clamp-2 text-[13.5px] text-[#475569]">
                  Hướng dẫn đăng nhập xem trực tiếp trên TV tương thích không cần mua thêm Box.
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0068B5]">
                  Đọc chi tiết <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </span>
              </div>
              <picture className="hidden h-[84px] w-[108px] shrink-0 overflow-hidden rounded-[6px] bg-[#F7F8FA] sm:block">
                <source type="image/avif" srcSet="/images/lifestyle/family-tv-480.avif" />
                <img
                  src="/images/lifestyle/family-tv-480.webp"
                  alt=""
                  width={108}
                  height={84}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </picture>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
