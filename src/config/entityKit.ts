import { siteConfig } from "@/config/siteConfig";
import { CAMERA_ADDON_PRICING } from "@/config/salesPolicy";

export const BACKLINK_STEPS = [
  "Bước 1",
  "Bước 2",
  "Bước 3",
  "Bước 4",
  "Bước 5",
] as const;

export const BACKLINK_STATUSES = [
  "CHỜ LÀM",
  "ĐANG LÀM",
  "PASS",
  "FAIL",
] as const;

export const BACKLINK_LINK_TYPES = [
  "Dofollow",
  "Nofollow",
  "Local Entity",
  "Local Citation",
  "Social Profile",
] as const;

export type BacklinkStep = (typeof BACKLINK_STEPS)[number];
export type BacklinkStatus = (typeof BACKLINK_STATUSES)[number];
export type BacklinkLinkType = (typeof BACKLINK_LINK_TYPES)[number];

export interface BacklinkTrackerItem {
  id: string;
  step: BacklinkStep;
  platform: string;
  linkType: BacklinkLinkType;
  targetUrl: string;
  anchorText: string;
  liveUrl: string;
  status: BacklinkStatus;
  indexed: boolean;
  following: boolean;
  nextCheckDate: string;
  followNote: string;
  notes: string;
  updatedAt: string;
}

export interface EntityChecklistItem {
  id: string;
  group: "image" | "profile";
  filename?: string;
  label: string;
  hint: string;
}

export type MissionId = "M1" | "M2" | "M3" | "M4" | "M5" | "M6";
export type MissionGateStatus = "LOCKED" | "ACTIVE" | "PASS";
export type MissionDueAlert = "OVERDUE" | "DUE_SOON" | "ON_TRACK" | "DONE";

export interface MissionCriterionResult {
  id: string;
  label: string;
  passed: boolean;
  progressText: string;
}

export interface MissionDefinition {
  id: MissionId;
  code: MissionId;
  title: string;
  shortTitle: string;
  defaultDueDate: string;
  previousMissionId: MissionId | null;
  checkKey?: "gbp_sameas_updated" | "gsc_round1_audited";
  checkLabel?: string;
}

export interface EvaluatedMission extends MissionDefinition {
  dueDate: string;
  status: MissionGateStatus;
  dueAlert: MissionDueAlert;
  daysRemaining: number;
  completedCriteria: number;
  totalCriteria: number;
  criteria: MissionCriterionResult[];
}

export interface BacklinkTrackerState {
  items: BacklinkTrackerItem[];
  checklist: Record<string, boolean>;
  missionDueDates: Record<MissionId, string>;
  missionChecks: Record<string, boolean>;
  updatedAt: string;
}

export const MISSION_DEFINITIONS: MissionDefinition[] = [
  {
    id: "M1",
    code: "M1",
    title: "Khóa nền tảng Entity & Kênh sẵn có",
    shortTitle: "Nền tảng Entity",
    defaultDueDate: "2026-12-27",
    previousMissionId: null,
  },
  {
    id: "M2",
    code: "M2",
    title: "Tạo & Xác minh Google Business Profile",
    shortTitle: "Google Business",
    defaultDueDate: "2027-01-03",
    previousMissionId: "M1",
    checkKey: "gbp_sameas_updated",
    checkLabel: "Đã xác nhận cập nhật link Google Business Profile vào sameAs (hoặc đã gửi kỹ thuật bổ sung)",
  },
  {
    id: "M3",
    code: "M3",
    title: "Phủ Social Entity & Local Citations",
    shortTitle: "Social & Citations",
    defaultDueDate: "2027-01-10",
    previousMissionId: "M2",
  },
  {
    id: "M4",
    code: "M4",
    title: "Triển khai Backlink Ngữ cảnh sạch",
    shortTitle: "Backlink Ngữ cảnh",
    defaultDueDate: "2027-01-17",
    previousMissionId: "M3",
  },
  {
    id: "M5",
    code: "M5",
    title: "Kiểm toán GSC Kỳ 1 & Kéo Index",
    shortTitle: "GSC & Kéo Index",
    defaultDueDate: "2027-01-24",
    previousMissionId: "M4",
    checkKey: "gsc_round1_audited",
    checkLabel: "Đã hoàn tất đối chiếu báo cáo Google Search Console Kỳ 1 (sau 21–30 ngày)",
  },
  {
    id: "M6",
    code: "M6",
    title: "Mở rộng Authority Backlink (Guest Post / Đối tác Cần Thơ)",
    shortTitle: "Authority Backlink",
    defaultDueDate: "2027-02-15",
    previousMissionId: "M5",
  },
];

