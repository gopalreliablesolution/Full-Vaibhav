import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { CmsApplication, fetchBootstrap, fetchPublic, pickLoc, resolveMediaUrl, sanitizeHtml, settingStr, stripHtml } from '@/lib/cms';
import { Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  await connection();
  const { locale, slug } = await params;
  const apiRes = await fetchPublic<{ application?: CmsApplication; item?: CmsApplication }>(
    `/applications/${encodeURIComponent(slug)}?locale=${encodeURIComponent(locale)}`,
    ['applications'],
    true
  );
  const apiItem = apiRes?.application || apiRes?.item;
  if (!apiItem) return {};
  const name = pickLoc(apiItem.name, locale);
  if (!name) return {};
  const desc = stripHtml(pickLoc(apiItem.intro, locale));
  return buildMetadata({
    title: pickLoc(apiItem.seo?.title, locale) || name,
    description: pickLoc(apiItem.seo?.description, locale) || desc,
    locale: locale as Locale,
    path: `/applications/${slug}`,
  });
}

export default async function ApplicationOrRegionDetail({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  await connection();
  const { locale, slug } = await params;
  const loc = locale as Locale;
  const [apiRes, bootstrap] = await Promise.all([
    fetchPublic<{ application?: CmsApplication; item?: CmsApplication }>(
      `/applications/${encodeURIComponent(slug)}?locale=${encodeURIComponent(loc)}`,
      ['applications'],
      true
    ),
    fetchBootstrap(loc, true),
  ]);
  const apiItem = apiRes?.application || apiRes?.item;
  if (!apiItem) notFound();

  const title = pickLoc(apiItem.name, loc);
  if (!title) notFound();

  const heroImage = resolveMediaUrl(apiItem.heroImage);
  const introHtml = sanitizeHtml(pickLoc(apiItem.intro, loc));
  const criteriaHtml = sanitizeHtml(pickLoc(apiItem.criteria, loc));
  const sectionsList = (apiItem.sections || [])
    .map((s) => ({ heading: pickLoc(s.heading, loc), body: sanitizeHtml(pickLoc(s.body, loc)) }))
    .filter((s) => s.heading || s.body);
  const isRegion = apiItem.kind === 'region';
  const whatsappDigits = (
    settingStr(bootstrap?.settings, 'contact.whatsappNumber', loc) ||
    settingStr(bootstrap?.settings, 'contact.whatsapp', loc)
  ).replace(/[^0-9]/g, '');
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(title)}`
    : '';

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
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
            {isRegion ? 'Regional Market Guide' : 'Fabric Application'}
          </span>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">{title}</h1>
          {heroImage && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroImage} alt={title} className="max-h-[420px] w-full object-cover" />
            </div>
          )}
          {introHtml && (
            <div
              className="prose mt-4 max-w-none text-base leading-relaxed text-[#475569]"
              dangerouslySetInnerHTML={{ __html: introHtml }}
            />
          )}

          {sectionsList.length > 0 && (
            <div className="mt-8 space-y-4">
              {sectionsList.map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
                >
                  {s.heading && <h2 className="text-base font-semibold text-[#0F172A]">{s.heading}</h2>}
                  {s.body && (
                    <div
                      className="prose mt-1.5 max-w-none text-sm text-[#475569]"
                      dangerouslySetInnerHTML={{ __html: s.body }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {criteriaHtml && (
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <div
                className="prose max-w-none text-sm text-[#0F172A]"
                dangerouslySetInnerHTML={{ __html: criteriaHtml }}
              />
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/request-a-quote?product=${encodeURIComponent(title)}`}
              className="rounded-lg bg-[var(--vs-primary,#0072BC)] px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
            >
              Send Bulk Enquiry
            </Link>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-[var(--vs-whatsapp,#25D366)] px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
              >
                WhatsApp Enquiry
              </a>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
