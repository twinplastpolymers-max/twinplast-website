import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Home, Package, Phone } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The requested page could not be found on Twinplast Polymers.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-16 text-center text-slate-900">
      <div className="mx-auto max-w-lg space-y-6 rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Error 404</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          The page you are looking for may have moved or no longer exists. Explore our PP corrugated sheet catalog, industry solutions, or contact our team directly.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1a1464] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#13104f] transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Package className="h-4 w-4" />
            <span>View Products</span>
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Phone className="h-4 w-4" />
            <span>Contact Us</span>
          </Link>
        </div>

        <div className="pt-2">
          <Link
            href="/solutions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Browse Industry Solutions</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
