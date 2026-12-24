'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { pickLoc, resolveMediaUrl, settingStr, tr } from '@/lib/cms';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n';
import { useCms } from './CmsProvider';

export function Footer() {
  const params = useParams<{ locale?: string }>();
  const { locale: ctxLocale, bootstrap } = useCms();
  const locale = (params?.locale && isValidLocale(params.locale) ? params.locale : ctxLocale) || DEFAULT_LOCALE;
  const s = bootstrap?.settings;
  const t = bootstrap?.translations;

  const siteName = settingStr(s, 'brand.name', locale);
  const logoRaw =
    settingStr(s, 'brand.logoUrl', locale) ||
    settingStr(s, 'brand.logoLight', locale) ||
    settingStr(s, 'brand.logo', locale);
  const logoUrl = resolveMediaUrl(logoRaw);
  const statement = settingStr(s, 'brand.tagline', locale) || tr(t, 'footer.statement');
  const ctaLabel = tr(t, 'footer.cta');
  const address = settingStr(s, 'contact.address', locale);
  const email = settingStr(s, 'contact.emailSales', locale) || settingStr(s, 'contact.email', locale);
  const phone = settingStr(s, 'contact.phonePrimary', locale) || settingStr(s, 'contact.phone', locale);
  const whatsapp = (
    settingStr(s, 'contact.whatsappNumber', locale) || settingStr(s, 'contact.whatsapp', locale)
  ).replace(/[^0-9]/g, '');
  const copyrightRaw = settingStr(s, 'legal.copyright', locale) || tr(t, 'footer.copyright');
  const copyright = copyrightRaw ? copyrightRaw.replace(/\{year\}/g, String(new Date().getFullYear())) : '';

  const statsRaw = [
    { value: settingStr(s, 'stats.establishedYear') || tr(t, 'footer.stat1.value'), label: tr(t, 'footer.stat1.label') },
    { value: settingStr(s, 'stats.categoriesCount') || tr(t, 'footer.stat2.value'), label: tr(t, 'footer.stat2.label') },
    { value: settingStr(s, 'stats.finishedLinesCount') || tr(t, 'footer.stat3.value'), label: tr(t, 'footer.stat3.label') },
    { value: settingStr(s, 'stats.containerSupply') || tr(t, 'footer.stat4.value'), label: tr(t, 'footer.stat4.label') },
  ].filter((st) => st.value || st.label);

  const footerNav = bootstrap?.navigation?.footer as
    | { items?: Array<{ label?: Record<string, string>; url?: string; visible?: boolean }> }
    | undefined;
  const navItems = (footerNav?.items || []).filter((it) => it.visible !== false);

  const catalogueHeading = tr(t, 'footer.catalogueCompany');
  const resourcesHeading = tr(t, 'footer.resources');
  const visitUsHeading = tr(t, 'footer.visitUs');
  const contactHeading = tr(t, 'footer.contact');
  const waLabel = tr(t, 'footer.whatsapp');
  const emailLabel = tr(t, 'footer.emailSales');
  const callLabel = tr(t, 'footer.callOffice');

  const companyLinks = [
    { href: `/${locale}`, label: tr(t, 'nav.home') },
    { href: `/${locale}/about-us`, label: tr(t, 'nav.about') },
    { href: `/${locale}/fabrics`, label: tr(t, 'nav.fabrics') },
    { href: `/${locale}/finished-textile-products`, label: tr(t, 'nav.finished') },
    { href: `/${locale}/export`, label: tr(t, 'nav.export') },
    { href: `/${locale}/contact-us`, label: tr(t, 'nav.contact') },
  ].filter((l) => l.label);

  const resourceLinks = [
    { href: `/${locale}/request-a-quote`, label: tr(t, 'footer.requestQuote') },
    { href: `/${locale}/applications`, label: tr(t, 'nav.applications') },
    { href: `/${locale}/catalogue`, label: tr(t, 'footer.catalogue') },
    { href: `/${locale}/privacy-policy`, label: tr(t, 'footer.privacy') },
    { href: `/${locale}/terms`, label: tr(t, 'footer.terms') },
  ].filter((l) => l.label);

  return (
    <footer
      id="footer-slide"
      className="relative z-20 flex w-full flex-col justify-center overflow-hidden bg-[var(--vs-dark,#0B2A4A)] py-10 shadow-[0_-18px_45px_rgba(0,0,0,0.22)] lg:min-h-dvh lg:pb-6 lg:pt-28"
    >
      <Image
        src="/images/footer-bg.jpg"
        alt={siteName || ''}
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-black/40" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] space-y-6 px-4 sm:px-8 lg:px-12">
        {statsRaw.length > 0 && (
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/20 bg-white/95 px-8 py-6 shadow-lg backdrop-blur-sm lg:grid-cols-4 lg:gap-8">
            {statsRaw.map((stat, idx) => (
              <div key={idx} className="border-l-2 border-[var(--vs-primary,#0072BC)] pl-4">
                {stat.value && (
                  <p className="tabular-nums text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                    {stat.value}
                  </p>
                )}
                {stat.label && <p className="mt-1 text-xs font-medium text-[#475569] sm:text-sm">{stat.label}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Floating White Footer Card */}
        <div className="flex flex-col justify-between rounded-2xl bg-white px-8 py-8 shadow-xl sm:px-12 sm:py-10 lg:px-14 lg:py-9">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            {/* Left Column: Logo + Statement + CTA */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-4 lg:border-r lg:border-[#E2E8F0] lg:pr-10">
              <div>
                {(logoUrl || siteName) && (
                  <Link href={`/${locale}`} aria-label={siteName || 'Home'} className="inline-block">
                    {logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logoUrl} alt={siteName} className="h-14 w-auto" />
                    ) : (
                      <span className="text-xl font-bold text-[#0F172A]">{siteName}</span>
                    )}
                  </Link>
                )}
                {statement && (
                  <h2 className="mt-6 max-w-xs text-xl font-semibold leading-[1.3] tracking-[-0.02em] text-[#0F172A] sm:text-2xl">
                    {statement}
                  </h2>
                )}
              </div>

              {ctaLabel && (
                <div>
                  <Link
                    href={`/${locale}/request-a-quote`}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--vs-primary,#0072BC)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    <span>{ctaLabel}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Right Column: Links, Visit Us, Contact, Pills */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-8">
              <div className="grid gap-8 sm:grid-cols-2">
                {(navItems.length > 0 || companyLinks.length > 0) && (
                  <div className="sm:border-r sm:border-[#E2E8F0] sm:pr-8">
                    {catalogueHeading && <h3 className="text-sm font-semibold text-[#0F172A]">{catalogueHeading}</h3>}
                    <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#475569]">
                      {navItems.length > 0
                        ? navItems.map((it, idx) => {
                            const lbl = pickLoc(it.label, locale);
                            if (!lbl || !it.url) return null;
                            const href = it.url.startsWith('/') ? `/${locale}${it.url}` : it.url;
                            return (
                              <Link key={idx} href={href} className="hover:text-[var(--vs-primary,#0072BC)]">
                                {lbl}
                              </Link>
                            );
                          })
                        : companyLinks.map((l) => (
                            <Link key={l.href} href={l.href} className="hover:text-[var(--vs-primary,#0072BC)]">
                              {l.label}
                            </Link>
                          ))}
                    </div>
                  </div>
                )}

                {resourceLinks.length > 0 && (
                  <div>
                    {resourcesHeading && <h3 className="text-sm font-semibold text-[#0F172A]">{resourcesHeading}</h3>}
                    <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#475569]">
                      {resourceLinks.map((l) => (
                        <Link key={l.href} href={l.href} className="hover:text-[var(--vs-primary,#0072BC)]">
                          {l.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {(address || email || phone || whatsapp) && (
                <div className="grid items-start gap-6 border-t border-[#E2E8F0] pt-6 sm:grid-cols-12">
                  {address && (
                    <div className="sm:col-span-5 sm:border-r sm:border-[#E2E8F0] sm:pr-6">
                      {visitUsHeading && <h3 className="text-sm font-semibold text-[#0F172A]">{visitUsHeading}</h3>}
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">{address}</p>
                    </div>
                  )}

                  {(email || phone) && (
                    <div className="sm:col-span-3 sm:border-r sm:border-[#E2E8F0] sm:pr-6">
                      {contactHeading && <h3 className="text-sm font-semibold text-[#0F172A]">{contactHeading}</h3>}
                      <div className="mt-2 space-y-1 text-xs text-[#475569]">
                        {email && (
                          <p>
                            <a href={`mailto:${email}`} className="hover:text-[var(--vs-primary,#0072BC)]">
                              {email}
                            </a>
                          </p>
                        )}
                        {phone && (
                          <p className="tabular-nums">
                            <a href={`tel:${phone.replace(/\s+/g, '')}`} dir="ltr" className="inline-block hover:text-[var(--vs-primary,#0072BC)]">
                              {phone}
                            </a>
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 sm:col-span-4">
                    {whatsapp && waLabel && (
                      <a
                        href={`https://wa.me/${whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whitespace-nowrap rounded-full border border-[#CBD5E1] px-3.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-[var(--vs-primary,#0072BC)] hover:text-[var(--vs-primary,#0072BC)]"
                      >
                        {waLabel}
                      </a>
                    )}
                    {email && emailLabel && (
                      <a
                        href={`mailto:${email}`}
                        className="whitespace-nowrap rounded-full border border-[#CBD5E1] px-3.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-[var(--vs-primary,#0072BC)] hover:text-[var(--vs-primary,#0072BC)]"
                      >
                        {emailLabel}
                      </a>
                    )}
                    {phone && callLabel && (
                      <a
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="whitespace-nowrap rounded-full border border-[#CBD5E1] px-3.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-[var(--vs-primary,#0072BC)] hover:text-[var(--vs-primary,#0072BC)]"
                      >
                        {callLabel}
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {copyright && (
            <div className="mt-7 border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#64748B]">
              {copyright}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
