import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Gamepad2,
  HelpCircle,
  Home,
  MapPin,
  ShieldCheck,
  Store,
  Tv,
  Users,
} from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

const usageRows = [
  {
    profile: "Phòng trọ, sinh viên hoặc 2–4 người",
    needs: "Học online, xem phim Full HD, gọi video và làm việc văn phòng hằng ngày.",
    suggested: "Gói Internet SKY (đến 1 Gbps tải xuống)",
    price: "Từ 195.000đ/tháng (đã gồm 10% VAT)",
    accent: "orange" as const,
    icon: Users,
  },
  {
    profile: "Gia đình 4–8 thiết bị cùng kết nối",
    needs: "Xem Smart TV, họp trực tuyến song song và dùng Wi-Fi ổn định nhiều phòng.",
    suggested: "Gói SKY hoặc Combo GIGA kèm FPT Play",
    price: "195.000đ – 220.000đ/tháng (đã gồm 10% VAT)",
    accent: "blue" as const,
    icon: Tv,
  },
  {
    profile: "Game thủ, livestream và làm việc nặng",
    needs: "Ưu tiên đường truyền tối ưu độ trễ, tải lên dữ liệu lớn và họp HD liên tục.",
    suggested: "Gói F-GAME (Ultra Fast) hoặc META đối xứng",
    price: "235.000đ – 350.000đ/tháng (đã gồm 10% VAT)",
    accent: "orange" as const,
    icon: Gamepad2,
  },
  {
    profile: "Nhà có nhu cầu an ninh cửa cổng",
    needs: "Cần Internet kết hợp quan sát Camera FPT AI lưu trữ Cloud.",
    suggested: "Gói SKY (195K) hoặc Combo GIGA (220K)",
    price: "Tặng 1 Camera AI (Play 4/IQ 4S), không yêu cầu trả trước, miễn phí lắp & Cloud 7 ngày",
    accent: "blue" as const,
    icon: ShieldCheck,
  },
];

const homeTypeAdvice = [
  {
    title: "Căn hộ chung cư hoặc nhà cấp 4",
    detail: "Đặt Modem Wi-Fi 6 ở vị trí trung tâm, thông thoáng và tránh đặt sát tủ kim loại để tín hiệu phủ đều các phòng.",
    icon: Building2,
  },
  {
    title: "Nhà phố 2–3 tầng",
    detail: "Nên ưu tiên bố trí Modem ở tầng giữa hoặc cân nhắc bổ sung thiết bị Mesh Wi-Fi nếu tường bê tông dày làm suy hao sóng 5 GHz.",
    icon: Home,
  },
  {
    title: "Nhà sâu, nhiều vách ngăn hoặc quán nhỏ",
    detail: "Khảo sát tuyến dây LAN và vị trí điểm phát trước khi thi công giúp giữ tốc độ ổn định cho cả khu vực phía sau.",
    icon: Store,
  },
];

const registrationChecklist = [
  "Chuẩn bị ảnh chụp CCCD (cá nhân/hộ gia đình) hoặc giấy phép kinh doanh (cơ sở/doanh nghiệp).",
  "Xác nhận địa chỉ cụ thể (số nhà, hẻm/tuyến đường, phường/xã) để kiểm tra cổng cáp quang trống.",
  "Đối chiếu hình thức thanh toán (từng tháng hay trả trước theo kỳ) và phí hòa mạng hiện hành theo chính sách từng khu vực.",
  "Sau khi lắp đặt, thiết bị và đường truyền được bảo hành, chăm sóc trực tiếp bởi nhà mạng FPT Telecom qua tổng đài 1900 6600 hoặc ứng dụng Hi FPT.",
];

const lapMangFaqs = [
  {
    q: "Lắp mạng FPT khác gì khi xem trên trang chủ so với trang dịch vụ này?",
    a: "Trang này tập trung hướng dẫn chi tiết cách chọn gói theo số người dùng, loại nhà ở, chi phí cần xác nhận và liên kết tới từng khu vực lắp đặt cụ thể.",
  },
  {
    q: "Tôi có thể giữ nguyên giá cước hiển thị khi đăng ký ở địa chỉ ngoại thành không?",
    a: "Giá cước trên website là mức tham khảo đã bao gồm 10% VAT. Mức giá cuối cùng và ưu đãi đi kèm sẽ được tư vấn viên xác nhận rõ theo đúng khu vực và hạ tầng tại địa chỉ lắp đặt.",
  },
  {
    q: "Khi nào cần bổ sung thêm bộ mở rộng Mesh Wi-Fi?",
    a: "Nếu nhà có nhiều tầng, nhiều tường bê tông dày hoặc có góc khuất sóng xa vị trí đặt Modem chính, bạn nên trao đổi ngay lúc khảo sát để được tư vấn bố trí phù hợp.",
  },
];

