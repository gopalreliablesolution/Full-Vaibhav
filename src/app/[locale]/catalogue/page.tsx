import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { Locale } from '@/lib/i18n';
import { PAGE_STRINGS } from '@/lib/page-i18n';

export default async function CataloguePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc].catalogue;
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-bold text-[#0F172A]">{t.h1}</h1>
        <p className="mt-4 text-base text-[#475569]">{t.intro}</p>
        <div className="mt-8">
          <Link
            href={`/${locale}/request-a-quote`}
            className="inline-flex rounded-lg bg-[#0072BC] px-6 py-3 text-sm font-semibold text-white"
          >
            {t.cta}
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
