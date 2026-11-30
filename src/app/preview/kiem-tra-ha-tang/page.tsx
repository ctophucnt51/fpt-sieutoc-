"use client";

import { useState } from "react";
import CoverageCheckForm from "@/components/forms/CoverageCheckForm";

export default function CoverageCheckPreviewPage() {
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>("combo-giga");
  const [simulateError, setSimulateError] = useState(false);

  const jumpToForm = (pkgId: string | null) => {
    setSelectedPackageId(pkgId);
    const el = document.getElementById("coverage-check-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF4EE] py-6 sm:py-10 px-4 sm:px-6 overflow-x-hidden">
      <div className="max-w-[920px] mx-auto space-y-6">
        {/* Thanh điều khiển Preview */}
        <div className="rounded-2xl bg-white/90 border border-[#EED9CB] p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F37021]/15 text-[#D95D14] text-[11px] font-extrabold uppercase tracking-wider">
                Preview • Chế độ thử nghiệm
              </span>
              <h1 className="text-base sm:text-lg font-black text-[#1E2433] mt-1">
                Kiểm thử Form “Kiểm tra khu vực lắp đặt” (2 bước)
              </h1>
            </div>

            {/* Chế độ mô phỏng kết quả gửi */}
            <div className="flex items-center gap-1.5 bg-[#F8FAFC] p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setSimulateError(false)}
                className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  !simulateError
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Mô phỏng thành công
              </button>
              <button
                type="button"
                onClick={() => setSimulateError(true)}
                className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  simulateError
                    ? "bg-red-600 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Mô phỏng thất bại
              </button>
            </div>
          </div>

          {/* Hai nút ngữ cảnh đầu vào theo yêu cầu */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => jumpToForm(null)}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                selectedPackageId === null
                  ? "bg-[#1E2433] text-white border-[#1E2433]"
                  : "bg-white text-[#1E2433] border-[#CBD5E1] hover:border-[#F37021]"
              }`}
            >
              Kiểm tra hạ tầng
            </button>

            <button
              type="button"
              onClick={() => jumpToForm("combo-giga")}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                selectedPackageId === "combo-giga"
                  ? "bg-[#F37021] text-white shadow-xs"
                  : "bg-[#FFEFE3] text-[#1E2433] hover:bg-[#FFE0CC]"
              }`}
            >
              Đăng ký gói Combo GIGA
            </button>
          </div>
        </div>

        {/* Form 2 bước ở chế độ preview */}
        <CoverageCheckForm
          id="coverage-check-form"
          lockPackage={true}
          selectedPackageId={selectedPackageId}
          previewMode={true}
          simulateError={simulateError}
        />
      </div>
    </div>
  );
}
