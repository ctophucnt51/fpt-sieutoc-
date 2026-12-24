import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface LifestyleItem {
  id: string;
  title: string;
  caption: string;
  alt: string;
  href: string;
  avif: string;
  webp: string;
  fallback: string;
  sizes: string;
}

const ITEMS: Record<string, LifestyleItem> = {
  familyTv: {
    id: "family-tv",
    title: "Giải trí gia đình",
    caption: "Gần 170 kênh & phim HD mượt mà trên Smart TV.",
    alt: "Gia đình Việt Nam thư giãn xem TV trong phòng khách sáng thoáng",
    href: "/truyen-hinh-fpt",
    avif: "/images/lifestyle/family-tv-480.avif 480w, /images/lifestyle/family-tv-800.avif 800w",
    webp: "/images/lifestyle/family-tv-480.webp 480w, /images/lifestyle/family-tv-800.webp 800w",
    fallback: "/images/lifestyle/family-tv-480.webp",
    sizes: "(max-width: 639px) 50vw, 300px",
  },
  footballHome: {
    id: "football-home",
    title: "Xem bóng đá tại nhà",
    caption: "Combo Ngoại hạng Anh sắc nét, không giật lag giờ cao điểm.",
    alt: "Gia đình và bạn bè cổ vũ bóng đá trên TV tại nhà",
    href: "/combo-ngoai-hang-anh",
    avif: "/images/lifestyle/football-home-480.avif 480w, /images/lifestyle/football-home-800.avif 800w",
    webp: "/images/lifestyle/football-home-480.webp 480w, /images/lifestyle/football-home-800.webp 800w",
    fallback: "/images/lifestyle/football-home-480.webp",
    sizes: "(max-width: 639px) 100vw, 560px",
  },
  onlineStudy: {
    id: "online-study",
    title: "Học tập trực tuyến",
    caption: "Đường truyền ổn định cho lớp học online & bài tập video.",
    alt: "Học sinh Việt Nam học trực tuyến trên laptop bên cửa sổ",
    href: "/wifi-6",
    avif: "/images/lifestyle/online-study-480.avif 480w, /images/lifestyle/online-study-800.avif 800w",
    webp: "/images/lifestyle/online-study-480.webp 480w, /images/lifestyle/online-study-800.webp 800w",
    fallback: "/images/lifestyle/online-study-480.webp",
    sizes: "(max-width: 639px) 50vw, 300px",
  },
  wfh: {
    id: "wfh",
    title: "Làm việc tại nhà",
    caption: "Họp video rõ nét, gửi nhận tệp lớn nhanh chóng.",
    alt: "Nhân viên văn phòng họp trực tuyến tại nhà trên laptop",
    href: "/wifi-6",
    avif: "/images/lifestyle/wfh-480.avif 480w, /images/lifestyle/wfh-800.avif 800w",
    webp: "/images/lifestyle/wfh-480.webp 480w, /images/lifestyle/wfh-800.webp 800w",
    fallback: "/images/lifestyle/wfh-480.webp",
    sizes: "(max-width: 639px) 50vw, 300px",
  },
  gaming: {
    id: "gaming",
    title: "Gaming ping thấp",
    caption: "Độ trễ thấp dưới 10ms với chuẩn Wi-Fi 6.",
    alt: "Người trẻ Việt Nam chơi game thoải mái trên bàn máy tính tại nhà",
    href: "/bang-gia",
    avif: "/images/lifestyle/gaming-480.avif 480w, /images/lifestyle/gaming-800.avif 800w",
    webp: "/images/lifestyle/gaming-480.webp 480w, /images/lifestyle/gaming-800.webp 800w",
    fallback: "/images/lifestyle/gaming-480.webp",
    sizes: "(max-width: 639px) 50vw, 300px",
  },
  wifiCoverage: {
    id: "wifi-coverage",
    title: "Phủ sóng nhà nhiều tầng",
    caption: "Mở rộng bằng Mesh Wi-Fi cho phòng xa modem.",
    alt: "Ngôi nhà phố hai tầng Việt Nam sáng thoáng kết nối Wi-Fi xuyên tầng",
    href: "/wifi-6",
    avif: "/images/lifestyle/wifi-coverage-480.avif 480w, /images/lifestyle/wifi-coverage-800.avif 800w",
    webp: "/images/lifestyle/wifi-coverage-480.webp 480w, /images/lifestyle/wifi-coverage-800.webp 800w",
    fallback: "/images/lifestyle/wifi-coverage-480.webp",
    sizes: "(max-width: 639px) 100vw, 560px",
  },
  homeSecurity: {
    id: "home-security",
    title: "An tâm gia đình",
    caption: "SKY 195K & Combo GIGA 220K tặng 1 Camera AI (Play 4/IQ 4S), không cần trả trước.",
    alt: "Phụ huynh yên tâm theo dõi nhà cửa qua điện thoại khi con chơi an toàn",
    href: "/camera-fpt",
    avif: "/images/lifestyle/home-security-480.avif 480w, /images/lifestyle/home-security-800.avif 800w",
    webp: "/images/lifestyle/home-security-480.webp 480w, /images/lifestyle/home-security-800.webp 800w",
    fallback: "/images/lifestyle/home-security-480.webp",
    sizes: "(max-width: 639px) 50vw, 300px",
  },
  canthoHome: {
    id: "cantho-home",
    title: "Không gian sống Miền Tây",
    caption: "Hỗ trợ khảo sát & lắp đặt nhanh trong 24 giờ.",
    alt: "Cặp đôi Việt Nam sử dụng máy tính bảng trong ngôi nhà nhiều cây xanh",
    href: "/fpt-can-tho",
    avif: "/images/lifestyle/cantho-home-480.avif 480w, /images/lifestyle/cantho-home-960.avif 960w",
    webp: "/images/lifestyle/cantho-home-480.webp 480w, /images/lifestyle/cantho-home-960.webp 960w",
    fallback: "/images/lifestyle/cantho-home-480.webp",
    sizes: "(max-width: 639px) 100vw, 560px",
  },
};

