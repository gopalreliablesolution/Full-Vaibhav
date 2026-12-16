import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { SiteHeader } from '@/components/SiteHeader';
import { FABRIC_CATEGORIES, toSlug } from '@/data/catalogue';
import { localizeCategory } from '@/lib/catalogue-i18n';
import { Locale } from '@/lib/i18n';
import { PAGE_STRINGS } from '@/lib/page-i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Woven Fabric Categories | Vaibhav Silks',
    description:
      'Explore all 13 woven fabric categories from Vaibhav Silks, Surat: Chiffon, Crepe, Satin, Georgette, Voile, Jacquard, Viscose, Nylon, Dobby, Slub, Microfiber & Uniform Fabrics.',
    locale: locale as Locale,
    path: '/fabrics',
  });
}

export default async function FabricsHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  const t = PAGE_STRINGS[loc].fabrics;
  const gridCategories = FABRIC_CATEGORIES.slice(0, 12).map((c) => localizeCategory(c, loc));
  const uniformCategory = FABRIC_CATEGORIES[12] ? localizeCategory(FABRIC_CATEGORIES[12], loc) : undefined;

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader locale={loc} />

      <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
            {t.eyebrow}
          </span>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em] text-[#0F172A]">
            {t.h1}
          </h1>
          <p className="mt-3 text-base text-[#475569]">{t.intro}</p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gridCategories.map((cat) => (
            <div
              key={cat.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition hover:border-[#0072BC] hover:shadow-md"
            >
              <Link href={`/${locale}/fabrics/${cat.slug}`} className="relative aspect-[16/9] bg-[#F8FAFC]">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <Link href={`/${locale}/fabrics/${cat.slug}`}>
                  <h2 className="text-xl font-semibold text-[#0F172A] group-hover:text-[#0072BC]">
                    {cat.order}. {cat.name}
                  </h2>
                </Link>
                <p className="mt-2 text-sm text-[#475569]">{cat.shortIntro}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cat.qualities.slice(0, 4).map((q) => (
                    <Link
                      key={q}
                      href={`/${locale}/fabrics/${cat.slug}/${toSlug(q)}`}
                      className="rounded-md bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-[#0072BC]/10 hover:text-[#0072BC]"
                    >
                      {q}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {uniformCategory && (
          <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
                {t.uniformEyebrow}
              </span>
              <h2 className="mt-2 text-2xl font-bold text-[#0F172A]">{uniformCategory.name}</h2>
              <p className="mt-2 text-sm text-[#475569]">{uniformCategory.shortIntro}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {uniformCategory.qualities.map((q) => (
                  <Link
                    key={q}
                    href={`/${locale}/fabrics/${uniformCategory.slug}/${toSlug(q)}`}
                    className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-medium text-[#0F172A] hover:border-[#0072BC] hover:text-[#0072BC]"
                  >
                    {q}
                  </Link>
                ))}
              </div>
            </div>
            <Link
              href={`/${locale}/fabrics/${uniformCategory.slug}`}
              className="shrink-0 rounded-lg bg-[#0072BC] px-5 py-3 text-sm font-semibold text-white hover:bg-[#005B96]"
            >
              {t.uniformCta}
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
