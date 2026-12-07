"use client";

import { useState, type FormEvent } from "react";
import qrcode from "qrcode-generator";
import { Download, QrCode, Share2 } from "lucide-react";
import { createPaymentQr, type PaymentQr } from "./paymentQr";

const currencyFormat = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

function qrImage(payment: PaymentQr) {
  const qr = qrcode(0, "M");
  qr.addData(payment.payload);
  qr.make();

  const modules = qr.getModuleCount();
  const moduleSize = 8;
  const quietZone = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = (modules + quietZone * 2) * moduleSize;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");

  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#000";
  for (let row = 0; row < modules; row += 1) {
    for (let column = 0; column < modules; column += 1) {
      if (qr.isDark(row, column)) {
        context.fillRect((column + quietZone) * moduleSize, (row + quietZone) * moduleSize, moduleSize, moduleSize);
      }
    }
  }
  const card = document.createElement("canvas");
  card.width = Math.max(canvas.width, 416);
  card.height = canvas.height + 96;
  const cardContext = card.getContext("2d");
  if (!cardContext) throw new Error("Canvas unavailable");

  cardContext.fillStyle = "#fff";
  cardContext.fillRect(0, 0, card.width, card.height);
  const center = card.width / 2;
  cardContext.drawImage(canvas, Math.floor((card.width - canvas.width) / 2), 0);
  cardContext.fillStyle = "#0f172a";
  cardContext.font = "600 22px Arial, sans-serif";
  cardContext.textAlign = "center";
  cardContext.textBaseline = "middle";
  const textWidth = card.width - 32;
  cardContext.fillText(`Mã khách hàng: ${payment.contract}`, center, canvas.height + 20, textWidth);
  cardContext.fillText(`Số tiền: ${currencyFormat.format(payment.amount)}`, center, canvas.height + 54, textWidth);

  return {
    image: card.toDataURL("image/png"),
    width: card.width,
    height: card.height,
  };
}

const fieldClass = "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900";

export default function PaymentQrForm() {
  const [contract, setContract] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<(PaymentQr & ReturnType<typeof qrImage>) | null>(null);
  const [shareHint, setShareHint] = useState("");

  function clearResult() {
    setResult(null);
    setError("");
    setShareHint("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearResult();
    const payment = createPaymentQr(contract, amount);
    if ("error" in payment) {
      setError(payment.error);
      return;
    }

    try {
      setResult({ ...payment, ...qrImage(payment) });
    } catch {
      setError("Trình duyệt chưa tạo được mã QR. Vui lòng thử lại.");
    }
  }

  const filename = result ? `QR-FPT-${result.contract}.png` : "";

  async function shareImage() {
    if (!result) return;
    setShareHint("");

    const fallback = "Nhấn giữ ảnh QR để lưu ảnh, hoặc chọn Tải PNG.";
    if (!navigator.share || !navigator.canShare) {
      setShareHint(fallback);
      return;
    }

    try {
      const base64 = result.image.slice(result.image.indexOf(",") + 1);
      const bytes = Uint8Array.from(atob(base64), (byte) => byte.charCodeAt(0));
      const files = [new File([bytes], filename, { type: "image/png" })];
      if (navigator.canShare({ files })) {
        await navigator.share({ files });
      } else {
        setShareHint(fallback);
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setShareHint(fallback);
      }
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="space-y-1.5">
          <label htmlFor="payment-contract" className="block text-sm font-bold text-slate-900">Số hợp đồng</label>
          <input
            id="payment-contract"
            value={contract}
            onChange={(event) => { setContract(event.target.value); clearResult(); }}
            placeholder="CTAAA1111"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={25}
            required
            className={fieldClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="payment-amount" className="block text-sm font-bold text-slate-900">Số tiền (VND)</label>
          <input
            id="payment-amount"
            value={amount}
            onChange={(event) => { setAmount(event.target.value); clearResult(); }}
            placeholder="195.000"
            autoComplete="off"
            inputMode="numeric"
            maxLength={16}
            required
            className={fieldClass}
          />
        </div>
        {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
        <button type="submit" className="fpt-primary-action flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold">
          <QrCode aria-hidden="true" className="size-5" /> Tạo mã QR
        </button>
        <a href="https://fpt.vn/pay" className="inline-flex min-h-11 items-center text-sm font-semibold text-fpt-dark underline underline-offset-4">
          Tra cứu cước tại FPT Telecom
        </a>
      </form>

      {result && (
        <section aria-label="Kết quả mã QR" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <p role="status" className="text-center text-sm font-bold text-slate-900">Mã QR VietinBank</p>
          <img
            src={result.image}
            alt="Mã QR chuyển khoản VietinBank kèm mã khách hàng và số tiền"
            width={result.width}
            height={result.height}
            className="mx-auto h-auto w-60 max-w-full [-webkit-touch-callout:default]"
          />
          <dl className="space-y-2 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between gap-2"><dt>Tài khoản nhận</dt><dd className="font-bold text-slate-900">{result.account}</dd></div>
            <div className="flex justify-between gap-2"><dt>Số tiền</dt><dd className="font-bold text-slate-900">{currencyFormat.format(result.amount)}</dd></div>
            <div className="flex justify-between gap-2"><dt>Nội dung</dt><dd className="break-all text-right font-bold text-slate-900">{result.contract}</dd></div>
          </dl>
          <p className="mt-4 text-xs text-slate-600">Đối chiếu tên người nhận, số tiền và số hợp đồng trong ứng dụng ngân hàng trước khi chuyển.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={shareImage} className="fpt-primary-action flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-bold">
              <Share2 aria-hidden="true" className="size-4 shrink-0" /> Chia sẻ / Lưu ảnh
            </button>
            <a href={result.image} download={filename} className="flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 hover:bg-slate-50">
              <Download aria-hidden="true" className="size-4 shrink-0" /> Tải PNG
            </a>
          </div>
          <p className="mt-2 text-xs text-slate-600">Trên iPhone, chọn Lưu hình ảnh trong bảng chia sẻ hoặc nhấn giữ ảnh QR để lưu.</p>
          {shareHint && <p role="status" className="mt-1 text-xs font-semibold text-fpt-dark">{shareHint}</p>}
        </section>
      )}
    </div>
  );
}
