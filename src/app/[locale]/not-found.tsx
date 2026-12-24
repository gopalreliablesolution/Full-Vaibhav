import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';

export default function LocaleNotFound() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">404</span>
        <h1 className="mt-3 text-4xl font-bold text-[#0F172A]">Page Not Found</h1>
        <p className="mt-3 text-sm text-[#475569]">
          The requested page could not be found or has moved.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/en"
            className="rounded-lg bg-[#0072BC] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Home
          </Link>
          <Link
            href="/en/fabrics"
            className="rounded-lg border border-[#E2E8F0] px-5 py-2.5 text-sm font-semibold text-[#0F172A]"
          >
            Browse Fabrics
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
