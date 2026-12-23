import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const ROOT = "/Users/macbookairm2/.gemini/antigravity/scratch/gofpt-ui-ux-2-1";
const PUB = path.join(ROOT, "public/images");
const OPT = path.join(PUB, "opt");
const LIFE_OUT = path.join(PUB, "lifestyle");
const EV = "/Users/macbookairm2/.gemini/antigravity/scratch/fpt-sieutoc/.ai/evidence/ui-ux-2-1";
const ART = "/Users/macbookairm2/.gemini/antigravity/brain/28c866e5-a7da-4bd6-828d-65ca72c7208f";

fs.mkdirSync(path.join(OPT, "hero"), { recursive: true });
fs.mkdirSync(path.join(OPT, "products"), { recursive: true });
fs.mkdirSync(path.join(OPT, "banners"), { recursive: true });
fs.mkdirSync(LIFE_OUT, { recursive: true });
fs.mkdirSync(EV, { recursive: true });

const LIFESTYLE_SOURCES = [
  { id: "family-tv", label: "Gia đình xem TV", file: "lifestyle_family_tv_1797986225783.jpg", widths: [480, 800] },
  { id: "football-home", label: "Xem bóng đá tại nhà", file: "lifestyle_football_home_1797986238320.jpg", widths: [480, 800] },
  { id: "online-study", label: "Học tập trực tuyến", file: "lifestyle_online_study_1797986207420.jpg", widths: [480, 800] },
  { id: "wfh", label: "Làm việc tại nhà (WFH)", file: "lifestyle_wfh_1797986206775.jpg", widths: [480, 800] },
  { id: "gaming", label: "Gaming ping thấp", file: "lifestyle_gaming_v2_1797986261257.jpg", widths: [480, 800] },
  { id: "wifi-coverage", label: "Wi-Fi phủ sóng nhà tầng", file: "lifestyle_home_wifi_coverage_1797986238783.jpg", widths: [480, 800] },
  { id: "home-security", label: "An ninh gia đình", file: "lifestyle_home_security_1797986241342.jpg", widths: [480, 800] },
  { id: "cantho-home", label: "Không gian sống Cần Thơ", file: "lifestyle_cantho_home_1797986238232.jpg", widths: [480, 960] },
];

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function kb(bytes) {
  return Number((bytes / 1024).toFixed(1));
}

async function emitVariants(src, outDir, baseName, widths, formats, qualityAvif = 52, qualityWebp = 78) {
  const srcBytes = fs.statSync(src).size;
  const meta = await sharp(src).metadata();
  const entries = [];
  for (const w of widths) {
    const targetW = Math.min(w, meta.width || w);
    const pipe = sharp(src).rotate().resize({ width: targetW, withoutEnlargement: true });
    for (const fmt of formats) {
      const outName = `${baseName}-${w}.${fmt}`;
      const outPath = path.join(outDir, outName);
      if (fmt === "avif") {
        await pipe.clone().avif({ quality: qualityAvif, effort: 5 }).toFile(outPath);
      } else {
        await pipe.clone().webp({ quality: qualityWebp, effort: 5 }).toFile(outPath);
      }
      const outBytes = fs.statSync(outPath).size;
      entries.push({ out: path.relative(PUB, outPath), format: fmt, width: targetW, bytes: outBytes, kb: kb(outBytes) });
    }
  }
  return {
    source: path.relative(PUB, src),
    origWidth: meta.width,
    origHeight: meta.height,
    origBytes: srcBytes,
    origKb: kb(srcBytes),
    variants: entries,
  };
}

