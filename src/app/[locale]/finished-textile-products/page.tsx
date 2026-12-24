import Image from 'next/image';
import Link from 'next/link';
import { connection } from 'next/server';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { FINISHED_PRODUCTS } from '@/data/catalogue';
import { localizeFinished } from '@/lib/catalogue-i18n';
import { fetchBootstrap, pickLoc, resolveMediaUrl, stripHtml } from '@/lib/cms';
import { Locale } from '@/lib/i18n';
import { PAGE_STRINGS } from '@/lib/page-i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc]?.finished;
  return buildMetadata({
    title: t?.h1 || '',
    description: t?.intro || '',
    locale: loc,
    path: '/finished-textile-products',
  });
}

export default async function FinishedProductsHub({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  await connection();
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc].finished;
  const bootstrap = await fetchBootstrap(loc, true);
  const liveFinished = bootstrap?.finishedProducts || [];
  const items =
    liveFinished.length > 0
      ? liveFinished
          .map((f) => ({
            slug: f.slug,
            name: pickLoc(f.name, loc),
            intro: stripHtml(pickLoc(f.intro, loc)),
            image: f.images?.[0]?.url ? resolveMediaUrl(f.images[0].url) : '',
          }))
          .filter((f) => f.name)
      : FINISHED_PRODUCTS.map((raw) => ({ ...localizeFinished(raw, loc), image: '' }));

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
              {t.eyebrow}
            </span>
            <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">
              {t.h1}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">{t.intro}</p>
            <div className="mt-6">
              <Link
                href={`/${locale}/request-a-quote`}
                className="inline-flex rounded-lg bg-[#0072BC] px-6 py-3 text-sm font-semibold text-white hover:bg-[#005B96]"
              >
                {t.cta}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
              <Image
                src="/images/faq-4.jpg"
                alt="Finished textile products by Vaibhav Silks"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`/${locale}/finished-textile-products/${item.slug}`}
              className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 transition hover:border-[var(--vs-primary,#0072BC)] hover:shadow-md"
            >
              {item.image && (
                <div className="mb-4 aspect-[16/9] overflow-hidden rounded-xl bg-[#F8FAFC]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
              )}
              <h2 className="text-xl font-semibold text-[#0F172A] group-hover:text-[var(--vs-primary,#0072BC)]">
                {item.name}
              </h2>
              {item.intro && <p className="mt-2 text-sm text-[#475569]">{item.intro}</p>}
              <p className="mt-4 text-xs font-semibold text-[var(--vs-primary,#0072BC)]">{t.viewSpecs}</p>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