export default function LapMangGuideSection() {
  const skyPrice = siteConfig.packages.internet.find((p) => p.id === "net-sky")?.priceValue ?? 195000;
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Đăng ký lắp mạng Internet cáp quang FPT Wi-Fi 6",
    serviceType: "Internet cáp quang Wi-Fi 6",
    provider: {
      "@type": "Organization",
      "@id": `${siteConfig.brand.domain}/#organization`,
      name: siteConfig.brand.name,
      url: siteConfig.brand.domain,
      telephone: `+84${siteConfig.contact.hotlineRaw.replace(/^0/, "")}`,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "VND",
      price: String(skyPrice),
      url: `${siteConfig.brand.domain}/lap-mang-fpt`,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <section className="border-t border-[#D6DFE8] bg-white py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <div className="mx-auto max-w-[1200px] space-y-12 px-3.5 sm:px-4 min-[1240px]:px-0">
        {/* 1. Package selection by usage */}
        <div className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#C4DDF7] bg-[#EEF6FF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#005BAC]">
              <Users aria-hidden="true" className="h-3.5 w-3.5" />
              Hướng dẫn chọn gói thực tế
            </p>
            <h2 className="text-[22px] font-extrabold leading-tight tracking-tight text-[#063865] sm:text-[28px]">
              Nên chọn gói Internet FPT nào theo số người sử dụng?
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[#5F6F85] sm:text-[14.5px]">
              Mỗi hộ gia đình và cơ sở kinh doanh có thói quen dùng mạng khác nhau. Bảng dưới đây giúp bạn ước lượng nhanh trước khi đối chiếu{" "}
              <Link href="/bang-gia" className="font-semibold text-[#0068B5] underline underline-offset-4 hover:text-[#063865]">
                bảng giá cước FPT chi tiết
              </Link>
              .
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
            {usageRows.map((row) => {
              const Icon = row.icon;
              const isBlue = row.accent === "blue";
              return (
                <article
                  key={row.profile}
                  className="group relative flex flex-col justify-between gap-4 overflow-hidden rounded-[18px] border border-[#E4EAF2] bg-white p-5 shadow-[0_10px_28px_-14px_rgba(18,38,63,0.12)] transition-[transform,box-shadow,border-color] duration-300 sm:rounded-[20px] sm:p-6 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#D0DBE9] [@media(hover:hover)]:hover:shadow-[0_18px_38px_-16px_rgba(18,38,63,0.2)]"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[4px] ${
                      isBlue
                        ? "bg-gradient-to-r from-[#0070D2] to-[#7CC0F8]"
                        : "bg-gradient-to-r from-[#D04400] to-[#F7A36E]"
                    }`}
                  />
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-[12px] border ${
                        isBlue
                          ? "border-[#C4DDF7] bg-[#EEF6FF] text-[#0068B5]"
                          : "border-[#F7CDB0] bg-[#FFF3EB] text-[#D04400]"
                      }`}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-[15.5px] font-extrabold leading-snug text-[#0F1E33] sm:text-[16.5px]">
                        {row.profile}
                      </h3>
                      <p className="text-[13px] leading-relaxed text-[#5F6F85]">
                        {row.needs}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-[12px] border border-[#E4EAF2] bg-[#F6F9FD] px-3.5 py-2.5 text-[13px]">
                    <p className="font-bold text-[#0F1E33]">{row.suggested}</p>
                    <p className={`mt-0.5 font-bold ${isBlue ? "text-[#0068B5]" : "text-[#D04400]"}`}>
                      {row.price}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* 2. Device placement by house layout */}
        <div className="space-y-5">
          <div className="max-w-3xl space-y-2">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#C4DDF7] bg-[#EEF6FF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#005BAC]">
              <Home aria-hidden="true" className="h-3.5 w-3.5" />
              Bố trí thiết bị theo nhà ở
            </p>
            <h2 className="text-[22px] font-extrabold leading-tight tracking-tight text-[#063865] sm:text-[26px]">
              Chọn vị trí Modem &amp; thiết bị phù hợp kiến trúc nhà
            </h2>
            <p className="text-[13.5px] text-[#5F6F85] sm:text-[14.5px]">
              Xem thêm ưu điểm băng tần kép trên trang{" "}
              <Link href="/wifi-6" className="font-semibold text-[#0068B5] underline underline-offset-4 hover:text-[#063865]">
                công nghệ Wi-Fi 6 FPT
              </Link>
              .
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {homeTypeAdvice.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-[18px] border border-[#E4EAF2] bg-[#F6F9FD] p-5 shadow-[0_6px_20px_-12px_rgba(18,38,63,0.1)] transition-[transform,box-shadow,border-color] duration-300 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#C4DDF7] [@media(hover:hover)]:hover:bg-white"
                >
                  <span className="mb-3 grid size-10 place-items-center rounded-[12px] border border-[#D9E6F7] bg-white text-[#0068B5] shadow-2xs">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="text-[15.5px] font-extrabold text-[#0F1E33]">{item.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569]">{item.detail}</p>
                </article>
              );
            })}
          </div>
        </div>

        {/* 3. Costs & documents checklist */}
        <div className="relative overflow-hidden rounded-[20px] border border-[#E4EAF2] bg-[#F5F8FC] p-5 shadow-[0_10px_28px_-14px_rgba(18,38,63,0.1)] sm:p-7">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[4px] bg-gradient-to-r from-[#0070D2] to-[#7CC0F8]"
          />
          <h2 className="mb-4 inline-flex items-center gap-2.5 text-[18px] font-extrabold text-[#063865] sm:text-[21px]">
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-white border border-[#D9E6F7] text-[#0068B5] shadow-2xs">
              <FileCheck2 aria-hidden="true" className="h-5 w-5" />
            </span>
            <span>Chi phí đăng ký &amp; các khoản cần xác nhận trước khi lắp</span>
          </h2>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {registrationChecklist.map((line) => (
              <li
                key={line}
                className="flex items-start gap-2.5 rounded-[12px] border border-[#E4EAF2] bg-white p-3.5 text-[13px] leading-relaxed text-[#2C3E55] sm:text-[13.5px]"
              >
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#0070D2]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 4. Focused FAQ */}
        <div className="space-y-4">
          <h2 className="inline-flex items-center gap-2 text-[19px] font-extrabold text-[#063865] sm:text-[22px]">
            <HelpCircle aria-hidden="true" className="size-5 text-[#0068B5]" />
            <span>Câu hỏi thường gặp khi đăng ký lắp mạng FPT</span>
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {lapMangFaqs.map((item) => (
              <article
                key={item.q}
                className="rounded-[18px] border border-[#E4EAF2] bg-white p-5 shadow-[0_8px_24px_-14px_rgba(18,38,63,0.12)]"
              >
                <h3 className="text-[14px] font-extrabold leading-snug text-[#0F1E33]">{item.q}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#5F6F85]">{item.a}</p>
              </article>
            ))}
          </div>
        </div>

        {/* 5. Regional hubs */}
        <div className="space-y-4 border-t border-dashed border-[#D6DFE8] pt-8">
          <h2 className="inline-flex items-center gap-2 text-[17px] font-extrabold text-[#063865] sm:text-[20px]">
            <MapPin aria-hidden="true" className="size-5 text-[#D04400]" />
            <span>Kiểm tra thông tin lắp đặt theo khu vực trọng điểm</span>
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { href: "/fpt-can-tho", label: "Lắp mạng FPT Cần Thơ", desc: "Thông tin hạ tầng trung tâm Ninh Kiều, Cái Răng, Bình Thủy, Ô Môn, Thốt Nốt." },
              { href: "/fpt-soc-trang", label: "Lắp mạng FPT Sóc Trăng", desc: "Hướng dẫn khảo sát khu vực Sóc Trăng, Phú Lợi, Vĩnh Châu, Ngã Năm, Kế Sách." },
              { href: "/fpt-hau-giang", label: "Lắp mạng FPT Hậu Giang", desc: "Khảo sát tuyến cáp tại Vị Thanh, Ngã Bảy, Châu Thành A, Long Mỹ, Phụng Hiệp." },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-[16px] border border-[#E4EAF2] bg-[#F6F9FD] p-5 shadow-[0_6px_18px_-12px_rgba(18,38,63,0.1)] transition-[transform,box-shadow,border-color,background-color] duration-200 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-[#0070D2] [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:shadow-md"
              >
                <span className="flex items-center justify-between gap-2 text-[15px] font-extrabold text-[#063865] group-hover:text-[#0068B5]">
                  <span>{item.label}</span>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white border border-[#D9E6F7] text-[#0068B5] transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </span>
                </span>
                <p className="mt-2 text-[13px] leading-relaxed text-[#5F6F85]">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
