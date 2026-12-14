import { useEffect, useId, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { Container } from './Container';
import { GoldDivider } from '@/components/ui/GoldDivider';
import { AOTMS_ASSETS } from '@/config/assets';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap';
import '@/styles/footer.css';

interface FooterLink {
  readonly label: string;
  readonly href: string;
}

const PRIMARY_FOOTER_LINKS: readonly FooterLink[] = [
  { label: 'Home', href: '#hero' },
  { label: 'Collections', href: '#six-moods' },
  { label: 'The Rack', href: '#the-rack' },
  { label: 'Bridal Collection', href: '#bridal' },
  { label: 'Our Story', href: '#muse-film' },
];

const SHOWROOM_FOOTER_LINKS: readonly FooterLink[] = [
  { label: 'Try the Look', href: '#try-the-look' },
  { label: 'Pick a Silk', href: '#pick-a-silk' },
  { label: 'Rack Detail', href: '#rack-detail' },
  { label: 'The Muse Reels', href: '#muse-reels' },
];

const WORDMARK_VISUALS = [
  AOTMS_ASSETS.hero[0],
  AOTMS_ASSETS.pickASilk[4],
  AOTMS_ASSETS.pickASilk[3],
  AOTMS_ASSETS.museFilm[0],
  AOTMS_ASSETS.pickASilk[5],
  AOTMS_ASSETS.supporting[2],
] as const;

/**
 * Phase 5 — Premium Luxury Boutique Footer.
 * Deep Royal Emerald backdrop, antique gold dividers, verified section anchors,
 * dynamic copyright year, and an integrated cinematic image-masked AOTMS signature.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();
  const rawId = useId().replace(/:/g, '');
  const maskId = `aotms-footer-wordmark-mask-${rawId}`;
  const sheenId = `aotms-footer-wordmark-sheen-${rawId}`;
  const wordmarkBandRef = useRef<HTMLDivElement>(null);
  const wordmarkInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !wordmarkBandRef.current || !wordmarkInnerRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordmarkInnerRef.current,
        {
          yPercent: 22,
          opacity: 0.2,
        },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wordmarkBandRef.current,
            start: 'top 95%',
            end: 'bottom bottom',
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        },
      );
    }, wordmarkBandRef);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <footer id="footer" className="aotms-footer" aria-label="AOTMS Boutique Footer">
      <Container size="wide">
        <div className="aotms-footer__grid">
          {/* Brand Column */}
          <div className="aotms-footer__brand-col">
            <a href="#hero" className="aotms-footer__brand-link" aria-label="AOTMS Home">
              <span className="type-brand-mark">AOTMS</span>
            </a>
            <p className="type-body aotms-footer__brand-copy">
              A celebration of pure Indian silk craftsmanship, Kanchipuram handloom artistry, and
              timeless bridal heritage woven for generations.
            </p>
          </div>

          {/* Primary Navigation Column */}
          <nav className="aotms-footer__col" aria-label="Footer Primary Navigation">
            <h2 className="type-eyebrow aotms-footer__col-title">Navigation</h2>
            <ul className="aotms-footer__list">
              {PRIMARY_FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="aotms-footer__link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Showroom Experiences Column */}
          <nav className="aotms-footer__col" aria-label="Footer Showroom Experiences">
            <h2 className="type-eyebrow aotms-footer__col-title">Showroom</h2>
            <ul className="aotms-footer__list">
              {SHOWROOM_FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="aotms-footer__link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Client Care & Atelier Notice (No fabricated contact details) */}
          <div className="aotms-footer__col">
            <h2 className="type-eyebrow aotms-footer__col-title">Client Care</h2>
            <div className="aotms-footer__support-box">
              <p className="type-caption">
                Private showroom appointment details, boutique contact numbers, and official
                social channels will be published here once confirmed.
              </p>
            </div>
          </div>
        </div>

        <div className="aotms-footer__divider">
          <GoldDivider variant="ornament" align="center" tone="dark" />
        </div>

        <div className="aotms-footer__bottom">
          <p className="type-caption">
            &copy; {currentYear} AOTMS. All rights reserved. Handcrafted Indian Silk Heritage.
          </p>

          <button
            type="button"
            className="aotms-footer__top-btn"
            onClick={handleBackToTop}
          >
            <span>Back to Top</span>
            <ArrowUp size={14} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <div ref={wordmarkBandRef} className="aotms-footer-wordmark" aria-hidden="true">
          <div className="aotms-footer-wordmark__mask">
            <div ref={wordmarkInnerRef} className="aotms-footer-wordmark__inner">
              <svg
                className="aotms-footer-wordmark__svg"
                viewBox="0 0 1200 250"
                role="presentation"
                focusable="false"
              >
                <defs>
                  <mask id={maskId}>
                    <rect width="1200" height="250" fill="#000000" />
                    <text
                      x="600"
                      y="196"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      stroke="#FFFFFF"
                      strokeWidth="8"
                      paintOrder="stroke fill"
                      className="aotms-footer-wordmark__glyph"
                    >
                      AOTMS
                    </text>
                  </mask>
                  <linearGradient id={sheenId} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#123C34" stopOpacity="0.14" />
                    <stop offset="60%" stopColor="#123C34" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#123C34" stopOpacity="0.28" />
                  </linearGradient>
                </defs>

                <g mask={`url(#${maskId})`}>
                  <rect width="1200" height="250" fill="#123C34" />
                  <g className="aotms-footer-wordmark__images">
                    {WORDMARK_VISUALS.map((asset, index) => (
                      <g
                        key={asset.id}
                        className="aotms-footer-wordmark__slide"
                        style={{ animationDelay: `${index * -4}s` }}
                      >
                        <image
                          href={asset.src}
                          x="-70"
                          y="-35"
                          width="1340"
                          height="320"
                          preserveAspectRatio="xMidYMid slice"
                        />
                      </g>
                    ))}
                  </g>
                  <rect width="1200" height="250" fill={`url(#${sheenId})`} />
                </g>

                <text
                  x="600"
                  y="196"
                  textAnchor="middle"
                  fill="none"
                  stroke="#C5A34A"
                  strokeOpacity="0.16"
                  strokeWidth="0.7"
                  className="aotms-footer-wordmark__glyph"
                >
                  AOTMS
                </text>
              </svg>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