export const DEFAULT_MISSION_DUE_DATES: Record<MissionId, string> = {
  M1: "2026-12-27",
  M2: "2027-01-03",
  M3: "2027-01-10",
  M4: "2027-01-17",
  M5: "2027-01-24",
  M6: "2027-02-15",
};

export const DEFAULT_MISSION_CHECKS: Record<string, boolean> = {
  gbp_sameas_updated: false,
  gsc_round1_audited: false,
};

const DOMAIN = siteConfig.brand.domain.replace(/\/$/, "");
const HOTLINE_E164 = `+84${siteConfig.contact.hotlineRaw.replace(/^0/, "")}`;
const OPENING_HOURS = `${siteConfig.contact.openingHours.opens} – ${siteConfig.contact.openingHours.closes} (Thứ 2 – Chủ Nhật)`;
const GEO_DISPLAY = `${siteConfig.contact.geo.latitude}, ${siteConfig.contact.geo.longitude}`;

export const ENTITY_NAP_FIELDS = [
  { key: "brand", label: "Tên thương hiệu", value: siteConfig.brand.name },
  { key: "partnerRole", label: "Vai trò pháp lý", value: siteConfig.contact.partnerRole },
  { key: "address", label: "Địa chỉ văn phòng", value: siteConfig.contact.address },
  { key: "hotline", label: "Hotline tư vấn lắp mới", value: `${siteConfig.contact.hotlineDisplay} (${HOTLINE_E164})` },
  { key: "zalo", label: "Zalo chính thức", value: siteConfig.contact.zaloUrl },
  { key: "facebook", label: "Facebook Fanpage", value: siteConfig.contact.messengerUrl },
  { key: "email", label: "Email liên hệ", value: siteConfig.contact.supportEmail },
  { key: "hours", label: "Giờ mở cửa", value: OPENING_HOURS },
  { key: "geo", label: "Tọa độ Google Maps", value: GEO_DISPLAY },
  { key: "areas", label: "Khu vực phục vụ", value: "Thành phố Cần Thơ, Sóc Trăng, Hậu Giang và Đồng bằng sông Cửu Long" },
  { key: "website", label: "Website chính thức", value: DOMAIN },
] as const;

export function buildFullNapText(): string {
  return ENTITY_NAP_FIELDS.map((f) => `${f.label}: ${f.value}`).join("\n");
}

