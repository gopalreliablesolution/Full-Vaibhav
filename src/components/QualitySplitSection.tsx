'use client';

import Image from 'next/image';
import { tr } from '@/lib/cms';
import { useCms } from './CmsProvider';

export function QualitySplitSection() {
  const { bootstrap } = useCms();
  const t = bootstrap?.translations;
  const eyebrow = tr(t, 'quality.eyebrow');
  const heading = tr(t, 'quality.heading');
  const body = tr(t, 'quality.body');
  const pillars = ['01', '02', '03', '04']
    .map((num, idx) => ({ num, label: tr(t, `quality.pillar${idx + 1}`) }))
    .filter((p) => p.label);

  if (!eyebrow && !heading && !body && pillars.length === 0) return null;

  return (
    <section
      id="about"
      className="grid w-full grid-cols-1 bg-[#FAF8F5] lg:h-dvh lg:min-h-dvh lg:grid-cols-2"
    >
      <div className="relative min-h-[340px] w-full overflow-hidden bg-[#F1ECE4] lg:min-h-full">
        <div className="absolute inset-0 rotate-180">
          <Image
            src="/images/quality-banner.jpg"
            alt={heading || ''}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="quality-image object-cover object-center"
          />
        </div>
      </div>

      <div className="flex flex-col justify-center bg-[#FAF8F5] px-8 py-14 text-[#0F172A] sm:px-14 lg:px-20">
        <div className="max-w-lg">
          {eyebrow && (
            <span className="quality-reveal block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--vs-primary,#0072BC)]">
              {eyebrow}
            </span>
          )}

          {heading && (
            <h2 className="quality-reveal mt-4 text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-[#0F172A] sm:text-5xl">
              {heading}
            </h2>
          )}

          {body && (
            <p className="quality-reveal mt-6 text-base leading-relaxed text-[#475569]">
              {body}
            </p>
          )}

          {pillars.length > 0 && (
            <>
              <div className="quality-reveal my-9 h-px w-full bg-[#E2E8F0]" />
              <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                {pillars.map((item) => (
                  <div key={item.num} className="quality-reveal flex items-baseline gap-3">
                    <span className="tabular-nums text-xs font-semibold tracking-wider text-[var(--vs-primary,#0072BC)]">
                      {item.num}
                    </span>
                    <span className="text-sm font-medium text-[#0F172A]">{item.label}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
