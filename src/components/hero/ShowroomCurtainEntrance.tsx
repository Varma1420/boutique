import { useEffect, useRef, type ReactNode } from 'react';
import { useCatalogNavigation } from '@/context/CatalogNavigationContext';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap';
import { SilkCurtains } from './SilkCurtains';
import '@/styles/hero.css';

export interface ShowroomCurtainEntranceProps {
  children: ReactNode;
}

/**
 * Luxury Showroom Curtain-Opening Scroll Entrance.
 * Covers the opening collections view with dual Royal Ivory & Champagne silk curtains
 * on initial load at scroll 0, then smoothly parts them in opposite directions as the
 * visitor scrolls down without re-adding the removed Hero or Brand Statement bands.
 */
export function ShowroomCurtainEntrance({ children }: ShowroomCurtainEntranceProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const curtainsRef = useRef<HTMLDivElement>(null);
  const leftCurtainRef = useRef<HTMLDivElement>(null);
  const rightCurtainRef = useRef<HTMLDivElement>(null);
  const leftSheenRef = useRef<HTMLDivElement>(null);
  const rightSheenRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  const { setCurtainCleared } = useCatalogNavigation();

  useEffect(() => {
    if (prefersReducedMotion()) {
      setCurtainCleared(true);
      return;
    }

    if (
      !stageRef.current ||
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
      gsap.set([leftCurtainRef.current, rightCurtainRef.current], {
        xPercent: 0,
        scaleX: 1,
        autoAlpha: 1,
      });
      gsap.set(introRef.current, { autoAlpha: 1, y: 0 });
      gsap.set(curtainsRef.current, { autoAlpha: 1 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: isDesktop ? '+=110%' : '+=85%',
          pin: true,
          pinSpacing: true,
          scrub: isDesktop ? 0.72 : 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setCurtainCleared(self.progress >= 0.72);
          },
          onLeave: () => {
            setCurtainCleared(true);
          },
          onEnterBack: (self) => {
            setCurtainCleared(self.progress >= 0.72);
          },
          onLeaveBack: () => {
            setCurtainCleared(false);
          },
        },
      });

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

      tl.to(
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
      setCurtainCleared(true);
    };
  }, [setCurtainCleared]);

  return (
    <>
      <div ref={stageRef} className="aotms-curtain-entrance">
        <div className="aotms-curtain-entrance__content">{children}</div>
      </div>

      <div className="aotms-curtain-viewport-layer" aria-hidden="true">
        <SilkCurtains
          containerRef={curtainsRef}
          leftPanelRef={leftCurtainRef}
          rightPanelRef={rightCurtainRef}
          leftSheenRef={leftSheenRef}
          rightSheenRef={rightSheenRef}
          introRef={introRef}
        />
      </div>
    </>
  );
}
