import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { APPLICATIONS_LIST, COMPANY_INFO, REGIONAL_MARKETS } from '@/data/catalogue';
import { CmsApplication, fetchPublic, pickLoc } from '@/lib/cms';
import { Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  await connection();
  const { locale, slug } = await params;
  const apiRes = await fetchPublic<{ item: CmsApplication }>(`/applications/${encodeURIComponent(slug)}`, ['applications'], true);
  if (apiRes?.item) {
    const name = pickLoc(apiRes.item.name, locale) || slug;
    const desc = pickLoc(apiRes.item.intro, locale) || name;
    return buildMetadata({
      title: `${name} | Vaibhav Silks`,
      description: desc,
      locale: locale as Locale,
      path: `/applications/${slug}`,
    });
  }
  const reg = REGIONAL_MARKETS.find((r) => r.slug === slug);
  if (reg) {
    return buildMetadata({
      title: reg.title,
      description: reg.metaDescription,
      locale: locale as Locale,
      path: `/applications/${slug}`,
    });
  }
  const app = APPLICATIONS_LIST.find((a) => a.slug === slug);
  if (app) {
    return buildMetadata({
      title: `Fabrics for ${app.name} | Vaibhav Silks`,
      description: app.summary,
      locale: locale as Locale,
      path: `/applications/${slug}`,
    });
  }
  return {};
}

export default async function ApplicationOrRegionDetail({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  await connection();
  const { locale, slug } = await params;
  const loc = locale as Locale;
  const apiRes = await fetchPublic<{ item: CmsApplication }>(`/applications/${encodeURIComponent(slug)}`, ['applications'], true);
  const apiItem = apiRes?.item;
  const reg = REGIONAL_MARKETS.find((r) => r.slug === slug);
  const app = APPLICATIONS_LIST.find((a) => a.slug === slug);
  if (!apiItem && !reg && !app) notFound();

  const title = (apiItem && pickLoc(apiItem.name, loc)) || (reg ? reg.h1 : `Fabrics for ${app!.name}`);
  const summaryText = (apiItem && pickLoc(apiItem.intro, loc)) || (reg ? reg.intro : app!.summary);
  const examplesText = (apiItem && pickLoc(apiItem.criteria, loc)) || app?.examples || '';
  const isRegion = apiItem ? apiItem.kind === 'region' : Boolean(reg);
  const whatsappHref = `https://wa.me/${COMPANY_INFO.whatsappDigits}?text=${encodeURIComponent(
    `Hello Vaibhav Silks, I would like to enquire about ${title}.`
  )}`;

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <nav aria-label="Breadcrumb" className="text-xs text-[#64748B]">
          <Link href={`/${locale}`} className="hover:text-[#0072BC]">
            Home
          </Link>{' '}
          /{' '}
          <Link href={`/${locale}/applications`} className="hover:text-[#0072BC]">
            Applications
          </Link>{' '}
          / <span className="font-medium text-[#0F172A]">{title}</span>
        </nav>

        <div className="mt-8 max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
            {isRegion ? 'Regional Market Guide' : 'Fabric Application'}
          </span>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">{title}</h1>
          <p className="mt-4 text-base leading-relaxed text-[#475569]">
            {summaryText}
          </p>

          {reg && (
            <div className="mt-8 space-y-4">
              {reg.highlights.map((h) => (
                <div
                  key={h.region}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
                >
                  <h2 className="text-base font-semibold text-[#0F172A]">{h.region}</h2>
                  <p className="mt-1.5 text-sm text-[#475569]">{h.copy}</p>
                </div>
              ))}
            </div>
          )}

          {examplesText && (
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0072BC]">
                Typical End Uses
              </p>
              <p className="mt-1 text-sm text-[#0F172A]">{examplesText}</p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/request-a-quote?product=${encodeURIComponent(title)}`}
              className="rounded-lg bg-[#0072BC] px-6 py-3 text-sm font-semibold text-white hover:bg-[#005B96]"
            >
              Send Bulk Enquiry
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
            >
              WhatsApp Enquiry
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
