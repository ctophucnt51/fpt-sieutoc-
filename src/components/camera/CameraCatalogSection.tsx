"use client";

import { useState } from "react";
import {
  Camera,
  Cloud,
  ShieldCheck,
  Check,
  Mic,
  Droplets,
  Cpu,
  PhoneCall,
  Gift,
} from "lucide-react";
import { useLeadModal } from "@/context/LeadModalContext";
import { CAMERA_ADDON_PRICING, CAMERA_GIFT_POLICY } from "@/config/salesPolicy";
import CameraProductImage, { type CameraImageId } from "./CameraProductImage";

interface CameraModel {
  id: CameraImageId;
  name: string;
  tag: string;
  price?: string;
  environment: "outdoor" | "indoor" | "both";
  twoWayAudio: boolean;
  resolution: string;
  lens: string;
  durability: string;
  nightVision: string;
  storage: string;
  aiFeatures: string[];
}

const CAMERA_MODELS: CameraModel[] = [
  {
    id: "iq-4s",
    name: "FPT Camera AI IQ 4S",
    tag: "Chủ lực ngoài trời • IP67",
    price: "400.000đ",
    environment: "outdoor",
    twoWayAudio: true,
    resolution: "3MP sắc nét",
    lens: "4.0mm, góc quan sát rộng",
    durability: "Kháng nước, bụi IP67, chịu nhiệt ngoài trời",
    nightVision: "Hồng ngoại 30m + đèn rọi & còi hú cảnh báo",
    storage: "Cloud FPT (xem lại video chuyển động 7 ngày), cài đặt Bluetooth nhanh",
    aiFeatures: ["Đàm thoại 2 chiều", "Báo động đèn & còi", "Phát hiện người AI"],
  },
  {
    id: "play-4",
    name: "FPT Camera AI Play 4",
    tag: "Chủ lực trong nhà • Xoay 315°",
    price: "400.000đ",
    environment: "indoor",
    twoWayAudio: true,
    resolution: "3MP",
    lens: "4.0mm, xoay ngang 315°, dọc 75°",
    durability: "Thiết kế nhỏ gọn lắp trong nhà",
    nightVision: "Hồng ngoại 10m không chói mắt",
    storage: "Cloud FPT (xem lại video chuyển động 7 ngày), cài đặt nhanh qua Bluetooth",
    aiFeatures: ["Đàm thoại 2 chiều chủ động", "Phát hiện người", "Nút gọi đa năng"],
  },
  {
    id: "bullet-5",
    name: "FPT Camera AI Bullet 5",
    tag: "Ngoài trời • 5MP PoE",
    environment: "outdoor",
    twoWayAudio: false,
    resolution: "5MP sắc nét",
    lens: "3.6mm, khẩu độ F/1.0, góc nhìn 107.7°",
    durability: "Kháng nước, bụi chuẩn IP67",
    nightVision: "Hồng ngoại IR 30m + đèn Floodlight ghi hình có màu",
    storage: "Hỗ trợ Cloud FPT / NVR, cấp nguồn PoE 1 cáp",
    aiFeatures: ["Phát hiện người", "Phân biệt người & vật", "Khoanh vùng cảnh báo"],
  },
  {
    id: "dome-5i",
    name: "FPT Camera AI Dome 5i",
    tag: "Nhận diện khuôn mặt • 5MP",
    environment: "both",
    twoWayAudio: false,
    resolution: "5MP sắc nét",
    lens: "3.6mm, khẩu độ F/1.6, góc nhìn 110°",
    durability: "Kháng nước IP67 & chống va đập IK10",
    nightVision: "Đèn hồng ngoại quan sát ban đêm tới 30m",
    storage: "Tích hợp bộ nhớ trong eMMC 32GB + Cloud / NVR",
    aiFeatures: ["Nhận diện khuôn mặt AI", "Phát hiện người", "Ghi hình có âm thanh"],
  },
  {
    id: "bullet-5i",
    name: "FPT Camera AI Bullet 5i",
    tag: "Ngoài trời • Báo động kép",
    environment: "outdoor",
    twoWayAudio: true,
    resolution: "5MP sắc nét",
    lens: "3.6mm, khẩu độ F/1.6, góc nhìn 110°",
    durability: "Kháng nước IP67 & chống va đập IK10",
    nightVision: "Hồng ngoại + LED trợ sáng tới 30m",
    storage: "Cloud FPT / NVR, cảnh báo tức thì qua App",
    aiFeatures: ["Đàm thoại 2 chiều", "Đèn rọi & loa hú cảnh báo", "Phân biệt người & xe"],
  },
  {
    id: "dome-iq-4w",
    name: "FPT Camera AI Dome IQ 4W",
    tag: "Trong nhà & Ngoài trời • 4MP",
    environment: "both",
    twoWayAudio: false,
    resolution: "4MP",
    lens: "4.0mm, góc quan sát 89.5°",
    durability: "Kháng nước IP67 & chống va đập IK10",
    nightVision: "Hồng ngoại 30m",
    storage: "Cloud FPT / NVR, tích hợp Mic thu âm",
    aiFeatures: ["Phát hiện người", "Phân biệt người & vật", "Lắp trần / tường linh hoạt"],
  },
];

