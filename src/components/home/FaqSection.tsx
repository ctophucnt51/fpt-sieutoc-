"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { CAMERA_ADDON_PRICING, CAMERA_GIFT_POLICY } from "@/config/salesPolicy";

interface FaqItem {
  q: string;
  a: string;
  icon: string;
}

const faqs: FaqItem[] = [
  {
    q: "Chi phí đăng ký và lắp đặt ban đầu là bao nhiêu?",
    a: "Với hình thức trả từng tháng, phí hòa mạng ban đầu là 299.000đ theo quy định; khách hàng chọn trả trước 6 hoặc 12 tháng sẽ được áp dụng chính sách ưu đãi phí hòa mạng theo khu vực. Riêng ưu đãi tặng 1 Camera FPT AI cho gói SKY (195.000đ/tháng) và Combo GIGA (220.000đ/tháng) không yêu cầu trả trước và miễn phí lắp đặt Camera.",
    icon: "/images/icons/svg/qua-tang.svg",
  },
  {
    q: "Chính sách tặng Camera FPT AI áp dụng cho gói nào và chi phí mua thêm ra sao?",
    a: `${CAMERA_GIFT_POLICY.fullSummary} ${CAMERA_ADDON_PRICING.summary}`,
    icon: "/images/icons/svg/qua-tang.svg",
  },
  {
    q: "Tôi đang ở trọ hoặc thuê nhà có lắp mạng FPT được không?",
    a: "Hoàn toàn được! Thủ tục cực kỳ thuận tiện, chỉ cần chụp hình ảnh Căn cước công dân (CCCD) của bạn. Không cần sổ hộ khẩu hay giấy tờ chứng minh sở hữu nhà ở.",
    icon: "/images/icons/svg/nha-thue.svg",
  },
  {
    q: "Thủ tục đăng ký cần chuẩn bị những gì?",
    a: "Chỉ cần cung cấp Họ tên, Số điện thoại và Địa chỉ lắp đặt để nhân viên kiểm tra cổng quang. Khi ký hợp đồng, quý khách chỉ cần chụp ảnh CCCD chính chủ. Mọi thao tác ký hợp đồng đều được thực hiện điện tử bảo mật qua mã xác thực OTP gửi về số điện thoại của quý khách.",
    icon: "/images/icons/svg/hop-dong.svg",
  },
  {
    q: "Thời gian kỹ thuật viên đến lắp đặt là bao lâu sau khi đăng ký?",
    a: "FPT Telecom cam kết triển khai lắp đặt hoàn tất trong vòng 24 giờ đến 48 giờ kể từ khi hoàn tất đăng ký hợp đồng. Quý khách cũng có thể chủ động hẹn giờ lắp đặt theo khung giờ rảnh của gia đình (kể cả thứ Bảy, Chủ Nhật hoặc ngoài giờ hành chính).",
    icon: "/images/icons/svg/lap-dat.svg",
  },
  {
    q: "Nếu mạng bị sự cố hoặc giật lag thì báo cho ai?",
    a: "Sau khi lắp đặt hoàn tất, mọi yêu cầu bảo hành thiết bị và chăm sóc đường truyền được thực hiện trực tiếp bởi nhà mạng FPT Telecom qua tổng đài 1900 6600 hoặc ứng dụng Hi FPT trên điện thoại.",
    icon: "/images/icons/svg/ho-tro.svg",
  },
  {
    q: "Gói Combo Ngoại Hạng Anh xem trên TV như thế nào, có cần đầu thu Box không?",
    a: "Hoàn toàn không cần đầu thu Box cồng kềnh! FPT cung cấp tài khoản bản quyền FPT Play để quý khách cài đặt ứng dụng và đăng nhập xem trực tiếp trên mọi dòng Smart TV (Samsung, Sony, LG, Android TV...), điện thoại, máy tính bảng hoặc laptop vô cùng gọn gàng và tiện lợi.",
    icon: "/images/icons/svg/fpt-play.svg",
  },
];

