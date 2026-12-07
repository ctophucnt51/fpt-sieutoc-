const bankBin = "970415";

const accountsByContractPrefix = new Map([
  ["CT", "2FPTCTO"],
  ["HG", "2FPTHGG"],
  ["TV", "2FPTTVH"],
  ["BE", "2FPTBTE"],
  ["TG", "2FPTTGG"],
  ["DT", "2FPTDTP"],
  ["VL", "2FPTVLG"],
  ["AG", "2FPTAGG"],
  ["KG", "2FPTKGG"],
  ["ST", "2FPTSTG"],
  ["CM", "2FPTCMU"],
  ["BL", "2FPTBLU"],
]);

function field(id: string, value: string) {
  return id + String(value.length).padStart(2, "0") + value;
}

// VietQR uses CRC-16/CCITT-FALSE over the payload, including the CRC tag and length.
function checksum(payload: string) {
  let crc = 0xffff;
  for (const character of payload) {
    crc ^= character.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export interface PaymentQr {
  account: string;
  amount: number;
  contract: string;
  payload: string;
}

export function createPaymentQr(contractInput: string, amountInput: string): PaymentQr | { error: string } {
  const contract = contractInput.trim().toUpperCase();
  if (!/^[A-Z]{2}[A-Z0-9]{1,23}$/.test(contract)) {
    return { error: "Nhập số hợp đồng hợp lệ, gồm hai chữ cái đầu và phần mã hợp đồng." };
  }

  const prefix = contract.slice(0, 2);
  const account = accountsByContractPrefix.get(prefix);
  if (!account) {
    return { error: `Chưa có tài khoản cho mã ${prefix}. Bạn có thể tra cứu hợp đồng qua kênh FPT Telecom bên dưới.` };
  }

  const input = amountInput.trim();
  if (!/^(?:\d+|\d{1,3}([., ])\d{3}(?:\1\d{3})*)$/.test(input)) {
    return { error: "Nhập số tiền bằng đồng, ví dụ 195000 hoặc 195.000." };
  }

  const amount = Number(input.replace(/[., ]/g, ""));
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 999_999_999_999) {
    return { error: "Số tiền phải lớn hơn 0 và có tối đa 12 chữ số." };
  }

  const accountInfo = field("00", bankBin) + field("01", account);
  const napas = field("00", "A000000727") + field("01", accountInfo) + field("02", "QRIBFTTA");
  const additionalData = field("08", contract);
  const payload =
    field("00", "01") +
    field("01", "12") +
    field("38", napas) +
    field("53", "704") +
    field("54", String(amount)) +
    field("58", "VN") +
    field("62", additionalData) +
    "6304";

  return { account, amount, contract, payload: payload + checksum(payload) };
}
