import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { fetchBootstrap, fetchPublic, pickLoc, resolveMediaUrl } from '@/lib/cms';
import { Locale, isValidLocale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

interface CmsSection {
  id: string;
  type: string;
  visible?: boolean;
  content?: Record<string, unknown>;
}

interface CmsPageDoc {
  slug: string;
  title?: Record<string, string>;
  seo?: {
    title?: Record<string, string>;
    description?: Record<string, string>;
  };
  sections?: CmsSection[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  await connection();
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const data = await fetchPublic<{ page: CmsPageDoc }>(`/pages/${encodeURIComponent(slug)}`, ['pages'], true);
  if (!data?.page) return {};
  const title = pickLoc(data.page.seo?.title, locale) || pickLoc(data.page.title, locale) || slug;
  const description = pickLoc(data.page.seo?.description, locale) || title;
  return buildMetadata({
    title: `${title} | Vaibhav Silks`,
    description,
    locale: locale as Locale,
    path: `/${slug}`,
  });
}

export default async function DynamicCmsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  await connection();
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();
  const loc = locale as Locale;

  const [pageData, bootstrap] = await Promise.all([
    fetchPublic<{ page: CmsPageDoc }>(`/pages/${encodeURIComponent(slug)}`, ['pages'], true),
    fetchBootstrap(loc, true),
  ]);

  if (!pageData?.page) notFound();

  const page = pageData.page;
  const sections = (page.sections || []).filter((s) => s.visible !== false);
  const pageTitle = pickLoc(page.title, loc, bootstrap?.fallbackLocale || 'en') || slug;

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />
      <main>
        {sections.length === 0 ? (
          <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">{pageTitle}</h1>
          </section>
        ) : (
          sections.map((sec) => {
            const c = (sec.content || {}) as Record<string, unknown>;
            const eyebrow = pickLoc(c.eyebrow as Record<string, string>, loc);
            const heading = pickLoc(c.heading as Record<string, string>, loc);
            const body = pickLoc(c.body as Record<string, string>, loc);
            const ctaLabel = pickLoc(c.ctaLabel as Record<string, string>, loc);
            const ctaHref = typeof c.ctaHref === 'string' ? c.ctaHref : '';
            const bgImage = typeof c.image === 'string' ? resolveMediaUrl(c.image) : '';

            if (sec.type === 'hero') {
              return (
                <section
                  key={sec.id}
                  className="relative overflow-hidden bg-[#0B2A4A] px-4 py-20 text-white sm:px-6 lg:px-8"
                  style={
                    bgImage
                      ? { backgroundImage: `linear-gradient(rgba(11,42,74,0.72),rgba(11,42,74,0.72)), url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                      : undefined
                  }
                >
                  <div className="mx-auto max-w-[1280px]">
                    {eyebrow && (
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7DD3FC]">
                        {eyebrow}
                      </p>
                    )}
                    <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-[-0.02em] sm:text-5xl">
                      {heading || pageTitle}
                    </h1>
                    {body && <p className="mt-4 max-w-2xl text-base text-white/85">{body}</p>}
                    {ctaLabel && ctaHref && (
                      <Link
                        href={ctaHref.startsWith('/') ? `/${loc}${ctaHref}` : ctaHref}
                        className="mt-7 inline-flex items-center rounded-lg bg-[#0072BC] px-6 py-3 text-sm font-semibold text-white hover:bg-[#005B96]"
                      >
                        {ctaLabel}
                      </Link>
                    )}
                  </div>
                </section>
              );
            }

            if (sec.type === 'stats') {
              const items = Array.isArray(c.items) ? (c.items as Array<Record<string, unknown>>) : [];
              return (
                <section key={sec.id} className="border-y border-[#E2E8F0] bg-[#F8FAFC] px-4 py-12 sm:px-6 lg:px-8">
                  <div className="mx-auto grid max-w-[1280px] gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((st, idx) => (
                      <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-white p-6">
                        <p className="text-3xl font-bold text-[#0072BC]">{String(st.value || '')}</p>
                        <p className="mt-1 text-sm text-[#475569]">
                          {pickLoc(st.label as Record<string, string>, loc)}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (sec.type === 'categories_grid') {
              const cats = bootstrap?.categories || [];
              return (
                <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
                  {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
                  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {cats.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/${loc}/fabrics/${cat.slug}`}
                        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[#0072BC]"
                      >
                        <h3 className="text-lg font-bold text-[#0F172A]">{pickLoc(cat.name, loc)}</h3>
                        <p className="mt-1.5 text-sm text-[#475569]">{pickLoc(cat.intro, loc)}</p>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            }

            if (sec.type === 'finished_grid') {
              const fins = bootstrap?.finishedProducts || [];
              return (
                <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
                  {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
                  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {fins.map((f) => (
                      <Link
                        key={f.slug}
                        href={`/${loc}/finished-textile-products/${f.slug}`}
                        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[#0072BC]"
                      >
                        <h3 className="text-lg font-bold text-[#0F172A]">{pickLoc(f.name, loc)}</h3>
                        <p className="mt-1.5 text-sm text-[#475569]">{pickLoc(f.intro, loc)}</p>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            }

            if (sec.type === 'applications_grid') {
              const apps = bootstrap?.applications || [];
              return (
                <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
                  {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
                  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {apps.map((a) => (
                      <Link
                        key={a.slug}
                        href={`/${loc}/applications/${a.slug}`}
                        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[#0072BC]"
                      >
                        <h3 className="text-lg font-bold text-[#0F172A]">{pickLoc(a.name, loc)}</h3>
                        <p className="mt-1.5 text-sm text-[#475569]">{pickLoc(a.intro, loc)}</p>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            }

            if (sec.type === 'certifications') {
              const certs = bootstrap?.certifications || [];
              if (certs.length === 0) return null;
              return (
                <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
                  {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
                  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {certs.map((cert) => (
                      <div key={cert._id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                        <h3 className="font-bold text-[#0F172A]">{pickLoc(cert.name, loc)}</h3>
                        {cert.issuer && <p className="mt-1 text-xs text-[#64748B]">{cert.issuer}</p>}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (sec.type === 'faq') {
              const faqs = Array.isArray(c.items) ? (c.items as Array<Record<string, unknown>>) : [];
              return (
                <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
                  {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
                  <div className="mt-6 space-y-3">
                    {faqs.map((fq, idx) => (
                      <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                        <h3 className="font-semibold text-[#0F172A]">
                          {pickLoc(fq.question as Record<string, string>, loc)}
                        </h3>
                        <p className="mt-2 text-sm text-[#475569]">
                          {pickLoc(fq.answer as Record<string, string>, loc)}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (sec.type === 'cta') {
              return (
                <section key={sec.id} className="bg-[#0B2A4A] px-4 py-14 text-white sm:px-6 lg:px-8">
                  <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                    <div>
                      {heading && <h2 className="text-2xl font-bold">{heading}</h2>}
                      {body && <p className="mt-2 text-sm text-white/80">{body}</p>}
                    </div>
                    {ctaLabel && (
                      <Link
                        href={ctaHref ? (ctaHref.startsWith('/') ? `/${loc}${ctaHref}` : ctaHref) : `/${loc}/request-a-quote`}
                        className="inline-flex shrink-0 items-center rounded-lg bg-[#0072BC] px-6 py-3 text-sm font-semibold text-white hover:bg-[#005B96]"
                      >
                        {ctaLabel}
                      </Link>
                    )}
                  </div>
                </section>
              );
            }

            // Default: rich_text / contact_map / form_embed fallback
            return (
              <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
                {eyebrow && (
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
                    {eyebrow}
                  </p>
                )}
                {heading && <h2 className="mt-2 text-3xl font-bold text-[#0F172A]">{heading}</h2>}
                {body && (
                  <div
                    className="prose mt-4 max-w-none text-[#475569]"
                    dangerouslySetInnerHTML={{ __html: body }}
                  />
                )}
              </section>
            );
          })
        )}
      </main>
      <Footer />
    </div>
  );
}
