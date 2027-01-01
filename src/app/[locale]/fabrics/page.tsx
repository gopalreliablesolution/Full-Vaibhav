import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { SystemPageDoc, generateSystemPageMetadata } from '@/components/CmsSystemPage';
import { Footer } from '@/components/Footer';
import { SectionRenderer } from '@/components/SectionRenderer';
import { SiteHeader } from '@/components/SiteHeader';
import { CmsProduct, fetchBootstrap, fetchPublic, pickLoc, resolveMediaUrl, stripHtml } from '@/lib/cms';
import { Locale, isValidLocale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateSystemPageMetadata('fabrics', locale, '/fabrics');
}

export default async function FabricsHubPage({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const loc = locale as Locale;

  const [pageData, bootstrap, productsRes] = await Promise.all([
    fetchPublic<{ page: SystemPageDoc }>(
      `/pages/fabrics?locale=${encodeURIComponent(loc)}`,
      ['pages'],
      true
    ),
    fetchBootstrap(loc, true),
    fetchPublic<{ products: CmsProduct[] }>('/products?limit=200', ['products'], true),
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

  const liveCats = bootstrap?.categories || [];
  const liveProducts = productsRes?.products || [];

  const normalizedCategories = liveCats
    .map((cat, idx) => {
      const name = pickLoc(cat.name, loc);
      if (!name) return null;
      const matchingProds = liveProducts
        .filter((p) => {
          const cats = (p.categories || []) as Array<string | { _id?: string; slug?: string }>;
          return cats.some((c) => (typeof c === 'string' ? c === cat._id : c?._id === cat._id || c?.slug === cat.slug));
        })
        .map((p) => ({
          slug: p.slug,
          name: pickLoc(p.name, loc),
        }))
        .filter((p) => p.name);
      return {
        order: cat.order || idx + 1,
        slug: cat.slug,
        name,
        shortIntro: stripHtml(pickLoc(cat.intro, loc)),
        image: resolveMediaUrl(cat.heroImage),
        qualities: matchingProds,
      };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null);

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {(eyebrow || heading || intro) && (
          <div className="max-w-2xl">
            {eyebrow && (
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
                {eyebrow}
              </span>
            )}
            {heading && (
              <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">{heading}</h1>
            )}
            {intro && <p className="mt-3 text-base text-[#475569]">{intro}</p>}
          </div>
        )}

        {normalizedCategories.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {normalizedCategories.map((cat, idx) => (
              <div
                key={cat.slug}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition hover:border-[var(--vs-primary,#0072BC)] hover:shadow-md"
              >
                {cat.image && (
                  <Link href={`/${locale}/fabrics/${cat.slug}`} className="relative aspect-[16/9] overflow-hidden bg-[#F8FAFC]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </Link>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <Link href={`/${locale}/fabrics/${cat.slug}`}>
                    <h2 className="text-xl font-semibold text-[#0F172A] group-hover:text-[var(--vs-primary,#0072BC)]">
                      {idx + 1}. {cat.name}
                    </h2>
                  </Link>
                  {cat.shortIntro && <p className="mt-2 text-sm text-[#475569]">{cat.shortIntro}</p>}
                  {cat.qualities.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {cat.qualities.slice(0, 4).map((q) => (
                        <Link
                          key={q.slug}
                          href={`/${locale}/fabrics/${cat.slug}/${q.slug}`}
                          className="rounded-md bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-[var(--vs-primary,#0072BC)]/10 hover:text-[var(--vs-primary,#0072BC)]"
                        >
                          {q.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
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
