import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { GoldDivider } from '@/components/ui';
import { AOTMS_ASSETS } from '@/config/assets';
import { useCatalogNavigation } from '@/context/CatalogNavigationContext';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap';
import { SilkCurtains } from './SilkCurtains';
import '@/styles/hero.css';

/**
 * Luxury Showroom Curtain-Opening Hero in AOTMS Royal White & Gold.
 * Stage 1 (scroll = 0): Dual silk curtain panels with antique-gold zari borders welcome visitors.
 * Stage 2-4 (scroll scrub): Curtains part in opposite directions via GSAP ScrollTrigger,
 * revealing the rich heritage showroom photography, "An Heirloom of Elegance." headline, and
 * "Explore Collection" CTA smoothly behind the fabric panels.
 */
export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const curtainsRef = useRef<HTMLDivElement>(null);
  const leftCurtainRef = useRef<HTMLDivElement>(null);
  const rightCurtainRef = useRef<HTMLDivElement>(null);
  const leftSheenRef = useRef<HTMLDivElement>(null);
  const rightSheenRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  const heroImage = AOTMS_ASSETS.hero[0];
  const { openExplore, setCurtainCleared } = useCatalogNavigation();

  useEffect(() => {
    if (prefersReducedMotion()) {
      const syncReducedMotionScroll = () => {
        setCurtainCleared(window.scrollY > window.innerHeight * 0.45);
      };
      syncReducedMotionScroll();
      window.addEventListener('scroll', syncReducedMotionScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', syncReducedMotionScroll);
      };
    }

    if (
      !heroRef.current ||
      !imageRef.current ||
      !curtainsRef.current ||
      !leftCurtainRef.current ||
      !rightCurtainRef.current ||
      !introRef.current
    ) {
      return;
    }

    if (window.scrollY < 10) {
      setCurtainCleared(false);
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
      gsap.set(imageRef.current, { scale: 1.08 });
      gsap.set(revealItems, { opacity: 0, y: 22 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: isDesktop ? '+=118%' : '+=88%',
          pin: true,
          pinSpacing: true,
          scrub: isDesktop ? 0.75 : 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setCurtainCleared(self.progress >= 0.78);
          },
          onLeave: () => {
            setCurtainCleared(true);
          },
          onEnterBack: (self) => {
            setCurtainCleared(self.progress >= 0.78);
          },
          onLeaveBack: () => {
            setCurtainCleared(false);
          },
        },
      });

      /* Stage 1-2: Welcome crest lifts gracefully & curtains begin parting */
      tl.to(introRef.current, {
        autoAlpha: 0,
        y: -22,
        duration: 0.16,
        ease: 'power2.out',
      })
        .to(
          leftCurtainRef.current,
          {
            xPercent: -14,
            duration: 0.2,
            ease: 'power1.inOut',
          },
          0.04,
        )
        .to(
          rightCurtainRef.current,
          {
            xPercent: 14,
            duration: 0.2,
            ease: 'power1.inOut',
          },
          0.04,
        )
        /* Stage 3: Dual curtains glide open smoothly in opposite directions */
        .to(
          leftCurtainRef.current,
          {
            xPercent: -104,
            scaleX: isDesktop ? 0.86 : 0.94,
            duration: 0.62,
            ease: 'power2.inOut',
          },
          0.22,
        )
        .to(
          rightCurtainRef.current,
          {
            xPercent: 104,
            scaleX: isDesktop ? 0.86 : 0.94,
            duration: 0.62,
            ease: 'power2.inOut',
          },
          0.22,
        )
        .to(
          imageRef.current,
          {
            scale: 1,
            duration: 0.74,
            ease: 'power2.out',
          },
          0.14,
        );

      if (isDesktop && leftSheenRef.current && rightSheenRef.current) {
        tl.to(
          leftSheenRef.current,
          {
            xPercent: -24,
            duration: 0.66,
            ease: 'none',
          },
          0.16,
        ).to(
          rightSheenRef.current,
          {
            xPercent: 24,
            duration: 0.66,
            ease: 'none',
          },
          0.16,
        );
      }

      /* Stage 4: Editorial headline, copy & Explore CTA reveal cleanly as curtains clear */
      tl.to(
        revealItems,
        {
          opacity: 1,
          y: 0,
          duration: 0.26,
          stagger: 0.05,
          ease: 'power3.out',
        },
        0.48,
      ).to(
        curtainsRef.current,
        {
          autoAlpha: 0,
          duration: 0.12,
          ease: 'none',
        },
        0.84,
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
  }, [setCurtainCleared]);

  return (
    <section id="hero" ref={heroRef} className="aotms-hero" aria-labelledby="hero-heading">
      <div className="aotms-hero__media-wrap" aria-hidden="true">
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
              <span className="type-eyebrow">AOTMS — Indian Women&apos;s Couture House</span>
              <span className="aotms-hero__eyebrow-rule" aria-hidden="true" />
            </div>

            <h1 id="hero-heading" className="type-display aotms-hero__headline aotms-hero__reveal-item">
              An Heirloom <span className="aotms-hero__headline-accent">of</span> Elegance.
            </h1>

            <div className="aotms-hero__divider aotms-hero__reveal-item">
              <GoldDivider variant="ornament" align="center" />
            </div>

            <p className="type-lead aotms-hero__description aotms-hero__reveal-item">
              Discover the art of Indian craftsmanship, where every weave tells a story.
            </p>

            <div className="aotms-hero__actions aotms-hero__reveal-item">
              <button
                type="button"
                className="aotms-hero__explore-btn"
                onClick={() => openExplore('overview')}
              >
                <span>Explore Collection</span>
                <span className="aotms-hero__btn-arrow" aria-hidden="true">
                  <ArrowRight size={15} strokeWidth={1.6} />
                </span>
              </button>
            </div>
          </div>
        </Container>
      </div>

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
