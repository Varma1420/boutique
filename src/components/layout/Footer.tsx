import { ArrowUp } from 'lucide-react';
import { Container } from './Container';
import { GoldDivider } from '@/components/ui/GoldDivider';
import { prefersReducedMotion } from '@/lib/gsap';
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

/**
 * Phase 5 — Premium Luxury Boutique Footer.
 * Bright Royal Ivory backdrop, antique gold dividers, verified section anchors,
 * dynamic copyright year, and zero fabricated contact or social details.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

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
      </Container>
    </footer>
  );
}
