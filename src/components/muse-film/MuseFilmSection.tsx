import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Maximize2, X } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { GoldDivider } from '@/components/ui';
import { AOTMS_ASSETS } from '@/config/assets';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import '@/styles/muse-film.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Phase 4 — Section 1: The Muse Film ("A Legacy Woven in Every Thread.")
 * Uses the verified widescreen still asset (`/image/muse-film/walloaoer.png`)
 * in a cinematic static-image editorial presentation (no fake video player).
 */
export function MuseFilmSection() {
  const [viewerOpen, setViewerOpen] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const expandBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const filmStill = AOTMS_ASSETS.museFilm[0];

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.aotms-film__frame',
        { opacity: 0, y: 34 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.aotms-film__frame',
            start: 'top 84%',
            once: true,
          },
        },
      );
    }, sectionRef);

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      if (!imgWrapRef.current) return;
      gsap.fromTo(
        imgWrapRef.current,
        { scale: 1.07, yPercent: -2 },
        {
          scale: 1,
          yPercent: 3,
          ease: 'none',
          scrollTrigger: {
            trigger: '.aotms-film__frame',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (!viewerOpen) return;

    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setViewerOpen(false);
        expandBtnRef.current?.focus();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [viewerOpen]);

  const closeViewer = () => {
    setViewerOpen(false);
    expandBtnRef.current?.focus();
  };

  return (
    <Section
      id="muse-film"
      surface="champagne"
      spacing="compact"
      borderTop
      borderBottom
      className="aotms-film"
      aria-labelledby="muse-film-heading"
    >
      <Container size="default">
        <div ref={sectionRef} className="aotms-film__inner">
          <Reveal>
            <header className="aotms-film__header">
              <div className="aotms-film__heading-group">
                <span className="type-eyebrow">The AOTMS Story</span>
                <h2 id="muse-film-heading" className="type-h1">
                  A Legacy Woven <span className="aotms-film__title-accent">in Every Thread.</span>
                </h2>
                <div className="aotms-film__divider">
                  <GoldDivider variant="ornament" align="left" tone="dark" />
                </div>
              </div>

              <div className="aotms-film__supporting-col">
                <p className="type-lead">
                  Beyond the weave lies a story of artistry, tradition and timeless beauty.
                </p>
              </div>
            </header>
          </Reveal>

          <div className="aotms-film__frame">
            <span className="aotms-film__corner aotms-film__corner--tl" aria-hidden="true" />
            <span className="aotms-film__corner aotms-film__corner--tr" aria-hidden="true" />
            <span className="aotms-film__corner aotms-film__corner--bl" aria-hidden="true" />
            <span className="aotms-film__corner aotms-film__corner--br" aria-hidden="true" />

            <div className="aotms-film__viewport">
              <div ref={imgWrapRef} className="aotms-film__img-wrap">
                <img
                  src={filmStill.src}
                  alt="Model draped in crimson and antique gold silk resting beside carved stone temple pillars"
                  width={filmStill.width}
                  height={filmStill.height}
                  loading="lazy"
                  decoding="async"
                  className="aotms-film__img"
                />
              </div>

              <div className="aotms-film__veil" aria-hidden="true" />

              <div className="aotms-film__caption-bar">
                <div className="aotms-film__caption-meta">
                  <span className="aotms-film__caption-rule" aria-hidden="true" />
                  <span className="aotms-film__caption-title">
                    Kanchipuram Temple Study — Editorial Campaign Still
                  </span>
                </div>

                <button
                  ref={expandBtnRef}
                  type="button"
                  className="aotms-film__expand-btn"
                  onClick={() => setViewerOpen(true)}
                >
                  <Maximize2 size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>View Editorial Still</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Container>

      <AnimatePresence>
        {viewerOpen && (
          <motion.div
            className="aotms-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="The Muse Film editorial still viewer"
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
              className="aotms-lightbox__dialog aotms-lightbox__dialog--wide"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3, ease: SILK_EASE }}
            >
              <div className="aotms-lightbox__top">
                <span className="type-eyebrow">A Legacy Woven in Every Thread</span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="aotms-lightbox__icon-btn"
                  aria-label="Close editorial still viewer"
                  onClick={closeViewer}
                >
                  <X size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>

              <div className="aotms-lightbox__media">
                <img
                  src={filmStill.src}
                  alt="AOTMS Kanchipuram temple heritage editorial still"
                  width={filmStill.width}
                  height={filmStill.height}
                  className="aotms-lightbox__img"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
