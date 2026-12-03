import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { createPublicClient } from '@/lib/supabase/public';
import { ImageContainer } from '@/components/shared/ImageContainer';
import { Product } from '@/types';
import { getOptimizedImageUrl } from '@/lib/cloudinary';
import { JsonLd } from '@/components/shared/JsonLd';
import { getSiteUrl } from '@/lib/site';
import { BRAND_NAME, buildPublicMetadata, normalizeMetaDescription } from '@/lib/seo';
import { CtaBanner } from '@/components/shared/CtaBanner';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 300;

export async function generateStaticParams() {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data } = await supabase.from('products').select('slug').eq('active', true);
  return ((data || []) as Array<{ slug: string }>)
    .filter((p) => typeof p.slug === 'string' && p.slug.trim().length > 0)
    .map((p) => ({ slug: p.slug.trim() }));
}

// Dynamically generate metadata by querying Supabase
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const supabase = createPublicClient();
    if (!supabase) throw new Error('Public Supabase client unavailable');
    const { data: product } = await supabase
      .from('products')
      .select('title, description, image_cloudinary_public_id, image_url')
      .eq('slug', slug)
      .eq('active', true)
      .single() as unknown as { data: Product | null };

    if (!product) {
      return {
        title: 'Product Not Found',
        robots: { index: false, follow: false },
      };
    }

    const ogImageUrl = product.image_cloudinary_public_id
      ? getOptimizedImageUrl(product.image_cloudinary_public_id, { width: 1200, height: 630, quality: 'auto' })
      : product.image_url || undefined;

    return buildPublicMetadata({
      title: product.title,
      description: normalizeMetaDescription(product.description, 160),
      path: `/products/${slug}`,
      imageUrl: ogImageUrl,
      imageAlt: product.title,
    });
  } catch {
    return buildPublicMetadata({
      title: 'PP Corrugated Product Specifications',
      description: 'View technical specifications and industrial applications for polypropylene corrugated sheet products manufactured by Twinplast Polymers.',
      path: `/products/${slug}`,
    });
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  let product: Product | null = null;

  try {
    const supabase = createPublicClient();
    if (!supabase) throw new Error('Public Supabase client unavailable');
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .eq('active', true)
      .single();

    if (!error && data) {
      product = data as unknown as Product;
    }
  } catch {
    product = null;
  }

  if (!product) {
    notFound();
  }

  const productImageUrl = product.image_cloudinary_public_id
    ? getOptimizedImageUrl(product.image_cloudinary_public_id, { width: 800, quality: 'auto' })
    : product.image_url || getSiteUrl('/logo.png');

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${getSiteUrl(`/products/${product.slug}`)}#product`,
    name: product.title,
    description: product.description,
    image: productImageUrl,
    url: getSiteUrl(`/products/${product.slug}`),
    sku: product.slug,
    category: product.category,
    material: 'Polypropylene (PP)',
    brand: {
      '@type': 'Brand',
      name: BRAND_NAME,
    },
    manufacturer: {
      '@type': 'Organization',
      '@id': `${getSiteUrl('/')}#organization`,
      name: BRAND_NAME,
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
      {
        '@type': 'ListItem',
        position: 3,
        name: product.title,
        item: getSiteUrl(`/products/${product.slug}`),
      },
    ],
  };

  return (
    <div className="flex-1 bg-background">
      <JsonLd data={[productSchema, breadcrumbSchema]} />
      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted font-medium">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link href="/products" className="hover:text-foreground transition-colors">
              Products
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-foreground font-bold truncate max-w-xs">{product.title}</span>
          </nav>

          {/* Product Spec Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start bg-surface sm:p-8 ">
            {/* Product Media - Left 5 cols */}
            <div className="md:col-span-5 w-full">
              <ImageContainer
                src={product.image_cloudinary_public_id}
                alt={product.title}
                aspectRatio="square"
                sizes="(max-width: 768px) 100vw, 42vw"
                preload
              />
            </div>

            {/* Specifications Panel - Right 7 cols */}
            <div className="md:col-span-7 flex flex-col gap-6">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                  {product.title}
                </h1>
              </div>

              <div className="prose prose-slate dark:prose-invert">
                <h2 className="text-sm font-bold uppercase tracking-wider text-primary">Overview</h2>
                <p className="text-sm text-muted leading-relaxed mt-1.5">
                  {product.description}
                </p>
              </div>

              {/* Extensible B2B Specification Container (Ready for dynamic columns later) */}
              <div className="border-t border-secondary/50 pt-6 space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
                  Technical Specifications
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="bg-secondary/20 p-3.5 rounded-lg border border-secondary/40">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted block">GSM Weight Range</span>
                    <span className="font-semibold text-foreground text-sm mt-1 block">200 GSM to 1500 GSM</span>
                  </div>

                  <div className="bg-secondary/20 p-3.5 rounded-lg border border-secondary/40">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted block">Available Thickness</span>
                    <span className="font-semibold text-foreground text-sm mt-1 block">2 mm to 10 mm</span>
                  </div>

                  <div className="bg-secondary/20 p-3.5 rounded-lg border border-secondary/40">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted block">Dimensions</span>
                    <span className="font-semibold text-foreground text-sm mt-1 block">Max Width: 2 meter</span>
                  </div>

                  <div className="bg-secondary/20 p-3.5 rounded-lg border border-secondary/40">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted block">Color Choices</span>
                    <span className="font-semibold text-foreground text-sm mt-1 block">Blue, White, Yellow, green, black, Red, Multiple Choices Etc.</span>
                  </div>
                </div>
              </div>

              {/* Inquire Action Button */}
              <div className="pt-6 border-t border-secondary/50">
                <Link
                  href={`/contact?product=${encodeURIComponent(product.title)}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent text-accent-foreground px-5 py-3.5 text-sm font-bold uppercase tracking-wider hover:bg-accent/90 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {/* <Mail className="w-4 h-4" /> */}
                  <span>Request Quote</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA Banner (Same content reused across all pages) */}
      <CtaBanner />
    </div>
  );
}
