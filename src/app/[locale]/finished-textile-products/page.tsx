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
  return generateSystemPageMetadata('finished-textile-products', locale, '/finished-textile-products');
}

export default async function FinishedProductsHub({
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
      `/pages/finished-textile-products?locale=${encodeURIComponent(loc)}`,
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
  const bannerImage = heroSec ? resolveMediaUrl(String(heroSec.imageUrl || heroSec.image || '')) : '';
  const ctaLabel = heroSec
    ? pickLoc(heroSec.primaryCtaLabel as Record<string, string>, loc) ||
      pickLoc(heroSec.ctaLabel as Record<string, string>, loc)
    : '';
  const ctaHref = heroSec ? String(heroSec.primaryCtaHref || heroSec.ctaHref || '/request-a-quote') : '/request-a-quote';
  const extraSections = (page?.sections || []).filter((s) => s.visible !== false && s.type !== 'hero');

  const items = (bootstrap?.finishedProducts || [])
    .map((f) => ({
      slug: f.slug,
      name: pickLoc(f.name, loc),
      intro: stripHtml(pickLoc(f.intro, loc)),
      image: f.images?.[0]?.url ? resolveMediaUrl(f.images[0].url) : '',
    }))
    .filter((f) => f.name);

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {(eyebrow || heading || intro || bannerImage) && (
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className={bannerImage ? 'lg:col-span-7' : 'lg:col-span-12'}>
              {eyebrow && (
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
                  {eyebrow}
                </span>
              )}
              {heading && (
                <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">{heading}</h1>
              )}
              {intro && <p className="mt-4 text-base leading-relaxed text-[#475569]">{intro}</p>}
              {ctaLabel && (
                <div className="mt-6">
                  <Link
                    href={ctaHref.startsWith('/') ? `/${locale}${ctaHref}` : ctaHref}
                    className="inline-flex rounded-lg bg-[var(--vs-primary,#0072BC)] px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                  >
                    {ctaLabel}
                  </Link>
                </div>
              )}
            </div>
            {bannerImage && (
              <div className="lg:col-span-5">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={bannerImage} alt={heading} className="h-full w-full object-cover" />
                </div>
              </div>
            )}
          </div>
        )}

        {items.length > 0 && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link
                key={item.slug}
                href={`/${locale}/finished-textile-products/${item.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 transition hover:border-[var(--vs-primary,#0072BC)] hover:shadow-md"
              >
                {item.image && (
                  <div className="mb-4 aspect-[16/9] overflow-hidden rounded-xl bg-[#F8FAFC]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                )}
                <h2 className="text-xl font-semibold text-[#0F172A] group-hover:text-[var(--vs-primary,#0072BC)]">
                  {item.name}
                </h2>
                {item.intro && <p className="mt-2 text-sm text-[#475569]">{item.intro}</p>}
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
