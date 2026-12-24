import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { COMPANY_INFO } from '@/data/catalogue';
import { Locale } from '@/lib/i18n';
import { PAGE_STRINGS } from '@/lib/page-i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Contact Vaibhav Silks | Wholesale Fabric Enquiries',
    description:
      'Contact Vaibhav Silks in Surat for woven fabric specifications, wholesale orders and bulk export enquiries.',
    locale: locale as Locale,
    path: '/contact-us',
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc].contact;
  const whatsappHref = `https://wa.me/${COMPANY_INFO.whatsappDigits}?text=${encodeURIComponent(
    'Hello Vaibhav Silks, I would like to connect with your export sales team.'
  )}`;

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
          {t.eyebrow}
        </span>
        <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">
          {t.h1}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[#475569]">{t.intro}</p>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 lg:col-span-5">
            <h2 className="text-xl font-semibold text-[#0F172A]">{t.officeTitle}</h2>
            <div className="space-y-4 text-sm text-[#475569]">
              <div>
                <p className="font-semibold text-[#0F172A]">{t.addressLabel}</p>
                <p className="mt-1">{COMPANY_INFO.address}</p>
              </div>
              <div>
                <p className="font-semibold text-[#0F172A]">{t.phoneLabel}</p>
                <p className="mt-1 tabular-nums">
                  <a
                    href="tel:+918000123187"
                    className="hover:text-[#0072BC] font-medium"
                    style={{ fontSize: 'large' }}
                  >
                    {COMPANY_INFO.mobile}
                  </a>
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#0F172A]">{t.emailLabel}</p>
                <p className="mt-1">
                  <a href={`mailto:${COMPANY_INFO.emailSales}`} className="hover:text-[#0072BC]">
                    {COMPANY_INFO.emailSales}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/${locale}/request-a-quote`}
                className="rounded-lg bg-[#0072BC] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#005B96]"
              >
                {t.ctaQuote}
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                {t.ctaWhatsapp}
              </a>
            </div>
          </div>

          <div className="h-[420px] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] lg:col-span-7">
            <iframe
              title="Vaibhav Silks — Jash Textile Market, Surat"
              src="https://maps.google.com/maps?q=Jash+Textile+Market,+Ring+Road,+Surat,+Gujarat+395002&t=&z=15&ie=UTF8&iwloc=&output=embed"
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
