import Link from "next/link";
import { ChevronRight } from "lucide-react";

const devices = [
  {
    id: "modem-wifi-6",
    title: "Modem Wi-Fi 6",
    desc: "Kết nối hai băng tần cho gia đình.",
    img: "/images/opt/products/modem-fpt-wifi6-real-320.webp",
    alt: "Modem FPT Wi-Fi 6",
    width: 399,
    height: 408,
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
    img: "/images/products/camera-ai-clean.png",
    alt: "Camera FPT AI",
    width: 103,
    height: 160,
    href: "/camera-fpt",
  },
];

export default function EquipmentSection() {
  return (
    <section
      id="thiet-bi-fpt"
      className="border-b border-[#D6DFE8] bg-[#F7F8FA] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        <h2 className="mb-5 text-[24px] font-extrabold tracking-tight text-[#063865] sm:mb-6 sm:text-[28px]">
          Thiết bị FPT
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {devices.map((item) => (
            <article
              key={item.id}
              className="flex items-center gap-4 rounded-[8px] border border-[#D6DFE8] bg-white p-5 sm:gap-5 sm:p-6"
            >
              <div className="flex h-[96px] w-[96px] shrink-0 items-center justify-center rounded-[6px] border border-[var(--product-border-device)] bg-[var(--product-bg-device)] p-2 sm:h-[112px] sm:w-[112px]">
                <img
                  src={item.img}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-contain ${
                    item.id === "fpt-play-box" ? "mix-blend-multiply" : ""
                  }`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[17px] font-bold leading-snug text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[14px] leading-relaxed text-[#475569]">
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
