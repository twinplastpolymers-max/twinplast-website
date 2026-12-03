import type { NextConfig } from "next";
import { LEGACY_PRODUCT_SLUG_REDIRECTS } from "./lib/products";

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    const iconCacheHeaders = [
      {
        key: 'Cache-Control',
        value: 'public, max-age=86400, stale-while-revalidate=604800',
      },
    ];

    return [
      { source: '/favicon.ico', headers: iconCacheHeaders },
      { source: '/favicon-16x16.png', headers: iconCacheHeaders },
      { source: '/favicon-32x32.png', headers: iconCacheHeaders },
      { source: '/favicon-48x48.png', headers: iconCacheHeaders },
      { source: '/favicon-96x96.png', headers: iconCacheHeaders },
      { source: '/icon-192.png', headers: iconCacheHeaders },
      { source: '/icon-512.png', headers: iconCacheHeaders },
      { source: '/apple-touch-icon.png', headers: iconCacheHeaders },
      { source: '/og-image.png', headers: iconCacheHeaders },
    ];
  },
  async redirects() {
    return [
      {
        source: '/index',
        destination: '/',
        permanent: true,
      },
      {
        source: '/site.webmanifest',
        destination: '/manifest.webmanifest',
        permanent: true,
      },
      ...LEGACY_PRODUCT_SLUG_REDIRECTS,
    ];
  },
};

export default nextConfig;
