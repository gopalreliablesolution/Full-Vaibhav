'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { DEFAULT_LOCALE, LOCALE_LABELS, Locale, SUPPORTED_LOCALES, UI_STRINGS } from '@/lib/i18n';

export function HeroHeader({ locale = DEFAULT_LOCALE }: { locale?: Locale }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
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
    { href: `/${locale}`, label: t.home },
    { href: `/${locale}/about-us`, label: t.about },
    { href: `/${locale}/fabrics`, label: t.fabrics },
    { href: `/${locale}/finished-textile-products`, label: t.finished },
    { href: `/${locale}/export`, label: t.export },
    { href: `/${locale}/contact-us`, label: t.contact },
  ];

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] mx-auto w-full max-w-[1200px] px-4 pt-5 sm:px-6 lg:px-8">
        <header className="pointer-events-auto flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0]/80 bg-white/95 px-5 py-2.5 shadow-md backdrop-blur">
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
            {navLinks.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-base font-medium transition-colors ${
                  idx === 0
                    ? 'text-[#0072BC]'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
              </Link>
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
      </div>

      {/* Mobile Slidebar Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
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

              <nav className="mt-6 flex flex-col gap-2" aria-label="Mobile Primary">
                {navLinks.map((item, idx) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium ${
                      idx === 0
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
