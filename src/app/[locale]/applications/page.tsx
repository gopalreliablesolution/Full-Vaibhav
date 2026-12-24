import Link from 'next/link';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { APPLICATIONS_LIST, REGIONAL_MARKETS } from '@/data/catalogue';
import { localizeApplication } from '@/lib/catalogue-i18n';
import { fetchBootstrap, pickLoc, resolveMediaUrl, stripHtml } from '@/lib/cms';
import { Locale } from '@/lib/i18n';
import { PAGE_STRINGS } from '@/lib/page-i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc]?.applications;
  return buildMetadata({
    title: t?.h1 || '',
    description: t?.intro || '',
    locale: loc,
    path: '/applications',
  });
}

export default async function ApplicationsHub({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await connection();
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc].applications;
  const bootstrap = await fetchBootstrap(loc, true);
  const liveApps = (bootstrap?.applications || []).filter((a) => a.kind !== 'region');
  const appItems =
    liveApps.length > 0
      ? liveApps
          .map((a) => ({
            slug: a.slug,
            name: pickLoc(a.name, loc),
            examples: '',
            summary: stripHtml(pickLoc(a.intro, loc)),
            image: resolveMediaUrl(a.heroImage),
          }))
          .filter((a) => a.name)
      : APPLICATIONS_LIST.map((raw) => ({ ...localizeApplication(raw, loc), image: '' }));

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
          {t.eyebrow}
        </span>
        <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">
          {t.h1}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[#475569]">{t.intro}</p>

        <h2 className="mt-10 text-2xl font-bold text-[#0F172A]">{t.appsHeading}</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {appItems.map((app) => (
            <Link
              key={app.slug}
              href={`/${locale}/applications/${app.slug}`}
              className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 transition hover:border-[var(--vs-primary,#0072BC)] hover:shadow-sm"
            >
              {app.image && (
                <div className="mb-4 aspect-[16/9] overflow-hidden rounded-xl bg-[#F8FAFC]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={app.image} alt={app.name} className="h-full w-full object-cover" />
                </div>
              )}
              <h3 className="text-lg font-semibold text-[#0F172A] group-hover:text-[var(--vs-primary,#0072BC)]">
                {app.name}
              </h3>
              {app.examples && <p className="mt-1.5 text-xs font-medium text-[#0072BC]">{app.examples}</p>}
              <p className="mt-2 text-sm text-[#475569]">{app.summary}</p>
            </Link>
          ))}
        </div>

        <h2 className="mt-14 text-2xl font-bold text-[#0F172A]">{t.marketsHeading}</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {REGIONAL_MARKETS.map((reg, idx) => (
            <Link
              key={reg.slug}
              href={`/${locale}/applications/${reg.slug}`}
              className={`group rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition hover:border-[#0072BC] ${
                idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3'
              }`}
            >
              <h3 className="text-lg font-semibold text-[#0F172A] group-hover:text-[#0072BC]">
                {reg.h1}
              </h3>
              <p className="mt-2 text-sm text-[#475569]">{reg.intro}</p>
              <p className="mt-3 text-xs font-semibold text-[#0072BC]">{t.viewMarket}</p>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
