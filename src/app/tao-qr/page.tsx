import type { Metadata } from "next";
import PaymentQrForm from "./PaymentQrForm";

export const metadata: Metadata = {
  title: "Tạo QR chuyển khoản cước FPT",
  description: "Tạo mã QR chuyển khoản VietinBank từ số hợp đồng FPT và số tiền cần chuyển.",
  alternates: { canonical: "/tao-qr" },
  robots: { index: false },
};

export default function PaymentQrPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Tạo QR chuyển khoản</h1>
      <p className="mb-5 mt-2 text-sm text-slate-600">Nhập số hợp đồng FPT và số tiền cước thanh toán.</p>
      <PaymentQrForm />
    </section>
  );
}