export const ENTITY_BIOS = [
  {
    id: "bio-tiktok",
    channel: "Bio TikTok (ngắn gọn)",
    recommendedMax: 80,
    text: `Lắp mạng FPT Cần Thơ • SKY 195K & Combo 220K tặng Camera AI • Zalo ${siteConfig.contact.hotlineDisplay}`,
  },
  {
    id: "bio-x-zalo",
    channel: "Bio X / Zalo",
    recommendedMax: 160,
    text: `${siteConfig.brand.name} (${DOMAIN}) — Lắp mạng FPT Wi-Fi 6 Cần Thơ, ĐBSCL. SKY 195K & Combo 220K tặng Camera AI. Hotline: ${siteConfig.contact.hotlineDisplay}.`,
  },
  {
    id: "bio-fanpage-pinterest",
    channel: "Fanpage / Pinterest",
    recommendedMax: 255,
    text: `${siteConfig.brand.name} là kênh đại lý tiếp nhận đăng ký Internet FPT Wi-Fi 6, FPT Play & Camera AI tại Cần Thơ và ĐBSCL. Gói SKY 195K & Combo GIGA 220K (gồm VAT) tặng 1 Camera FPT AI (Play 4/IQ 4S), không yêu cầu trả trước, miễn phí lắp đặt & Cloud 7 ngày.`,
  },
  {
    id: "bio-gbp-youtube",
    channel: "Google Business Profile & YouTube",
    recommendedMax: 750,
    text: `${siteConfig.brand.name} (${DOMAIN}) — ${siteConfig.contact.partnerRole} tại ${siteConfig.contact.address}. Tư vấn đăng ký mới Internet FPT Wi-Fi 6, FPT Play (Ngoại Hạng Anh) & FPT Camera AI tại Cần Thơ, Sóc Trăng, Hậu Giang. Gói SKY 195K & Combo GIGA 220K (gồm VAT) tặng 1 Camera AI (Play 4/IQ 4S), không yêu cầu trả trước, miễn phí lắp đặt & Cloud trọn đời 7 ngày chuyển động. ${CAMERA_ADDON_PRICING.summary} Giờ mở cửa: ${OPENING_HOURS}. Hotline/Zalo: ${siteConfig.contact.hotlineDisplay} (bảo hành kỹ thuật: 1900 6600 / Hi FPT).`,
  },
  {
    id: "bio-local-citations",
    channel: "Danh bạ doanh nghiệp / Local Citations",
    recommendedMax: 500,
    text: `${siteConfig.brand.name} — Văn phòng tiếp nhận đăng ký lắp mạng FPT tại ${siteConfig.contact.address}. Chuyên tư vấn gói Internet Wi-Fi 6 (SKY 195.000đ/tháng), Combo Ngoại Hạng Anh (Combo GIGA 220.000đ/tháng — đã gồm 10% VAT) đều tặng 1 Camera FPT AI chọn Play 4 hoặc IQ 4S, không cần trả trước, miễn phí lắp đặt Camera và Cloud trọn đời 7 ngày chuyển động. Liên hệ: ${siteConfig.contact.hotlineDisplay} | ${siteConfig.contact.supportEmail} | ${DOMAIN}.`,
  },
] as const;

export const ENTITY_IMAGE_CHECKLIST: EntityChecklistItem[] = [
  {
    id: "img-logo",
    group: "image",
    filename: "logo-gofpt-lap-mang-fpt-can-tho.png",
    label: "Logo vuông GoFPT chuẩn SEO",
    hint: "Dùng làm ảnh đại diện đồng nhất cho GBP, Fanpage, Zalo, YouTube, danh bạ.",
  },
  {
    id: "img-cover",
    group: "image",
    filename: "bia-lap-mang-fpt-sieu-toc-can-tho.jpg",
    label: "Ảnh bìa thương hiệu Cần Thơ",
    hint: "Ảnh bìa ngang (16:9 / 1200×630) hiển thị rõ hotline 0878 800 400 & gofpt.vn.",
  },
  {
    id: "img-modem",
    group: "image",
    filename: "modem-wifi-6-fpt-can-tho.jpg",
    label: "Ảnh thật Modem Wi-Fi 6 FPT",
    hint: "Ảnh thiết bị thực tế (không dùng ảnh AI giả thiết bị) cho thẻ dịch vụ GBP.",
  },
  {
    id: "img-camera",
    group: "image",
    filename: "camera-fpt-ai-play-4-iq-4s.jpg",
    label: "Ảnh FPT Camera AI Play 4 & IQ 4S",
    hint: "Minh họa 2 mẫu Camera được tặng cho gói SKY 195K & Combo GIGA 220K.",
  },
  {
    id: "img-combo",
    group: "image",
    filename: "combo-giga-220k-ngoai-hang-anh-fpt.jpg",
    label: "Ảnh thẻ sản phẩm Combo GIGA 220K",
    hint: "Dùng cho thẻ sản phẩm GBP & bài chia sẻ Ngoại Hạng Anh.",
  },
  {
    id: "img-office",
    group: "image",
    filename: "van-phong-fpt-ninh-kieu-can-tho.jpg",
    label: "Ảnh văn phòng Số 10 Phan Văn Trị",
    hint: "Tăng độ tin cậy xác minh Google Business Profile tại Phường Ninh Kiều.",
  },
  {
    id: "profile-fanpage-nap",
    group: "profile",
    label: "Kiểm tra & đồng bộ NAP Fanpage Facebook (fpttelecomonline51)",
    hint: `Đối chiếu đúng địa chỉ, hotline ${siteConfig.contact.hotlineDisplay}, giờ ${siteConfig.contact.openingHours.opens}–${siteConfig.contact.openingHours.closes} và link ${DOMAIN}.`,
  },
];

