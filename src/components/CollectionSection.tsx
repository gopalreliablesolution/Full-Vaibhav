'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { pickLoc, resolveMediaUrl, tr } from '@/lib/cms';
import { DEFAULT_LOCALE, isValidLocale } from '@/lib/i18n';
import { useCms } from './CmsProvider';

const COLLECTION_IMAGES = [
  '/images/collection/c1.jpg',
  '/images/collection/c2.jpg',
  '/images/collection/c3.jpg',
  '/images/collection/c4.jpg',
];

export function CollectionSection({
  eyebrowOverride,
  headingOverride,
}: {
  eyebrowOverride?: string;
  headingOverride?: string;
} = {}) {
  const params = useParams<{ locale?: string }>();
  const { locale: ctxLocale, bootstrap } = useCms();
  const locale = (params?.locale && isValidLocale(params.locale) ? params.locale : ctxLocale) || DEFAULT_LOCALE;
  const t = bootstrap?.translations;
  const eyebrow = eyebrowOverride || tr(t, 'collection.eyebrow');
  const heading = headingOverride || tr(t, 'collection.heading');
  const viewRange = tr(t, 'collection.viewRange');
  const viewAll = tr(t, 'collection.viewAll');

  const items = (bootstrap?.categories || [])
    .map((c, idx) => ({
      num: String(idx + 1).padStart(2, '0'),
      slug: c.slug,
      path: `/fabrics/${c.slug}`,
      title: pickLoc(c.name, locale),
      image: resolveMediaUrl(c.heroImage) || COLLECTION_IMAGES[idx % COLLECTION_IMAGES.length],
    }))
    .filter((c) => c.title)
    .slice(0, 4);

  if (!eyebrow && !heading && items.length === 0) return null;

  return (
    <section
      id="fabrics"
      className="relative flex w-full flex-col justify-center overflow-hidden bg-white py-12 lg:h-dvh lg:min-h-dvh lg:pb-8 lg:pt-28"
    >
      <Image
        src="/images/collection/white-silk-bg.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-35"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-white/60" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {(eyebrow || heading) && (
          <div>
            {eyebrow && (
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
                {eyebrow}
              </span>
            )}
            {heading && (
              <h2 className="mt-3 text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-[#0F172A] sm:text-5xl">
                {heading}
              </h2>
            )}
          </div>
        )}

        {items.length > 0 && (
          <div className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#E2E8F0] sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <Link
                key={item.slug}
                href={`/${locale}${item.path}`}
                className="collection-card group relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#0B2A4A] p-7 sm:min-h-[400px] lg:min-h-[430px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/25 transition-colors duration-300 group-hover:from-black/85 group-hover:via-black/35"
                  aria-hidden="true"
                />

                <span className="relative z-10 tabular-nums text-xs font-semibold tracking-widest text-white/90 transition-transform duration-300 group-hover:translate-x-1">
                  {item.num}
                </span>

                <div className="relative z-10 mt-auto transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/50 text-white transition-all duration-300 group-hover:rotate-45 group-hover:scale-110 group-hover:border-[var(--vs-primary,#0072BC)] group-hover:bg-[var(--vs-primary,#0072BC)]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    stroke="currentColor"
                    strokeWidth={1.75}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 17L17 7M17 7H8M17 7v9"
                    />
                  </svg>
                </span>

                <h3 className="mt-5 text-2xl font-semibold tracking-[-0.01em] text-white">
                  {item.title}
                </h3>
                {viewRange && (
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-200">
                    {viewRange}
                  </p>
                )}
              </div>

              <span
                className="absolute inset-x-0 bottom-0 z-20 h-1 origin-left scale-x-0 bg-[var(--vs-primary,#0072BC)] transition-transform duration-300 ease-out group-hover:scale-x-100"
                aria-hidden="true"
              />
            </Link>
          ))}
          </div>
        )}

        {viewAll && (
          <div className="mt-6 flex justify-end">
            <Link
              href={`/${locale}/fabrics`}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0F172A] transition hover:text-[var(--vs-primary,#0072BC)]"
            >
              <span>{viewAll}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
