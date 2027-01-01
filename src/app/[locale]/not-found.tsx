import { headers } from 'next/headers';
import Link from 'next/link';
import { SystemPageDoc } from '@/components/CmsSystemPage';
import { Footer } from '@/components/Footer';
import { SectionRenderer } from '@/components/SectionRenderer';
import { SiteHeader } from '@/components/SiteHeader';
import { fetchBootstrap, fetchPublic, pickLoc } from '@/lib/cms';
import { DEFAULT_LOCALE, Locale, isValidLocale } from '@/lib/i18n';

export default async function LocaleNotFound() {
  const hdrs = await headers();
  const rawLoc = hdrs.get('x-locale') || '';
  const loc: Locale = isValidLocale(rawLoc) ? rawLoc : DEFAULT_LOCALE;

  const [pageData, bootstrap] = await Promise.all([
    fetchPublic<{ page: SystemPageDoc }>(`/pages/404?locale=${encodeURIComponent(loc)}`, ['pages'], true),
    fetchBootstrap(loc, true),
  ]);

  const page = pageData?.page;
  const homeLabel = bootstrap?.translations?.['nav.home'];
  const fabricsLabel = bootstrap?.translations?.['nav.fabrics'];

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />
      <main>
        {page ? (
          <>
            <SectionRenderer
              sections={page.sections || []}
              locale={loc}
              bootstrap={bootstrap}
              fallbackTitle={pickLoc(page.title, loc)}
            />
            {(homeLabel || fabricsLabel) && (
              <div className="mx-auto flex max-w-[1280px] gap-3 px-4 pb-16 sm:px-6 lg:px-8">
                {homeLabel && (
                  <Link
                    href={`/${loc}`}
                    className="min-h-[40px] rounded-lg bg-[var(--vs-primary,#0072BC)] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    {homeLabel}
                  </Link>
                )}
                {fabricsLabel && (
                  <Link
                    href={`/${loc}/fabrics`}
                    className="min-h-[40px] rounded-lg border border-[#E2E8F0] px-5 py-2.5 text-sm font-semibold text-[#0F172A]"
                  >
                    {fabricsLabel}
                  </Link>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="mx-auto max-w-2xl px-4 py-24 text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
              404
            </span>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