export const TOP_BACKLINK_TARGETS = [
  {
    route: "/",
    url: `${DOMAIN}/`,
    share: "25%",
    label: "Trang chủ",
    anchors: ["gofpt.vn", "Lắp Mạng FPT Siêu Tốc", "tư vấn lắp mạng FPT Wi-Fi 6"],
  },
  {
    route: "/fpt-can-tho",
    url: `${DOMAIN}/fpt-can-tho`,
    share: "20%",
    label: "Local SEO Cần Thơ",
    anchors: ["lắp mạng FPT Cần Thơ", "FPT Cần Thơ tại gofpt.vn", `${DOMAIN}/fpt-can-tho`],
  },
  {
    route: "/bang-gia",
    url: `${DOMAIN}/bang-gia`,
    share: "15%",
    label: "Bảng giá thương mại",
    anchors: ["bảng giá lắp mạng FPT", "bảng giá gói SKY 195K và Combo GIGA 220K"],
  },
  {
    route: "/combo-ngoai-hang-anh",
    url: `${DOMAIN}/combo-ngoai-hang-anh`,
    share: "15%",
    label: "Combo GIGA 220K (EPL)",
    anchors: ["Combo GIGA 220K xem Ngoại Hạng Anh", "gói 220K FPT"],
  },
  {
    route: "/lap-mang-fpt",
    url: `${DOMAIN}/lap-mang-fpt`,
    share: "10%",
    label: "Trụ cột đăng ký",
    anchors: ["hướng dẫn đăng ký lắp mạng FPT", "chọn gói Internet FPT gia đình"],
  },
  {
    route: "/camera-fpt",
    url: `${DOMAIN}/camera-fpt`,
    share: "10%",
    label: "Camera FPT AI",
    anchors: ["Camera FPT AI Play 4 và IQ 4S", "chính sách tặng 1 Camera FPT AI"],
  },
  {
    route: "/tin-tuc/bang-gia-lap-mang-fpt-can-tho-khuyen-mai-moi-nhat",
    url: `${DOMAIN}/tin-tuc/bang-gia-lap-mang-fpt-can-tho-khuyen-mai-moi-nhat`,
    share: "5%",
    label: "Bài trụ cột Cần Thơ (3.4C #1)",
    anchors: ["bảng giá lắp mạng FPT Cần Thơ mới nhất", "ưu đãi lắp mạng FPT tại Cần Thơ"],
  },
] as const;

