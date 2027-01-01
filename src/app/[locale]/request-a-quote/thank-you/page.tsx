import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { SystemPageDoc, generateSystemPageMetadata } from '@/components/CmsSystemPage';
import { Footer } from '@/components/Footer';
import { SectionRenderer } from '@/components/SectionRenderer';
import { SiteHeader } from '@/components/SiteHeader';
import { fetchBootstrap, fetchPublic, pickLoc } from '@/lib/cms';
import { Locale, isValidLocale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateSystemPageMetadata('thank-you', locale, '/request-a-quote/thank-you');
}

export default async function ThankYouPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  await connection();
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const loc = locale as Locale;
  const { ref } = await searchParams;

  const [pageData, bootstrap] = await Promise.all([
    fetchPublic<{ page: SystemPageDoc }>(
      `/pages/thank-you?locale=${encodeURIComponent(loc)}`,
      ['pages'],
      true
    ),
    fetchBootstrap(loc, true),
  ]);

  if (!pageData?.page) notFound();

  const homeLabel = bootstrap?.translations?.['nav.home'];
  const fabricsLabel = bootstrap?.translations?.['nav.fabrics'];

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />
      <main>
        {ref && (
          <div className="mx-auto max-w-[1280px] px-4 pt-10 sm:px-6 lg:px-8">
            <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-semibold tabular-nums text-emerald-800">
              {ref}
            </span>
          </div>
        )}
        <SectionRenderer
          sections={pageData.page.sections || []}
          locale={loc}
          bootstrap={bootstrap}
          fallbackTitle={pickLoc(pageData.page.title, loc)}
        />
        {(homeLabel || fabricsLabel) && (
          <div className="mx-auto flex max-w-[1280px] gap-4 px-4 pb-16 sm:px-6 lg:px-8">
            {fabricsLabel && (
              <Link
                href={`/${loc}/fabrics`}
                className="min-h-[40px] rounded-lg bg-[var(--vs-primary,#0072BC)] px-5 py-2.5 text-sm font-semibold text-white"
              >
                {fabricsLabel}
              </Link>
            )}
            {homeLabel && (
              <Link
                href={`/${loc}`}
                className="min-h-[40px] rounded-lg border border-[#E2E8F0] px-5 py-2.5 text-sm font-semibold text-[#0F172A]"
              >
                {homeLabel}
              </Link>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