export type LifestyleVariant = "home" | "wifi" | "entertainment" | "local";

const VARIANT_CONFIG: Record<
  LifestyleVariant,
  { heading: string; sub: string; cols: string; keys: (keyof typeof ITEMS)[] }
> = {
  home: {
    heading: "Kết nối mượt mà cho mọi nhu cầu gia đình",
    sub: "Một đường truyền cáp quang ổn định đáp ứng học tập, giải trí, làm việc và an ninh tại nhà.",
    cols: "grid-cols-2 lg:grid-cols-4",
    keys: ["familyTv", "onlineStudy", "gaming", "homeSecurity"],
  },
  wifi: {
    heading: "Trải nghiệm thực tế với Wi-Fi 6 FPT",
    sub: "Tối ưu cho nhà phố nhiều tầng, phòng làm việc và thiết bị kết nối đồng thời.",
    cols: "grid-cols-2 lg:grid-cols-4",
    keys: ["wifiCoverage", "wfh", "onlineStudy", "gaming"],
  },
  entertainment: {
    heading: "Không khí giải trí ngay tại phòng khách",
    sub: "Thưởng thức bóng đá và truyền hình trực tiếp trên Smart TV không cần đầu thu Box.",
    cols: "grid-cols-1 sm:grid-cols-2",
    keys: ["footballHome", "familyTv"],
  },
  local: {
    heading: "Đồng hành cùng hộ gia đình địa phương",
    sub: "Tư vấn minh bạch, khảo sát 0đ và hỗ trợ phủ sóng ổn định cho nhà phố lẫn nhà vườn.",
    cols: "grid-cols-1 sm:grid-cols-2",
    keys: ["canthoHome", "wifiCoverage"],
  },
};

export default function LifestyleStrip({
  variant = "home",
}: {
  variant?: LifestyleVariant;
}) {
  const cfg = VARIANT_CONFIG[variant];
  const list = cfg.keys.map((k) => ITEMS[k]);

  return (
    <section
      aria-label={cfg.heading}
      className="border-b border-[#D6DFE8] bg-white py-8 sm:py-10"
    >
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-5">
          <div className="max-w-2xl">
            <h2 className="text-[20px] font-extrabold tracking-tight text-[#063865] sm:text-[26px]">
              {cfg.heading}
            </h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-[#475569] sm:text-[14.5px]">
              {cfg.sub}
            </p>
          </div>
          <Link
            href="/bang-gia"
            className="inline-flex min-h-[40px] items-center gap-1 text-[13.5px] font-semibold text-[#0068B5] hover:text-[#063865] hover:underline underline-offset-4"
          >
            <span>Xem gói phù hợp</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </Link>
        </div>

        <div className={`grid gap-3 sm:gap-4 ${cfg.cols}`}>
          {list.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group overflow-hidden rounded-[6px] border border-[#D6DFE8] bg-white transition-colors hover:border-[#0068B5]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F7F8FA]">
                <picture>
                  <source type="image/avif" srcSet={item.avif} sizes={item.sizes} />
                  <source type="image/webp" srcSet={item.webp} sizes={item.sizes} />
                  <img
                    src={item.fallback}
                    alt={item.alt}
                    width={480}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </picture>
              </div>
              <div className="p-3 sm:p-3.5">
                <h3 className="text-[14px] font-bold leading-snug text-[#0F172A] group-hover:text-[#063865] sm:text-[15px]">
                  {item.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#475569] sm:text-[13px]">
                  {item.caption}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