export function createDefaultBacklinkTrackerState(): BacklinkTrackerState {
  const now = new Date().toISOString();
  const checklist: Record<string, boolean> = {};
  for (const item of ENTITY_IMAGE_CHECKLIST) {
    checklist[item.id] = false;
  }

  const items: BacklinkTrackerItem[] = [
    {
      id: "bl-seed-fb",
      step: "Bước 1",
      platform: "Facebook Fanpage (fpttelecomonline51)",
      linkType: "Social Profile",
      targetUrl: `${DOMAIN}/`,
      anchorText: siteConfig.brand.name,
      liveUrl: siteConfig.contact.messengerUrl,
      status: "ĐANG LÀM",
      indexed: false,
      following: false,
      nextCheckDate: "",
      followNote: "",
      notes: "Cập nhật đồng bộ địa chỉ, hotline, giờ mở cửa 07:30–21:30 và website gofpt.vn.",
      updatedAt: now,
    },
    {
      id: "bl-seed-zalo",
      step: "Bước 1",
      platform: "Zalo Official / Cá nhân tư vấn",
      linkType: "Social Profile",
      targetUrl: `${DOMAIN}/`,
      anchorText: "gofpt.vn",
      liveUrl: siteConfig.contact.zaloUrl,
      status: "PASS",
      indexed: false,
      following: false,
      nextCheckDate: "",
      followNote: "",
      notes: "Đã khai báo trong sameAs JSON-LD; kiểm tra lại phần giới thiệu & ảnh đại diện.",
      updatedAt: now,
    },
    {
      id: "bl-seed-gbp-main",
      step: "Bước 1",
      platform: "Google Business Profile (GBP chính)",
      linkType: "Local Entity",
      targetUrl: `${DOMAIN}/fpt-can-tho`,
      anchorText: "lắp mạng FPT Cần Thơ",
      liveUrl: "",
      status: "CHỜ LÀM",
      indexed: false,
      following: false,
      nextCheckDate: "",
      followNote: "",
      notes: `Khởi tạo & xác minh tại ${siteConfig.contact.address} (tọa độ ${GEO_DISPLAY}).`,
      updatedAt: now,
    },
    {
      id: "bl-seed-gbp-sky",
      step: "Bước 2",
      platform: "GBP — Thẻ sản phẩm Gói SKY 195K",
      linkType: "Local Entity",
      targetUrl: `${DOMAIN}/wifi-6`,
      anchorText: "Gói SKY 195K Wi-Fi 6 tặng Camera AI",
      liveUrl: "",
      status: "CHỜ LÀM",
      indexed: false,
      following: false,
      nextCheckDate: "",
      followNote: "",
      notes: "Ghi rõ 195.000đ/tháng gồm VAT, tặng 1 Camera AI Play 4/IQ 4S, không yêu cầu trả trước.",
      updatedAt: now,
    },
    {
      id: "bl-seed-gbp-combo",
      step: "Bước 2",
      platform: "GBP — Thẻ sản phẩm Combo GIGA 220K",
      linkType: "Local Entity",
      targetUrl: `${DOMAIN}/combo-ngoai-hang-anh`,
      anchorText: "Combo GIGA 220K Ngoại Hạng Anh",
      liveUrl: "",
      status: "CHỜ LÀM",
      indexed: false,
      following: false,
      nextCheckDate: "",
      followNote: "",
      notes: "Trỏ về /combo-ngoai-hang-anh hỗ trợ cụm từ khóa gói 220k fpt.",
      updatedAt: now,
    },
    {
      id: "bl-seed-gbp-camera",
      step: "Bước 2",
      platform: "GBP — Thẻ sản phẩm FPT Camera AI",
      linkType: "Local Entity",
      targetUrl: `${DOMAIN}/camera-fpt`,
      anchorText: "Camera FPT AI Play 4 & IQ 4S",
      liveUrl: "",
      status: "CHỜ LÀM",
      indexed: false,
      following: false,
      nextCheckDate: "",
      followNote: "",
      notes: "Nêu rõ giá mua thêm 400.000đ/thiết bị, Cloud 7 ngày mua riêng 35K/50K.",
      updatedAt: now,
    },
    {
      id: "bl-seed-gbp-pricing",
      step: "Bước 2",
      platform: "GBP — Thẻ dịch vụ Bảng giá FPT",
      linkType: "Local Entity",
      targetUrl: `${DOMAIN}/bang-gia`,
      anchorText: "Bảng giá lắp mạng FPT mới nhất",
      liveUrl: "",
      status: "CHỜ LÀM",
      indexed: false,
      following: false,
      nextCheckDate: "",
      followNote: "",
      notes: "Gắn nút Tìm hiểu thêm trỏ trực tiếp về trang /bang-gia.",
      updatedAt: now,
    },
  ];

  return {
    items,
    checklist,
    missionDueDates: { ...DEFAULT_MISSION_DUE_DATES },
    missionChecks: { ...DEFAULT_MISSION_CHECKS },
    updatedAt: now,
  };
}

