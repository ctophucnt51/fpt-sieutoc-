"use client";

import { useState } from "react";
import CoverageCheckForm from "@/components/forms/CoverageCheckForm";

type DemoMode = "general" | "card" | "coverage";

export default function CoverageCheckPreviewPage() {
  const [demoMode, setDemoMode] = useState<DemoMode>("general");
  const [simulateError, setSimulateError] = useState(false);

  const jumpToForm = (mode: DemoMode) => {
    setDemoMode(mode);
    const el = document.getElementById("coverage-check-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isLocked = demoMode !== "general";
  const selectedPackageId =
    demoMode === "card"
      ? "combo-giga"
      : demoMode === "coverage"
      ? null
      : "Combo Ngoại Hạng Anh";

  return (
    <div className="min-h-screen bg-[#FDF4EE] py-6 sm:py-10 px-4 sm:px-6 overflow-x-hidden">
      <div className="max-w-[920px] mx-auto space-y-6">
        {/* Thanh điều khiển Preview */}
        <div className="rounded-2xl bg-white/90 border border-fpt-border p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-fpt-orange/15 text-fpt-dark text-[11px] font-extrabold uppercase tracking-wider">
                Preview • Chế độ thử nghiệm
              </span>
              <h1 className="text-base sm:text-lg font-black text-[#1E2433] mt-1">
                Demo Tối Ưu Form “Kiểm tra khu vực lắp đặt” (2 bước)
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

          {/* 3 nút ngữ cảnh demo */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => jumpToForm("general")}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                demoMode === "general"
                  ? "bg-fpt-orange text-fpt-navy shadow-xs"
                  : "bg-fpt-light text-[#1E2433] hover:bg-[#FFE0CC]"
              }`}
            >
              Form chung (3 tuỳ chọn)
            </button>

            <button
              type="button"
              onClick={() => jumpToForm("card")}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                demoMode === "card"
                  ? "bg-[#1E2433] text-white border-[#1E2433]"
                  : "bg-white text-[#1E2433] border-[#CBD5E1] hover:border-fpt-orange"
              }`}
            >
              Đăng ký gói Combo GIGA
            </button>

            <button
              type="button"
              onClick={() => jumpToForm("coverage")}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                demoMode === "coverage"
                  ? "bg-[#1E2433] text-white border-[#1E2433]"
                  : "bg-white text-[#1E2433] border-[#CBD5E1] hover:border-fpt-orange"
              }`}
            >
              Kiểm tra hạ tầng
            </button>
          </div>
        </div>

        {/* Form 2 bước ở chế độ preview */}
        <CoverageCheckForm
          id="coverage-check-form"
          lockPackage={isLocked}
          selectedPackageId={selectedPackageId}
          previewMode={true}
          simulateError={simulateError}
        />
      </div>
    </div>
  );
}
