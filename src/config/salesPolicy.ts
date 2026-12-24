/**
 * Single source of truth for owner-confirmed Camera FPT AI sales policy
 * and separate retail/add-on pricing (synced with .ai/SALES-POLICY.md).
 *
 * IMPORTANT: Do NOT extend the Camera gift to unconfirmed packages
 * (net-fgame, net-meta, combo-sky, combo-meta) without explicit owner approval.
 */

export const CAMERA_GIFT_ELIGIBLE_PACKAGE_IDS = ["net-sky", "combo-giga"] as const;

export type CameraGiftEligiblePackageId = (typeof CAMERA_GIFT_ELIGIBLE_PACKAGE_IDS)[number];

export function isCameraGiftEligible(packageId?: string | null): boolean {
  if (!packageId) return false;
  return (CAMERA_GIFT_ELIGIBLE_PACKAGE_IDS as readonly string[]).includes(packageId);
}

export const CAMERA_GIFT_POLICY = {
  eligiblePackageIds: CAMERA_GIFT_ELIGIBLE_PACKAGE_IDS,
  eligiblePackagesText: "SKY (195.000đ/tháng) và Combo GIGA (220.000đ/tháng)",
  eligibleShortText: "SKY 195K & Combo GIGA 220K",
  models: ["Play 4", "IQ 4S"] as const,
  modelsText: "Play 4 (trong nhà) hoặc IQ 4S (ngoài trời)",
  requiresPrepayment: false,
  prepaymentText: "Không yêu cầu trả trước",
  installText: "Miễn phí lắp đặt Camera",
  cloudText:
    "Miễn phí Cloud trọn đời cho Camera được tặng, xem lại video chuyển động trong 7 ngày gần nhất",
  shortBadge: "Tặng 1 Camera FPT AI",
  featureLine:
    "Tặng 1 Camera FPT AI (chọn Play 4 hoặc IQ 4S, không yêu cầu trả trước)",
  equipmentLine:
    "1 Camera FPT AI (chọn Play 4 hoặc IQ 4S) — miễn phí lắp đặt & Cloud trọn đời 7 ngày chuyển động",
  heroBullet:
    "Tặng 1 Camera AI (Play 4/IQ 4S), không cần trả trước, miễn phí lắp & Cloud 7 ngày",
  fullSummary:
    "Khi đăng ký gói SKY (195.000đ/tháng) hoặc Combo GIGA (220.000đ/tháng), khách hàng được tặng 1 Camera FPT AI: không yêu cầu trả trước, tự chọn Play 4 (trong nhà) hoặc IQ 4S (ngoài trời), miễn phí lắp đặt Camera và miễn phí Cloud trọn đời cho Camera được tặng (xem lại video chuyển động trong 7 ngày gần nhất).",
} as const;

export const CAMERA_ADDON_PRICING = {
  devicePrice: 400000,
  devicePriceDisplay: "400.000đ/thiết bị",
  cloud1DevicePrice: 35000,
  cloud1DeviceDisplay: "35.000đ/tháng",
  cloud2PlusDevicesPrice: 50000,
  cloud2PlusDevicesDisplay: "50.000đ/tháng",
  retentionDays: 7,
  summary:
    "Mua thêm/mua lẻ Camera Play 4 hoặc IQ 4S: 400.000đ/thiết bị. Gói Cloud 7 ngày mua riêng/mua thêm: 35.000đ/tháng (1 thiết bị) hoặc 50.000đ/tháng (từ 2 thiết bị trở lên).",
} as const;

export const CAMERA_SALES_POLICY_PROMPT_BLOCK = `Chính sách Camera FPT AI BẮT BUỘC (đã xác nhận — tuyệt đối không sai lệch hoặc tự suy diễn):
- CHỈ áp dụng ưu đãi tặng 1 Camera FPT AI cho đúng 2 gói: SKY (195.000đ/tháng) và Combo GIGA (220.000đ/tháng). KHÔNG áp dụng hoặc tự ghi tặng Camera cho các gói chưa xác nhận (F-GAME, META, Combo SKY, Combo META) và KHÔNG viết "tất cả các gói Combo/Internet đều tặng Camera".
- Điều kiện Camera được tặng: Không yêu cầu trả trước; khách hàng tự chọn Play 4 (trong nhà) hoặc IQ 4S (ngoài trời); miễn phí lắp đặt Camera; miễn phí Cloud trọn đời cho Camera được tặng, xem lại video chuyển động trong 7 ngày gần nhất.
- Phân biệt rõ chi phí mua lẻ/mua thêm: Thiết bị Play 4 hoặc IQ 4S mua lẻ/mua thêm giá 400.000đ/thiết bị; gói Cloud 7 ngày mua riêng/mua thêm giá 35.000đ/tháng (1 thiết bị) hoặc 50.000đ/tháng (từ 2 thiết bị trở lên).
- Không tự bịa thêm điều kiện ràng buộc, thời hạn cam kết hay thông số Wi-Fi/Camera thiếu bằng chứng.`;
