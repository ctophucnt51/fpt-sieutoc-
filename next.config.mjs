/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    instrumentationHook: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      {
        source: '/tin-tuc/lap-mang-fpt-phuong-vi-thanh',
        destination: '/tin-tuc/lap-mang-fpt-phuong-vi-thanh-tp-can-tho',
        permanent: true,
      },
      {
        source: '/tin-tuc/lap-mang-fpt-soc-trang',
        destination: '/tin-tuc/lap-mang-fpt-soc-trang-bang-gia-wifi-6-va-khu-vuc-ho-tro',
        permanent: true,
      },
      {
        source: '/tin-tuc/lap-mang-fpt-can-tho-hau-giang-soc-trang',
        destination: '/fpt-can-tho',
        permanent: true,
      },
      {
        source: '/tin-tuc/lap-mang-fpt-hau-giang-vi-thanh-nga-bay-long-my',
        destination: '/tin-tuc/lap-mang-fpt-hau-giang',
        permanent: true,
      },
      {
        source: '/tin-tuc/cach-doi-mat-khau-wi-fi-fpt-tren-ung-dung-hi-fpt',
        destination: '/tin-tuc/huong-dan-cach-doi-mat-khau-wifi-fpt-tren-dien-thoai',
        permanent: true,
      },
      {
        source: '/tin-tuc/huong-dan-cach-to-uu-wifi-6-fpt-cho-nh--tro-dong-nguoi',
        destination: '/tin-tuc/lap-mang-wifi-fpt-cho-quan-cafe-phong-tro-chiu-tai-cao',
        permanent: true,
      },
      {
        source: '/tin-tuc/lap-camera-fpt-ai-luu-tru-cloud-bao-mat-tot',
        destination: '/tin-tuc/danh-gia-camera-fpt-ai-va-goi-luu-tru-cloud-7-ngay',
        permanent: true,
      },
      {
        source: '/tin-tuc/combo-ngoai-hang-anh-fpt-xa-phong-dien',
        destination: '/tin-tuc/lap-mang-fpt-phong-dien',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/favicon.svg',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
