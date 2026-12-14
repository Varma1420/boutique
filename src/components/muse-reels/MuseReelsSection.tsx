import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { MUSE_REEL_ITEMS } from './reelsData';
import '@/styles/muse-reels.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Phase 4 — Section 2: The Muse Reels ("Moments of Silk & Tradition.")
 * Five vertical 9:16 editorial portrait cards with horizontal swipe/scroll on mobile & tablet,
 * GSAP ScrollTrigger staggered entrance, and an accessible enlarged image viewer modal.
 */
export function MuseReelsSection() {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastTriggerIndex = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const total = MUSE_REEL_ITEMS.length;
  const activeItem = viewerIndex !== null ? MUSE_REEL_ITEMS[viewerIndex] : null;

  useEffect(() => {
    if (prefersReducedMotion() || !trackRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.aotms-reel-card', trackRef.current);
      if (cards.length === 0) return;

      gsap.fromTo(
        cards,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: trackRef.current,
            start: 'top 84%',
            once: true,
          },
        },
      );
    }, trackRef);

    return () => {
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (viewerIndex === null) return;

    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setViewerIndex(null);
        if (lastTriggerIndex.current !== null) {
          triggerRefs.current[lastTriggerIndex.current]?.focus();
        }
      } else if (event.key === 'ArrowLeft') {
        setViewerIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
      } else if (event.key === 'ArrowRight') {
        setViewerIndex((prev) => (prev === null ? null : (prev + 1) % total));
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [viewerIndex, total]);

  const scrollRailBy = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(240, Math.round(track.clientWidth * 0.72));
    track.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const openViewer = (index: number) => {
    lastTriggerIndex.current = index;
    setViewerIndex(index);
  };

  const closeViewer = () => {
    setViewerIndex(null);
    if (lastTriggerIndex.current !== null) {
      triggerRefs.current[lastTriggerIndex.current]?.focus();
    }
  };

  return (
    <Section
      id="muse-reels"
      surface="ivory"
      spacing="default"
      borderBottom
      className="aotms-reels"
      aria-labelledby="muse-reels-heading"
    >
      <Container size="wide">
        <Reveal>
          <header className="aotms-reels__header">
            <div className="aotms-reels__heading-group">
              <span className="type-eyebrow">The Muse Journal</span>
              <h2 id="muse-reels-heading" className="type-h1">
                Moments of <span className="aotms-reels__title-accent">Silk &amp; Tradition.</span>
              </h2>
            </div>

            <div className="aotms-reels__header-right">
              <p className="type-lead aotms-reels__subtitle">
                A glimpse into the world behind every timeless drape.
              </p>

              <div className="aotms-reels__rail-controls" aria-label="Scroll portrait gallery">
                <button
                  type="button"
                  className="aotms-reels__nav-btn"
                  aria-label="Scroll portraits left"
                  onClick={() => scrollRailBy(-1)}
                >
                  <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="aotms-reels__nav-btn"
                  aria-label="Scroll portraits right"
                  onClick={() => scrollRailBy(1)}
                >
                  <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>
          </header>
        </Reveal>

        <div
          ref={trackRef}
          className="aotms-reels__track"
          role="region"
          aria-label="Muse editorial portrait gallery"
        >
          {MUSE_REEL_ITEMS.map((item, index) => (
            <motion.button
              key={item.image.id}
              ref={(node) => {
                triggerRefs.current[index] = node;
              }}
              type="button"
              className="aotms-reel-card"
              onClick={() => openViewer(index)}
              aria-label={`Open ${item.title} (${item.theme}) portrait`}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
              transition={{ duration: 0.2, ease: SILK_EASE }}
            >
              <div className="aotms-reel-card__media">
                <img
                  src={item.image.src}
                  alt={`${item.title} — ${item.theme}`}
                  width={item.image.width}
                  height={item.image.height}
                  loading="lazy"
                  decoding="async"
                  className="aotms-reel-card__img"
                />
                <span className="aotms-reel-card__expand" aria-hidden="true">
                  <Maximize2 size={14} strokeWidth={1.6} />
                </span>
              </div>

              <div className="aotms-reel-card__meta">
                <span className="aotms-reel-card__index">{item.indexLabel}</span>
                <span className="aotms-reel-card__title">{item.title}</span>
                <span className="aotms-reel-card__subtitle">{item.theme}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </Container>

      <AnimatePresence>
        {activeItem && viewerIndex !== null && (
          <motion.div
            className="aotms-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeItem.title} enlarged portrait`}
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25, ease: SILK_EASE }}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeViewer();
              }
            }}
          >
            <motion.div
              className="aotms-lightbox__dialog"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3, ease: SILK_EASE }}
            >
              <div className="aotms-lightbox__top">
                <span className="type-eyebrow">
                  Moment {activeItem.indexLabel} / 0{total}
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="aotms-lightbox__icon-btn"
                  aria-label="Close portrait viewer"
                  onClick={closeViewer}
                >
                  <X size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>

              <div className="aotms-lightbox__media">
                <img
                  src={activeItem.image.src}
                  alt={`${activeItem.title} — ${activeItem.theme}`}
                  width={activeItem.image.width}
                  height={activeItem.image.height}
                  className="aotms-lightbox__img"
                />
              </div>

              <div className="aotms-lightbox__footer">
                <div>
                  <h3 className="type-h4">{activeItem.title}</h3>
                  <p className="type-caption">{activeItem.theme}</p>
                </div>

                <div className="aotms-lightbox__nav">
                  <button
                    type="button"
                    className="aotms-lightbox__icon-btn"
                    aria-label="Previous portrait"
                    onClick={() => setViewerIndex((viewerIndex - 1 + total) % total)}
                  >
                    <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="aotms-lightbox__icon-btn"
                    aria-label="Next portrait"
                    onClick={() => setViewerIndex((viewerIndex + 1) % total)}
                  >
                    <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
