'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { pickLoc, resolveMediaUrl, settingStr, tr } from '@/lib/cms';
import { DEFAULT_LOCALE, LOCALE_LABELS, Locale, SUPPORTED_LOCALES } from '@/lib/i18n';
import { useCms } from './CmsProvider';

export function HeroHeader({ locale = DEFAULT_LOCALE }: { locale?: Locale }) {
  const { bootstrap } = useCms();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [megaMenu, setMegaMenu] = useState<'fabrics' | 'finished' | null>(null);
  const [mobileSub, setMobileSub] = useState<'fabrics' | 'finished' | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaMenu(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);
  const trMap = bootstrap?.translations;
  const t = {
    home: tr(trMap, 'nav.home'),
    about: tr(trMap, 'nav.about'),
    fabrics: tr(trMap, 'nav.fabrics'),
    finished: tr(trMap, 'nav.finished'),
    export: tr(trMap, 'nav.export'),
    contact: tr(trMap, 'nav.contact'),
    getQuote: tr(trMap, 'nav.getQuote'),
  };

  const menuCategories = (bootstrap?.categories || [])
    .map((c) => ({ slug: c.slug, name: pickLoc(c.name, locale) }))
    .filter((c) => c.name);
  const menuFinished = (bootstrap?.finishedProducts || [])
    .map((f) => ({ slug: f.slug, name: pickLoc(f.name, locale) }))
    .filter((f) => f.name);

  const switchLocalePath = (target: Locale) => {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length > 0 && SUPPORTED_LOCALES.includes(parts[0] as Locale)) {
      parts[0] = target;
      return `/${parts.join('/')}`;
    }
    return `/${target}`;
  };

  const customHeaderItems = ((bootstrap?.navigation?.header?.items || []) as Array<{
    id: string;
    label?: Record<string, string>;
    href?: string;
    visible?: boolean;
    order?: number;
    openInNewTab?: boolean;
  }>)
    .filter((it) => it.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const navLinks =
    customHeaderItems.length > 0
      ? customHeaderItems
          .map((it) => {
            const rawHref = it.href || '/';
            const href = rawHref.startsWith('http')
              ? rawHref
              : rawHref === '/'
                ? `/${locale}`
                : `/${locale}${rawHref.startsWith('/') ? rawHref : `/${rawHref}`}`;
            const key =
              rawHref === '/'
                ? ('home' as const)
                : rawHref.includes('/fabrics')
                  ? ('fabrics' as const)
                  : rawHref.includes('/finished-textile-products')
                    ? ('finished' as const)
                    : ('custom' as const);
            return { href, label: pickLoc(it.label, locale), key, openInNewTab: !!it.openInNewTab };
          })
          .filter((l) => l.label)
      : [
          { href: `/${locale}`, label: t.home, key: 'home' as const, openInNewTab: false },
          { href: `/${locale}/about-us`, label: t.about, key: 'about' as const, openInNewTab: false },
          { href: `/${locale}/fabrics`, label: t.fabrics, key: 'fabrics' as const, openInNewTab: false },
          { href: `/${locale}/finished-textile-products`, label: t.finished, key: 'finished' as const, openInNewTab: false },
          { href: `/${locale}/export`, label: t.export, key: 'export' as const, openInNewTab: false },
          { href: `/${locale}/contact-us`, label: t.contact, key: 'contact' as const, openInNewTab: false },
        ];

  const logoUrl = resolveMediaUrl(
    settingStr(bootstrap?.settings, 'brand.logoUrl', locale) ||
      settingStr(bootstrap?.settings, 'brand.logoDarkUrl', locale) ||
      settingStr(bootstrap?.settings, 'brand.logoLight', locale) ||
      settingStr(bootstrap?.settings, 'brand.logo', locale)
  );
  const siteName = settingStr(bootstrap?.settings, 'brand.name', locale);

  return (
    <>
      <div
        ref={headerRef}
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] mx-auto w-full max-w-[1200px] px-4 pt-5 sm:px-6 lg:px-8"
      >
        <header className="pointer-events-auto flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0]/80 bg-white/95 px-5 py-2.5 shadow-md backdrop-blur">
          {(logoUrl || siteName) ? (
            <Link href={`/${locale}`} aria-label={siteName || 'Home'} className="shrink-0">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt={siteName} className="h-12 w-auto sm:h-14" />
              ) : (
                <span className="text-lg font-bold text-[#0F172A]">{siteName}</span>
              )}
            </Link>
          ) : (
            <span />
          )}

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
            {navLinks.map((item, idx) => {
              const subKey =
                item.key === 'fabrics' || item.key === 'finished' ? item.key : null;
              return (
                <div key={item.href}>
                  {subKey ? (
                    <button
                      type="button"
                      aria-expanded={megaMenu === subKey}
                      onClick={() => setMegaMenu((prev) => (prev === subKey ? null : subKey))}
                      className={`inline-flex items-center gap-1 whitespace-nowrap text-base font-medium transition-colors ${
                        megaMenu === subKey
                          ? 'text-[#0072BC]'
                          : 'text-[#334155] hover:text-[#0F172A]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <svg viewBox="0 0 20 20" fill="currentColor" className={`h-4 w-4 transition-transform ${megaMenu === subKey ? 'rotate-180' : ''}`} aria-hidden="true">
                        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                      </svg>
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      target={item.openInNewTab ? '_blank' : undefined}
                      rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                      className={`whitespace-nowrap text-base font-medium transition-colors ${
                        idx === 0
                          ? 'text-[#0072BC]'
                          : 'text-[#334155] hover:text-[#0F172A]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div
              className="hidden items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-1 text-[11px] lg:flex"
              aria-label="Language selector"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={switchLocalePath(loc)}
                  title={LOCALE_LABELS[loc]}
                  className={`rounded px-1.5 py-0.5 uppercase transition ${
                    loc === locale
                      ? 'bg-[#0B2A4A] font-semibold text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {loc}
                </Link>
              ))}
            </div>

            <Link
              href={`/${locale}/request-a-quote`}
              className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#0072BC] px-5 py-2.5 text-base font-semibold text-white transition hover:bg-[#005B96] sm:inline-flex"
            >
              {t.getQuote}
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] transition hover:bg-[#F8FAFC] lg:hidden"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </header>

        {/* Mega-Menu Dropdown */}
        {megaMenu === 'fabrics' && (
          <div className="pointer-events-auto mt-2 hidden rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl lg:block">
            <div className="grid grid-cols-4 gap-2">
              {menuCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/${locale}/fabrics/${cat.slug}`}
                  onClick={() => setMegaMenu(null)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#0072BC]"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
            <div className="mt-4 flex justify-end border-t border-[#E2E8F0] pt-4">
              <Link
                href={`/${locale}/fabrics`}
                onClick={() => setMegaMenu(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0072BC] transition hover:border-[#0072BC] hover:bg-[#0072BC] hover:text-white"
              >
                {locale === 'fr'
                  ? 'Voir toutes les catégories →'
                  : locale === 'ar'
                    ? 'عرض جميع الفئات ←'
                    : locale === 'es'
                      ? 'Ver todas las categorías →'
                      : 'View all categories →'}
              </Link>
            </div>
          </div>
        )}

        {megaMenu === 'finished' && (
          <div className="pointer-events-auto mt-2 hidden rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl lg:block">
            <div className="grid grid-cols-4 gap-2">
              {menuFinished.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${locale}/finished-textile-products/${item.slug}`}
                  onClick={() => setMegaMenu(null)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#0072BC]"
                >
                  {item.name}
                </Link>
              ))}
            </div>
            <div className="mt-4 flex justify-end border-t border-[#E2E8F0] pt-4">
              <Link
                href={`/${locale}/finished-textile-products`}
                onClick={() => setMegaMenu(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0072BC] transition hover:border-[#0072BC] hover:bg-[#0072BC] hover:text-white"
              >
                {locale === 'fr'
                  ? 'Voir tous les produits finis →'
                  : locale === 'ar'
                    ? 'عرض جميع المنتجات الجاهزة ←'
                    : locale === 'es'
                      ? 'Ver todos los productos terminados →'
                      : 'View all finished products →'}
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Slidebar Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 end-0 flex w-72 max-w-[85vw] flex-col justify-between bg-white p-6 shadow-xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                <Image
                  src="/images/vaibhav-logo.svg"
                  alt="Vaibhav Silks"
                  width={120}
                  height={48}
                  className="h-10 w-auto"
                />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A]"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <nav className="mt-6 flex max-h-[60vh] flex-col gap-1.5 overflow-y-auto" aria-label="Mobile Primary">
                {navLinks.map((item, idx) => {
                  const subKey =
                    item.key === 'fabrics' || item.key === 'finished' ? item.key : null;
                  if (!subKey) {
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        target={item.openInNewTab ? '_blank' : undefined}
                        rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                        onClick={() => setDrawerOpen(false)}
                        className={`rounded-lg px-3 py-2 text-sm font-medium ${
                          idx === 0
                            ? 'bg-[#F8FAFC] text-[#0072BC]'
                            : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  }
                  const openSub = mobileSub === subKey;
                  return (
                    <div key={item.href} className="rounded-lg">
                      <button
                        type="button"
                        aria-expanded={openSub}
                        onClick={() => setMobileSub((p) => (p === subKey ? null : subKey))}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                          openSub ? 'bg-[#F8FAFC] text-[#0072BC]' : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <svg viewBox="0 0 20 20" fill="currentColor" className={`h-4 w-4 transition-transform ${openSub ? 'rotate-180' : ''}`} aria-hidden="true">
                          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                        </svg>
                      </button>
                      {openSub && (
                        <div className="ms-3 mt-1 flex flex-col gap-1 border-s border-[#E2E8F0] ps-3">
                          <Link
                            href={item.href}
                            onClick={() => setDrawerOpen(false)}
                            className="rounded px-2 py-1.5 text-xs font-semibold text-[#0072BC] hover:bg-[#F8FAFC]"
                          >
                            {subKey === 'fabrics'
                              ? locale === 'fr'
                                ? 'Voir toutes les catégories →'
                                : locale === 'ar'
                                  ? 'عرض جميع الفئات ←'
                                  : locale === 'es'
                                    ? 'Ver todas las categorías →'
                                    : 'View all categories →'
                              : locale === 'fr'
                                ? 'Voir tous les produits finis →'
                                : locale === 'ar'
                                  ? 'عرض جميع المنتجات الجاهزة ←'
                                  : locale === 'es'
                                    ? 'Ver todos los productos terminados →'
                                    : 'View all finished products →'}
                          </Link>
                          {subKey === 'fabrics'
                            ? menuCategories.map((cat) => (
                                <Link
                                  key={cat.slug}
                                  href={`/${locale}/fabrics/${cat.slug}`}
                                  onClick={() => setDrawerOpen(false)}
                                  className="rounded px-2 py-1 text-xs text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0072BC]"
                                >
                                  {cat.name}
                                </Link>
                              ))
                            : menuFinished.map((fi) => (
                                <Link
                                  key={fi.slug}
                                  href={`/${locale}/finished-textile-products/${fi.slug}`}
                                  onClick={() => setDrawerOpen(false)}
                                  className="rounded px-2 py-1 text-xs text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0072BC]"
                                >
                                  {fi.name}
                                </Link>
                              ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>

              <div className="mt-4 flex gap-2 border-t border-[#E2E8F0] pt-4">
                {SUPPORTED_LOCALES.map((loc) => (
                  <Link
                    key={loc}
                    href={switchLocalePath(loc)}
                    onClick={() => setDrawerOpen(false)}
                    className={`rounded border px-2.5 py-1 text-xs uppercase ${
                      loc === locale
                        ? 'border-[#0B2A4A] bg-[#0B2A4A] text-white'
                        : 'border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {loc}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href={`/${locale}/request-a-quote`}
              onClick={() => setDrawerOpen(false)}
              className="w-full rounded-lg bg-[#0072BC] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#005B96]"
            >
              {t.getQuote}
            </Link>
          </aside>
        </div>
      )}
    </>
  );
}
