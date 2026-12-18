'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { DEFAULT_LOCALE, UI_STRINGS, isValidLocale } from '@/lib/i18n';

const STAT_VALUES = ['1990', '13', '7', '20ft / 40ft'] as const;

export function Footer() {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale && isValidLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = UI_STRINGS[locale].footer;
  const nav = UI_STRINGS[locale].nav;
  const stats = STAT_VALUES.map((value, idx) => ({
    value,
    label: t.stats[idx] ?? '',
  }));
  return (
    <footer
      id="footer-slide"
      className="relative z-20 flex min-h-dvh w-full flex-col justify-center overflow-hidden bg-[#0B2A4A] pb-6 pt-24 shadow-[0_-18px_45px_rgba(0,0,0,0.22)] sm:pb-8 sm:pt-24 lg:pb-6 lg:pt-24"
    >
      <Image
        src="/images/footer-bg.jpg"
        alt="Vaibhav Silks woven fabric background"
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-black/40" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] space-y-6 px-4 sm:px-8 lg:px-12">
        {/* 4-Stat Credibility Strip */}
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/20 bg-white/95 px-8 py-6 shadow-lg backdrop-blur-sm lg:grid-cols-4 lg:gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="border-l-2 border-[#0072BC] pl-4">
              <p className="tabular-nums text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[#475569] sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Floating White Footer Card */}
        <div className="flex flex-col justify-between rounded-2xl bg-white px-8 py-8 shadow-xl sm:px-12 sm:py-10 lg:px-14 lg:py-9">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            {/* Left Column: Logo + Statement + CTA */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-4 lg:border-r lg:border-[#E2E8F0] lg:pr-10">
              <div>
                <Link href={`/${locale}`} aria-label="Vaibhav Silks" className="inline-block">
                  <Image
                    src="/images/vaibhav-logo.svg"
                    alt="Vaibhav Silks"
                    width={150}
                    height={60}
                    className="h-14 w-auto"
                  />
                </Link>
                <h2 className="mt-6 max-w-xs text-xl font-semibold leading-[1.3] tracking-[-0.02em] text-[#0F172A] sm:text-2xl">
                  {t.statement}
                </h2>
              </div>

              <div>
                <Link
                  href={`/${locale}/request-a-quote`}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0072BC] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#005B96]"
                >
                  <span>{t.cta}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Links, Visit Us, Contact, Pills */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-8">
              <div className="grid gap-8 sm:grid-cols-2">
                <div className="sm:border-r sm:border-[#E2E8F0] sm:pr-8">
                  <h3 className="text-sm font-semibold text-[#0F172A]">{t.catalogueCompany}</h3>
                  <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#475569]">
                    <Link href={`/${locale}`} className="hover:text-[#0072BC]">
                      {nav.home}
                    </Link>
                    <Link href={`/${locale}/about-us`} className="hover:text-[#0072BC]">
                      {nav.about}
                    </Link>
                    <Link href={`/${locale}/fabrics`} className="hover:text-[#0072BC]">
                      {nav.fabrics}
                    </Link>
                    <Link href={`/${locale}/finished-textile-products`} className="hover:text-[#0072BC]">
                      {nav.finished}
                    </Link>
                    <Link href={`/${locale}/export`} className="hover:text-[#0072BC]">
                      {nav.export}
                    </Link>
                    <Link href={`/${locale}/contact-us`} className="hover:text-[#0072BC]">
                      {nav.contact}
                    </Link>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">{t.resources}</h3>
                  <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#475569]">
                    <Link href={`/${locale}/request-a-quote`} className="hover:text-[#0072BC]">
                      {t.requestQuote}
                    </Link>
                    <Link href={`/${locale}/applications`} className="hover:text-[#0072BC]">
                      {nav.applications}
                    </Link>
                    <Link href={`/${locale}/catalogue`} className="hover:text-[#0072BC]">
                      {t.catalogue}
                    </Link>
                    <Link href={`/${locale}/privacy-policy`} className="hover:text-[#0072BC]">
                      {t.privacy}
                    </Link>
                    <Link href={`/${locale}/terms`} className="hover:text-[#0072BC]">
                      {t.terms}
                    </Link>
                  </div>
                </div>
              </div>

              <div className="grid items-start gap-6 border-t border-[#E2E8F0] pt-6 sm:grid-cols-12">
                <div className="sm:col-span-5 sm:border-r sm:border-[#E2E8F0] sm:pr-6">
                  <h3 className="text-sm font-semibold text-[#0F172A]">{t.visitUs}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                    580–581, Upper Ground Floor, Jash Textile Market, Ring Road, Surat – 395002,
                    Gujarat, India
                  </p>
                </div>

                <div className="sm:col-span-3 sm:border-r sm:border-[#E2E8F0] sm:pr-6">
                  <h3 className="text-sm font-semibold text-[#0F172A]">{t.contact}</h3>
                  <div className="mt-2 space-y-1 text-xs text-[#475569]">
                    <p>
                      <a href="mailto:sales@vaibhavsilks.com" className="hover:text-[#0072BC]">
                        sales@vaibhavsilks.com
                      </a>
                    </p>
                    <p className="tabular-nums">
                      <a href="tel:+918000123187" dir="ltr" className="inline-block hover:text-[#0072BC]">
                        +91 8000123187
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:col-span-4">
                  <a
                    href="https://wa.me/918000123187"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whitespace-nowrap rounded-full border border-[#CBD5E1] px-3.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-[#0072BC] hover:text-[#0072BC]"
                  >
                    {t.whatsapp}
                  </a>
                  <a
                    href="mailto:sales@vaibhavsilks.com"
                    className="whitespace-nowrap rounded-full border border-[#CBD5E1] px-3.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-[#0072BC] hover:text-[#0072BC]"
                  >
                    {t.emailSales}
                  </a>
                  <a
                    href="tel:+918000123187"
                    className="whitespace-nowrap rounded-full border border-[#CBD5E1] px-3.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-[#0072BC] hover:text-[#0072BC]"
                  >
                    {t.callOffice}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Copyright Inside Box */}
          <div className="mt-7 border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#64748B]">
            {t.copyright}
          </div>
        </div>
      </div>
    </footer>
  );
}
