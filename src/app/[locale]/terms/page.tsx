import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { Locale } from '@/lib/i18n';

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={locale as Locale} />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-bold text-[#0F172A]">Terms &amp; Conditions</h1>
        <p className="mt-4 text-base leading-relaxed text-[#475569]">
          All fabric specifications, GSM, usable width, packing, and container quantities are
          subject to written confirmation via formal proforma invoice and agreed commercial terms.
        </p>
      </main>
      <Footer />
    </div>
  );
}
