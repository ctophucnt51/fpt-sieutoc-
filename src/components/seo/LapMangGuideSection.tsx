import Link from "next/link";
import { ArrowRight, CheckCircle2, Home, Users, FileCheck2 } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

const usageRows = [
  {
    profile: "Phòng trọ, sinh viên hoặc 2–4 người",
    needs: "Học online, xem phim Full HD, gọi video và làm việc văn phòng hằng ngày.",
    suggested: "Gói Internet SKY (đến 1 Gbps tải xuống)",
    price: "Từ 195.000đ/tháng (đã gồm 10% VAT)",
  },
  {
    profile: "Gia đình 4–8 thiết bị cùng kết nối",
    needs: "Xem Smart TV, họp trực tuyến song song và dùng Wi-Fi ổn định nhiều phòng.",
    suggested: "Gói SKY hoặc Combo GIGA kèm FPT Play",
    price: "195.000đ – 220.000đ/tháng (đã gồm 10% VAT)",
  },
  {
    profile: "Game thủ, livestream và làm việc nặng",
    needs: "Ưu tiên đường truyền tối ưu độ trễ, tải lên dữ liệu lớn và họp HD liên tục.",
    suggested: "Gói F-GAME (Ultra Fast) hoặc META đối xứng",
    price: "235.000đ – 350.000đ/tháng (đã gồm 10% VAT)",
  },
  {
    profile: "Nhà có nhu cầu an ninh cửa cổng",
    needs: "Cần Internet kết hợp quan sát Camera FPT AI lưu trữ Cloud.",
    suggested: "Gói SKY (195K) hoặc Combo GIGA (220K)",
    price: "Tặng 1 Camera AI (Play 4/IQ 4S), không yêu cầu trả trước, miễn phí lắp & Cloud 7 ngày",
  },
];

const homeTypeAdvice = [
  {
    title: "Căn hộ chung cư hoặc nhà cấp 4",
    detail: "Đặt Modem Wi-Fi 6 ở vị trí trung tâm, thông thoáng và tránh đặt sát tủ kim loại để tín hiệu phủ đều các phòng.",
  },
  {
    title: "Nhà phố 2–3 tầng",
    detail: "Nên ưu tiên bố trí Modem ở tầng giữa hoặc cân nhắc bổ sung thiết bị Mesh Wi-Fi nếu tường bê tông dày làm suy hao sóng 5 GHz.",
  },
  {
    title: "Nhà sâu, nhiều vách ngăn hoặc quán nhỏ",
    detail: "Khảo sát tuyến dây LAN và vị trí điểm phát trước khi thi công giúp giữ tốc độ ổn định cho cả khu vực phía sau.",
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
    <section className="border-t border-[#D6DFE8] bg-white py-10 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <div className="mx-auto max-w-[1200px] space-y-10 px-4 min-[1240px]:px-0">
        {/* 1. Package selection by usage */}
        <div className="space-y-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0068B5]">
              <Users aria-hidden="true" className="h-3.5 w-3.5" />
              Hướng dẫn chọn gói thực tế
            </p>
            <h2 className="text-xl font-extrabold tracking-tight text-[#063865] sm:text-2xl">
              Nên chọn gói Internet FPT nào theo số người sử dụng?
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[#475569]">
              Mỗi hộ gia đình và cơ sở kinh doanh có thói quen dùng mạng khác nhau. Bảng dưới đây giúp bạn ước lượng nhanh trước khi đối chiếu{" "}
              <Link href="/bang-gia" className="font-semibold text-[#0068B5] underline underline-offset-4 hover:text-[#063865]">
                bảng giá cước FPT chi tiết
              </Link>
              .
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {usageRows.map((row) => (
              <div
                key={row.profile}
                className="flex flex-col justify-between gap-2 rounded-[8px] border border-[#D6DFE8] bg-[#F7F8FA] p-4"
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#063865]">{row.profile}</h3>
                  <p className="text-xs leading-relaxed text-[#475569]">{row.needs}</p>
                </div>
                <div className="border-t border-[#D6DFE8] pt-2 text-xs">
                  <p className="font-bold text-[#0F172A]">{row.suggested}</p>
                  <p className="font-semibold text-[#D04400]">{row.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Device placement by house layout */}
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0068B5]">
              <Home aria-hidden="true" className="h-3.5 w-3.5" />
              Bố trí thiết bị theo nhà ở
            </p>
            <h2 className="text-xl font-extrabold tracking-tight text-[#063865] sm:text-2xl">
              Chọn vị trí Modem &amp; thiết bị phù hợp kiến trúc nhà
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              Xem thêm ưu điểm băng tần kép trên trang{" "}
              <Link href="/wifi-6" className="font-semibold text-[#0068B5] underline underline-offset-4 hover:text-[#063865]">
                công nghệ Wi-Fi 6 FPT
              </Link>
              .
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {homeTypeAdvice.map((item) => (
              <div key={item.title} className="rounded-[8px] border border-[#D6DFE8] bg-white p-4 space-y-1.5">
                <h3 className="text-sm font-bold text-[#063865]">{item.title}</h3>
                <p className="text-xs leading-relaxed text-[#475569]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Costs & documents checklist */}
        <div className="rounded-[8px] border border-[#D6DFE8] bg-[#F7F8FA] p-5 sm:p-6 space-y-3">
          <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#063865] sm:text-xl">
            <FileCheck2 aria-hidden="true" className="h-5 w-5 text-[#0068B5]" />
            Chi phí đăng ký &amp; các khoản cần xác nhận trước khi lắp
          </h2>
          <ul className="space-y-2">
            {registrationChecklist.map((line) => (
              <li key={line} className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-[#334155]">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#0068B5]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 4. Focused FAQ */}
        <div className="space-y-3">
          <h2 className="text-lg font-extrabold text-[#063865] sm:text-xl">
            Câu hỏi thường gặp khi đăng ký lắp mạng FPT
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {lapMangFaqs.map((item) => (
              <div key={item.q} className="rounded-[8px] border border-[#D6DFE8] bg-white p-4 space-y-1.5">
                <h3 className="text-xs sm:text-sm font-bold text-[#063865]">{item.q}</h3>
                <p className="text-xs leading-relaxed text-[#475569]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Regional hubs */}
        <div className="space-y-3 border-t border-[#D6DFE8] pt-6">
          <h2 className="text-base font-extrabold text-[#063865] sm:text-lg">
            Kiểm tra thông tin lắp đặt theo khu vực trọng điểm
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { href: "/fpt-can-tho", label: "Lắp mạng FPT Cần Thơ", desc: "Thông tin hạ tầng trung tâm Ninh Kiều, Cái Răng, Bình Thủy, Ô Môn, Thốt Nốt." },
              { href: "/fpt-soc-trang", label: "Lắp mạng FPT Sóc Trăng", desc: "Hướng dẫn khảo sát khu vực Sóc Trăng, Phú Lợi, Vĩnh Châu, Ngã Năm, Kế Sách." },
              { href: "/fpt-hau-giang", label: "Lắp mạng FPT Hậu Giang", desc: "Khảo sát tuyến cáp tại Vị Thanh, Ngã Bảy, Châu Thành A, Long Mỹ, Phụng Hiệp." },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-[8px] border border-[#D6DFE8] bg-[#F7F8FA] p-4 transition-colors hover:border-[#0068B5] hover:bg-white"
              >
                <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#063865] group-hover:text-[#0068B5]">
                  <span>{item.label}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </span>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
