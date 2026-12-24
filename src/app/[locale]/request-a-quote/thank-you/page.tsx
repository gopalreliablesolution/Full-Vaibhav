import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { Locale } from '@/lib/i18n';

export default async function ThankYouPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { locale } = await params;
  const { ref } = await searchParams;

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={locale as Locale} />
      <main className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
          Enquiry Received
        </span>
        <h1 className="mt-4 text-4xl font-bold text-[#0F172A]">
          Thank you for your B2B Enquiry
        </h1>
        {ref && (
          <p className="mt-3 tabular-nums text-sm text-[#475569]">
            Reference Number: <strong className="text-[#0F172A]">{ref}</strong>
          </p>
        )}
        <p className="mt-4 text-sm text-[#475569]">
          Our export sales team in Surat will review your fabric specifications and respond shortly.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            href={`/${locale}/fabrics`}
            className="rounded-lg bg-[#0072BC] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Fabrics
          </Link>
          <Link
            href={`/${locale}`}
            className="rounded-lg border border-[#E2E8F0] px-5 py-2.5 text-sm font-semibold text-[#0F172A]"
          >
            Back to Home
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
