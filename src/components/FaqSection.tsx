'use client';

import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { DEFAULT_LOCALE, UI_STRINGS, isValidLocale } from '@/lib/i18n';

export function FaqSection() {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale && isValidLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = UI_STRINGS[locale].faq;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="flex w-full flex-col justify-center bg-[#FAF8F5] py-12 lg:h-dvh lg:min-h-dvh lg:justify-start lg:pb-10 lg:pt-32"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Heading + Subcopy */}
          <div className="lg:col-span-4">
            <span className="faq-left block text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
              {t.eyebrow}
            </span>
            <h2 className="faq-left mt-3 text-3xl font-bold leading-[1.15] tracking-[-0.02em] text-[#0F172A] sm:text-5xl">
              {t.heading}
            </h2>
            <p className="faq-left mt-5 text-sm leading-relaxed text-[#475569] sm:text-base">
              {t.subheading}
            </p>
          </div>

          {/* Center Column: 4 Overlapping Tilted Photo Cards */}
          <div className="relative mx-auto grid w-full max-w-[340px] grid-cols-2 items-center justify-center gap-2 py-4 lg:col-span-3">
            <div className="faq-photo relative z-10 h-44 w-full -rotate-6 overflow-hidden rounded-2xl border-4 border-white shadow-lg sm:h-48">
              <Image
                src="/images/faq-1.jpg"
                alt="Vaibhav Silks woven fabric swatches"
                fill
                sizes="180px"
                className="object-cover"
              />
            </div>
            <div className="faq-photo relative z-20 mt-6 h-44 w-full rotate-3 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:h-48">
              <Image
                src="/images/faq-2.jpg"
                alt="Vaibhav Silks textile export rolls"
                fill
                sizes="180px"
                className="object-cover"
              />
            </div>
            <div className="faq-photo relative z-20 -mt-4 h-44 w-full rotate-3 overflow-hidden rounded-2xl border-4 border-white shadow-lg sm:h-48">
              <Image
                src="/images/faq-3.jpg"
                alt="Vaibhav Silks dyed fabric qualities"
                fill
                sizes="180px"
                className="object-cover"
              />
            </div>
            <div className="faq-photo relative z-30 -ml-3 mt-2 h-44 w-full -rotate-3 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:h-48">
              <Image
                src="/images/faq-4.jpg"
                alt="Vaibhav Silks finished textiles"
                fill
                sizes="180px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Right Column: Interactive Accordion Cards */}
          <div className="space-y-3.5 lg:col-span-5">
            {t.items.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className="faq-item overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm transition-colors hover:border-[#0072BC]/40"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-[#0F172A] sm:text-base">
                      {item.q}
                    </span>
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                        isOpen
                          ? 'bg-[#0072BC] text-white'
                          : 'bg-[#F8FAFC] text-[#0F172A]'
                      }`}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#F1F5F9] px-5 py-3.5 text-sm leading-relaxed text-[#475569]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
