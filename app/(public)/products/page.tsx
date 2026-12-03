import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { createPublicClient } from '@/lib/supabase/public';
import { ImageContainer } from '@/components/shared/ImageContainer';
import { Product } from '@/types';

import { JsonLd } from '@/components/shared/JsonLd';
import { getSiteUrl } from '@/lib/site';
import { buildPublicMetadata } from '@/lib/seo';
import { CtaBanner } from '@/components/shared/CtaBanner';

export const revalidate = 300;

export const metadata: Metadata = buildPublicMetadata({
  title: 'PP Corrugated Sheets & Polypropylene Products',
  description:
    'Explore PP corrugated, Sunpack, hollow, layer pad, floor protection & box sheets manufactured by Twinplast Polymers for packaging and signage.',
  path: '/products',
});

export default async function ProductsCatalogPage() {
  let products: Product[] = [];
  let hasDbError = false;

  try {
    const supabase = createPublicClient();
    if (!supabase) throw new Error('Public Supabase client unavailable');
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('active', true)
      .order('display_order', { ascending: true });

    if (error) {
      hasDbError = true;
    } else {
      products = data || [];
    }
  } catch {
    hasDbError = true;
  }

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${getSiteUrl('/products')}#collection`,
    name: 'PP Corrugated Sheets & Polypropylene Products | Twinplast Polymers',
    url: getSiteUrl('/products'),
    description:
      'Explore PP corrugated, Sunpack, hollow, layer pad, floor protection & box sheets manufactured by Twinplast Polymers for packaging and signage.',
    isPartOf: {
      '@id': `${getSiteUrl('/')}#website`,
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: products.map((prod, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: prod.title,
        url: getSiteUrl(`/products/${prod.slug}`),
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
        name: 'Products',
        item: getSiteUrl('/products'),
      },
    ],
  };

  return (
    <div className="flex-1 bg-background">
      <JsonLd data={[collectionSchema, breadcrumbSchema]} />
      <div className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted font-medium">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-foreground font-bold">Products</span>
          </nav>

          {/* Section Header */}
          <div className="mb-12 text-center sm:text-left space-y-2">
            <h1 className="text-2xl sm:text-3xl tracking-tight text-foreground">
              PP Corrugated Product Range
            </h1>
            <p className="text-sm text-muted max-w-2xl leading-relaxed">
              Our sheets are engineered for packaging durability, material handling safety, custom advertising, and structural floor protection. We custom-manufacture to client thickness and GSM parameters.
            </p>
          </div>

          {/* Database Content Check - Graceful B2B Empty State */}
          {products.length === 0 || hasDbError ? (
            <div className="rounded-2xl border border-surface-border bg-slate-50 dark:bg-slate-900/50 p-8 sm:p-12 text-center max-w-2xl mx-auto my-12 space-y-4">
              <h2 className="text-lg font-bold text-foreground">Catalog Updating</h2>
              <p className="text-sm text-muted leading-relaxed max-w-md mx-auto">
                We are currently updating our product catalog. To inquire about PP Corrugated, Sunpack, Hollow, Layer Pad, or Floor Protection sheets, contact our sales department directly.
              </p>
              <div className="pt-4 border-t border-surface-border flex justify-center items-center">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors"
                >
                  Contact Sales Department
                </Link>
              </div>
            </div>
          ) : (
            /* Mobile-first grid layout: 2 col mobile, 3 col lg, 4 col xl */
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 animate-fade-in">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="flex flex-col bg-surface border border-surface-border rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all group"
                >
                  <div className="w-full bg-slate-50/80 dark:bg-slate-900/60 border-b border-surface-border overflow-hidden">
                    <ImageContainer
                      src={prod.image_cloudinary_public_id}
                      alt={prod.title}
                      aspectRatio="tall"
                      fit="cover"
                      sizes="(max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                      unstyled
                    />
                  </div>
                  <div className="p-3 sm:p-5 flex flex-col flex-1">
                    <h2 className="text-xs sm:text-lg font-bold text-foreground group-hover:text-accent transition-colors leading-snug line-clamp-2">
                      {prod.title}
                    </h2>
                    <p className="mt-1 sm:mt-2 text-[11px] sm:text-xs text-muted line-clamp-2 sm:line-clamp-3 flex-1 leading-relaxed">
                      {prod.description}
                    </p>

                    <div className="mt-2 sm:mt-4 pt-2 sm:pt-3">
                      <Link
                        href={`/products/${prod.slug}`}
                        className="inline-flex w-full items-center justify-between text-blue-500 py-1 sm:py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent group/btn"
                        aria-label={`View details for ${prod.title}`}
                      >
                        <span className="truncate">View Product</span>
                        <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted group-hover/btn:text-accent transition-colors shrink-0" />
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
