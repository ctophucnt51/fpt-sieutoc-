"use client";

import { useState } from "react";
import { House, Trophy, Gamepad2, Cctv, Laptop, Store, ChevronDown } from "lucide-react";
import type { PackageItem } from "@/config/siteConfig";
import { isCameraGiftEligible } from "@/config/salesPolicy";
import { audience, download, trackUx } from "@/lib/planUx";

const needs = [
  { title: "Gia đình", icon: House, ids: ["net-sky", "combo-sky"], reason: "Chọn SKY cho học tập và làm việc. Combo SKY có thêm truyền hình." },
  { title: "Bóng đá", icon: Trophy, ids: ["combo-giga", "combo-sky"], reason: "Cả hai có Ngoại hạng Anh. Chọn Combo SKY khi nhiều người dùng mạng cùng lúc." },
  { title: "Chơi game", icon: Gamepad2, ids: ["net-fgame", "net-meta"], reason: "F-GAME ưu tiên chơi game. META phù hợp khi bạn còn phát trực tiếp." },
  { title: "Camera", icon: Cctv, ids: ["net-sky", "combo-giga"], reason: "Gói SKY (195K) và Combo GIGA (220K) đều tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S), không yêu cầu trả trước, miễn phí lắp đặt & Cloud 7 ngày." },
  { title: "Làm việc", icon: Laptop, ids: ["net-sky", "net-meta"], reason: "SKY phù hợp họp trực tuyến. META có tốc độ tải lên cao cho tệp lớn." },
  { title: "Kinh doanh", icon: Store, ids: ["net-meta", "combo-meta"], reason: "Ưu tiên đường truyền đối xứng. Hãy xác nhận số thiết bị và điều kiện sử dụng tại cơ sở." },
];

export function PlanFinder({ value, change }: { value: string; change: (title: string, ids: string[]) => void }) {
  const current = needs.find(n => n.title === value);
  return <details className="group mt-4 rounded-2xl border border-orange-200 bg-white px-4 text-left">
    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-fpt-dark [&::-webkit-details-marker]:hidden">
      {current ? "Nhu cầu · " + current.title : "Bạn nên chọn gói nào?"}
      <ChevronDown className="size-4 group-open:rotate-180" />
    </summary>
    <div className="grid grid-cols-3 gap-2 pb-3 sm:grid-cols-6">
      {needs.map(({ title, icon: Icon, ids }) => <button type="button" key={title} aria-pressed={value === title}
        className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-slate-50 text-xs font-semibold text-slate-800 aria-pressed:bg-orange-100 aria-pressed:text-fpt-dark"
        onClick={() => { change(title, ids); trackUx("need_select", "pricing", ids.join(",")); }}>
        <Icon className="size-5" />{title}
      </button>)}
    </div>
    {current && <p className="pb-4 text-sm text-slate-700" aria-live="polite">{current.reason}</p>}
  </details>;
}

export function PlanComparison({ plans, choose }: { plans: PackageItem[]; choose: (pkg: PackageItem) => void }) {
  const [pair, setPair] = useState(["net-sky", "combo-giga"]);
  if (plans.length < 2) return null;
  const first = plans.find(p => p.id === pair[0]) || plans[0];
  const second = plans.find(p => p.id === pair[1] && p !== first) || plans.find(p => p !== first)!;
  const items = [first, second];
  const metrics = [
    ["Phù hợp", (p: PackageItem) => audience[p.id] || p.idealFor],
    ["Giá mỗi tháng · Đã gồm VAT", (p: PackageItem) => p.priceDisplay],
    ["Tải xuống tối đa", download],
    ["Tải lên tối đa", (p: PackageItem) => p.uploadSpeed || "Liên hệ xác nhận"],
    ["Truyền hình", (p: PackageItem) => p.category === "combo" ? "FPT Play + Ngoại hạng Anh" : "Không kèm"],
    ["Ưu đãi Camera", (p: PackageItem) => isCameraGiftEligible(p.id) ? "Tặng 1 Camera AI (Play 4/IQ 4S, không cần trả trước, miễn phí lắp & Cloud 7 ngày)" : "Chưa áp dụng tặng kèm"],
    ["Thiết bị", (p: PackageItem) => p.equipment.join(", ") || "Theo khu vực"],
  ] as const;
  return <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
    <div className="grid grid-cols-2 gap-2">
      {items.map((p, i) => <select key={i} aria-label={`Gói so sánh ${i + 1}`} value={p.id}
        onChange={event => {
          const ids = items.map(item => item.id);
          ids[i] = event.target.value;
          setPair(ids);
          trackUx("plan_compare", "pricing", ids.join(","));
        }} className="min-h-11 min-w-0 rounded-xl border border-slate-300 bg-white px-1 text-sm font-bold sm:px-3">
        {plans.map(option => <option key={option.id} value={option.id} disabled={option === items[1-i]}>{option.name}</option>)}
      </select>)}
    </div>
    <dl aria-live="polite" className="my-3 divide-y divide-slate-100 text-center">
      {metrics.map(([label, read]) => <div key={label} className="grid grid-cols-2 py-2">
        <dt className="col-span-2 mb-1 text-xs text-slate-600">{label}</dt>
        {items.map(item => <dd key={item.id} className="px-1 text-[13px] font-semibold text-slate-900 last:border-l sm:text-base">{read(item)}</dd>)}
      </div>)}
    </dl>
    <div className="grid grid-cols-2 gap-2">{items.map(p => <button type="button" key={p.id} className="fpt-primary-action min-h-11 rounded-xl px-1 text-[13px] font-bold sm:text-sm" onClick={() => choose(p)}>Chọn {p.name}</button>)}</div>
  </div>;
}
