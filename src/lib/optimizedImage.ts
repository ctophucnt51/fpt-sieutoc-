export interface OptImageEntry {
  avif?: string;
  webp: string;
  sizes?: string;
}

const OPT_MAP: Record<string, OptImageEntry> = {
  "/images/banners/combo-vvip-official.jpg": {
    avif: "/images/opt/banners/combo-vvip-official-480.avif 480w, /images/opt/banners/combo-vvip-official-800.avif 800w",
    webp: "/images/opt/banners/combo-vvip-official-480.webp 480w, /images/opt/banners/combo-vvip-official-800.webp 800w",
  },
  "/images/banners/ngoai-hang-anh-vong-12-fpt-play.jpg": {
    avif: "/images/opt/banners/ngoai-hang-anh-vong-12-fpt-play-480.avif 480w, /images/opt/banners/ngoai-hang-anh-vong-12-fpt-play-800.avif 800w",
    webp: "/images/opt/banners/ngoai-hang-anh-vong-12-fpt-play-480.webp 480w, /images/opt/banners/ngoai-hang-anh-vong-12-fpt-play-800.webp 800w",
  },
  "/images/banners/xem-bong-da-tai-nha.webp": {
    avif: "/images/opt/banners/xem-bong-da-tai-nha-480.avif 480w, /images/opt/banners/xem-bong-da-tai-nha-768.avif 768w, /images/opt/banners/xem-bong-da-tai-nha-1200.avif 1200w",
    webp: "/images/opt/banners/xem-bong-da-tai-nha-480.webp 480w, /images/opt/banners/xem-bong-da-tai-nha-768.webp 768w, /images/opt/banners/xem-bong-da-tai-nha-1200.webp 1200w",
  },
  "/images/banners/combo-epl-official.jpg": {
    avif: "/images/opt/banners/combo-epl-official-480.avif 480w, /images/opt/banners/combo-epl-official-800.avif 800w",
    webp: "/images/opt/banners/combo-epl-official-480.webp 480w, /images/opt/banners/combo-epl-official-800.webp 800w",
  },
  "/images/banners/fpt-award-banner.jpg": {
    avif: "/images/opt/banners/fpt-award-banner-480.avif 480w, /images/opt/banners/fpt-award-banner-768.avif 768w, /images/opt/banners/fpt-award-banner-1024.avif 1024w",
    webp: "/images/opt/banners/fpt-award-banner-480.webp 480w, /images/opt/banners/fpt-award-banner-768.webp 768w, /images/opt/banners/fpt-award-banner-1024.webp 1024w",
  },
  "/images/banners/fpt-official-banner.jpg": {
    avif: "/images/opt/banners/fpt-official-banner-480.avif 480w, /images/opt/banners/fpt-official-banner-768.avif 768w, /images/opt/banners/fpt-official-banner-960.avif 960w",
    webp: "/images/opt/banners/fpt-official-banner-480.webp 480w, /images/opt/banners/fpt-official-banner-768.webp 768w, /images/opt/banners/fpt-official-banner-960.webp 960w",
  },
  "/images/banners/vietnam-network-map.png": {
    webp: "/images/opt/banners/vietnam-network-map-320.webp 320w",
  },
  "/images/products/camera-fpt-ai.png": {
    webp: "/images/opt/products/camera-fpt-ai-320.webp 320w, /images/opt/products/camera-fpt-ai-480.webp 480w",
  },
  "/images/products/internet-family.png": {
    webp: "/images/opt/products/internet-family-184.webp 184w",
  },
  "/images/products/modem-fpt-wifi6-real.png": {
    webp: "/images/opt/products/modem-fpt-wifi6-real-320.webp 320w",
  },
  "/images/products/modem-wifi6-official.png": {
    webp: "/images/opt/products/modem-wifi6-official-250.webp 250w",
  },
  "/images/products/fpt-play-box-remote.webp": {
    webp: "/images/opt/products/fpt-play-box-remote-320.webp 320w, /images/opt/products/fpt-play-box-remote-540.webp 540w",
  },
};

export function getOptimizedImage(src: string): OptImageEntry | null {
  return OPT_MAP[src] || null;
}
