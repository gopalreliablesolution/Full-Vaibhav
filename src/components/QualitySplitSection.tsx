'use client';

import Image from 'next/image';
import { useParams } from 'next/navigation';
import { DEFAULT_LOCALE, UI_STRINGS, isValidLocale } from '@/lib/i18n';

const PILLAR_NUMS = ['01', '02', '03', '04'] as const;

export function QualitySplitSection() {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale && isValidLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = UI_STRINGS[locale].quality;
  const pillars = PILLAR_NUMS.map((num, idx) => ({ num, label: t.pillars[idx] ?? '' }));

  return (
    <section
      id="about"
      className="grid w-full grid-cols-1 bg-[#FAF8F5] lg:h-dvh lg:min-h-dvh lg:grid-cols-2"
    >
      {/* Left 50%: Fabric Photo rotated 180° so yellow/orange sits at opposite corner */}
      <div className="relative min-h-[340px] w-full overflow-hidden bg-[#F1ECE4] lg:min-h-full">
        <div className="absolute inset-0 rotate-180">
          <Image
            src="/images/quality-banner.jpg"
            alt="Woven fabric rolls inspected and packed at Vaibhav Silks"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="quality-image object-cover object-center"
          />
        </div>
      </div>

      {/* Right 50%: Clean Warm-Ivory Panel */}
      <div className="flex flex-col justify-center bg-[#FAF8F5] px-8 py-14 text-[#0F172A] sm:px-14 lg:px-20">
        <div className="max-w-lg">
          <span className="quality-reveal block text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
            {t.eyebrow}
          </span>

          <h2 className="quality-reveal mt-4 text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-[#0F172A] sm:text-5xl">
            {t.heading}
          </h2>

          <p className="quality-reveal mt-6 text-base leading-relaxed text-[#475569]">
            {t.body}
          </p>

          <div className="quality-reveal my-9 h-px w-full bg-[#E2E8F0]" />

          <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
            {pillars.map((item) => (
              <div key={item.num} className="quality-reveal flex items-baseline gap-3">
                <span className="tabular-nums text-xs font-semibold tracking-wider text-[#0072BC]">
                  {item.num}
                </span>
                <span className="text-sm font-medium text-[#0F172A]">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
