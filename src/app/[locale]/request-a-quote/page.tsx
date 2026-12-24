import { B2BEnquiryForm } from '@/components/B2BEnquiryForm';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { COMPANY_INFO } from '@/data/catalogue';
import { Locale } from '@/lib/i18n';
import { PAGE_STRINGS } from '@/lib/page-i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Request a B2B Quote | Vaibhav Silks',
    description:
      'Submit your bulk woven fabric or finished textile requirements to Vaibhav Silks, Surat, India.',
    locale: locale as Locale,
    path: '/request-a-quote',
  });
}

export default async function RequestAQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ product?: string; quality?: string }>;
}) {
  const { locale } = await params;
  const { product, quality } = await searchParams;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc].quote;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
                {t.eyebrow}
              </span>
              <h1 className="mt-2 text-3xl font-bold tracking-[-0.02em] text-[#0F172A] sm:text-4xl">
                {t.h1}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">{t.intro}</p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                {t.nextTitle}
              </h2>
              <ol className="mt-4 space-y-3 text-sm text-[#475569]">
                <li>
                  <strong className="text-[#0F172A]">{t.step1Label}</strong> {t.step1Body}
                </li>
                <li>
                  <strong className="text-[#0F172A]">{t.step2Label}</strong> {t.step2Body}
                </li>
                <li>
                  <strong className="text-[#0F172A]">{t.step3Label}</strong> {t.step3Body}
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-xs text-[#475569]">
              <p className="font-semibold text-[#0F172A]">{t.directTitle}</p>
              <p className="mt-2">{COMPANY_INFO.address}</p>
              <p className="mt-2 tabular-nums" style={{ fontSize: 'large' }}>WhatsApp / Tel: {COMPANY_INFO.mobile}</p>
              <p className="mt-1">Email: {COMPANY_INFO.emailSales}</p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <B2BEnquiryForm locale={loc} defaultProduct={product || quality || ''} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
