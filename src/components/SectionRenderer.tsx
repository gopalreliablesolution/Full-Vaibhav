import Link from 'next/link';
import { B2BEnquiryForm } from '@/components/B2BEnquiryForm';
import { BootstrapPayload, pickLoc, resolveMediaUrl, sanitizeHtml, settingStr } from '@/lib/cms';
import { Locale } from '@/lib/i18n';

export interface CmsSectionItem {
  id: string;
  type: string;
  order?: number;
  visible?: boolean;
  content?: Record<string, unknown>;
  settings?: Record<string, unknown>;
}

function resolveHref(href: string, locale: Locale): string {
  if (!href) return '';
  if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) {
    return href;
  }
  return href.startsWith('/') ? `/${locale}${href}` : `/${locale}/${href}`;
}

export function SectionRenderer({
  sections,
  locale,
  bootstrap,
  fallbackTitle = '',
}: {
  sections: CmsSectionItem[];
  locale: Locale;
  bootstrap: BootstrapPayload | null;
  fallbackTitle?: string;
}) {
  const visibleSections = [...(sections || [])]
    .filter((s) => s.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  if (visibleSections.length === 0) {
    if (!fallbackTitle) return null;
    return (
      <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">{fallbackTitle}</h1>
      </section>
    );
  }

  return (
    <>
      {visibleSections.map((sec) => {
        const c = (sec.content || {}) as Record<string, unknown>;
        const eyebrow = pickLoc(c.eyebrow as Record<string, string>, locale);
        const heading = pickLoc(c.heading as Record<string, string>, locale);
        const subheading = pickLoc(c.subheading as Record<string, string>, locale);
        const bodyRaw = pickLoc(c.body as Record<string, string>, locale);
        const bodyHtml = sanitizeHtml(bodyRaw);
        const ctaLabel =
          pickLoc(c.primaryCtaLabel as Record<string, string>, locale) ||
          pickLoc(c.ctaLabel as Record<string, string>, locale);
        const ctaHref = resolveHref(
          String(c.primaryCtaHref || c.ctaHref || ''),
          locale
        );
        const secondaryLabel = pickLoc(c.secondaryCtaLabel as Record<string, string>, locale);
        const secondaryHref = resolveHref(String(c.secondaryCtaHref || ''), locale);
        const bgImage = resolveMediaUrl(String(c.imageUrl || c.image || ''));
        const bgVideo = resolveMediaUrl(String(c.video || ''));
        const poster = resolveMediaUrl(String(c.poster || '')) || bgImage;

        if (sec.type === 'hero') {
          const hasMedia = Boolean(bgVideo || bgImage);
          return (
            <section
              key={sec.id}
              className={`relative overflow-hidden px-4 py-20 sm:px-6 lg:px-8 ${
                hasMedia ? 'bg-[#0B2A4A] text-white' : 'bg-[#F8FAFC] text-[#0F172A]'
              }`}
              style={
                !bgVideo && bgImage
                  ? {
                      backgroundImage: `linear-gradient(rgba(11,42,74,0.72),rgba(11,42,74,0.72)), url(${bgImage})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }
                  : undefined
              }
            >
              {bgVideo && (
                <>
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    poster={poster || undefined}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                  >
                    <source src={bgVideo} type="video/mp4" />
                  </video>
                  <div className="absolute inset-0 bg-black/40" aria-hidden="true" />
                </>
              )}
              <div className="relative z-10 mx-auto max-w-[1280px]">
                {eyebrow && (
                  <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${hasMedia ? 'text-[#7DD3FC]' : 'text-[var(--vs-primary,#0072BC)]'}`}>
                    {eyebrow}
                  </p>
                )}
                {(heading || fallbackTitle) && (
                  <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-[-0.02em] sm:text-5xl">
                    {heading || fallbackTitle}
                  </h1>
                )}
                {(subheading || bodyHtml) && (
                  <p className={`mt-4 max-w-2xl text-base ${hasMedia ? 'text-white/85' : 'text-[#475569]'}`}>
                    {subheading || bodyRaw}
                  </p>
                )}
                {((ctaLabel && ctaHref) || (secondaryLabel && secondaryHref)) && (
                  <div className="mt-7 flex flex-wrap gap-3">
                    {ctaLabel && ctaHref && (
                      <Link
                        href={ctaHref}
                        className="inline-flex min-h-[44px] items-center rounded-lg bg-[var(--vs-primary,#0072BC)] px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                      >
                        {ctaLabel}
                      </Link>
                    )}
                    {secondaryLabel && secondaryHref && (
                      <Link
                        href={secondaryHref}
                        className={`inline-flex min-h-[44px] items-center rounded-lg border px-6 py-3 text-sm font-semibold ${
                          hasMedia
                            ? 'border-white/60 text-white hover:bg-white/10'
                            : 'border-[#CBD5E1] text-[#0F172A] hover:bg-white'
                        }`}
                      >
                        {secondaryLabel}
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (sec.type === 'stats') {
          const items = (Array.isArray(c.items) ? (c.items as Array<Record<string, unknown>>) : [])
            .map((st) => ({
              value: String(st.value || ''),
              label: pickLoc(st.label as Record<string, string>, locale),
            }))
            .filter((st) => st.value || st.label);
          if (items.length === 0) return null;
          return (
            <section key={sec.id} className="border-y border-[#E2E8F0] bg-[#F8FAFC] px-4 py-12 sm:px-6 lg:px-8">
              <div className="mx-auto grid max-w-[1280px] gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((st, idx) => (
                  <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-white p-6">
                    {st.value && <p className="text-3xl font-bold text-[var(--vs-primary,#0072BC)]">{st.value}</p>}
                    {st.label && <p className="mt-1 text-sm text-[#475569]">{st.label}</p>}
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === 'category_grid' || sec.type === 'categories_grid') {
          const cats = (bootstrap?.categories || []).filter((cat) => pickLoc(cat.name, locale));
          if (cats.length === 0) return null;
          return (
            <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
              {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
              {subheading && <p className="mt-2 max-w-2xl text-sm text-[#475569]">{subheading}</p>}
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {cats.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/${locale}/fabrics/${cat.slug}`}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[var(--vs-primary,#0072BC)]"
                  >
                    <h3 className="text-lg font-bold text-[#0F172A]">{pickLoc(cat.name, locale)}</h3>
                  </Link>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === 'finished_grid') {
          const fins = (bootstrap?.finishedProducts || []).filter((f) => pickLoc(f.name, locale));
          if (fins.length === 0) return null;
          return (
            <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
              {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {fins.map((f) => (
                  <Link
                    key={f.slug}
                    href={`/${locale}/finished-textile-products/${f.slug}`}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[var(--vs-primary,#0072BC)]"
                  >
                    <h3 className="text-lg font-bold text-[#0F172A]">{pickLoc(f.name, locale)}</h3>
                  </Link>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === 'applications_grid') {
          const apps = (bootstrap?.applications || []).filter((a) => pickLoc(a.name, locale));
          if (apps.length === 0) return null;
          return (
            <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
              {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
              {subheading && <p className="mt-2 max-w-2xl text-sm text-[#475569]">{subheading}</p>}
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {apps.map((a) => (
                  <Link
                    key={a.slug}
                    href={`/${locale}/applications/${a.slug}`}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[var(--vs-primary,#0072BC)]"
                  >
                    <h3 className="text-lg font-bold text-[#0F172A]">{pickLoc(a.name, locale)}</h3>
                  </Link>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === 'certifications') {
          const certs = (bootstrap?.certifications || []).filter((cert) => pickLoc(cert.name, locale));
          if (certs.length === 0) return null;
          return (
            <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
              {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {certs.map((cert) => (
                  <div key={cert._id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                    {cert.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={resolveMediaUrl(cert.imageUrl)} alt={pickLoc(cert.name, locale)} className="mb-3 h-14 w-auto object-contain" />
                    )}
                    <h3 className="font-bold text-[#0F172A]">{pickLoc(cert.name, locale)}</h3>
                    {cert.issuer && <p className="mt-1 text-xs text-[#64748B]">{cert.issuer}</p>}
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === 'faq') {
          const faqs = (Array.isArray(c.items) ? (c.items as Array<Record<string, unknown>>) : [])
            .map((fq) => ({
              q: pickLoc(fq.question as Record<string, string>, locale),
              a: pickLoc(fq.answer as Record<string, string>, locale),
            }))
            .filter((fq) => fq.q && fq.a);
          if (faqs.length === 0) return null;
          return (
            <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
              {heading && <h2 className="text-2xl font-bold text-[#0F172A]">{heading}</h2>}
              <div className="mt-6 space-y-3">
                {faqs.map((fq, idx) => (
                  <div key={idx} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <h3 className="font-semibold text-[#0F172A]">{fq.q}</h3>
                    <p className="mt-2 text-sm text-[#475569]">{fq.a}</p>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (sec.type === 'cta_band' || sec.type === 'cta') {
          if (!heading && !bodyHtml && !(ctaLabel && ctaHref)) return null;
          return (
            <section key={sec.id} className="bg-[var(--vs-dark,#0B2A4A)] px-4 py-14 text-white sm:px-6 lg:px-8">
              <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div>
                  {heading && <h2 className="text-2xl font-bold">{heading}</h2>}
                  {bodyHtml && (
                    <div className="mt-2 text-sm text-white/80" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
                  )}
                </div>
                {ctaLabel && ctaHref && (
                  <Link
                    href={ctaHref}
                    className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg bg-[var(--vs-primary,#0072BC)] px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
                  >
                    {ctaLabel}
                  </Link>
                )}
              </div>
            </section>
          );
        }

        if (sec.type === 'contact_panel' || sec.type === 'contact_map') {
          const s = bootstrap?.settings;
          const address = settingStr(s, 'contact.address', locale);
          const email = settingStr(s, 'contact.emailSales', locale) || settingStr(s, 'contact.email', locale);
          const phone = settingStr(s, 'contact.phonePrimary', locale) || settingStr(s, 'contact.phone', locale);
          const mapUrl = settingStr(s, 'contact.mapEmbedUrl', locale);
          if (!address && !email && !phone && !mapUrl) return null;
          return (
            <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
              {heading && <h2 className="mb-6 text-2xl font-bold text-[#0F172A]">{heading}</h2>}
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 lg:col-span-5">
                  {address && <p className="text-sm text-[#475569]">{address}</p>}
                  {email && (
                    <p className="text-sm">
                      <a href={`mailto:${email}`} className="font-semibold text-[var(--vs-primary,#0072BC)] hover:underline">
                        {email}
                      </a>
                    </p>
                  )}
                  {phone && (
                    <p className="text-sm">
                      <a href={`tel:${phone.replace(/\s+/g, '')}`} className="font-semibold text-[#0F172A] hover:underline">
                        {phone}
                      </a>
                    </p>
                  )}
                </div>
                {mapUrl && (
                  <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] lg:col-span-7">
                    <iframe
                      src={mapUrl}
                      title={heading || 'Location map'}
                      className="h-80 w-full border-0"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (sec.type === 'form_embed') {
          return (
            <section key={sec.id} className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
              {heading && <h2 className="mb-6 text-2xl font-bold text-[#0F172A]">{heading}</h2>}
              <B2BEnquiryForm locale={locale} />
            </section>
          );
        }

        // Default: rich_text
        if (!eyebrow && !heading && !bodyHtml) return null;
        return (
          <section key={sec.id} className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
                {eyebrow}
              </p>
            )}
            {heading && <h2 className="mt-2 text-3xl font-bold text-[#0F172A]">{heading}</h2>}
            {bodyHtml && (
              <div
                className="prose mt-4 max-w-none text-[#475569]"
                dangerouslySetInnerHTML={{ __html: bodyHtml }}
              />
            )}
          </section>
        );
      })}
    </>
  );
}
