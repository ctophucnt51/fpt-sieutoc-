import { publicMetadata } from "@/lib/seoPages";
import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import PricingSection from "@/components/home/PricingSection";
import ProcessSection from "@/components/home/ProcessSection";
import FaqSection from "@/components/home/FaqSection";
import BottomCtaSection from "@/components/home/BottomCtaSection";
import LifestyleStrip from "@/components/home/LifestyleStrip";
import TruyenHinhGuideSection from "@/components/seo/TruyenHinhGuideSection";
import CommercialJsonLd from "@/components/seo/CommercialJsonLd";
import { Film } from "lucide-react";

export function generateMetadata(): Metadata {
  return publicMetadata("/truyen-hinh-fpt");
}

export default function TruyenHinhFptPage() {
  return (
    <>
      <CommercialJsonLd route="/truyen-hinh-fpt" />
      <HeroSection
        badge="Giải Trí Gia Đình • Truyền Hình FPT Play"
        headline={
          <>
            Truyền Hình <span className="text-fpt-dark">FPT Play</span> <br />
            Giải Trí Gia Đình Trên Smart TV &amp; FPT Play Box
          </>
        }
        subheadline="Kết hợp đường truyền Internet Wi-Fi 6 cùng dịch vụ Truyền hình FPT Play: xem kênh giải trí, phim bộ, phim điện ảnh và nội dung thiếu nhi trực tiếp trên ứng dụng Smart TV tương thích hoặc qua FPT Play Box theo chính sách gói cước."
        defaultPackage="Combo GIGA"
        formHeadline="NHẬN TƯ VẤN GÓI TRUYỀN HÌNH"
        campaignContext="truyen-hinh-fpt"
      />

      <section className="py-8 sm:py-12 bg-[#F4F6FB] border-b border-[#E4E8ED]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <div className="p-6 rounded-2xl bg-white border border-[#E4E8ED] shadow-xs hover:border-orange-300 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center mb-4 p-1">
                <img
                  src="/images/icons/svg/kenh-truyen-hinh.svg"
                  alt="Kênh truyền hình FPT Play"
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain"
                />
              </div>
              <h3 className="font-extrabold text-base text-[#20283D] mb-1">Nhóm Kênh Truyền Hình Đa Dạng</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">Đầy đủ nhóm kênh tin tức, giải trí trong nước và quốc tế cho nhu cầu xem hằng ngày (danh sách kênh áp dụng theo chính sách FPT Play từng thời điểm).</p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-[#E4E8ED] shadow-xs hover:border-orange-300 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4 p-1">
                <img
                  src="/images/icons/svg/smart-tv.svg"
                  alt="Smart TV và FPT Play Box"
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain"
                />
              </div>
              <h3 className="font-extrabold text-base text-[#20283D] mb-1">Smart TV &amp; FPT Play Box</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">Cài trực tiếp ứng dụng FPT Play trên Smart TV tương thích hoặc lựa chọn đầu thu FPT Play Box cho dòng TV chưa hỗ trợ ứng dụng.</p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-[#E4E8ED] shadow-xs hover:border-orange-300 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mb-4">
                <Film className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-base text-[#20283D] mb-1">Phim &amp; Nội Dung Thiếu Nhi</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">Kho phim bộ, phim lẻ và chương trình gia đình cập nhật thường xuyên trên cùng một tài khoản FPT Play.</p>
            </div>
          </div>
        </div>
      </section>

      <LifestyleStrip variant="entertainment" />

      <PricingSection
        initialTab="combo"
        title="Các Gói Combo Internet & Truyền Hình FPT Play"
        subtitle="Tham khảo giá cước Combo đã gồm 10% VAT • Tư vấn đúng quyền lợi thiết bị theo gói"
      />

      <TruyenHinhGuideSection />

      <ProcessSection />

      <FaqSection />

      <BottomCtaSection
        defaultPackage="Combo GIGA"
        title="Tư Vấn Gói Truyền Hình FPT Play Cho Gia Đình"
        description="Để lại thông tin để nhân viên kiểm tra hạ tầng tại địa chỉ và tư vấn gói Combo phù hợp loại TV đang sử dụng."
      />
    </>
  );
}
