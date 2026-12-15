import { useId, type RefObject } from 'react';

export interface SilkCurtainsProps {
  containerRef: RefObject<HTMLDivElement | null>;
  leftPanelRef: RefObject<HTMLDivElement | null>;
  rightPanelRef: RefObject<HTMLDivElement | null>;
  leftSheenRef: RefObject<HTMLDivElement | null>;
  rightSheenRef: RefObject<HTMLDivElement | null>;
  introRef: RefObject<HTMLDivElement | null>;
}

/**
 * Dual Royal Ivory & Champagne silk curtains with natural vertical folds,
 * soft woven silk sheen, and delicate antique-gold zari inner borders.
 * Controlled via GSAP ScrollTrigger scrub timeline in HeroSection.
 */
export function SilkCurtains({
  containerRef,
  leftPanelRef,
  rightPanelRef,
  leftSheenRef,
  rightSheenRef,
  introRef,
}: SilkCurtainsProps) {
  const rawId = useId().replace(/:/g, '');
  const leftPatternId = `aotms-zari-left-${rawId}`;
  const rightPatternId = `aotms-zari-right-${rawId}`;

  return (
    <div ref={containerRef} className="aotms-curtains" aria-hidden="true">
      {/* Left Royal Ivory Silk Curtain */}
      <div ref={leftPanelRef} className="aotms-curtain aotms-curtain--left">
        <div className="aotms-curtain__folds" />
        <div ref={leftSheenRef} className="aotms-curtain__sheen" />
        <div className="aotms-curtain__weave" />

        {/* Inner Embroidered Antique-Gold Zari Border */}
        <div className="aotms-curtain__zari-border aotms-curtain__zari-border--left">
          <svg className="aotms-curtain__zari-svg" width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <pattern
                id={leftPatternId}
                width="32"
                height="64"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M16 4 C22 12 22 22 16 30 C10 22 10 12 16 4 Z"
                  fill="none"
                  stroke="#B89B5E"
                  strokeWidth="0.95"
                  strokeOpacity="0.82"
                />
                <path
                  d="M16 34 C22 42 22 52 16 60 C10 52 10 42 16 34 Z"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="0.95"
                  strokeOpacity="0.82"
                />
                <path
                  d="M6 17 Q16 14 26 17 M6 47 Q16 50 26 47"
                  fill="none"
                  stroke="#B89B5E"
                  strokeWidth="0.7"
                  strokeOpacity="0.58"
                />
                <line x1="16" y1="0" x2="16" y2="64" stroke="#D4AF37" strokeWidth="0.45" strokeOpacity="0.35" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${leftPatternId})`} />
          </svg>
        </div>
      </div>

      {/* Right Royal Ivory Silk Curtain */}
      <div ref={rightPanelRef} className="aotms-curtain aotms-curtain--right">
        <div className="aotms-curtain__folds" />
        <div ref={rightSheenRef} className="aotms-curtain__sheen" />
        <div className="aotms-curtain__weave" />

        {/* Inner Embroidered Antique-Gold Zari Border */}
        <div className="aotms-curtain__zari-border aotms-curtain__zari-border--right">
          <svg className="aotms-curtain__zari-svg" width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <pattern
                id={rightPatternId}
                width="32"
                height="64"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M16 4 C22 12 22 22 16 30 C10 22 10 12 16 4 Z"
                  fill="none"
                  stroke="#B89B5E"
                  strokeWidth="0.95"
                  strokeOpacity="0.82"
                />
                <path
                  d="M16 34 C22 42 22 52 16 60 C10 52 10 42 16 34 Z"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="0.95"
                  strokeOpacity="0.82"
                />
                <path
                  d="M6 17 Q16 14 26 17 M6 47 Q16 50 26 47"
                  fill="none"
                  stroke="#B89B5E"
                  strokeWidth="0.7"
                  strokeOpacity="0.58"
                />
                <line x1="16" y1="0" x2="16" y2="64" stroke="#D4AF37" strokeWidth="0.45" strokeOpacity="0.35" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${rightPatternId})`} />
          </svg>
        </div>
      </div>

      {/* Center Closed-Curtain Branding & Scroll Cue */}
      <div ref={introRef} className="aotms-curtain-intro">
        <span className="aotms-curtain-intro__top-line" />
        <span className="aotms-curtain-intro__brand">AOTMS</span>
        <span className="aotms-curtain-intro__sub">Indian Women&apos;s Couture House</span>
        <span className="aotms-curtain-intro__rule" />
        <div className="aotms-curtain-intro__cue">
          <span className="aotms-curtain-intro__cue-text">SCROLL TO ENTER</span>
          <span className="aotms-curtain-intro__cue-line" />
        </div>
      </div>
    </div>
  );
}
