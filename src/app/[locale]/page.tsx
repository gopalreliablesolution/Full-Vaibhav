import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApplicationsSection } from '@/components/ApplicationsSection';
import { BlogSection } from '@/components/BlogSection';
import { CollectionSection } from '@/components/CollectionSection';
import { CurtainScrollShell } from '@/components/CurtainScrollShell';
import { FaqSection } from '@/components/FaqSection';
import { Footer } from '@/components/Footer';
import { HeroHeader } from '@/components/HeroHeader';
import { QualitySplitSection } from '@/components/QualitySplitSection';
import { DEFAULT_LOCALE, Locale, UI_STRINGS, isValidLocale } from '@/lib/i18n';
import { buildMetadata, buildOrganizationJsonLd } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Fabric Manufacturer & Exporter in India | Vaibhav Silks',
    description:
      'Woven fabric manufacturer and exporter in Surat, India. Explore chiffon, crepe, satin, voile, jacquard, viscose, nylon and uniform fabrics.',
    locale: locale as Locale,
    path: '/',
  });
}

export default async function LocalizedHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  const t = UI_STRINGS[locale] ?? UI_STRINGS[DEFAULT_LOCALE];
  const orgJsonLd = buildOrganizationJsonLd();

  const hero = (
    <section className="relative flex h-dvh w-full flex-col justify-between overflow-hidden bg-black">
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

      <HeroHeader locale={locale} />

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 pb-14 pt-16 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:pb-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-white/90">{t.hero.subtitle}</p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-white sm:text-5xl lg:text-[56px]">
            {t.hero.h1}
          </h1>
        </div>

        <Link
          href="#fabrics"
          className="inline-flex w-fit shrink-0 items-center justify-center border border-white/85 bg-transparent px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-white shadow-[4px_4px_0_0_rgba(255,255,255,0.35)] transition-all duration-150 hover:border-white hover:bg-white hover:text-[#0B2A4A] hover:shadow-[4px_4px_0_0_#0072BC]"
        >
          {t.hero.explore}
        </Link>
      </div>
    </section>
  );

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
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
