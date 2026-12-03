import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/site';

export const BRAND_NAME = 'Twinplast Polymers';
export const LEGAL_COMPANY_NAME = 'Twinplast Polymers Private Limited';
export const PRIMARY_SEO_POSITIONING = 'PP Corrugated Sheet Manufacturer in Tamil Nadu';
export const DEFAULT_SEO_DESCRIPTION =
  'Twinplast Polymers is an ISO 9001:2015 PP corrugated sheet manufacturer in Tamil Nadu supplying Sunpack, hollow sheets, layer pads & floor protection.';
export const DEFAULT_OG_IMAGE_PATH = '/og-image.png';

export const PRIMARY_PLANT_ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: 'SF.NO.1/2A1, South Sillukanpatti Village, Milavittan',
  addressLocality: 'Thoothukudi',
  addressRegion: 'Tamil Nadu',
  postalCode: '628101',
  addressCountry: 'IN',
} as const;

export function buildOrganizationLogoSchema() {
  return {
    '@type': 'ImageObject',
    '@id': `${getSiteUrl('/')}#logo`,
    url: getSiteUrl('/logo.png'),
    contentUrl: getSiteUrl('/logo.png'),
    width: 572,
    height: 436,
    caption: BRAND_NAME,
  };
}

interface PublicMetadataOptions {
  /** Page-specific title segment (or full title when `absoluteTitle` is true). */
  title: string;
  description: string;
  path: string;
  /** Set true when `title` already includes the brand name so root `title.template` is not appended twice. */
  absoluteTitle?: boolean;
  type?: 'website' | 'article';
  imageUrl?: string;
  imageAlt?: string;
  twitterDescription?: string;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
}

export function normalizeMetaDescription(text: string | null | undefined, maxLength = 160): string {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLength) return cleaned;
  const sliced = cleaned.slice(0, maxLength - 3);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

export function normalizeBrandTitleSuffix(rawTitle: string): string {
  const cleaned = rawTitle
    .replace(/\s*\|\s*Twinplast\s+Polymers\s+(?:PVT\.?\s*LTD\.?|Private\s+Limited)\s*$/i, '')
    .replace(/\s*\|\s*Twinplast\s+Polymers\s*$/i, '')
    .replace(/\s*\|\s*Twinplast\s*$/i, '')
    .trim();
  return cleaned ? `${cleaned} | ${BRAND_NAME}` : BRAND_NAME;
}

export function buildPublicMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  type = 'website',
  imageUrl,
  imageAlt = `${BRAND_NAME} — ${PRIMARY_SEO_POSITIONING}`,
  twitterDescription,
  publishedTime,
  modifiedTime,
  authors,
}: PublicMetadataOptions): Metadata {
  const canonicalUrl = getSiteUrl(path);
  const fullSocialTitle = absoluteTitle || title.endsWith(`| ${BRAND_NAME}`)
    ? title
    : `${title} | ${BRAND_NAME}`;
  const resolvedImage = imageUrl || getSiteUrl(DEFAULT_OG_IMAGE_PATH);
  const isDefaultOgImage = !imageUrl;
  const safeDescription = normalizeMetaDescription(description, 160);
  const safeTwitterDescription = normalizeMetaDescription(twitterDescription || description, 160);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: safeDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullSocialTitle,
      description: safeDescription,
      url: canonicalUrl,
      siteName: BRAND_NAME,
      locale: 'en_IN',
      ...(type === 'article'
        ? {
            type: 'article' as const,
            ...(publishedTime ? { publishedTime } : {}),
            ...(modifiedTime ? { modifiedTime } : {}),
            ...(authors && authors.length > 0 ? { authors } : {}),
          }
        : {
            type: 'website' as const,
          }),
      images: [
        isDefaultOgImage
          ? {
              url: resolvedImage,
              width: 1200,
              height: 630,
              alt: imageAlt,
            }
          : {
              url: resolvedImage,
              alt: imageAlt,
            },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullSocialTitle,
      description: safeTwitterDescription,
      images: [resolvedImage],
    },
  };
}

