'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PointerEvent, useEffect, useRef, useState } from 'react';
import { DEFAULT_LOCALE, UI_STRINGS, isValidLocale } from '@/lib/i18n';
import { PAGE_STRINGS } from '@/lib/page-i18n';

const ARTICLES_BASE = [
  { image: '/images/hero-fabric-rolls.jpg', href: '#quote' },
  { image: '/images/quality-banner.jpg', href: '#quote' },
  { image: '/images/sectors/s5.jpg', href: '#quote' },
  { image: '/images/faq-2.jpg', href: '#quote' },
  { image: '/images/faq-3.jpg', href: '#quote' },
];

export function BlogSection() {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale && isValidLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = UI_STRINGS[locale].blog;
  const articleTexts = PAGE_STRINGS[locale].blogArticles;
  const articles = ARTICLES_BASE.map((base, idx) => ({
    ...base,
    category: articleTexts[idx]?.category ?? '',
    title: articleTexts[idx]?.title ?? '',
  }));
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const pausedRef = useRef(false);
  const dragState = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const tick = () => {
      const el = trackRef.current;
      if (el && !pausedRef.current && !dragState.current.active) {
        el.scrollLeft += 0.7;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: trackRef.current.scrollLeft,
      moved: false,
    };
    setDragging(true);
    trackRef.current.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !trackRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 4) dragState.current.moved = true;
    const el = trackRef.current;
    el.scrollLeft = dragState.current.startScrollLeft - dx;
    const half = el.scrollWidth / 2;
    if (half > 0) {
      if (el.scrollLeft >= half) el.scrollLeft -= half;
      else if (el.scrollLeft <= 0) el.scrollLeft += half;
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !trackRef.current) return;
    dragState.current.active = false;
    setDragging(false);
    if (trackRef.current.hasPointerCapture(e.pointerId)) {
      trackRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const loopItems = [...articles, ...articles];

  return (
    <section
      id="blog"
      className="flex min-h-dvh w-full flex-col justify-center overflow-hidden bg-white pb-10 pt-28 lg:h-dvh lg:justify-start lg:pb-10 lg:pt-32"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <span className="blog-heading block text-xs font-semibold uppercase tracking-[0.18em] text-[#0072BC]">
            {t.eyebrow}
          </span>
          <h2 className="blog-heading mt-3 text-3xl font-bold leading-[1.15] tracking-[-0.02em] text-[#0F172A] sm:text-5xl">
            {t.heading}
          </h2>
        </div>

        {/* Auto-Scrolling + Hold-and-Drag Horizontal Track */}
        <div
          id="blog-scroll-track"
          ref={trackRef}
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`mt-9 flex select-none gap-6 overflow-x-auto pb-4 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {loopItems.map((post, idx) => (
            <Link
              key={`${post.title}-${idx}`}
              href={post.href}
              draggable={false}
              onClick={(e) => {
                if (dragState.current.moved) e.preventDefault();
              }}
              className="group w-[300px] shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0072BC]/40 hover:shadow-lg sm:w-[370px]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F8FAFC]">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="370px"
                  draggable={false}
                  className="pointer-events-none object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              <div className="mt-4 px-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0072BC]">
                  {post.category}
                </span>
                <h3 className="mt-2 text-lg font-semibold leading-snug text-[#0F172A] group-hover:text-[#0072BC]">
                  {post.title}
                </h3>
                <p className="mt-3 text-xs font-medium text-[#64748B] group-hover:text-[#0F172A]">
                  {t.readGuide}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