function isHttpUrl(value: string): boolean {
  return /^https?:\/\/[^\s]+$/i.test((value || "").trim());
}

function normalizeRoute(url: string): string {
  const trimmed = (url || "").trim().replace(/^https?:\/\/[^/]+/i, "");
  if (!trimmed || trimmed === "/") return "/";
  return trimmed.replace(/\/+$/, "");
}

export function getVnTodayIso(nowMs = Date.now()): string {
  return new Date(nowMs + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

function diffDaysIso(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${toIso}T00:00:00Z`);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0;
  return Math.round((to - from) / 86400000);
}

const TOP_TARGET_ROUTES = new Set<string>(TOP_BACKLINK_TARGETS.map((t) => t.route));
const REQUIRED_GBP_CARD_ROUTES = ["/bang-gia", "/combo-ngoai-hang-anh", "/camera-fpt", "/wifi-6"] as const;

export function evaluateMissions(
  state: BacklinkTrackerState,
  todayIso = getVnTodayIso()
): EvaluatedMission[] {
  const items = state.items || [];
  const checklist = state.checklist || {};
  const missionChecks = state.missionChecks || {};
  const dueDates = { ...DEFAULT_MISSION_DUE_DATES, ...(state.missionDueDates || {}) };

  const checklistTotal = ENTITY_IMAGE_CHECKLIST.length;
  const checklistDone = ENTITY_IMAGE_CHECKLIST.filter((c) => Boolean(checklist[c.id])).length;

  const fbPassed = items.some(
    (i) =>
      (i.id === "bl-seed-fb" || /facebook|fanpage/i.test(i.platform)) &&
      i.status === "PASS" &&
      isHttpUrl(i.liveUrl)
  );
  const zaloPassed = items.some(
    (i) =>
      (i.id === "bl-seed-zalo" || /zalo/i.test(i.platform)) &&
      i.status === "PASS" &&
      isHttpUrl(i.liveUrl)
  );

  const gbpMainPassed = items.some(
    (i) =>
      (i.id === "bl-seed-gbp-main" || /gbp\s*chính|google\s*business\s*profile/i.test(i.platform)) &&
      i.status === "PASS" &&
      isHttpUrl(i.liveUrl)
  );
  const gbpCardsDoneCount = REQUIRED_GBP_CARD_ROUTES.filter((route) =>
    items.some(
      (i) =>
        i.status === "PASS" &&
        normalizeRoute(i.targetUrl) === route &&
        (i.linkType === "Local Entity" || /gbp/i.test(i.platform))
    )
  ).length;
  const gbpSameAsChecked = Boolean(missionChecks.gbp_sameas_updated);

  const step3SocialPass = items.filter(
    (i) => i.step === "Bước 3" && i.status === "PASS" && (i.linkType === "Social Profile" || /web\s*2\.0/i.test(i.platform))
  ).length;
  const step3CitationPass = items.filter(
    (i) => i.step === "Bước 3" && i.status === "PASS" && i.linkType === "Local Citation"
  ).length;

  const step4PassItems = items.filter((i) => i.step === "Bước 4" && i.status === "PASS");
  const step4DistinctTopRoutes = new Set(
    step4PassItems.map((i) => normalizeRoute(i.targetUrl)).filter((r) => TOP_TARGET_ROUTES.has(r))
  ).size;

  const step1To4Pass = items.filter(
    (i) =>
      (i.step === "Bước 1" || i.step === "Bước 2" || i.step === "Bước 3" || i.step === "Bước 4") &&
      i.status === "PASS"
  );
  const step1To4TrackedOk = step1To4Pass.filter(
    (i) => i.indexed || (i.following && /^\d{4}-\d{2}-\d{2}$/.test(i.nextCheckDate || ""))
  ).length;
  const allStep1To4Covered = step1To4Pass.length > 0 && step1To4TrackedOk === step1To4Pass.length;
  const gscRound1Checked = Boolean(missionChecks.gsc_round1_audited);

  const step5PassIndexed = items.filter(
    (i) => i.step === "Bước 5" && i.status === "PASS" && i.indexed
  ).length;

  const criteriaByMission: Record<MissionId, MissionCriterionResult[]> = {
    M1: [
      {
        id: "m1-checklist",
        label: "Hoàn tất 7/7 checklist ảnh gốc & đồng bộ NAP Fanpage",
        passed: checklistDone >= checklistTotal,
        progressText: `${checklistDone}/${checklistTotal}`,
      },
      {
        id: "m1-fb",
        label: "Facebook Fanpage đạt PASS với URL hợp lệ (http/https)",
        passed: fbPassed,
        progressText: fbPassed ? "1/1" : "0/1",
      },
      {
        id: "m1-zalo",
        label: "Zalo chính thức đạt PASS với URL hợp lệ (http/https)",
        passed: zaloPassed,
        progressText: zaloPassed ? "1/1" : "0/1",
      },
    ],
    M2: [
      {
        id: "m2-gbp-main",
        label: "Google Business Profile chính đạt PASS với URL hợp lệ",
        passed: gbpMainPassed,
        progressText: gbpMainPassed ? "1/1" : "0/1",
      },
      {
        id: "m2-gbp-cards",
        label: "4 thẻ sản phẩm GBP (/bang-gia, /combo-ngoai-hang-anh, /camera-fpt, /wifi-6) đạt PASS",
        passed: gbpCardsDoneCount >= 4,
        progressText: `${gbpCardsDoneCount}/4`,
      },
      {
        id: "m2-sameas",
        label: "Xác nhận đã cập nhật link GBP vào sameAs (gbp_sameas_updated)",
        passed: gbpSameAsChecked,
        progressText: gbpSameAsChecked ? "Đã tick" : "Chưa tick",
      },
    ],
    M3: [
      {
        id: "m3-social",
        label: "Tối thiểu 5 mục Bước 3 loại Social Profile / Web 2.0 đạt PASS",
        passed: step3SocialPass >= 5,
        progressText: `${step3SocialPass}/5`,
      },
      {
        id: "m3-citations",
        label: "Tối thiểu 3 mục Bước 3 loại Local Citation đạt PASS",
        passed: step3CitationPass >= 3,
        progressText: `${step3CitationPass}/3`,
      },
    ],
    M4: [
      {
        id: "m4-count",
        label: "Tối thiểu 5 mục Bước 4 đạt PASS",
        passed: step4PassItems.length >= 5,
        progressText: `${step4PassItems.length}/5`,
      },
      {
        id: "m4-targets",
        label: "Trỏ về ít nhất 3 URL đích khác nhau thuộc Top 7 URL mục tiêu",
        passed: step4DistinctTopRoutes >= 3,
        progressText: `${step4DistinctTopRoutes}/3 URL`,
      },
    ],
    M5: [
      {
        id: "m5-coverage",
        label: "Mọi mục PASS của Bước 1..4 đã indexed=true hoặc đang Follow kèm ngày kiểm tra",
        passed: allStep1To4Covered,
        progressText: `${step1To4TrackedOk}/${step1To4Pass.length}`,
      },
      {
        id: "m5-gsc",
        label: "Xác nhận đã kiểm toán GSC Kỳ 1 (gsc_round1_audited)",
        passed: gscRound1Checked,
        progressText: gscRound1Checked ? "Đã tick" : "Chưa tick",
      },
    ],
    M6: [
      {
        id: "m6-authority",
        label: "Tối thiểu 2 mục Bước 5 đạt PASS và đã Index (indexed=true)",
        passed: step5PassIndexed >= 2,
        progressText: `${step5PassIndexed}/2`,
      },
    ],
  };

  const results: EvaluatedMission[] = [];
  let prevPassed = true;

  for (const def of MISSION_DEFINITIONS) {
    const criteria = criteriaByMission[def.id];
    const completedCriteria = criteria.filter((c) => c.passed).length;
    const totalCriteria = criteria.length;
    const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(dueDates[def.id] || "")
      ? dueDates[def.id]
      : def.defaultDueDate;
    const daysRemaining = diffDaysIso(todayIso, dueDate);

    let status: MissionGateStatus;
    if (!prevPassed) {
      status = "LOCKED";
    } else if (completedCriteria === totalCriteria) {
      status = "PASS";
    } else {
      status = "ACTIVE";
    }

    let dueAlert: MissionDueAlert;
    if (status === "PASS") {
      dueAlert = "DONE";
    } else if (daysRemaining < 0) {
      dueAlert = "OVERDUE";
    } else if (daysRemaining <= 2) {
      dueAlert = "DUE_SOON";
    } else {
      dueAlert = "ON_TRACK";
    }

    results.push({
      ...def,
      dueDate,
      status,
      dueAlert,
      daysRemaining,
      completedCriteria,
      totalCriteria,
      criteria,
    });

    prevPassed = status === "PASS";
  }

  return results;
}

function icsEscape(s: string): string {
  return String(s || "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function addOneDayIso(dateIso: string): string {
  const ms = Date.parse(`${dateIso}T00:00:00Z`);
  if (!Number.isFinite(ms)) return dateIso;
  return new Date(ms + 86400000).toISOString().slice(0, 10);
}

export function buildBacklinkRemindersIcs(
  state: BacklinkTrackerState,
  missions: EvaluatedMission[]
): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GoFPT.vn//SEO 3.8 Backlink Reminders//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const m of missions) {
    if (m.status === "PASS") continue;
    const dtStart = m.dueDate.replace(/-/g, "");
    const dtEnd = addOneDayIso(m.dueDate).replace(/-/g, "");
    const summary = `[GOFPT SEO ${m.code}] Hạn: ${m.title}`;
    const desc = `Trạng thái: ${m.status} (${m.completedCriteria}/${m.totalCriteria} tiêu chí). Kiểm tra tại ${DOMAIN}/admin.`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:gofpt-mission-${m.code}@gofpt.vn`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:${icsEscape(summary)}`,
      `DESCRIPTION:${icsEscape(desc)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEscape(summary)}`,
      "TRIGGER:-P1D",
      "END:VALARM",
      "END:VEVENT"
    );
  }

  for (const item of state.items || []) {
    if (!item.following || !/^\d{4}-\d{2}-\d{2}$/.test(item.nextCheckDate || "")) continue;
    const dtStart = item.nextCheckDate.replace(/-/g, "");
    const dtEnd = addOneDayIso(item.nextCheckDate).replace(/-/g, "");
    const summary = `[GOFPT Follow] Kiểm tra ${item.platform}`;
    const desc = `Bước: ${item.step} | Trạng thái: ${item.status} | URL đích: ${item.targetUrl}${item.followNote ? ` | Ghi chú: ${item.followNote}` : ""}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:gofpt-follow-${item.id}@gofpt.vn`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:${icsEscape(summary)}`,
      `DESCRIPTION:${icsEscape(desc)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEscape(summary)}`,
      "TRIGGER:-P1D",
      "END:VALARM",
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
