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
import { fetchBootstrap, fetchPublic, pickLoc } from '@/lib/cms';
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
    fetchPublic<{ page?: { sections?: Array<{ type: string; visible?: boolean; content?: Record<string, unknown> }> } }>('/pages/home', ['pages'], true),
  ]);
  const homeHeroSec = homePageData?.page?.sections?.find((s) => s.type === 'hero' && s.visible !== false)?.content;
  const heroSubtitle =
    (homeHeroSec && pickLoc(homeHeroSec.eyebrow as Record<string, string>, locale)) ||
    bootstrap?.translations?.['hero.subtitle'] ||
    '';
  const heroH1 =
    (homeHeroSec && pickLoc(homeHeroSec.heading as Record<string, string>, locale)) ||
    bootstrap?.translations?.['hero.h1'] ||
    '';
  const heroExplore =
    (homeHeroSec && pickLoc(homeHeroSec.ctaLabel as Record<string, string>, locale)) ||
    bootstrap?.translations?.['hero.explore'] ||
    '';

  const hero = (
    <section className="relative flex h-dvh w-full flex-col justify-end overflow-hidden bg-black">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover object-center"
      >
        <source src="/videos/hero-video.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-black/20" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 pb-14 pt-28 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:pb-16">
        {(heroSubtitle || heroH1) && (
          <div className="max-w-2xl">
            {heroSubtitle && <p className="text-sm font-medium text-white/90">{heroSubtitle}</p>}
            {heroH1 && (
              <h1 className="mt-3 text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-white sm:text-5xl lg:text-[56px]">
                {heroH1}
              </h1>
            )}
          </div>
        )}

        {heroExplore && (
          <Link
            href="#fabrics"
            className="inline-flex w-fit shrink-0 items-center justify-center border border-white/85 bg-transparent px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-white shadow-[4px_4px_0_0_rgba(255,255,255,0.35)] transition-all duration-150 hover:border-white hover:bg-white hover:text-[#0B2A4A] hover:shadow-[4px_4px_0_0_var(--vs-primary,#0072BC)]"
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
          hero,
          <CollectionSection key="col" />,
          <ApplicationsSection key="app" />,
          <QualitySplitSection key="qual" />,
          <FaqSection key="faq" />,
          <BlogSection key="blog" />,
          <Footer key="foot" />,
        ]}
      />
    </main>
  );
}
