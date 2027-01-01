import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { ApplicationsSection } from '@/components/ApplicationsSection';
import { BlogSection } from '@/components/BlogSection';
import { CollectionSection } from '@/components/CollectionSection';
import { CurtainScrollShell } from '@/components/CurtainScrollShell';
import { FaqSection } from '@/components/FaqSection';
import { Footer } from '@/components/Footer';
import { HeroHeader } from '@/components/HeroHeader';
import { QualitySplitSection } from '@/components/QualitySplitSection';
import { fetchBootstrap, fetchPublic, pickLoc, resolveMediaUrl, settingStr } from '@/lib/cms';
import { Locale, isValidLocale } from '@/lib/i18n';
import { buildMetadata, buildOrganizationJsonLd } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  const homePage = await fetchPublic<{ page?: { seo?: { title?: Record<string, string>; description?: Record<string, string> } } }>('/pages/home', ['pages'], true);
  const title = pickLoc(homePage?.page?.seo?.title, locale);
  const description = pickLoc(homePage?.page?.seo?.description, locale);
  return buildMetadata({
    title,
    description,
    locale: locale as Locale,
    path: '/',
  });
}

export default async function LocalizedHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await connection();
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const orgJsonLd = buildOrganizationJsonLd();

  const [bootstrap, homePageData] = await Promise.all([
    fetchBootstrap(locale, true),
    fetchPublic<{ page?: { sections?: Array<{ id?: string; type: string; order?: number; visible?: boolean; content?: Record<string, unknown> }> } }>('/pages/home', ['pages'], true),
  ]);
  const homeSections = homePageData?.page?.sections || [];
  const heroSecObj = homeSections.find((s) => s.type === 'hero');
  const heroVisible = heroSecObj ? heroSecObj.visible !== false : true;
  const homeHeroSec = heroVisible ? heroSecObj?.content : undefined;

  const statsSecObj = homeSections.find((s) => s.type === 'stats');
  const statsOverride = statsSecObj
    ? statsSecObj.visible === false
      ? []
      : (Array.isArray(statsSecObj.content?.items) ? (statsSecObj.content.items as Array<Record<string, unknown>>) : [])
          .map((st) => ({
            value: String(st.value || ''),
            label: pickLoc(st.label as Record<string, string>, locale),
          }))
          .filter((st) => st.value || st.label)
    : undefined;

  const catSecObj = homeSections.find((s) => s.type === 'category_grid' || s.type === 'categories_grid');
  const catVisible = catSecObj ? catSecObj.visible !== false : true;
  const appSecObj = homeSections.find((s) => s.type === 'applications_grid');
  const appVisible = appSecObj ? appSecObj.visible !== false : true;
  const faqSecObj = homeSections.find((s) => s.type === 'faq');
  const faqVisible = faqSecObj ? faqSecObj.visible !== false : true;
  const faqItemsOverride =
    faqSecObj && Array.isArray(faqSecObj.content?.items)
      ? (faqSecObj.content.items as Array<Record<string, unknown>>)
          .map((it) => ({
            q: pickLoc(it.question as Record<string, string>, locale),
            a: pickLoc(it.answer as Record<string, string>, locale),
          }))
          .filter((it) => it.q && it.a)
      : undefined;
  const heroSubtitle =
    (homeHeroSec && pickLoc(homeHeroSec.eyebrow as Record<string, string>, locale)) ||
    bootstrap?.translations?.['hero.subtitle'] ||
    '';
  const heroH1 =
    (homeHeroSec && pickLoc(homeHeroSec.heading as Record<string, string>, locale)) ||
    bootstrap?.translations?.['hero.h1'] ||
    '';
  const heroExplore =
    (homeHeroSec &&
      (pickLoc(homeHeroSec.primaryCtaLabel as Record<string, string>, locale) ||
        pickLoc(homeHeroSec.ctaLabel as Record<string, string>, locale))) ||
    bootstrap?.translations?.['hero.explore'] ||
    '';

  const heroVideo =
    (homeHeroSec && typeof homeHeroSec.video === 'string' && resolveMediaUrl(homeHeroSec.video)) ||
    resolveMediaUrl(settingStr(bootstrap?.settings, 'hero.video', locale));
  const heroImage =
    (homeHeroSec &&
      resolveMediaUrl(String(homeHeroSec.imageUrl || homeHeroSec.image || ''))) ||
    resolveMediaUrl(settingStr(bootstrap?.settings, 'hero.image', locale));
  const heroPoster =
    (homeHeroSec && typeof homeHeroSec.poster === 'string' && resolveMediaUrl(homeHeroSec.poster)) ||
    heroImage;
  const hasMedia = Boolean(heroVideo || heroImage);

  const hero = (
    <section
      className={`relative flex w-full flex-col justify-end overflow-hidden ${
        hasMedia ? 'h-dvh bg-black text-white' : 'min-h-[60vh] bg-[#F8FAFC] pt-28 text-[#0F172A]'
      }`}
    >
      {heroVideo ? (
        <video
          autoPlay
          loop
          muted
          playsInline
          poster={heroPoster || undefined}
          className="absolute inset-0 h-full w-full object-cover object-center"
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
      ) : heroImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={heroImage}
          alt={heroH1 || ''}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : null}

      {hasMedia && <div className="absolute inset-0 bg-black/25" aria-hidden="true" />}

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 pb-14 pt-28 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:pb-16">
        {(heroSubtitle || heroH1) && (
          <div className="max-w-2xl">
            {heroSubtitle && (
              <p className={`text-sm font-medium ${hasMedia ? 'text-white/90' : 'text-[#475569]'}`}>
                {heroSubtitle}
              </p>
            )}
            {heroH1 && (
              <h1
                className={`mt-3 text-4xl font-bold leading-[1.1] tracking-[-0.02em] sm:text-5xl lg:text-[56px] ${
                  hasMedia ? 'text-white' : 'text-[#0F172A]'
                }`}
              >
                {heroH1}
              </h1>
            )}
          </div>
        )}

        {heroExplore && (
          <Link
            href="#fabrics"
            className={`inline-flex w-fit shrink-0 items-center justify-center px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] transition-all duration-150 ${
              hasMedia
                ? 'border border-white/85 bg-transparent text-white shadow-[4px_4px_0_0_rgba(255,255,255,0.35)] hover:border-white hover:bg-white hover:text-[#0B2A4A] hover:shadow-[4px_4px_0_0_var(--vs-primary,#0072BC)]'
                : 'rounded-lg bg-[var(--vs-primary,#0072BC)] text-white hover:opacity-90'
            }`}
          >
            {heroExplore}
          </Link>
        )}
      </div>
    </section>
  );

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <HeroHeader locale={locale} />
      <CurtainScrollShell
        slides={[
          ...(heroVisible ? [hero] : []),
          ...(catVisible
            ? [
                <CollectionSection
                  key="col"
                  eyebrowOverride={catSecObj?.content ? pickLoc(catSecObj.content.eyebrow as Record<string, string>, locale) : undefined}
                  headingOverride={catSecObj?.content ? pickLoc(catSecObj.content.heading as Record<string, string>, locale) : undefined}
                />,
              ]
            : []),
          ...(appVisible
            ? [
                <ApplicationsSection
                  key="app"
                  headingOverride={appSecObj?.content ? pickLoc(appSecObj.content.heading as Record<string, string>, locale) : undefined}
                  subheadingOverride={appSecObj?.content ? pickLoc(appSecObj.content.subheading as Record<string, string>, locale) : undefined}
                />,
              ]
            : []),
          <QualitySplitSection key="qual" />,
          ...(faqVisible
            ? [
                <FaqSection
                  key="faq"
                  eyebrowOverride={faqSecObj?.content ? pickLoc(faqSecObj.content.eyebrow as Record<string, string>, locale) : undefined}
                  headingOverride={faqSecObj?.content ? pickLoc(faqSecObj.content.heading as Record<string, string>, locale) : undefined}
                  itemsOverride={faqItemsOverride}
                />,
              ]
            : []),
          <BlogSection key="blog" />,
          <Footer key="foot" statsOverride={statsOverride} />,
        ]}
      />
    </main>
  );
}
