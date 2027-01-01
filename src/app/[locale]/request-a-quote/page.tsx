import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { B2BEnquiryForm } from '@/components/B2BEnquiryForm';
import { SystemPageDoc, generateSystemPageMetadata } from '@/components/CmsSystemPage';
import { Footer } from '@/components/Footer';
import { SectionRenderer } from '@/components/SectionRenderer';
import { SiteHeader } from '@/components/SiteHeader';
import { fetchBootstrap, fetchPublic, pickLoc, settingStr } from '@/lib/cms';
import { Locale, isValidLocale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateSystemPageMetadata('request-a-quote', locale, '/request-a-quote');
}

export default async function RequestAQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ product?: string; quality?: string }>;
}) {
  await connection();
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const { product, quality } = await searchParams;
  const loc = locale as Locale;

  const [pageData, bootstrap] = await Promise.all([
    fetchPublic<{ page: SystemPageDoc }>(
      `/pages/request-a-quote?locale=${encodeURIComponent(loc)}`,
      ['pages'],
      true
    ),
    fetchBootstrap(loc, true),
  ]);

  if (!pageData?.page) notFound();

  const sections = (pageData.page.sections || []).filter((s) => s.visible !== false && s.type !== 'form_embed');
  const heroSec = sections.find((s) => s.type === 'hero')?.content;
  const eyebrow = heroSec ? pickLoc(heroSec.eyebrow as Record<string, string>, loc) : '';
  const heading = (heroSec && pickLoc(heroSec.heading as Record<string, string>, loc)) || pickLoc(pageData.page.title, loc);
  const subheading = heroSec ? pickLoc(heroSec.subheading as Record<string, string>, loc) : '';
  const extraSections = sections.filter((s) => s.type !== 'hero');

  const s = bootstrap?.settings;
  const email = settingStr(s, 'contact.emailSales', loc) || settingStr(s, 'contact.email', loc);
  const phone = settingStr(s, 'contact.phonePrimary', loc) || settingStr(s, 'contact.phone', loc);
  const address = settingStr(s, 'contact.address', loc);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <div>
              {eyebrow && (
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
                  {eyebrow}
                </span>
              )}
              {heading && (
                <h1 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#0F172A] sm:text-4xl">
                  {heading}
                </h1>
              )}
              {subheading && (
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">{subheading}</p>
              )}
            </div>

            {(address || email || phone) && (
              <div className="space-y-2 rounded-2xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#475569]">
                {address && <p>{address}</p>}
                {email && (
                  <p>
                    <a href={`mailto:${email}`} className="font-semibold text-[var(--vs-primary,#0072BC)] hover:underline">
                      {email}
                    </a>
                  </p>
                )}
                {phone && (
                  <p>
                    <a href={`tel:${phone.replace(/\s+/g, '')}`} dir="ltr" className="font-semibold text-[#0F172A] hover:underline">
                      {phone}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-8">
            <B2BEnquiryForm locale={loc} defaultProduct={product || quality || ''} />
          </div>
        </div>

        {extraSections.length > 0 && (
          <div className="mt-10">
            <SectionRenderer sections={extraSections} locale={loc} bootstrap={bootstrap} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
