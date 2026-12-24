import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { findCategoryBySlug, toSlug } from '@/data/catalogue';
import { localizeCategory } from '@/lib/catalogue-i18n';
import { CmsCategory, CmsProduct, fetchPublic, pickLoc, resolveMediaUrl, sanitizeHtml, stripHtml } from '@/lib/cms';
import { Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category: slug } = await params;
  const loc = locale as Locale;
  const live = await fetchPublic<{ category: CmsCategory; products: CmsProduct[] }>(
    `/categories/${encodeURIComponent(slug)}`,
    ['categories', 'products'],
    true
  );
  if (live?.category) {
    const name = pickLoc(live.category.name, loc, 'en') || live.category.slug;
    return buildMetadata({
      title: `${name} Manufacturer & Exporter in India | Vaibhav Silks`,
      description: pickLoc(live.category.intro, loc, 'en') || `Explore ${name} from Vaibhav Silks, Surat.`,
      locale: loc,
      path: `/fabrics/${live.category.slug}`,
    });
  }
  const cat = findCategoryBySlug(slug);
  if (!cat) return {};
  return buildMetadata({
    title: `${cat.name} Manufacturer & Exporter in India | Vaibhav Silks`,
    description: `Explore ${cat.name} from Vaibhav Silks, Surat. ${cat.qualities.join(', ')}. Wholesale and bulk export enquiries.`,
    locale: loc,
    path: `/fabrics/${cat.slug}`,
  });
}

export default async function FabricCategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  await connection();
  const { locale, category: slug } = await params;
  const loc = locale as Locale;

  const live = await fetchPublic<{ category: CmsCategory; products: CmsProduct[] }>(
    `/categories/${encodeURIComponent(slug)}`,
    ['categories', 'products'],
    true
  );

  const fallbackRaw = findCategoryBySlug(slug);
  const fallback = fallbackRaw ? localizeCategory(fallbackRaw, loc) : undefined;

  if (!live?.category && !fallback) notFound();

  const catName = live?.category
    ? pickLoc(live.category.name, loc)
    : fallback!.name;
  if (!catName) notFound();
  const catIntro = live?.category
    ? sanitizeHtml(pickLoc(live.category.intro, loc))
    : fallback!.shortIntro;
  const catRegional = live?.category
    ? sanitizeHtml(pickLoc(live.category.regionalParagraph, loc))
    : fallback?.regionalCopy || '';
  const catImage = live?.category
    ? resolveMediaUrl(live.category.heroImage)
    : fallback!.image;
  const catSlug = live?.category ? live.category.slug : fallback!.slug;

  const productItems =
    live?.category && live.products.length > 0
      ? live.products
          .map((p) => ({
            slug: p.slug,
            name: pickLoc(p.name, loc),
            desc: stripHtml(pickLoc(p.description, loc)),
          }))
          .filter((p) => p.name)
      : (fallback?.qualities || []).map((q) => ({
          slug: toSlug(q),
          name: q,
          desc: '',
        }));

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <nav aria-label="Breadcrumb" className="text-xs text-[#64748B]">
          <Link href={`/${locale}`} className="hover:text-[#0072BC]">
            Home
          </Link>{' '}
          /{' '}
          <Link href={`/${locale}/fabrics`} className="hover:text-[#0072BC]">
            Fabrics
          </Link>{' '}
          / <span className="font-medium text-[#0F172A]">{catName}</span>
        </nav>

        <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
              Woven Fabric Category
            </span>
            <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">
              {catSlug === 'uniform-fabrics' ? 'Uniform Fabrics, Sarees & Dupattas' : catName}
            </h1>
            {catIntro && (
              <div
                className="prose mt-4 max-w-none text-base leading-relaxed text-[#475569]"
                dangerouslySetInnerHTML={{ __html: catIntro }}
              />
            )}
            {catRegional && (
              <div
                className="prose mt-3 max-w-none text-sm leading-relaxed text-[#64748B]"
                dangerouslySetInnerHTML={{ __html: catRegional }}
              />
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/request-a-quote?product=${encodeURIComponent(catName)}`}
                className="rounded-lg bg-[#0072BC] px-6 py-3 text-sm font-semibold text-white hover:bg-[#005B96]"
              >
                Send Bulk Enquiry
              </Link>
              {catSlug === 'uniform-fabrics' && (
                <Link
                  href={`/${locale}/finished-textile-products/uniform-sarees`}
                  className="rounded-lg border border-[#E2E8F0] px-5 py-3 text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  View Finished Uniform Sarees →
                </Link>
              )}
            </div>
          </div>

          {catImage && (
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={catImage}
                  alt={catName}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-14 border-t border-[#E2E8F0] pt-10">
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Individual Qualities in {catName}
          </h2>
          {productItems.length === 0 ? (
            <p className="mt-4 text-sm text-[#64748B]">
              No individual qualities added to this category yet. Send a bulk enquiry for custom production.
            </p>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {productItems.map((item) => (
                <div
                  key={item.slug}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 transition hover:border-[#0072BC] hover:shadow-sm"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-[#0F172A]">{item.name}</h3>
                    {item.desc && <p className="mt-2 line-clamp-2 text-xs text-[#64748B]">{item.desc}</p>}
                  </div>
                  <div className="mt-5 flex gap-3">
                    <Link
                      href={`/${locale}/fabrics/${catSlug}/${item.slug}`}
                      className="rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                    >
                      Specifications
                    </Link>
                    <Link
                      href={`/${locale}/request-a-quote?product=${encodeURIComponent(item.name)}`}
                      className="rounded-lg bg-[#0072BC] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#005B96]"
                    >
                      Enquire
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
