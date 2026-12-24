'use client';

import gsap from 'gsap';
import { ReactNode, useCallback, useEffect, useRef } from 'react';

export function CurtainScrollShell({
  slides,
}: {
  slides: ReactNode[];
}) {
  const totalSlides = slides.length;
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeRef = useRef(0);
  const busyRef = useRef(false);
  const lastWheelAtRef = useRef(0);

  const playSlideAnimations = (target: number) => {
    if (target === 1) {
      gsap.fromTo(
        '.collection-card',
        { y: 72, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.12, ease: 'power3.out', delay: 0.25 }
      );
    } else if (target === 2) {
      gsap.fromTo(
        '.sector-heading',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.2 }
      );
      gsap.fromTo(
        '.sector-card',
        { y: 70, opacity: 0, scale: 0.94 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: { each: 0.1, from: 'center' },
          ease: 'power3.out',
          delay: 0.3,
        }
      );
    } else if (target === 3) {
      gsap.fromTo(
        '.quality-image',
        { scale: 1.08 },
        { scale: 1, duration: 0.9, ease: 'power3.out', delay: 0.15 }
      );
      gsap.fromTo(
        '.quality-reveal',
        { y: 32, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.09, ease: 'power3.out', delay: 0.2 }
      );
    } else if (target === 4) {
      gsap.fromTo(
        '.faq-left',
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.2 }
      );
      gsap.fromTo(
        '.faq-photo',
        { scale: 0.92, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.7, stagger: 0.12, ease: 'power3.out', delay: 0.25 }
      );
      gsap.fromTo(
        '.faq-item',
        { x: 36, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, stagger: 0.09, ease: 'power3.out', delay: 0.3 }
      );
    } else if (target === 5) {
      gsap.fromTo(
        '.blog-heading',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.2 }
      );
    }
  };

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const target = Math.max(0, Math.min(totalSlides - 1, nextIndex));
      if (target === activeRef.current || busyRef.current) return;

      busyRef.current = true;
      const prev = activeRef.current;
      activeRef.current = target;

      if (target > prev) {
        const incoming = slideRefs.current[target];
        if (incoming) incoming.scrollTop = 0;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setTimeout(() => {
            busyRef.current = false;
          }, 50);
        },
      });

      if (target > prev) {
        for (let i = prev + 1; i <= target; i++) {
          const el = slideRefs.current[i];
          if (!el) continue;
          if (i < target) {
            tl.set(el, { yPercent: 0 });
          } else {
            tl.to(el, { yPercent: 0, duration: 0.8, ease: 'power3.inOut' });
          }
        }
        playSlideAnimations(target);
      } else {
        for (let i = prev; i > target; i--) {
          const el = slideRefs.current[i];
          if (!el) continue;
          tl.to(
            el,
            { yPercent: 100, duration: 0.75, ease: 'power3.inOut' },
            i === prev ? 0 : '-=0.45'
          );
        }
      }
    },
    [totalSlides]
  );

  useEffect(() => {
    const getActiveContainer = () => {
      const idx = activeRef.current;
      return idx > 0 ? slideRefs.current[idx] : null;
    };

    const canGoNext = () => {
      const el = getActiveContainer();
      if (!el) return true;
      return el.scrollTop + el.clientHeight >= el.scrollHeight - 10;
    };

    const canGoPrev = () => {
      const el = getActiveContainer();
      if (!el) return true;
      return el.scrollTop <= 10;
    };

    const mq = window.matchMedia('(min-width: 1024px)');
    if (!mq.matches) {
      return;
    }

    for (let i = 1; i < totalSlides; i++) {
      const el = slideRefs.current[i];
      if (el) {
        el.classList.remove('lg:translate-y-full');
        gsap.set(el, { yPercent: 100 });
      }
    }

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 0 && !canGoNext()) return;
      if (e.deltaY < 0 && !canGoPrev()) return;

      e.preventDefault();
      const now = Date.now();
      if (busyRef.current || now - lastWheelAtRef.current < 950) return;
      if (Math.abs(e.deltaY) < 12) return;

      lastWheelAtRef.current = now;
      if (e.deltaY > 0) {
        goToSlide(activeRef.current + 1);
      } else {
        goToSlide(activeRef.current - 1);
      }
    };

    let touchStartY = 0;
    let wasAtBottomOnStart = false;
    let wasAtTopOnStart = false;

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
      wasAtBottomOnStart = canGoNext();
      wasAtTopOnStart = canGoPrev();
    };

    const onTouchEnd = (e: TouchEvent) => {
      const endY = e.changedTouches[0]?.clientY ?? 0;
      const diff = touchStartY - endY;
      if (Math.abs(diff) < 45 || busyRef.current) return;

      if (diff > 0 && wasAtBottomOnStart && canGoNext()) {
        goToSlide(activeRef.current + 1);
      } else if (diff < 0 && wasAtTopOnStart && canGoPrev()) {
        goToSlide(activeRef.current - 1);
      }
    };

    const onHashClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement)?.closest('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (href === '#fabrics') {
        e.preventDefault();
        goToSlide(1);
      } else if (href === '#applications') {
        e.preventDefault();
        goToSlide(2);
      } else if (href === '#about') {
        e.preventDefault();
        goToSlide(3);
      } else if (href === '#faq') {
        e.preventDefault();
        goToSlide(4);
      } else if (href === '#blog') {
        e.preventDefault();
        goToSlide(5);
      } else if (href === '#quote' || href === '#footer-slide') {
        e.preventDefault();
        goToSlide(totalSlides - 1);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        if (!canGoNext()) return;
        e.preventDefault();
        goToSlide(activeRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (!canGoPrev()) return;
        e.preventDefault();
        goToSlide(activeRef.current - 1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    document.addEventListener('click', onHashClick);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('click', onHashClick);
    };
  }, [goToSlide, totalSlides]);

  return (
    <div className="relative w-full overflow-x-hidden bg-white lg:h-dvh lg:overflow-hidden lg:bg-black">
      <div className="relative z-0 lg:absolute lg:inset-0">{slides[0]}</div>

      {slides.slice(1).map((slide, idx) => {
        const slideIndex = idx + 1;
        const desktopZ = ['lg:z-10', 'lg:z-20', 'lg:z-30', 'lg:z-40', 'lg:z-50', 'lg:z-[60]'][idx] || 'lg:z-[60]';
        return (
          <div
            key={slideIndex}
            ref={(el) => {
              slideRefs.current[slideIndex] = el;
            }}
            className={`relative w-full bg-white lg:absolute lg:inset-0 lg:translate-y-full lg:overflow-y-auto lg:overscroll-contain lg:shadow-[0_-18px_45px_rgba(0,0,0,0.25)] ${desktopZ}`}
          >
            {slide}
          </div>
        );
      })}
    </div>
  );
}
