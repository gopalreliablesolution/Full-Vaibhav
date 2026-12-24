import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { CmsCategory, CmsProduct, fetchBootstrap, fetchPublic, pickLoc, resolveMediaUrl, sanitizeHtml, settingStr, stripHtml } from '@/lib/cms';
import { Locale } from '@/lib/i18n';
import { buildBreadcrumbJsonLd, buildMetadata, buildProductJsonLd } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; product: string }>;
}) {
  await connection();
  const { locale, category, product } = await params;
  const loc = locale as Locale;
  const live = await fetchPublic<{ category: CmsCategory; products: CmsProduct[] }>(
    `/categories/${encodeURIComponent(category)}`,
    ['categories', 'products'],
    true
  );
  const liveProd = live?.products?.find((p) => p.slug === product);
  if (!live?.category || !liveProd) return {};
  const qName = pickLoc(liveProd.name, loc);
  const cName = pickLoc(live.category.name, loc);
  if (!qName) return {};
  const seoTitle = pickLoc(liveProd.seo?.title, loc) || (cName ? `${qName} | ${cName}` : qName);
  const seoDesc = pickLoc(liveProd.seo?.description, loc) || pickLoc(liveProd.description, loc).replace(/<[^>]+>/g, ' ').trim();
  return buildMetadata({
    title: seoTitle,
    description: seoDesc,
    locale: loc,
    path: `/fabrics/${category}/${product}`,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; product: string }>;
}) {
  await connection();
  const { locale, category: catSlug, product: prodSlug } = await params;
  const loc = locale as Locale;

  const [live, bootstrap] = await Promise.all([
    fetchPublic<{ category: CmsCategory; products: CmsProduct[] }>(
      `/categories/${encodeURIComponent(catSlug)}`,
      ['categories', 'products'],
      true
    ),
    fetchBootstrap(loc, true),
  ]);

  const liveProd = live?.products?.find((p) => p.slug === prodSlug);
  if (!live?.category || !liveProd) notFound();

  const categoryName = pickLoc(live.category.name, loc);
  const categorySlug = live.category.slug;
  const qualityName = pickLoc(liveProd.name, loc);
  if (!qualityName) notFound();

  const rawDesc = pickLoc(liveProd.description, loc);
  const cleanDesc = stripHtml(rawDesc);
  const safeHtmlDesc = sanitizeHtml(rawDesc);

  const prodImages = (liveProd.images || []).map((im) => resolveMediaUrl(im.url)).filter(Boolean);
  const catHero = live.category.heroImage ? resolveMediaUrl(live.category.heroImage) : '';
  const mainImage = prodImages[0] || catHero || '';
  const galleryImages = prodImages;

  const attrs = (liveProd.attributes || {}) as Record<string, unknown>;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://vaibhav-silks.vercel.app').replace(/\/$/, '');
  const productUrl = `${siteUrl}/${locale}/fabrics/${catSlug}/${prodSlug}`;

  const whatsappDigits = (
    settingStr(bootstrap?.settings, 'contact.whatsappNumber', loc) ||
    settingStr(bootstrap?.settings, 'contact.whatsapp', loc)
  ).replace(/[^0-9]/g, '');
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`${qualityName} (${productUrl})`)}`
    : '';

  const productJsonLd = buildProductJsonLd({ name: qualityName, description: cleanDesc, url: productUrl });
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: `${siteUrl}/${locale}` },
    { name: 'Fabrics', url: `${siteUrl}/${locale}/fabrics` },
    ...(categoryName ? [{ name: categoryName, url: `${siteUrl}/${locale}/fabrics/${categorySlug}` }] : []),
    { name: qualityName, url: productUrl },
  ]);

  const attrDefs = (bootstrap as unknown as { attributeDefinitions?: Array<{ key: string; label: Record<string, string>; unit?: string }> })?.attributeDefinitions || [];
  const specRows: Array<{ label: string; value: string }> = [];
  if (categoryName) specRows.push({ label: 'Category', value: categoryName });
  if (liveProd.sku) specRows.push({ label: 'SKU', value: liveProd.sku });
  for (const def of attrDefs) {
    const rawVal = attrs[def.key];
    if (rawVal === undefined || rawVal === null || String(rawVal).trim() === '') continue;
    const lbl = pickLoc(def.label, loc) || def.key;
    const valStr = Array.isArray(rawVal) ? rawVal.join(', ') : String(rawVal);
    specRows.push({ label: lbl, value: def.unit ? `${valStr} ${def.unit}` : valStr });
  }
  for (const [k, v] of Object.entries(attrs)) {
    if (attrDefs.some((d) => d.key === k)) continue;
    if (v === undefined || v === null || String(v).trim() === '') continue;
    specRows.push({ label: k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()), value: String(v) });
  }

  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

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
          /{' '}
          <Link href={`/${locale}/fabrics/${categorySlug}`} className="hover:text-[#0072BC]">
            {categoryName}
          </Link>{' '}
          / <span className="font-medium text-[#0F172A]">{qualityName}</span>
        </nav>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-12">
          {mainImage && (
            <div className="space-y-4 lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mainImage} alt={qualityName} className="h-full w-full object-cover" />
              </div>
              {galleryImages.length > 1 && (
                <div className="grid grid-cols-3 gap-3">
                  {galleryImages.slice(0, 3).map((src, i) => (
                    <div
                      key={i}
                      className="relative aspect-square overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`${qualityName} ${i + 1}`} className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className={mainImage ? 'lg:col-span-7' : 'lg:col-span-12'}>
            {categoryName && (
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
                {categoryName}
              </span>
            )}
            <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">
              {qualityName}
            </h1>
            {safeHtmlDesc && (
              <div
                className="prose mt-4 max-w-none text-base leading-relaxed text-[#475569]"
                dangerouslySetInnerHTML={{ __html: safeHtmlDesc }}
              />
            )}

            {specRows.length > 0 && (
              <div className="mt-6 overflow-hidden rounded-xl border border-[#E2E8F0]">
                <table className="w-full text-sm">
                  <tbody>
                    {specRows.map((row) => (
                      <tr key={row.label} className="border-b border-[#E2E8F0] last:border-b-0">
                        <th className="w-1/3 bg-[#F8FAFC] px-4 py-3 text-start font-semibold text-[#0F172A]">
                          {row.label}
                        </th>
                        <td className="px-4 py-3 text-[#475569]">
                          <bdi>{row.value}</bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/request-a-quote?product=${encodeURIComponent(qualityName)}`}
                className="rounded-lg bg-[var(--vs-primary,#0072BC)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Send Enquiry
              </Link>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-[var(--vs-whatsapp,#25D366)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  WhatsApp Enquiry
                </a>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
