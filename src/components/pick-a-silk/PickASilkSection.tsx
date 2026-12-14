import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { GoldDivider } from '@/components/ui';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap';
import { PICK_A_SILK_ITEMS } from './pickData';
import '@/styles/pick-a-silk.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Part 1 — Pick a Silk ("Discover the Art of Silk.")
 * Desktop: GSAP ScrollTrigger pinned scrub horizontal gallery moving smoothly
 * across all six weaves as the visitor scrolls vertically.
 * Mobile/Tablet: Light touch-swipe horizontal rail without scroll trapping.
 */
export function PickASilkSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const total = PICK_A_SILK_ITEMS.length;
  const activeSilk = PICK_A_SILK_ITEMS[activeIndex];

  useEffect(() => {
    if (prefersReducedMotion() || !pinRef.current || !viewportRef.current || !railRef.current) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const pinEl = pinRef.current;
      const viewportEl = viewportRef.current;
      const railEl = railRef.current;
      if (!pinEl || !viewportEl || !railEl) return;

      const getMaxTravel = () => Math.max(0, railEl.scrollWidth - viewportEl.clientWidth);

      gsap.set(railEl, { x: 0 });

      const tween = gsap.to(railEl, {
        x: () => -getMaxTravel(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${Math.max(1200, getMaxTravel() * 1.15)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setScrollProgress(self.progress);
            const idx = Math.min(
              total - 1,
              Math.max(0, Math.round(self.progress * (total - 1))),
            );
            setActiveIndex(idx);
          },
        },
      });

      pinTriggerRef.current = tween.scrollTrigger ?? null;

      return () => {
        pinTriggerRef.current = null;
        tween.kill();
      };
    });

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      pinTriggerRef.current = null;
      mm.revert();
    };
  }, [total]);

  /* Sync active slide when using touch/swipe horizontal scroll on mobile & tablet */
  const handleRailScroll = () => {
    if (pinTriggerRef.current) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
    const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
    setScrollProgress(ratio);

    const viewportCenter = viewport.scrollLeft + viewport.clientWidth / 2;
    let closest = 0;
    let closestDist = Infinity;

    slideRefs.current.forEach((slide, idx) => {
      if (!slide) return;
      const slideCenter = slide.offsetLeft + slide.clientWidth / 2;
      const dist = Math.abs(slideCenter - viewportCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closest = idx;
      }
    });

    setActiveIndex(closest);
  };

  const goToIndex = (targetIdx: number) => {
    const clamped = ((targetIdx % total) + total) % total;
    const st = pinTriggerRef.current;

    if (st) {
      const targetScroll = st.start + (clamped / (total - 1)) * (st.end - st.start);
      window.scrollTo({
        top: targetScroll,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
      return;
    }

    setActiveIndex(clamped);
    setScrollProgress(clamped / (total - 1));
    const slide = slideRefs.current[clamped];
    const viewport = viewportRef.current;
    if (slide && viewport) {
      const targetLeft = slide.offsetLeft - (viewport.clientWidth - slide.clientWidth) / 2;
      viewport.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <Section
      id="pick-a-silk"
      surface="white"
      spacing="compact"
      className="aotms-pick"
      aria-labelledby="pick-a-silk-heading"
    >
      <div ref={pinRef} className="aotms-pick__pin-wrap">
        <Container size="wide">
          <Reveal>
            <header className="aotms-pick__header">
              <span className="type-eyebrow">The Silk Atelier</span>
              <h2 id="pick-a-silk-heading" className="type-h1">
                Discover the <span className="aotms-pick__title-accent">Art of Silk.</span>
              </h2>
              <div className="aotms-pick__divider">
                <GoldDivider variant="ornament" align="center" tone="dark" />
              </div>
              <p className="type-lead aotms-pick__subtitle">
                A collection of timeless weaves, each with its own story.
              </p>
            </header>
          </Reveal>
        </Container>

        <div className="aotms-pick__stage">
          <div
            ref={viewportRef}
            className="aotms-pick__viewport"
            onScroll={handleRailScroll}
            role="region"
            aria-roledescription="carousel"
            aria-label="Pick a Silk scroll-controlled showcase"
          >
            <div ref={railRef} className="aotms-pick__rail">
              {PICK_A_SILK_ITEMS.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={item.image.id}
                    ref={(node) => {
                      slideRefs.current[index] = node;
                    }}
                    type="button"
                    onClick={() => goToIndex(index)}
                    aria-pressed={isActive}
                    aria-label={item.name}
                    className={['aotms-pick__slide', isActive ? 'aotms-pick__slide--active' : '']
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <div className="aotms-pick__slide-media">
                      <img
                        src={item.image.src}
                        alt={`${item.name} — Kanchipuram heritage weave`}
                        width={item.image.width}
                        height={item.image.height}
                        loading={index <= 1 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="aotms-pick__slide-img"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <Container size="wide">
          <div className="aotms-pick__controls">
            <div className="aotms-pick__progress-track" aria-hidden="true">
              <div
                className="aotms-pick__progress-fill"
                style={{ transform: `scaleX(${Math.max(0.08, scrollProgress)})` }}
              />
            </div>

            <div className="aotms-pick__nav-row">
              <button
                type="button"
                className="aotms-pick__nav-btn"
                aria-label="Previous silk"
                onClick={() => goToIndex(activeIndex - 1)}
              >
                <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
              </button>

              <div className="aotms-pick__active-caption" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeSilk.name}
                    className="aotms-pick__active-title"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.25, ease: SILK_EASE }}
                  >
                    {activeSilk.name}
                  </motion.span>
                </AnimatePresence>
              </div>

              <button
                type="button"
                className="aotms-pick__nav-btn"
                aria-label="Next silk"
                onClick={() => goToIndex(activeIndex + 1)}
              >
                <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            <div className="aotms-pick__swatches" role="group" aria-label="Select a silk colour">
              {PICK_A_SILK_ITEMS.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={item.image.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => goToIndex(index)}
                    className={[
                      'aotms-pick__swatch-btn',
                      isActive ? 'aotms-pick__swatch-btn--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Container>
      </div>
    </Section>
  );
}
