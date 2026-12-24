import Link from 'next/link';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { FABRIC_CATEGORIES, toSlug } from '@/data/catalogue';
import { localizeCategory } from '@/lib/catalogue-i18n';
import { CmsProduct, fetchBootstrap, fetchPublic, pickLoc, resolveMediaUrl } from '@/lib/cms';
import { Locale } from '@/lib/i18n';
import { PAGE_STRINGS } from '@/lib/page-i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc]?.fabrics;
  return buildMetadata({
    title: t?.h1 || '',
    description: t?.intro || '',
    locale: loc,
    path: '/fabrics',
  });
}

export default async function FabricsHubPage({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc].fabrics;

  const [bootstrap, productsRes] = await Promise.all([
    fetchBootstrap(loc, true),
    fetchPublic<{ products: CmsProduct[] }>('/products?limit=200', ['products'], true),
  ]);

  const liveCats = bootstrap?.categories || [];
  const liveProducts = productsRes?.products || [];

  const normalizedCategories =
    liveCats.length > 0
      ? liveCats.map((cat, idx) => {
          const matchingProds = liveProducts
            .filter((p) => {
              const cats = (p.categories || []) as Array<string | { _id?: string; slug?: string }>;
              return cats.some((c) => (typeof c === 'string' ? c === cat._id : c?._id === cat._id || c?.slug === cat.slug));
            })
            .map((p) => ({
              slug: p.slug,
              name: pickLoc(p.name, loc, 'en') || p.slug,
            }));
          return {
            order: cat.order || idx + 1,
            slug: cat.slug,
            name: pickLoc(cat.name, loc, 'en') || cat.slug,
            shortIntro: pickLoc(cat.intro, loc, 'en') || '',
            image: resolveMediaUrl(cat.heroImage) || '/images/collection/c1.jpg',
            qualities: matchingProds,
          };
        })
      : FABRIC_CATEGORIES.map((raw) => {
          const c = localizeCategory(raw, loc);
          return {
            order: c.order,
            slug: c.slug,
            name: c.name,
            shortIntro: c.shortIntro,
            image: c.image,
            qualities: c.qualities.map((q) => ({ slug: toSlug(q), name: q })),
          };
        });

  const uniformCategory = normalizedCategories.find((c) => c.slug === 'uniform-fabrics');
  const gridCategories = normalizedCategories.filter((c) => c.slug !== 'uniform-fabrics');

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
            {t.eyebrow}
          </span>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">
            {t.h1}
          </h1>
          <p className="mt-3 text-base text-[#475569]">{t.intro}</p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gridCategories.map((cat, idx) => (
            <div
              key={cat.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition hover:border-[#0072BC] hover:shadow-md"
            >
              <Link href={`/${locale}/fabrics/${cat.slug}`} className="relative aspect-[16/9] overflow-hidden bg-[#F8FAFC]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <Link href={`/${locale}/fabrics/${cat.slug}`}>
                  <h2 className="text-xl font-semibold text-[#0F172A] group-hover:text-[#0072BC]">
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
                        className="rounded-md bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-[#0072BC]/10 hover:text-[#0072BC]"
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

        {uniformCategory && (
          <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
                {t.uniformEyebrow}
              </span>
              <h2 className="mt-2 text-2xl font-bold text-[#0F172A]">{uniformCategory.name}</h2>
              <p className="mt-2 text-sm text-[#475569]">{uniformCategory.shortIntro}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {uniformCategory.qualities.map((q) => (
                  <Link
                    key={q.slug}
                    href={`/${locale}/fabrics/${uniformCategory.slug}/${q.slug}`}
                    className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-medium text-[#0F172A] hover:border-[#0072BC] hover:text-[#0072BC]"
                  >
                    {q.name}
                  </Link>
                ))}
              </div>
            </div>
            <Link
              href={`/${locale}/fabrics/${uniformCategory.slug}`}
              className="inline-flex shrink-0 rounded-lg bg-[#0072BC] px-6 py-3 text-sm font-semibold text-white hover:bg-[#005B96]"
            >
              {t.uniformCta}
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