const CLOUD_PLANS = [
  {
    name: "Cloud 7 Ngày (1 Thiết Bị)",
    retention: "Lưu trữ 7 ngày (168h) • 1 Camera",
    price: "35.000đ",
    unit: "/ tháng",
    note: "Gói tiêu chuẩn cho gia đình lắp 1 mắt camera, đầy đủ cảnh báo AI & xem lại 7 ngày",
    highlight: true,
  },
  {
    name: "Cloud 7 Ngày (Từ 2 Thiết Bị)",
    retention: "Lưu trữ 7 ngày (168h) • ≥ 2 Camera",
    price: "50.000đ",
    unit: "/ tháng",
    note: "Tiết kiệm tối đa khi lắp từ 2 camera trở lên cho nhà nhiều tầng, cửa hàng, văn phòng",
    highlight: true,
  },
];

type FilterType = "all" | "outdoor" | "indoor" | "audio";

export default function CameraCatalogSection() {
  const { openLeadModal } = useLeadModal();
  const [filter, setFilter] = useState<FilterType>("all");

  const filteredModels = CAMERA_MODELS.filter((m) => {
    if (filter === "outdoor") return m.environment === "outdoor" || m.environment === "both";
    if (filter === "indoor") return m.environment === "indoor" || m.environment === "both";
    if (filter === "audio") return m.twoWayAudio;
    return true;
  });

  return (
    <section id="san-pham-camera" className="py-10 sm:py-14 bg-[#F5F8FC] border-b border-[#D6DFE8]">
      <div className="max-w-[1200px] mx-auto px-3.5 sm:px-4 min-[1240px]:px-0">
        {/* Heading + Filter */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-fpt-dark border border-orange-200 font-bold text-xs uppercase tracking-wider mb-2">
              <Camera className="w-3.5 h-3.5" />
              <span>Danh Mục Thiết Bị Chính Hãng FPT</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Các Dòng FPT Camera AI Phổ Biến
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Chọn mẫu camera phù hợp vị trí lắp đặt trong nhà, ngoài trời hoặc kết hợp Combo Internet FPT.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: "Tất cả (6)" },
                { id: "outdoor", label: "Ngoài trời (IP67)" },
                { id: "indoor", label: "Trong nhà / Xoay" },
                { id: "audio", label: "Đàm thoại 2 chiều" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  filter === tab.id
                    ? "fpt-primary-action border-fpt-action shadow-xs"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid — v3 Mobile-Optimized style */}
        <div className="grid grid-cols-1 items-stretch gap-5 pt-3 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 mb-14">
          {filteredModels.map((cam) => {
            const isFlagship = Boolean(cam.price);
            const priceDigits = cam.price ? cam.price.replace(/đ$/i, "") : "";
            return (
              <article
                key={cam.id}
                className="group relative flex min-w-0 flex-col rounded-[18px] border border-[#E4EAF2] bg-white px-4 pb-5 pt-5 shadow-[0_10px_30px_-12px_rgba(18,38,63,0.12)] transition-[transform,box-shadow,border-color] duration-300 sm:rounded-[22px] sm:px-6 sm:pb-6 sm:pt-6 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:border-[#D0DBE9] [@media(hover:hover)]:hover:shadow-[0_20px_44px_-16px_rgba(18,38,63,0.22)]"
              >
                {/* Top 5px accent bar */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[5px] rounded-t-[18px] sm:rounded-t-[22px] ${
                    isFlagship
                      ? "bg-gradient-to-r from-[#D04400] to-[#F7A36E]"
                      : "bg-gradient-to-r from-[#0070D2] to-[#7CC0F8]"
                  }`}
                />

                {isFlagship && (
                  <span className="absolute -top-[10px] right-4 z-10 rounded-full bg-gradient-to-br from-[#EA580C] to-[#B93800] px-3 py-[3px] text-[10.5px] font-bold tracking-[0.2px] text-white shadow-md shadow-[#D04400]/30 sm:-top-[11px] sm:right-5 sm:py-1 sm:text-[11px]">
                    Chủ lực
                  </span>
                )}

                {/* Product visual frame */}
                <div
                  className={`relative mb-4 aspect-[4/3] overflow-hidden rounded-[14px] border ${
                    isFlagship
                      ? "border-[#F6DEC9] bg-gradient-to-br from-[#FFF9F4] to-[#FFEDE0]"
                      : "border-[#D9E6F7] bg-gradient-to-br from-[#F5F9FF] to-[#E4EEFB]"
                  }`}
                >
                  <CameraProductImage model={cam.id} alt={cam.name} />
                </div>

                <div className="flex flex-1 flex-col">
                  <p className="text-[12px] font-semibold text-[#5F6F85]">{cam.tag}</p>
                  <h3 className="mt-0.5 text-[20px] font-extrabold leading-tight tracking-[-0.3px] text-[#0F1E33]">
                    {cam.name}
                  </h3>

                  {cam.price && (
                    <div className="mt-2.5">
                      <p className="leading-none">
                        <strong className="text-[26px] font-extrabold tracking-[-0.6px] text-[#D04400] tabular-nums">
                          {priceDigits}
                          <sup className="ml-0.5 align-super text-[0.55em] font-bold">đ</sup>
                        </strong>
                        <span className="ml-1.5 text-[11.5px] font-medium text-[#64748B]">
                          / thiết bị (mua lẻ/thêm)
                        </span>
                      </p>
                    </div>
                  )}

                  {/* Specs Box */}
                  <div className="mt-3.5 space-y-2 rounded-[12px] border border-[#E4EAF2] bg-[#F6F9FD] p-3 text-xs leading-relaxed text-[#2C3E55]">
                    <div className="flex items-start gap-2">
                      <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D04400]" />
                      <span>
                        <strong className="text-[#0F1E33]">Độ phân giải:</strong> {cam.resolution} • {cam.lens}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Droplets className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0070D2]" />
                      <span>
                        <strong className="text-[#0F1E33]">Độ bền &amp; Đêm:</strong> {cam.durability}; {cam.nightVision}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Cloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>
                        <strong className="text-[#0F1E33]">Lưu trữ:</strong> {cam.storage}
                      </span>
                    </div>
                    {cam.twoWayAudio && (
                      <div className="flex items-center gap-2 font-semibold text-emerald-700">
                        <Mic className="h-3.5 w-3.5 shrink-0" />
                        <span>Hỗ trợ đàm thoại 2 chiều trực tiếp</span>
                      </div>
                    )}
                  </div>

                  {/* AI Feature Chips */}
                  <div className="mt-3.5 mb-5 flex flex-wrap gap-1.5">
                    {cam.aiFeatures.map((feat) => (
                      <span
                        key={feat}
                        className={`inline-flex items-center gap-1 rounded-[8px] border px-2 py-1 text-[11px] font-semibold ${
                          isFlagship
                            ? "border-[#F7CDB0] bg-[#FFF3EB] text-[#B93800]"
                            : "border-[#C4DDF7] bg-[#EEF6FF] text-[#005BAC]"
                        }`}
                      >
                        <Check className="h-3 w-3 shrink-0" />
                        {feat}
                      </span>
                    ))}
                  </div>

                  {/* CTA Button — preserves 100% existing openLeadModal behavior */}
                  <div className="mt-auto">
                    <button
                      type="button"
                      onClick={() => openLeadModal(`Camera AI - ${cam.name}`)}
                      className={`flex min-h-[46px] w-full touch-manipulation items-center justify-center gap-2 rounded-[12px] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-md transition-[transform,filter,box-shadow] duration-200 active:translate-y-0 cursor-pointer [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:brightness-105 ${
                        isFlagship
                          ? "bg-gradient-to-br from-[#EA580C] to-[#C23E00] shadow-[#D04400]/30"
                          : "bg-gradient-to-br from-[#0070D2] to-[#00529B] shadow-[#0070D2]/30"
                      }`}
                    >
                      <PhoneCall className="h-4 w-4 shrink-0" />
                      <span>Nhận Báo Giá &amp; Tư Vấn Lắp Đặt</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Cloud Storage Pricing Section */}
        <div className="rounded-[22px] bg-white border border-[#E4EAF2] p-5 sm:p-8 shadow-[0_10px_30px_-12px_rgba(18,38,63,0.1)]">
          <div className="max-w-3xl mx-auto text-center mb-7">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF6FF] text-[#005BAC] border border-[#C4DDF7] font-bold text-xs uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Cloud Server Đặt Tại Việt Nam (Tier III)</span>
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F1E33]">
              Bảng Giá Gói Lưu Trữ Cloud 7 Ngày (Mua Riêng / Mua Thêm)
            </h3>
            <p className="text-xs sm:text-sm text-[#5F6F85] mt-1.5">
              Áp dụng khi mua riêng hoặc mua thêm thiết bị Camera. Riêng Camera được tặng theo gói SKY 195K &amp; Combo GIGA 220K được miễn phí Cloud trọn đời xem lại video chuyển động 7 ngày gần nhất.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto pt-2">
            {CLOUD_PLANS.map((plan) => {
              const digits = plan.price.replace(/đ$/i, "");
              return (
                <div
                  key={plan.name}
                  className="relative flex flex-col rounded-[18px] border border-[#E4EAF2] bg-white p-5 sm:p-6 shadow-[0_10px_28px_-12px_rgba(18,38,63,0.12)] transition-[transform,box-shadow] duration-300 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_18px_36px_-14px_rgba(18,38,63,0.2)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[5px] rounded-t-[18px] bg-gradient-to-r from-[#D04400] to-[#F7A36E]"
                  />
                  {plan.highlight && (
                    <span className="absolute -top-[10px] right-4 rounded-full bg-gradient-to-br from-[#EA580C] to-[#B93800] px-2.5 py-[3px] text-[10.5px] font-bold text-white shadow-sm">
                      Ưu đãi
                    </span>
                  )}
                  <span className="text-base font-extrabold text-[#0F1E33]">{plan.name}</span>
                  <div className="mt-1 text-xs font-semibold text-[#0068B5]">{plan.retention}</div>
                  <div className="my-3.5 leading-none">
                    <strong className="text-[28px] font-extrabold tracking-[-0.6px] text-[#D04400] tabular-nums">
                      {digits}
                      <sup className="ml-0.5 align-super text-[0.55em] font-bold">đ</sup>
                    </strong>
                    <span className="ml-1 text-xs font-medium text-[#64748B]">{plan.unit}</span>
                  </div>
                  <p className="mb-5 flex-1 rounded-[10px] border border-[#E4EAF2] bg-[#F6F9FD] p-3 text-xs leading-relaxed text-[#475569]">
                    {plan.note}
                  </p>
                  <button
                    type="button"
                    onClick={() => openLeadModal(`Gói ${plan.name} (${plan.retention})`)}
                    className="min-h-[46px] w-full rounded-[12px] bg-gradient-to-br from-[#0070D2] to-[#00529B] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-md shadow-[#0070D2]/25 transition-[transform,filter] duration-200 cursor-pointer [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:brightness-105"
                  >
                    Đăng Ký Gói Này
                  </button>
                </div>
              );
            })}
          </div>

          {/* Combo Internet FPT + Gift 1 Camera Promo */}
          <div className="mt-6 rounded-2xl bg-gradient-to-r from-orange-50 via-amber-50/70 to-white border border-orange-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-fpt-orange text-white flex items-center justify-center shrink-0 shadow-xs">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-black text-sm sm:text-base text-slate-900">
                  Ưu Đãi Tặng 1 Camera FPT AI: Gói SKY 195K &amp; Combo GIGA 220K
                </h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {CAMERA_GIFT_POLICY.fullSummary}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openLeadModal("Gói SKY 195K / Combo GIGA 220K + Tặng 1 Camera AI")}
              className="shrink-0 px-5 py-3 rounded-xl fpt-primary-action text-xs font-extrabold uppercase tracking-wide shadow-xs transition-colors cursor-pointer"
            >
              Nhận Ưu Đãi Camera Ngay
            </button>
          </div>

          <p className="text-[11px] text-slate-600 mt-4 leading-relaxed">
            * Lưu ý minh bạch: {CAMERA_GIFT_POLICY.fullSummary} {CAMERA_ADDON_PRICING.summary}
          </p>
        </div>
      </div>
    </section>
  );
}
