import Link from "next/link";
import { ChevronRight } from "lucide-react";

const devices = [
  {
    id: "modem-wifi-6",
    title: "Modem Wi-Fi 6",
    desc: "Kết nối hai băng tần cho gia đình.",
    img: "/images/products/plan-cards/modem-hd.webp",
    alt: "Modem FPT Wi-Fi 6",
    width: 760,
    height: 738,
    href: "/wifi-6",
  },
  {
    id: "fpt-play-box",
    title: "FPT Play Box",
    desc: "Xem FPT Play trên TV qua thiết bị rời.",
    img: "/images/opt/products/fpt-play-box-remote-320.webp",
    alt: "FPT Play Box và điều khiển",
    width: 540,
    height: 450,
    href: "/truyen-hinh-fpt",
  },
  {
    id: "camera-fpt-ai",
    title: "Camera FPT AI",
    desc: "Quan sát ngôi nhà từ điện thoại.",
    img: "/images/products/plan-cards/camera-hd.webp",
    alt: "Camera FPT AI",
    width: 316,
    height: 495,
    href: "/camera-fpt",
  },
];

export default function EquipmentSection() {
  return (
    <section
      id="thiet-bi-fpt"
      className="border-b border-[#D6DFE8] bg-[#F5F8FC] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        <h2 className="mb-5 text-[24px] font-extrabold tracking-tight text-[#063865] sm:mb-6 sm:text-[28px]">
          Thiết bị FPT
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {devices.map((item) => (
            <article
              key={item.id}
              className="group flex items-center gap-4 rounded-[18px] border border-[#E4EAF2] bg-white p-5 shadow-[0_10px_30px_-12px_rgba(18,38,63,0.1)] transition-[transform,box-shadow,border-color] duration-300 sm:gap-5 sm:p-6 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:border-[#D0DBE9] [@media(hover:hover)]:hover:shadow-[0_18px_38px_-14px_rgba(18,38,63,0.18)]"
            >
              <div className="flex h-[96px] w-[96px] shrink-0 items-center justify-center rounded-[14px] border border-[#D9E6F7] bg-gradient-to-br from-[#F5F9FF] to-[#E4EEFB] p-2.5 transition-transform duration-300 sm:h-[112px] sm:w-[112px] [@media(hover:hover)]:group-hover:-translate-y-0.5">
                <img
                  src={item.img}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.14)] ${
                    item.id === "fpt-play-box" ? "mix-blend-multiply" : ""
                  }`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[17px] font-bold leading-snug text-[#0F1E33]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[14px] leading-relaxed text-[#5F6F85]">
                  {item.desc}
                </p>
                <Link
                  href={item.href}
                  aria-label={`Xem chi tiết ${item.title}`}
                  className="mt-2 inline-flex min-h-[40px] items-center gap-1 text-[14px] font-semibold text-[#0068B5] transition-colors hover:text-[#063865] hover:underline underline-offset-4"
                >
                  <span>Xem chi tiết</span>
                  <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