function svgLabel(title, subtitle, width = 400, height = 44) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="#063865"/>
      <text x="12" y="19" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#FFFFFF">${esc(title)}</text>
      <text x="12" y="35" font-family="Arial, sans-serif" font-size="11" fill="#E4F2FF">${esc(subtitle)}</text>
    </svg>`
  );
}

async function buildContactSheet(items) {
  const cols = 4;
  const cellW = 400;
  const imgH = 260;
  const lblH = 44;
  const gap = 16;
  const pad = 20;
  const titleH = 54;
  const rows = Math.ceil(items.length / cols);
  const W = pad * 2 + cols * cellW + (cols - 1) * gap;
  const H = pad * 2 + titleH + rows * (imgH + lblH) + (rows - 1) * gap;

  const composites = [
    {
      input: Buffer.from(
        `<svg width="${W}" height="${titleH}" xmlns="http://www.w3.org/2000/svg">
          <rect width="${W}" height="${titleH}" fill="#FFFFFF"/>
          <text x="0" y="24" font-family="Arial, sans-serif" font-size="22" font-weight="800" fill="#063865">GOFPT UI/UX 2.1 — Contact Sheet: 8 Ảnh AI Lifestyle (Chuẩn DSLR Việt Nam)</text>
          <text x="0" y="45" font-family="Arial, sans-serif" font-size="13" fill="#475569">Tối ưu AVIF + WebP (không logo, không thiết bị AI, không nhân viên FPT giả, không bản quyền thể thao)</text>
        </svg>`
      ),
      top: pad,
      left: pad,
    },
  ];

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = pad + c * (cellW + gap);
    const y = pad + titleH + r * (imgH + lblH + gap);
    const thumb = await sharp(it.srcPath)
      .resize(cellW, imgH, { fit: "cover", position: "attention" })
      .toBuffer();
    const avifVar = it.report.variants.find((v) => v.format === "avif" && v.width >= 760) || it.report.variants.find((v) => v.format === "avif");
    const avifSm = it.report.variants.find((v) => v.format === "avif" && v.width === 480);
    const webpVar = it.report.variants.find((v) => v.format === "webp" && v.width >= 760) || it.report.variants.find((v) => v.format === "webp");
    composites.push({ input: thumb, top: y, left: x });
    composites.push({
      input: svgLabel(
        `${i + 1}. ${it.label}`,
        `AVIF 480: ${avifSm?.kb ?? "-"}KB · ${avifVar?.width}px: ${avifVar?.kb ?? "-"}KB · WebP: ${webpVar?.kb ?? "-"}KB`,
        cellW,
        lblH
      ),
      top: y + imgH,
      left: x,
    });
  }

  await sharp({
    create: { width: W, height: H, channels: 4, background: { r: 247, g: 248, b: 250, alpha: 1 } },
  })
    .composite(composites)
    .png({ compressionLevel: 8 })
    .toFile(path.join(EV, "CONTACT-SHEET-LIFESTYLE.png"));
}

async function buildBeforeAfterSheet() {
  const pairs = [
    { title: "Hero Desktop (home.jpg)", orig: path.join(PUB, "hero/home.jpg"), comp: path.join(OPT, "hero/home-1440.avif") },
    { title: "Hero Mobile (home-sm.jpg)", orig: path.join(PUB, "hero/home-sm.jpg"), comp: path.join(OPT, "hero/home-sm-760.avif") },
    { title: "Camera FPT AI", orig: path.join(PUB, "products/camera-fpt-ai.png"), comp: path.join(OPT, "products/camera-fpt-ai-480.webp") },
    { title: "Combo VVIP Banner", orig: path.join(PUB, "banners/combo-vvip-official.jpg"), comp: path.join(OPT, "banners/combo-vvip-official-800.avif") },
  ];
  const cellW = 380;
  const imgH = 240;
  const lblH = 42;
  const gap = 14;
  const pad = 20;
  const titleH = 50;
  const W = pad * 2 + cellW * 2 + gap;
  const H = pad * 2 + titleH + pairs.length * (imgH + lblH + gap);

  const composites = [
    {
      input: Buffer.from(
        `<svg width="${W}" height="${titleH}" xmlns="http://www.w3.org/2000/svg">
          <rect width="${W}" height="${titleH}" fill="#FFFFFF"/>
          <text x="0" y="23" font-family="Arial, sans-serif" font-size="20" font-weight="800" fill="#063865">So sánh trực quan: ẢNH GỐC (trái) vs ẢNH NÉN (phải)</text>
          <text x="0" y="42" font-family="Arial, sans-serif" font-size="12.5" fill="#475569">Ảnh gốc vẫn được bảo toàn 100% — các bản AVIF/WebP phục vụ tối ưu qua &lt;picture&gt;</text>
        </svg>`
      ),
      top: pad,
      left: pad,
    },
  ];

  for (let i = 0; i < pairs.length; i++) {
    const p = pairs[i];
    const y = pad + titleH + i * (imgH + lblH + gap);
    const ob = kb(fs.statSync(p.orig).size);
    const cb = kb(fs.statSync(p.comp).size);
    const pct = Math.round(((cb - ob) / ob) * 100);
    const bufO = await sharp(p.orig).resize(cellW, imgH, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 1 } }).toBuffer();
    const bufC = await sharp(p.comp).resize(cellW, imgH, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 1 } }).toBuffer();
    composites.push({ input: bufO, top: y, left: pad });
    composites.push({ input: svgLabel(`GỐC: ${p.title}`, `${path.basename(p.orig)} · ${ob} KB`, cellW, lblH), top: y + imgH, left: pad });
    composites.push({ input: bufC, top: y, left: pad + cellW + gap });
    composites.push({ input: svgLabel(`NÉN: ${path.basename(p.comp)}`, `${cb} KB (${pct}%)`, cellW, lblH), top: y + imgH, left: pad + cellW + gap });
  }

  await sharp({
    create: { width: W, height: H, channels: 4, background: { r: 247, g: 248, b: 250, alpha: 1 } },
  })
    .composite(composites)
    .png({ compressionLevel: 8 })
    .toFile(path.join(EV, "ORIGINAL-VS-COMPRESSED.png"));
}

async function main() {
  const lockedChecksumsBefore = {
    "hero/home.jpg": sha256(path.join(PUB, "hero/home.jpg")),
    "hero/home-sm.jpg": sha256(path.join(PUB, "hero/home-sm.jpg")),
    "products/plan-cards/locked.webp": sha256(path.join(PUB, "products/plan-cards/locked.webp")),
    "products/plan-cards/camera.webp": sha256(path.join(PUB, "products/plan-cards/camera.webp")),
  };

  const report = {
    timestamp: new Date().toISOString(),
    tool: "sharp (build-time devDependency)",
    lockedOriginalsVerified: false,
    existing: [],
    lifestyle: [],
  };

  // Hero locked originals -> responsive AVIF + WebP (tuned for target budgets!)
  report.existing.push(await emitVariants(path.join(PUB, "hero/home.jpg"), path.join(OPT, "hero"), "home", [768, 1024, 1440], ["avif", "webp"], 48, 76));
  report.existing.push(await emitVariants(path.join(PUB, "hero/home-sm.jpg"), path.join(OPT, "hero"), "home-sm", [480, 760], ["avif", "webp"], 46, 74));

  // Heavy product images
  report.existing.push(await emitVariants(path.join(PUB, "products/camera-fpt-ai.png"), path.join(OPT, "products"), "camera-fpt-ai", [320, 480], ["webp"], 55, 78));
  report.existing.push(await emitVariants(path.join(PUB, "products/internet-family.png"), path.join(OPT, "products"), "internet-family", [184], ["webp"], 55, 78));
  report.existing.push(await emitVariants(path.join(PUB, "products/modem-fpt-wifi6-real.png"), path.join(OPT, "products"), "modem-fpt-wifi6-real", [320], ["webp"], 55, 80));
  report.existing.push(await emitVariants(path.join(PUB, "products/modem-wifi6-official.png"), path.join(OPT, "products"), "modem-wifi6-official", [250], ["webp"], 55, 80));
  report.existing.push(await emitVariants(path.join(PUB, "products/fpt-play-box-remote.webp"), path.join(OPT, "products"), "fpt-play-box-remote", [320, 540], ["webp"], 55, 78));

  // Heavy banners
  report.existing.push(await emitVariants(path.join(PUB, "banners/combo-vvip-official.jpg"), path.join(OPT, "banners"), "combo-vvip-official", [480, 800], ["avif", "webp"], 44, 72));
  report.existing.push(await emitVariants(path.join(PUB, "banners/ngoai-hang-anh-vong-12-fpt-play.jpg"), path.join(OPT, "banners"), "ngoai-hang-anh-vong-12-fpt-play", [480, 800], ["avif", "webp"], 42, 70));
  report.existing.push(await emitVariants(path.join(PUB, "banners/xem-bong-da-tai-nha.webp"), path.join(OPT, "banners"), "xem-bong-da-tai-nha", [480, 768, 1200], ["avif", "webp"], 45, 74));
  report.existing.push(await emitVariants(path.join(PUB, "banners/combo-epl-official.jpg"), path.join(OPT, "banners"), "combo-epl-official", [480, 800], ["avif", "webp"], 46, 74));
  report.existing.push(await emitVariants(path.join(PUB, "banners/fpt-award-banner.jpg"), path.join(OPT, "banners"), "fpt-award-banner", [480, 768, 1024], ["avif", "webp"], 45, 74));
  report.existing.push(await emitVariants(path.join(PUB, "banners/fpt-official-banner.jpg"), path.join(OPT, "banners"), "fpt-official-banner", [480, 768, 960], ["avif", "webp"], 45, 74));
  report.existing.push(await emitVariants(path.join(PUB, "banners/vietnam-network-map.png"), path.join(OPT, "banners"), "vietnam-network-map", [320], ["webp"], 55, 78));

  // New AI Lifestyle library (8 realistic Vietnamese photos)
  const contactItems = [];
  for (const item of LIFESTYLE_SOURCES) {
    const srcPath = path.join(ART, item.file);
    const rep = await emitVariants(srcPath, LIFE_OUT, item.id, item.widths, ["avif", "webp"], 46, 75);
    report.lifestyle.push({ id: item.id, label: item.label, ...rep });
    contactItems.push({ ...item, srcPath, report: rep });
  }

  // Verify locked originals untouched!
  const lockedChecksumsAfter = {
    "hero/home.jpg": sha256(path.join(PUB, "hero/home.jpg")),
    "hero/home-sm.jpg": sha256(path.join(PUB, "hero/home-sm.jpg")),
    "products/plan-cards/locked.webp": sha256(path.join(PUB, "products/plan-cards/locked.webp")),
    "products/plan-cards/camera.webp": sha256(path.join(PUB, "products/plan-cards/camera.webp")),
  };
  report.lockedOriginalsVerified = JSON.stringify(lockedChecksumsBefore) === JSON.stringify(lockedChecksumsAfter);
  report.lockedChecksums = lockedChecksumsAfter;

  await buildContactSheet(contactItems);
  await buildBeforeAfterSheet();

  fs.writeFileSync(path.join(EV, "IMAGE-OPT-REPORT.json"), JSON.stringify(report, null, 2));
  console.log("=== OPTIMIZATION COMPLETE ===");
  console.log("Locked originals intact:", report.lockedOriginalsVerified);
  for (const e of report.existing) {
    const summary = e.variants.map((v) => `${v.width}.${v.format}=${v.kb}KB`).join(", ");
    console.log(`  ${e.source} (${e.origKb}KB) -> ${summary}`);
  }
  console.log("=== LIFESTYLE (8 images) ===");
  for (const l of report.lifestyle) {
    const summary = l.variants.map((v) => `${v.width}.${v.format}=${v.kb}KB`).join(", ");
    console.log(`  ${l.id} (${l.origKb}KB) -> ${summary}`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
