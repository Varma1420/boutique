import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { Button, GoldDivider } from '@/components/ui';
import { AOTMS_ASSETS } from '@/config/assets';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap';
import { GoldTicker } from './GoldTicker';
import { SilkCurtains } from './SilkCurtains';
import '@/styles/hero.css';

/**
 * Cinematic Scroll-Controlled Royal Ivory Silk Curtain Hero.
 * Stage 1 (initial): Dual Royal Ivory & Champagne silk curtains closed, AOTMS + "SCROLL TO ENTER".
 * Stage 2–4 (scroll scrub): Curtains part progressively left/right, revealing the showroom
 * photography and coordinating the fade-up reveal of "Woven for the Divine." and CTA buttons.
 * Stage 5 (continued scroll): Releases cleanly into the Six Moods archive.
 */
export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const curtainsRef = useRef<HTMLDivElement>(null);
  const leftCurtainRef = useRef<HTMLDivElement>(null);
  const rightCurtainRef = useRef<HTMLDivElement>(null);
  const leftSheenRef = useRef<HTMLDivElement>(null);
  const rightSheenRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  const heroImage = AOTMS_ASSETS.hero[0];

  useEffect(() => {
    if (
      prefersReducedMotion() ||
      !heroRef.current ||
      !imageRef.current ||
      !curtainsRef.current ||
      !leftCurtainRef.current ||
      !rightCurtainRef.current ||
      !introRef.current
    ) {
      return;
    }

    const mm = gsap.matchMedia();

    const buildTimeline = (isDesktop: boolean) => {
      const revealItems = gsap.utils.toArray<HTMLElement>(
        '.aotms-hero__reveal-item',
        heroRef.current,
      );

      gsap.set([leftCurtainRef.current, rightCurtainRef.current], {
        xPercent: 0,
        scaleX: 1,
        autoAlpha: 1,
      });
      gsap.set(introRef.current, { autoAlpha: 1, y: 0 });
      gsap.set(curtainsRef.current, { autoAlpha: 1 });
      gsap.set(imageRef.current, { scale: 1.09 });
      gsap.set(revealItems, { opacity: 0, y: 24 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: isDesktop ? '+=150%' : '+=105%',
          pin: true,
          pinSpacing: true,
          scrub: isDesktop ? 0.85 : 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      /* Stage 2: Welcome crest lifts gently & center opening appears */
      tl.to(introRef.current, {
        autoAlpha: 0,
        y: -22,
        duration: 0.18,
        ease: 'power2.out',
      })
        .to(
          leftCurtainRef.current,
          {
            xPercent: -14,
            duration: 0.22,
            ease: 'power1.inOut',
          },
          0.04,
        )
        .to(
          rightCurtainRef.current,
          {
            xPercent: 14,
            duration: 0.22,
            ease: 'power1.inOut',
          },
          0.04,
        )
        /* Stage 3 & 4: Full parting of Royal Ivory silk curtains & showroom zoom */
        .to(
          leftCurtainRef.current,
          {
            xPercent: -104,
            scaleX: isDesktop ? 0.86 : 0.94,
            duration: 0.68,
            ease: 'power2.inOut',
          },
          0.24,
        )
        .to(
          rightCurtainRef.current,
          {
            xPercent: 104,
            scaleX: isDesktop ? 0.86 : 0.94,
            duration: 0.68,
            ease: 'power2.inOut',
          },
          0.24,
        )
        .to(
          imageRef.current,
          {
            scale: 1,
            duration: 0.78,
            ease: 'power2.out',
          },
          0.16,
        );

      if (isDesktop && leftSheenRef.current && rightSheenRef.current) {
        tl.to(
          leftSheenRef.current,
          {
            xPercent: -24,
            duration: 0.7,
            ease: 'none',
          },
          0.18,
        ).to(
          rightSheenRef.current,
          {
            xPercent: 24,
            duration: 0.7,
            ease: 'none',
          },
          0.18,
        );
      }

      /* Stage 4: Hero headline, description & CTA buttons emerge smoothly as curtains clear */
      tl.to(
        revealItems,
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.055,
          ease: 'power3.out',
        },
        0.58,
      ).to(
        curtainsRef.current,
        {
          autoAlpha: 0,
          duration: 0.12,
          ease: 'none',
        },
        0.86,
      );
    };

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      buildTimeline(true);
    });

    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      buildTimeline(false);
    });

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, []);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="aotms-hero"
      aria-labelledby="hero-heading"
    >
      <div ref={mediaWrapRef} className="aotms-hero__media-wrap" aria-hidden="true">
        <img
          ref={imageRef}
          src={heroImage.src}
          alt=""
          width={heroImage.width}
          height={heroImage.height}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="aotms-hero__media"
        />
      </div>

      <div className="aotms-hero__veil" aria-hidden="true" />
      <div className="aotms-hero__frame-accent" aria-hidden="true" />

      <div className="aotms-hero__stage">
        <Container size="wide">
          <div className="aotms-hero__content">
            <div className="aotms-hero__eyebrow-row aotms-hero__reveal-item">
              <span className="aotms-hero__eyebrow-rule" aria-hidden="true" />
              <span className="type-eyebrow">Kanchipuram Silk Atelier</span>
            </div>

            <h1
              id="hero-heading"
              className="type-display aotms-hero__headline aotms-hero__reveal-item"
            >
              Woven <span className="aotms-hero__headline-accent">for the</span> Divine.
            </h1>

            <div className="aotms-hero__divider aotms-hero__reveal-item">
              <GoldDivider variant="ornament" align="left" />
            </div>

            <p className="type-lead aotms-hero__description aotms-hero__reveal-item">
              Discover the timeless beauty of Indian silk, where generations of craftsmanship meet
              the elegance of modern tradition.
            </p>

            <div className="aotms-hero__actions aotms-hero__reveal-item">
              <Button
                variant="gold"
                size="lg"
                href="#six-moods"
                className="aotms-hero__cta-primary"
                icon={
                  <span className="aotms-hero__btn-arrow">
                    <ArrowRight size={16} strokeWidth={1.6} />
                  </span>
                }
              >
                Explore Collection
              </Button>
              <Button
                variant="ivory"
                size="lg"
                href="#muse-film"
                className="aotms-hero__cta-secondary"
              >
                Discover Our Heritage
              </Button>
            </div>
          </div>
        </Container>
      </div>

      <GoldTicker />

      <SilkCurtains
        containerRef={curtainsRef}
        leftPanelRef={leftCurtainRef}
        rightPanelRef={rightCurtainRef}
        leftSheenRef={leftSheenRef}
        rightSheenRef={rightSheenRef}
        introRef={introRef}
      />
    </section>
  );
}
