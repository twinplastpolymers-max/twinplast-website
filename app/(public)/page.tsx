import type { Metadata } from 'next';
import { createPublicClient } from '@/lib/supabase/public';
import {
  Product,
  HomepageMedia,
  HomepageSection,
  Industry,
  MarketRegionItem
} from '@/types';
import { getOptimizedImageUrl } from '@/lib/cloudinary';
import { getSiteUrl } from '@/lib/site';
import {
  BRAND_NAME,
  DEFAULT_OG_IMAGE_PATH,
  DEFAULT_SEO_DESCRIPTION,
  LEGAL_COMPANY_NAME,
  PRIMARY_PLANT_ADDRESS,
  PRIMARY_SEO_POSITIONING,
  buildOrganizationLogoSchema,
  buildPublicMetadata,
} from '@/lib/seo';
import { JsonLd } from '@/components/shared/JsonLd';

import { HeroSection } from '@/components/home/HeroSection';
import { AboutSection } from '@/components/home/AboutSection';
import { ProductCarousel } from '@/components/home/ProductCarousel';
import { IndustriesSection } from '@/components/home/IndustriesSection';
import { MarketsSection } from '@/components/home/MarketsSection';
import { WhyChooseSection } from '@/components/home/WhyChooseSection';
import { CtaBanner } from '@/components/shared/CtaBanner';

const HOME_TITLE = `${BRAND_NAME} | ${PRIMARY_SEO_POSITIONING}`;
const HOME_DESCRIPTION = DEFAULT_SEO_DESCRIPTION;

export const revalidate = 300;

export const metadata: Metadata = buildPublicMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: '/',
  absoluteTitle: true,
  preserveDescription: true,
});

