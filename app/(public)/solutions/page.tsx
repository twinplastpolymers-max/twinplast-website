import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { createPublicClient } from '@/lib/supabase/public';
import { ImageContainer } from '@/components/shared/ImageContainer';
import { Industry } from '@/types';
import { JsonLd } from '@/components/shared/JsonLd';
import { getSiteUrl } from '@/lib/site';
import { buildPublicMetadata } from '@/lib/seo';
import { CtaBanner } from '@/components/shared/CtaBanner';

export const revalidate = 300;

export const metadata: Metadata = buildPublicMetadata({
  title: 'PP Corrugated Sheet Solutions & Industry Applications',
  description:
    'Explore PP corrugated sheet solutions for packaging, beverage layer pads, construction floor protection, signage, automotive & agriculture.',
  path: '/solutions',
});

export default async function SolutionsPage() {
  let industries: Industry[] = [];

  try {
    const supabase = createPublicClient();
    if (!supabase) throw new Error('Public Supabase client unavailable');
    const { data } = await supabase
      .from('industries')
      .select('*')
      .eq('active', true)
      .order('display_order', { ascending: true });

    industries = data || [];
  } catch {
    industries = [];
  }

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${getSiteUrl('/solutions')}#collection`,
    name: 'PP Corrugated Sheet Solutions & Industry Applications | Twinplast Polymers',
    url: getSiteUrl('/solutions'),
    description:
      'Explore PP corrugated sheet solutions for packaging, beverage layer pads, construction floor protection, signage, automotive & agriculture.',
    isPartOf: {
      '@id': `${getSiteUrl('/')}#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: industries.map((ind, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: ind.title,
        url: getSiteUrl(`/solutions/${ind.id}`),
      })),
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: getSiteUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Solutions',
        item: getSiteUrl('/solutions'),
      },
    ],
  };

  return (
    <div className="flex-1 bg-background">
      <JsonLd data={[collectionSchema, breadcrumbSchema]} />
      <div className="py-8 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted font-medium">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-foreground font-bold">Solutions</span>
          </nav>

          {/* Section Header */}
          <div className="mb-12 text-center sm:text-left space-y-2">
            <h1 className="text-2xl sm:text-3xl tracking-tight text-foreground">
              PP Corrugated Industry Applications & Solutions
            </h1>
            <p className="text-sm max-w-2xl leading-relaxed">
              High-performance polypropylene sheets tailored for demanding operational conditions across packaging, logistics, commercial signage, and structural floor protection.
            </p>
          </div>

          {/* Grid of Solutions */}
          {industries.length === 0 ? (
            <div className="rounded-sm border border-surface-border bg-slate-50 p-8 text-center max-w-xl mx-auto my-12">
              <p className="text-sm text-muted">Loading industry solutions...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-6">
              {industries.map((ind) => (
                <div
                  key={ind.id}
                  id={ind.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                  className="flex flex-col bg-surface border border-surface-border rounded-sm overflow-hidden shadow-xs hover:shadow-md transition-all group scroll-mt-28"
                >
                  <div className="w-full bg-slate-50 border-b border-surface-border relative">
                    <ImageContainer
                      src={ind.image_cloudinary_public_id}
                      alt={ind.title}
                      aspectRatio="video"
                      fit="cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                      unstyled
                    />
                  </div>
                  <div className="p-3 sm:p-6 flex flex-col flex-1">
                    <h2 className="text-xs sm:text-lg font-bold text-foreground group-hover:text-blue-600 transition-colors leading-snug mb-1 sm:mb-2 line-clamp-2">
                      {ind.title}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-muted leading-relaxed flex-1 line-clamp-2 sm:line-clamp-none">
                      {ind.description}
                    </p>

                    <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-surface-border flex flex-col gap-1.5">
                      <Link
                        href={`/solutions/${ind.id}`}
                        className="inline-flex w-full items-center justify-between text-blue-600 hover:text-blue-700 py-1 sm:py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors group/btn"
                        aria-label={`View solution for ${ind.title}`}
                      >
                        <span className="truncate">View Solution</span>
                        <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 group-hover/btn:translate-x-0.5 transition-transform shrink-0" />
                      </Link>
                      <Link
                        href={`/contact?product=${encodeURIComponent(ind.title)}`}
                        className="inline-flex w-full items-center text-[10px] sm:text-xs text-muted hover:text-foreground font-medium transition-colors"
                        aria-label={`Enquire about ${ind.title}`}
                      >
                        <span>Enquire →</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom CTA Banner (Same content reused across all pages) */}
      <CtaBanner />
    </div>
  );
}