function normalizeQuestion(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

export default function FaqSection({ searchable = false }: { searchable?: boolean }) {
  const [query, setQuery] = useState("");
  const words = normalizeQuestion(query).split(/[^a-z0-9]+/).filter(Boolean);
  const matches = faqs.map(faq => {
    const content = normalizeQuestion(faq.q + " " + faq.a).split(/[^a-z0-9]+/);
    return words.every(word => content.some(token => token.startsWith(word)));
  });
  const [openIndices, setOpenIndices] = useState<number[]>([]);

  const toggle = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section className="border-b border-[#D6DFE8] bg-white py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="mx-auto max-w-[1200px] px-4 min-[1240px]:px-0">
        {searchable ? (
          <div className="mx-auto mb-5 max-w-xl">
            <input type="search" value={query} onChange={event => setQuery(event.target.value)}
              aria-label="Tìm câu hỏi" placeholder="Tìm theo phí lắp đặt, thủ tục, modem…"
              className="min-h-12 w-full rounded-[6px] border border-[#78869B] bg-white px-4 text-base text-[#0F172A]" />
            {!matches.includes(true) && <p role="status" className="mt-3 text-sm">Chưa có câu hỏi phù hợp. Hãy thử từ khóa khác.</p>}
          </div>
        ) : <div className="mb-6 max-w-2xl sm:mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D6DFE8] bg-[#F7F8FA] px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider text-[#063865]">
            <img
              src="/images/icons/svg/cau-hoi.svg"
              alt="Hỏi đáp"
              width={16}
              height={16}
              loading="lazy"
              decoding="async"
              className="h-4 w-4 shrink-0 object-contain"
            />
            <span>Giải Đáp Thắc Mắc</span>
          </span>
          <h2 className="mt-2.5 text-[24px] font-extrabold tracking-tight text-[#063865] sm:text-[32px]">
            Câu Hỏi Thường Gặp Về Lắp Mạng FPT
          </h2>
          <p className="mt-1.5 text-[14.5px] text-[#475569]">
            Tổng hợp các thắc mắc phổ biến nhất giúp quý khách an tâm trước khi đăng ký dịch vụ.
          </p>
        </div>}

        {/* 2-Column Concept A Corporate FAQ Grid */}
        <div className="grid grid-cols-1 items-start gap-3 sm:gap-4 lg:grid-cols-2">
          {faqs.map((faq, idx) => {
            if (!matches[idx]) return null;
            const isOpen = openIndices.includes(idx);
            return (
              <div
                key={idx}
                className={`overflow-hidden rounded-[6px] bg-white transition-colors ${
                  isOpen
                    ? "border border-[#0068B5]"
                    : "border border-[#D6DFE8] hover:border-[#78869B]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="group flex min-h-[56px] w-full cursor-pointer items-start justify-between gap-3 p-4 text-left sm:p-5"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-[#D6DFE8] bg-[#F7F8FA] p-1">
                      <img
                        src={faq.icon}
                        alt="FAQ Icon"
                        width={20}
                        height={20}
                        loading="lazy"
                        decoding="async"
                        className="h-5 w-5 object-contain"
                      />
                    </div>
                    <span className="text-[14.5px] font-bold leading-snug text-[#0F172A] transition-colors group-hover:text-[#0068B5]">
                      {faq.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-[#475569] transition-transform duration-150 ${
                      isOpen ? "rotate-180 text-[#0068B5]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#E4E8ED] bg-[#F7F8FA] px-4 pb-4 pt-3 text-[14px] leading-relaxed text-[#334155] sm:px-5 sm:pb-5">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!searchable && <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#lead-form"
            className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-[6px] bg-[#D04400] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#B93800] active:bg-[#9A2D00]"
          >
            <span>Đăng ký lắp đặt</span>
            <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            href="/hoi-dap"
            className="inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[#78869B] bg-white px-5 text-[14.5px] font-semibold text-[#063865] transition-colors hover:bg-[#F7F8FA]"
          >
            <span>Xem trang Hỏi Đáp &amp; Thủ Tục Đăng Ký</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>}
      </div>
    </section>
  );
}
