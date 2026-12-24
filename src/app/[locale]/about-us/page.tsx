import Image from 'next/image';
import Link from 'next/link';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { fetchBootstrap, pickLoc, resolveMediaUrl } from '@/lib/cms';
import { Locale } from '@/lib/i18n';
import { PAGE_STRINGS } from '@/lib/page-i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'About Vaibhav Silks | Woven Fabric Manufacturer',
    description:
      'Learn about Vaibhav Silks, established in 1990 in Surat, India, and our woven fabric range, quality operations and wholesale export supply.',
    locale: locale as Locale,
    path: '/about-us',
  });
}

export default async function AboutUsPage({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc].about;
  const bootstrap = await fetchBootstrap(loc);
  const certs = bootstrap?.certifications || [];

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
              {t.eyebrow}
            </span>
            <h1 className="mt-3 text-4xl font-bold tracking-[-0.02em] text-[#0F172A] sm:text-5xl">
              {t.h1}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#475569]">{t.p1}</p>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">{t.p2}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/fabrics`}
                className="rounded-lg bg-[#0072BC] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#005B96]"
              >
                {t.ctaFabrics}
              </Link>
              <Link
                href={`/${locale}/request-a-quote`}
                className="rounded-lg border border-[#E2E8F0] px-6 py-3 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC]"
              >
                {t.ctaEnquiry}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
              <Image
                src="/images/quality-banner.jpg"
                alt="Vaibhav Silks woven fabric inspection and packing in Surat"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">{t.visionTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569]">{t.visionBody}</p>
          </div>
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8">
            <h2 className="text-xl font-semibold text-[#0F172A]">{t.missionTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569]">{t.missionBody}</p>
          </div>
        </div>

        {certs.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0F172A]">
              Certifications &amp; Quality Standards
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {certs.map((c) => {
                const name = pickLoc(c.name, loc, 'en');
                const img = resolveMediaUrl(c.imageUrl);
                return (
                  <div
                    key={c._id}
                    className="flex items-center gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm"
                  >
                    {img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img}
                        alt={name}
                        className="h-16 w-16 shrink-0 rounded-lg border border-[#E2E8F0] object-contain p-1"
                      />
                    )}
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-[#0F172A]">{name}</h3>
                      {c.issuer && <p className="mt-0.5 text-xs text-[#475569]">{c.issuer}</p>}
                      {c.certificateNo && (
                        <p className="mt-1 font-mono text-[11px] text-[#0072BC]">
                          {c.certificateNo}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
