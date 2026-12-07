import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL, getSiteUrl } from "@/lib/site";
import {
  BRAND_NAME,
  DEFAULT_OG_IMAGE_PATH,
  DEFAULT_SEO_DESCRIPTION,
  PRIMARY_SEO_POSITIONING,
} from "@/lib/seo";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: BRAND_NAME,
  manifest: "/manifest.webmanifest",
  title: {
    default: `${BRAND_NAME} | ${PRIMARY_SEO_POSITIONING}`,
    template: `%s | ${BRAND_NAME}`,
  },
  description: DEFAULT_SEO_DESCRIPTION,
  authors: [{ name: BRAND_NAME, url: getSiteUrl("/") }],
  creator: BRAND_NAME,
  publisher: BRAND_NAME,
  alternates: {
    canonical: getSiteUrl("/"),
  },
  // Favicon for Google Search + browsers. Google needs a square icon, multiple of 48px,
  // declared in the homepage <head>. Keep these URLs STABLE — changing them resets
  // Google's favicon crawl. All files live in /public (no app/favicon.ico, which would
  // inject a duplicate hashed /favicon.ico?xxxx link).
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48 64x64 128x128", type: "image/x-icon" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    siteName: BRAND_NAME,
    locale: "en_IN",
    url: getSiteUrl("/"),
    title: `${BRAND_NAME} | ${PRIMARY_SEO_POSITIONING}`,
    description: DEFAULT_SEO_DESCRIPTION,
    images: [
      {
        url: getSiteUrl(DEFAULT_OG_IMAGE_PATH),
        width: 1200,
        height: 630,
        alt: `${BRAND_NAME} — ${PRIMARY_SEO_POSITIONING}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_NAME} | ${PRIMARY_SEO_POSITIONING}`,
    description: DEFAULT_SEO_DESCRIPTION,
    images: [getSiteUrl(DEFAULT_OG_IMAGE_PATH)],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
