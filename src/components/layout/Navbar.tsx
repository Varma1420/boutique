import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { Container } from './Container';
import { Button } from '@/components/ui/Button';
import { GoldDivider } from '@/components/ui/GoldDivider';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';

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

const DARK_SECTION_IDS = ['pick-a-silk', 'muse-film', 'bridal', 'footer'] as const;

/**
 * Integrated full-width Royal Ivory / Deep Emerald translucent glass header.
 * Blends gently into light ivory/sand sections and adapts to emerald glass over rich dark sections,
 * staying strictly above the curtain layer (z-index: 120).
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [activeId, setActiveId] = useState<string>('hero');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { wishlistCount, bagCount, activeDrawer, openWishlist, openBag } = useBoutiqueStore();
  const shouldReduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const syncHeaderState = () => {
      const nextSection = document.getElementById('six-moods');
      if (nextSection) {
        setScrolled(nextSection.getBoundingClientRect().top <= 90);
      } else {
        setScrolled(window.scrollY > window.innerHeight * 0.85);
      }

      const isOnDarkSection = DARK_SECTION_IDS.some((id) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.top <= 48 && rect.bottom >= 24;
      });
      setOverDark(isOnDarkSection);
    };

    syncHeaderState();
    window.addEventListener('scroll', syncHeaderState, { passive: true });
    window.addEventListener('resize', syncHeaderState, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncHeaderState);
      window.removeEventListener('resize', syncHeaderState);
    };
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
        className={[
          'aotms-navbar',
          scrolled ? 'aotms-navbar--scrolled' : '',
          overDark ? 'aotms-navbar--dark' : '',
        ]
          .filter(Boolean)
          .join(' ')}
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
                aria-label={`Wishlist (${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'})`}
                aria-expanded={activeDrawer === 'wishlist'}
                title="Wishlist"
                onClick={openWishlist}
              >
                <Heart
                  size={18}
                  strokeWidth={1.6}
                  fill={wishlistCount > 0 ? (overDark ? '#D9BF78' : '#C5A34A') : 'none'}
                  color={wishlistCount > 0 ? (overDark ? '#FFFCF5' : '#7A5C30') : 'currentColor'}
                  aria-hidden="true"
                />
                {wishlistCount > 0 && (
                  <span className="aotms-navbar__badge" aria-hidden="true">
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                className="aotms-navbar__icon-btn"
                aria-label={`Shopping bag (${bagCount} ${bagCount === 1 ? 'item' : 'items'})`}
                aria-expanded={activeDrawer === 'bag'}
                title="Shopping bag"
                onClick={openBag}
              >
                <ShoppingBag size={18} strokeWidth={1.6} aria-hidden="true" />
                {bagCount > 0 && (
                  <span className="aotms-navbar__badge" aria-hidden="true">
                    {bagCount > 99 ? '99+' : bagCount}
                  </span>
                )}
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
