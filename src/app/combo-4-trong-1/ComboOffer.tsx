"use client";

import { useEffect, useRef } from "react";
import { Cctv, ChevronDown, MapPin, MessageCircle, Trophy, Tv, Wifi } from "lucide-react";
import CoverageCheckForm from "@/components/forms/CoverageCheckForm";
import { fbTracker } from "@/components/tracking/MetaPixel";
import { useSiteConfig } from "@/context/ConfigContext";

const offer = "Combo 4 trong 1 · 195K/tháng";
const services = [
  { icon: Wifi, title: "Internet", detail: "Wi-Fi 6" },
  { icon: Tv, title: "Truyền hình", detail: "FPT Play" },
  { icon: Trophy, title: "Ngoại hạng Anh", detail: "Bản quyền" },
  { icon: Cctv, title: "Camera", detail: "FPT" },
];

const questions = [
  ["Địa chỉ nào áp dụng giá 195.000đ/tháng?", "Ưu đãi dành cho khu vực Tây Nam Bộ. Bạn nhập địa chỉ gồm đường hoặc ấp, xã/phường và tỉnh/thành để đại lý kiểm tra hạ tầng và chính sách tại nhà bạn."],
  ["Có phát sinh phí khi lắp đặt không?", "195.000đ là cước hằng tháng. Trước khi bạn quyết định đăng ký, đại lý sẽ báo tổng chi phí ban đầu, bao gồm phí hòa mạng, thiết bị và các khoản trả trước nếu có."],
  ["Tôi cần đầu thu để xem Ngoại hạng Anh không?", "Bạn có thể xem trên ứng dụng FPT Play với tài khoản đã kích hoạt gói bản quyền trên thiết bị tương thích. Hãy cho tư vấn viên biết mẫu TV để kiểm tra có cần đầu thu hay không."],
  ["Camera có lưu lại video không?", "Có. Camera được tặng đi kèm miễn phí lắp đặt và miễn phí Cloud trọn đời để xem lại video chuyển động trong 7 ngày gần nhất (khách chọn Play 4 trong nhà hoặc IQ 4S ngoài trời, không yêu cầu trả trước). Nếu mua thêm thiết bị Play 4/IQ 4S giá 400.000đ/thiết bị; gói Cloud 7 ngày mua riêng 35.000đ/tháng (1 thiết bị) hoặc 50.000đ/tháng (từ 2 thiết bị trở lên)."],
];

export default function ComboOffer() {
  const { contact } = useSiteConfig();
  const viewed = useRef(false);
  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    fbTracker.viewContent(offer, "Combo FPT");
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <div className="border-b border-orange-100 bg-gradient-to-b from-white to-orange-50/70">
        <div className="mx-auto grid max-w-6xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-8 sm:py-10 lg:grid-cols-[1.32fr_1fr] lg:gap-12 lg:py-14">
          <section className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm font-bold text-fpt-dark">
              <MapPin className="size-4" aria-hidden="true" /> Ưu đãi tại Tây Nam Bộ
            </div>
            <h1 className="mt-2 text-[clamp(1.6rem,8vw,3.3rem)] font-extrabold leading-tight tracking-tight lg:text-[44px] xl:text-[52px]">Combo FPT 4 trong 1</h1>
            <p className="mb-2 mt-1 sm:mb-4 flex items-baseline gap-1.5 text-lg font-semibold sm:text-2xl">
              Chỉ <strong className="text-[3.25rem] font-black leading-none tracking-tight text-fpt-orange sm:text-7xl">195K</strong>/tháng
            </p>
            <img src="/images/banners/xem-bong-da-tai-nha.webp" alt="Cả nhà cùng xem bóng đá trên TV" width={1200} height={480}
              fetchPriority="high" className="mx-auto block h-auto w-full max-w-[min(100%,36svh)] rounded-2xl sm:max-w-none" />
            <ul className="mt-2 grid grid-cols-2 gap-y-2 sm:mt-6 sm:grid-cols-4">
              {services.map(({ icon: Icon, title, detail }) => (
                <li key={title} className="flex items-center gap-2 border-orange-200 pl-1 text-[13px] leading-4 even:border-l even:pl-4 sm:flex-col sm:gap-1 sm:border-l sm:px-1 sm:text-center sm:text-sm sm:leading-5 sm:first:border-0 sm:even:pl-1">
                  <Icon aria-hidden="true" className="size-6 shrink-0 text-[#ff6600] sm:mb-1.5 sm:size-7" strokeWidth={1.8} />
                  <span><strong className="block">{title}</strong><span className="text-slate-700">{detail}</span></span>
                </li>
              ))}
            </ul>
          </section>

          <div className="min-w-0">
            <CoverageCheckForm id="dang-ky-combo-tnb" layout="compact" selectedPackageId={offer} lockPackage
              allowPackageChange={false} formLocation="facebook-combo-4-trong-1-tnb" />
            <p className="mt-3 px-1 text-xs leading-5 text-slate-600 sm:text-sm">
              Giá và thiết bị áp dụng theo địa chỉ lắp đặt. Đại lý sẽ gọi xác nhận ưu đãi và phí ban đầu (nếu có) trước khi bạn đăng ký.
            </p>
            <a href={contact.zaloUrl} onClick={() => fbTracker.contact("zalo", offer)}
              className="mt-2 flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-blue-700 hover:underline">
              <MessageCircle aria-hidden="true" className="size-5" /> Nhắn Zalo để hỏi về gói 195K
            </a>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
        <h2 className="mb-3 text-xl font-bold tracking-tight sm:text-2xl">Trước khi lắp đặt</h2>
        {questions.map(([question, answer]) => (
          <details key={question} className="group border-b border-slate-200">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold sm:text-base [&::-webkit-details-marker]:hidden">
              {question}<ChevronDown className="size-5 shrink-0 text-fpt-dark group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="pb-5 text-sm leading-relaxed text-slate-700">{answer}</p>
          </details>
        ))}
        <a href="#dang-ky-combo-tnb" className="fpt-primary-action mx-auto mt-6 flex min-h-12 w-full items-center justify-center rounded-xl px-6 text-sm font-bold sm:w-fit">
          Kiểm tra gói 195K tại nhà tôi
        </a>
      </section>

    </div>
  );
}
