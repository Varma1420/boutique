import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { Container } from './Container';
import { Button } from '@/components/ui/Button';
import { GoldDivider } from '@/components/ui/GoldDivider';

interface NavLinkItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

const HERO_NAV_LINKS: readonly NavLinkItem[] = [
  { id: 'hero', label: 'Home', href: '#hero' },
  { id: 'six-moods', label: 'Collections', href: '#six-moods' },
  { id: 'the-rack', label: 'The Rack', href: '#the-rack' },
  { id: 'bridal', label: 'Bridal', href: '#bridal' },
  { id: 'muse-film', label: 'Our Story', href: '#muse-film' },
];

/**
 * Integrated full-width Royal Ivory translucent glass header.
 * Blends gently into the Hero curtain & showroom at top, adapts on scroll,
 * stays strictly above the curtain layer (z-index: 120), and highlights the active section.
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('hero');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const nextSection = document.getElementById('six-moods');
      if (nextSection) {
        setScrolled(nextSection.getBoundingClientRect().top <= 90);
      } else {
        setScrolled(window.scrollY > window.innerHeight * 0.85);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = HERO_NAV_LINKS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!drawerOpen) {
      return;
    }

    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const closeDrawer = () => {
    setDrawerOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <>
      <motion.header
        className={['aotms-navbar', scrolled ? 'aotms-navbar--scrolled' : ''].filter(Boolean).join(' ')}
        initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <Container size="wide">
          <div className="aotms-navbar__inner">
            <a href="#hero" className="aotms-navbar__brand" aria-label="AOTMS Luxury Silk Sarees Home">
              <span className="type-brand-mark">AOTMS</span>
            </a>

            <nav className="aotms-navbar__links" aria-label="Primary Showroom Navigation">
              {HERO_NAV_LINKS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    className={[
                      'aotms-navbar__link',
                      isActive ? 'aotms-navbar__link--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="aotms-navbar__actions">
              <button
                type="button"
                className="aotms-navbar__icon-btn"
                aria-label="Wishlist"
                title="Wishlist"
              >
                <Heart size={17} strokeWidth={1.6} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="aotms-navbar__icon-btn"
                aria-label="Shopping bag"
                title="Shopping bag"
              >
                <ShoppingBag size={17} strokeWidth={1.6} aria-hidden="true" />
              </button>

              <Button
                variant="gold"
                size="sm"
                href="#footer"
                className="aotms-navbar__store-cta"
              >
                Visit the Store
              </Button>

              <button
                ref={menuButtonRef}
                type="button"
                className="aotms-navbar__menu-btn"
                aria-label="Open showroom navigation menu"
                aria-expanded={drawerOpen}
                aria-controls="aotms-mobile-drawer"
                onClick={() => setDrawerOpen(true)}
              >
                <Menu size={20} strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </Container>
      </motion.header>

      {drawerOpen && (
        <div
          className="aotms-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Showroom navigation"
          id="aotms-mobile-drawer"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeDrawer();
            }
          }}
        >
          <motion.div
            className="aotms-drawer"
            initial={shouldReduceMotion ? false : { x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="aotms-drawer__header">
              <span className="type-brand-mark">AOTMS</span>
              <button
                ref={closeButtonRef}
                type="button"
                className="aotms-navbar__menu-btn"
                aria-label="Close showroom navigation menu"
                onClick={closeDrawer}
              >
                <X size={20} strokeWidth={1.6} />
              </button>
            </div>

            <nav className="aotms-drawer__nav" aria-label="Mobile Showroom Navigation">
              {HERO_NAV_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  className="aotms-drawer__link"
                  onClick={() => setDrawerOpen(false)}
                >
                  <span>{item.label}</span>
                  <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </a>
              ))}
            </nav>

            <GoldDivider variant="line" align="center" />

            <Button
              variant="gold"
              size="md"
              href="#footer"
              fullWidth
              onClick={() => setDrawerOpen(false)}
            >
              Visit the Store
            </Button>
          </motion.div>
        </div>
      )}
    </>
  );
}