export default async function HomePage() {
  let products: Product[] = [];
  let industries: Industry[] = [];

  let heroImage: string | null = null;
  let aboutMainImage: string | null = null;
  let aboutSecondary1: string | null = null;
  let aboutSecondary2: string | null = null;

  let publicPhone = '';
  let publicEmail = '';
  let publicAddress = '';
  let sameAsLinks: string[] = [];

  let secData: HomepageSection[] = [];

  try {
    const supabase = createPublicClient();
    if (!supabase) throw new Error('Public Supabase client unavailable');

    const [
      { data: prodRes },
      { data: mediaRes },
      { data: secRes },
      { data: indRes },
      { data: settingRes }
    ] = await Promise.all([
      supabase.from('products').select('*').eq('active', true).order('display_order', { ascending: true }),
      supabase.from('homepage_media').select('*'),
      supabase.from('homepage_sections').select('*'),
      supabase.from('industries').select('*').eq('active', true).order('display_order', { ascending: true }),
      supabase.from('company_settings').select('*')
    ]);

    products = prodRes || [];
    industries = indRes || [];
    secData = (secRes || []) as HomepageSection[];

    if (mediaRes) {
      const mediaData = mediaRes as unknown as HomepageMedia[];
      heroImage = mediaData.find((m) => m.slot === 'hero')?.image_cloudinary_public_id || null;
      aboutMainImage = mediaData.find((m) => m.slot === 'about_main')?.image_cloudinary_public_id || null;
      aboutSecondary1 = mediaData.find((m) => m.slot === 'about_secondary_1')?.image_cloudinary_public_id || null;
      aboutSecondary2 = mediaData.find((m) => m.slot === 'about_secondary_2')?.image_cloudinary_public_id || null;
    }

    if (settingRes) {
      const settings = settingRes as Array<{ key: string; value: unknown }>;
      const pPhone = settings.find((s) => s.key === 'primary_phone' || s.key === 'public_phone')?.value;
      const pEmail = settings.find(
        (s) => s.key === 'official_email' || s.key === 'primary_email' || s.key === 'public_email'
      )?.value;
      const pAddr = settings.find((s) => s.key === 'public_address')?.value;

      if (typeof pPhone === 'string' && pPhone.trim()) publicPhone = pPhone.trim();
      if (typeof pEmail === 'string' && pEmail.trim()) publicEmail = pEmail.trim();
      if (typeof pAddr === 'string' && pAddr.trim()) publicAddress = pAddr.trim();

      const socObj = (settings.find((s) => s.key === 'social_links')?.value || {}) as Record<string, string>;
      const validUrls = [socObj.facebook, socObj.instagram, socObj.youtube, socObj.twitter, socObj.linkedin]
        .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
        .map((u) => u.trim())
        .filter(
          (u) =>
            ![
              'https://facebook.com',
              'https://instagram.com',
              'https://youtube.com',
              'https://twitter.com',
              'https://linkedin.com',
              'https://www.facebook.com',
              'https://www.instagram.com',
              'https://www.youtube.com',
              'https://www.twitter.com',
              'https://www.linkedin.com',
            ].includes(u)
        );
      sameAsLinks = validUrls;
    }
  } catch {
    // Graceful fallback to empty state
  }

  // Section Content Extraction from Supabase
  const getSec = (key: string) => {
    const sec = secData.find((s) => s.section_key === key);
    return (sec?.content as Record<string, unknown>) || {};
  };

  // 1. Hero Content
  const heroContent = getSec('hero');
  const heroSubheading = (heroContent.subheading as string) || (heroContent.eyebrow as string) || (heroContent.badge_text as string) || undefined;
  const heroHeading = (heroContent.heading as string) || (heroContent.headline as string) || PRIMARY_SEO_POSITIONING;
  const heroShortDescription = (heroContent.short_description as string) || (heroContent.subheadline as string) || undefined;
  const heroBgRaw = (heroContent.background_image as string) || (heroContent.background_image_url as string) || heroImage || null;
  const heroBgImageUrl = heroBgRaw ? getOptimizedImageUrl(heroBgRaw, { width: 1920, quality: 'good' }) : null;

  // 2. About Content
  const aboutContentData = getSec('about');
  const aboutEyebrow = (aboutContentData.eyebrow as string) || undefined;
  const aboutHeading = (aboutContentData.heading as string) || (aboutContentData.title as string) || undefined;
  const aboutDescription = (aboutContentData.content as string) || undefined;




  // 6. Markets Content
  const mktContentData = getSec('markets');
  const mktEyebrow = (mktContentData.eyebrow as string) || undefined;
  const mktHeading = (mktContentData.heading as string) || (mktContentData.title as string) || undefined;
  const mktBody = (mktContentData.content as string) || (mktContentData.subtitle as string) || undefined;
  const mktBgRaw = (mktContentData.background_image as string) || (mktContentData.background_image_url as string) || null;
  const mktBgImageUrl = mktBgRaw ? getOptimizedImageUrl(mktBgRaw, { width: 1600, quality: 'auto' }) : null;
  const mktRegions = (mktContentData.regions as (string | MarketRegionItem)[]) || [];

  // 7. Why Choose Content
  const whyContentData = getSec('why_choose');
  const whyEyebrow = (whyContentData.eyebrow as string) || undefined;
  const whyHeading = (whyContentData.heading as string) || (whyContentData.title as string) || undefined;
  const whyDescription = (whyContentData.description as string) || (whyContentData.content as string) || undefined;
  const whyImage = (whyContentData.image as string) || (whyContentData.image_url as string) || aboutSecondary2 || null;
  const whyPillars = (whyContentData.pillars as Array<{ title: string; description: string }>) || 
                     (whyContentData.reasons as Array<{ title: string; description: string }>) || [];

  // JSON-LD Schema
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${getSiteUrl('/')}#organization`,
    name: BRAND_NAME,
    legalName: LEGAL_COMPANY_NAME,
    alternateName: ['Twinplast', LEGAL_COMPANY_NAME],
    url: getSiteUrl('/'),
    logo: buildOrganizationLogoSchema(),
    image: getSiteUrl(DEFAULT_OG_IMAGE_PATH),
    description: HOME_DESCRIPTION,
    foundingDate: '2021',
    telephone: publicPhone || undefined,
    email: publicEmail || undefined,
    sameAs: sameAsLinks.length > 0 ? sameAsLinks : undefined,
    areaServed: ['Tamil Nadu', 'Kerala', 'Karnataka', 'India'],
    ...(publicPhone || publicEmail
      ? {
          contactPoint: [
            {
              '@type': 'ContactPoint',
              contactType: 'sales',
              telephone: publicPhone || undefined,
              email: publicEmail || undefined,
              areaServed: 'IN',
              availableLanguage: ['en', 'ta'],
            },
          ],
        }
      : {}),
    address: {
      ...PRIMARY_PLANT_ADDRESS,
      streetAddress: publicAddress || PRIMARY_PLANT_ADDRESS.streetAddress,
    },
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${getSiteUrl('/')}#website`,
    name: BRAND_NAME,
    alternateName: ['Twinplast', LEGAL_COMPANY_NAME],
    url: getSiteUrl('/'),
    inLanguage: 'en-IN',
    publisher: {
      '@id': `${getSiteUrl('/')}#organization`,
    },
  };

  return (
    <div className="flex flex-col w-full overflow-hidden bg-white text-slate-900 font-sans">
      <JsonLd data={[organizationSchema, websiteSchema]} />

      {/* 1. HERO SECTION */}
      <HeroSection
        subheading={heroSubheading}
        heading={heroHeading}
        shortDescription={heroShortDescription}
        bgImageUrl={heroBgImageUrl}
      />

      {/* 2. ABOUT SECTION */}
      <AboutSection
        eyebrow={aboutEyebrow}
        heading={aboutHeading}
        description={aboutDescription}
        mainImage={aboutMainImage}
        secondaryImage1={aboutSecondary1}
        secondaryImage2={aboutSecondary2}
      />

      {/* 5. APPLICATIONS & SOLUTIONS */}
      <IndustriesSection industries={industries} />

      {/* 4. PRODUCT SHOWCASE (Horizontal Carousel) */}
      <ProductCarousel products={products} />

  





      {/* 10. MARKETS WE SERVE */}
      <MarketsSection
        eyebrow={mktEyebrow}
        heading={mktHeading}
        body={mktBody}
        backgroundImage={mktBgImageUrl}
        regions={mktRegions}
      />

      {/* 11. WHY CHOOSE US */}
      <WhyChooseSection
        eyebrow={whyEyebrow}
        heading={whyHeading}
        description={whyDescription}
        pillars={whyPillars}
        image={whyImage}
      />

      {/* 12. CTA BANNER */}
      <CtaBanner />
    </div>
  );
}
