"use client";

import { PlanComparison } from "./PlanTools";
import { useSiteConfig } from "@/context/ConfigContext";
import { useLeadModal } from "@/context/LeadModalContext";
import { CheckCircle2, CreditCard, Calendar, Clock } from "lucide-react";

export default function PricingComparisonMatrix() {
  const siteConfig = useSiteConfig();
  const { openLeadModal } = useLeadModal();

  const allPackages = [...siteConfig.packages.internet, ...siteConfig.packages.combo];

  return (
    <>
      {/* 1. Bảng So Sánh Thông Số Nhanh */}
      <section id="so-sanh-nhanh" className="scroll-mt-20 py-10 sm:py-14 bg-white border-b border-[#E4E8ED]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
            <span className="inline-block px-3 py-1 rounded-full bg-fpt-light text-fpt-dark border border-orange-200/80 text-xs font-bold uppercase tracking-wider mb-2">
              Chọn hai gói bên dưới
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A]">
              So sánh hai gói cước
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
              Dễ dàng so sánh tốc độ, thiết bị đi kèm và mức cước hàng tháng (đã gồm 10% VAT).
            </p>
          </div>

          <PlanComparison plans={allPackages} choose={pkg => openLeadModal(pkg.id)} />
        </div>
      </section>

      {/* 2. Hình Thức Thanh Toán & Chính Sách Trả Trước */}
      <section id="chinh-sach-uu-dai" className="scroll-mt-20 py-10 sm:py-14 bg-[#F4F6FB] border-b border-[#E4E8ED]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A]">
              Chính Sách Thanh Toán &amp; Ưu Đãi Trả Trước
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
              Áp dụng minh bạch theo quy định của FPT Telecom tại từng khu vực lắp đặt.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E4E8ED] shadow-2xs space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-[#0F172A]">Trả Sau Từng Tháng</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Linh hoạt thanh toán cước cuối mỗi tháng qua chuyển khoản, MoMo, ZaloPay hoặc app Hi FPT. Áp dụng phí hòa mạng theo quy định hiện hành.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-orange-200 shadow-2xs space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-fpt-light text-fpt-dark flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black text-[#0F172A]">Trả Trước 6 Tháng</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Hỗ trợ tối ưu chi phí hòa mạng ban đầu và hưởng chính sách ưu đãi theo kỳ thanh toán. Riêng ưu đãi tặng 1 Camera AI của gói SKY 195K &amp; Combo GIGA 220K không yêu cầu trả trước.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 sm:p-6 border-2 border-fpt-orange shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-fpt-orange text-white flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  TIẾT KIỆM NHẤT
                </span>
              </div>
              <h3 className="text-base font-black text-[#0F172A]">Trả Trước 12 Tháng</h3>
              <ul className="text-xs text-[#475569] space-y-1.5">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Ưu đãi tặng thêm tháng cước sử dụng (tùy gói &amp; khu vực).</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Tối ưu chi phí hòa mạng ban đầu theo khu vực (ưu đãi tặng Camera gói SKY &amp; Combo GIGA không cần trả trước).</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
