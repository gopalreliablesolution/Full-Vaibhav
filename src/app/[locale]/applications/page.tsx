import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { SystemPageDoc, generateSystemPageMetadata } from '@/components/CmsSystemPage';
import { Footer } from '@/components/Footer';
import { SectionRenderer } from '@/components/SectionRenderer';
import { SiteHeader } from '@/components/SiteHeader';
import { fetchBootstrap, fetchPublic, pickLoc, resolveMediaUrl, stripHtml } from '@/lib/cms';
import { Locale, isValidLocale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateSystemPageMetadata('applications', locale, '/applications');
}

export default async function ApplicationsHub({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await connection();
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const loc = locale as Locale;

  const [pageData, bootstrap] = await Promise.all([
    fetchPublic<{ page: SystemPageDoc }>(
      `/pages/applications?locale=${encodeURIComponent(loc)}`,
      ['pages'],
      true
    ),
    fetchBootstrap(loc, true),
  ]);

  const page = pageData?.page;
  const heroSec = page?.sections?.find((s) => s.type === 'hero' && s.visible !== false)?.content;
  const eyebrow = heroSec ? pickLoc(heroSec.eyebrow as Record<string, string>, loc) : '';
  const heading =
    (heroSec && pickLoc(heroSec.heading as Record<string, string>, loc)) ||
    (page && pickLoc(page.title, loc)) ||
    '';
  const intro = heroSec ? pickLoc(heroSec.subheading as Record<string, string>, loc) : '';
  const extraSections = (page?.sections || []).filter((s) => s.visible !== false && s.type !== 'hero');

  const allApps = bootstrap?.applications || [];
  const appItems = allApps
    .filter((a) => a.kind !== 'region')
    .map((a) => ({
      slug: a.slug,
      name: pickLoc(a.name, loc),
      summary: stripHtml(pickLoc(a.intro, loc)),
      image: resolveMediaUrl(a.heroImage),
    }))
    .filter((a) => a.name);

  const regionItems = allApps
    .filter((a) => a.kind === 'region')
    .map((r) => ({
      slug: r.slug,
      name: pickLoc(r.name, loc),
      summary: stripHtml(pickLoc(r.intro, loc)),
      image: resolveMediaUrl(r.heroImage),
    }))
    .filter((r) => r.name);

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {eyebrow && (
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
            {eyebrow}
          </span>
        )}
        {heading && (
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">{heading}</h1>
        )}
        {intro && <p className="mt-3 max-w-2xl text-base text-[#475569]">{intro}</p>}

        {appItems.length > 0 && (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                <h2 className="text-lg font-semibold text-[#0F172A] group-hover:text-[var(--vs-primary,#0072BC)]">
                  {app.name}
                </h2>
                {app.summary && <p className="mt-2 text-sm text-[#475569]">{app.summary}</p>}
              </Link>
            ))}
          </div>
        )}

        {regionItems.length > 0 && (
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {regionItems.map((reg) => (
              <Link
                key={reg.slug}
                href={`/${locale}/applications/${reg.slug}`}
                className="group rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition hover:border-[var(--vs-primary,#0072BC)]"
              >
                <h2 className="text-lg font-semibold text-[#0F172A] group-hover:text-[var(--vs-primary,#0072BC)]">
                  {reg.name}
                </h2>
                {reg.summary && <p className="mt-2 text-sm text-[#475569]">{reg.summary}</p>}
              </Link>
            ))}
          </div>
        )}

        {extraSections.length > 0 && (
          <div className="mt-12">
            <SectionRenderer sections={extraSections} locale={loc} bootstrap={bootstrap} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
