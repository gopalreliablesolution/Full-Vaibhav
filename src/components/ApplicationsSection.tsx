'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { pickLoc, resolveMediaUrl, tr } from '@/lib/cms';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n';
import { useCms } from './CmsProvider';

const SECTOR_CONFIG = [
  { image: '/images/sectors/s1.jpg', offset: 'lg:translate-y-0' },
  { image: '/images/sectors/s2.jpg', offset: 'lg:translate-y-12' },
  { image: '/images/sectors/s3.jpg', offset: 'lg:translate-y-24' },
  { image: '/images/sectors/s4.jpg', offset: 'lg:translate-y-12' },
  { image: '/images/sectors/s5.jpg', offset: 'lg:translate-y-0' },
];

export function ApplicationsSection({
  headingOverride,
  subheadingOverride,
}: {
  headingOverride?: string;
  subheadingOverride?: string;
} = {}) {
  const params = useParams<{ locale?: string }>();
  const { locale: ctxLocale, bootstrap } = useCms();
  const locale = (params?.locale && isValidLocale(params.locale) ? params.locale : ctxLocale) || DEFAULT_LOCALE;
  const t = bootstrap?.translations;
  const heading = headingOverride || tr(t, 'applications.heading');
  const subheading = subheadingOverride || tr(t, 'applications.subheading');

  const sectors = (bootstrap?.applications || [])
    .filter((a) => a.kind === 'application')
    .map((a, idx) => ({
      slug: a.slug,
      title: pickLoc(a.name, locale),
      image: resolveMediaUrl(a.heroImage) || SECTOR_CONFIG[idx % SECTOR_CONFIG.length].image,
      offset: SECTOR_CONFIG[idx % SECTOR_CONFIG.length].offset,
    }))
    .filter((s) => s.title)
    .slice(0, 5);

  if (!heading && !subheading && sectors.length === 0) return null;

  return (
    <section
      id="applications"
      className="flex w-full flex-col justify-center bg-[#F8FAFC] py-12 lg:h-dvh lg:min-h-dvh lg:justify-start lg:pb-10 lg:pt-32"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {(heading || subheading) && (
          <div className="mx-auto max-w-2xl text-center">
            {heading && (
              <h2 className="sector-heading text-3xl font-bold leading-[1.15] tracking-[-0.02em] text-[#0F172A] sm:text-5xl">
                {heading}
              </h2>
            )}
            {subheading && (
              <p className="sector-heading mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#64748B] sm:text-base">
                {subheading}
              </p>
            )}
          </div>
        )}

        {sectors.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-6 lg:grid-cols-5 lg:pb-24">
            {sectors.map((item) => (
              <div key={item.slug} className={item.offset}>
                <Link
                  href={`/${locale}/applications/${item.slug}`}
                  className="sector-card group block rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[var(--vs-primary,#0072BC)]/40 hover:shadow-lg"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F1F5F9]">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                      unoptimized={item.image.startsWith('http')}
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-4 px-1 pb-1 text-sm font-semibold leading-snug text-[#0F172A] sm:text-base">
                    {item.title}
                  </h3>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
