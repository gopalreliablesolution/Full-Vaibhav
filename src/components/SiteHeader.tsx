'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { FABRIC_CATEGORIES, FINISHED_PRODUCTS } from '@/data/catalogue';
import { localizeCategory, localizeFinished } from '@/lib/catalogue-i18n';
import { DEFAULT_LOCALE, LOCALE_LABELS, Locale, SUPPORTED_LOCALES, UI_STRINGS } from '@/lib/i18n';

export function SiteHeader({ locale = DEFAULT_LOCALE }: { locale?: Locale }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [megaMenu, setMegaMenu] = useState<'fabrics' | 'finished' | null>(null);
  const pathname = usePathname();
  const t = UI_STRINGS[locale].nav;

  const switchLocalePath = (target: Locale) => {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length > 0 && SUPPORTED_LOCALES.includes(parts[0] as Locale)) {
      parts[0] = target;
      return `/${parts.join('/')}`;
    }
    return `/${target}`;
  };

  const navLinks = [
    { href: `/${locale}`, label: t.home, key: 'home' as const },
    { href: `/${locale}/about-us`, label: t.about, key: 'about' as const },
    { href: `/${locale}/fabrics`, label: t.fabrics, key: 'fabrics' as const },
    { href: `/${locale}/finished-textile-products`, label: t.finished, key: 'finished' as const },
    { href: `/${locale}/export`, label: t.export, key: 'export' as const },
    { href: `/${locale}/contact-us`, label: t.contact, key: 'contact' as const },
  ];

  const isActive = (href: string, key: string) => {
    if (key === 'home') return pathname === `/${locale}`;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div
      className="relative z-40 mx-auto w-full max-w-[1200px] px-4 pt-5 sm:px-6 lg:px-8"
      onMouseLeave={() => setMegaMenu(null)}
    >
      <header className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 shadow-sm">
        <Link href={`/${locale}`} aria-label="Vaibhav Silks" className="shrink-0">
          <Image
            src="/images/vaibhav-logo.svg"
            alt="Vaibhav Silks"
            width={145}
            height={58}
            priority
            className="h-12 w-auto sm:h-14"
          />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {navLinks.map((item) => (
            <div
              key={item.href}
              onMouseEnter={() => {
                if (item.key === 'fabrics' || item.key === 'finished') setMegaMenu(item.key);
                else setMegaMenu(null);
              }}
            >
              <Link
                href={item.href}
                className={`whitespace-nowrap text-base font-medium transition-colors ${
                  isActive(item.href, item.key)
                    ? 'text-[#0072BC]'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
              </Link>
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            className="hidden items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-1 text-[11px] xl:flex"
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
        <div className="absolute left-4 right-4 top-full z-50 mt-2 hidden rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl sm:left-6 sm:right-6 lg:block lg:left-8 lg:right-8">
          <div className="grid grid-cols-4 gap-2">
            {FABRIC_CATEGORIES.map((rawCat) => {
              const cat = localizeCategory(rawCat, locale);
              return (
              <Link
                key={cat.slug}
                href={`/${locale}/fabrics/${cat.slug}`}
                onClick={() => setMegaMenu(null)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#0072BC]"
              >
                {cat.name}
              </Link>
              );
            })}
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
        <div className="absolute left-4 right-4 top-full z-50 mt-2 hidden rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl sm:left-6 sm:right-6 lg:block lg:left-8 lg:right-8">
          <div className="grid grid-cols-4 gap-2">
            {FINISHED_PRODUCTS.map((rawItem) => {
              const item = localizeFinished(rawItem, locale);
              return (
              <Link
                key={item.slug}
                href={`/${locale}/finished-textile-products/${item.slug}`}
                onClick={() => setMegaMenu(null)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#0072BC]"
              >
                {item.name}
              </Link>
              );
            })}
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

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <aside className="fixed inset-y-0 end-0 flex w-72 max-w-[85vw] flex-col justify-between bg-white p-6 shadow-xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                <Image
                  src="/images/vaibhav-logo.svg"
                  alt="Vaibhav Silks"
                  width={115}
                  height={46}
                  className="h-10 w-auto"
                />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A]"
                >
                  ✕
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-2" aria-label="Mobile Primary">
                {navLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive(item.href, item.key)
                        ? 'bg-[#F8FAFC] text-[#0072BC]'
                        : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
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
              className="w-full rounded-lg bg-[#0072BC] px-4 py-3 text-center text-sm font-semibold text-white"
            >
              {t.getQuote}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
