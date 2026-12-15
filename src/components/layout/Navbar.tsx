import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronRight, Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { Container } from './Container';
import { MegaMenu } from './MegaMenu';
import { Button } from '@/components/ui/Button';
import { GoldDivider } from '@/components/ui/GoldDivider';
import { MEGA_MENU_NAV, type NavCategoryConfig } from '@/config/womenCatalog';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import { useCatalogNavigation } from '@/context/CatalogNavigationContext';

const DARK_SECTION_IDS = ['pick-a-silk', 'muse-film', 'bridal', 'footer'] as const;

/**
 * Integrated full-width Royal Ivory / Deep Emerald translucent glass header.
 * Hosts the 8-category women's fashion navigation with editorial hover/click Mega Menus,
 * responsive mobile category accordions, and live Wishlist & Shopping Bag controls.
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [activeMegaId, setActiveMegaId] = useState<string | null>(null);
  const [activeGroupId, setActiveGroupId] = useState<string>('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>('sarees');
  const { wishlistCount, bagCount, activeDrawer, openWishlist, openBag } = useBoutiqueStore();
  const { isNavbarVisible, navigateToCollection } = useCatalogNavigation();
  const shouldReduceMotion = useReducedMotion();

  const headerRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const activeCategory: NavCategoryConfig | null =
    MEGA_MENU_NAV.find((item) => item.id === activeMegaId && item.groups?.length) ?? null;

  const cancelCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeMegaMenu = useCallback(() => {
    cancelCloseTimer();
    setActiveMegaId(null);
  }, [cancelCloseTimer]);

  const scheduleCloseMegaMenu = useCallback(() => {
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMegaId(null);
      closeTimerRef.current = null;
    }, 140);
  }, [cancelCloseTimer]);

  const openMegaCategory = useCallback(
    (item: NavCategoryConfig) => {
      cancelCloseTimer();
      if (!item.groups || item.groups.length === 0) {
        setActiveMegaId(null);
        return;
      }
      setActiveMegaId(item.id);
      setActiveGroupId(item.groups[0].id);
    },
    [cancelCloseTimer],
  );

  useEffect(() => {
    return () => cancelCloseTimer();
  }, [cancelCloseTimer]);

  useEffect(() => {
    const syncHeaderState = () => {
      const nextSection = document.getElementById('shop-by-category') ?? document.getElementById('six-moods');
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
    if (!isNavbarVisible) {
      closeMegaMenu();
      setDrawerOpen(false);
    }
  }, [closeMegaMenu, isNavbarVisible]);

  useEffect(() => {
    if (!activeMegaId) return;

    const handlePointerDownOutside = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        closeMegaMenu();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMegaMenu();
      }
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [activeMegaId, closeMegaMenu]);

  useEffect(() => {
    if (!drawerOpen) return;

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
        ref={headerRef}
        aria-hidden={!isNavbarVisible || undefined}
        className={[
          'aotms-navbar',
          !isNavbarVisible ? 'aotms-navbar--hidden' : '',
          scrolled ? 'aotms-navbar--scrolled' : '',
          overDark && !activeCategory ? 'aotms-navbar--dark' : '',
          activeCategory ? 'aotms-navbar--mega-open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        initial={false}
        animate={isNavbarVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: -80 }}
        transition={
          shouldReduceMotion ? { duration: 0.12 } : { duration: 0.48, ease: [0.22, 1, 0.36, 1] }
        }
        onMouseLeave={scheduleCloseMegaMenu}
      >
        <Container size="wide">
          <div className="aotms-navbar__inner">
            <a
              href="#hero"
              className="aotms-navbar__brand"
              aria-label="AOTMS Luxury Silk Sarees Home"
              onClick={closeMegaMenu}
            >
              <span className="type-brand-mark">AOTMS</span>
            </a>

            <nav className="aotms-navbar__links" aria-label="Women's Fashion Navigation">
              {MEGA_MENU_NAV.map((item) => {
                const hasMenu = Boolean(item.groups?.length);
                const isOpen = activeMegaId === item.id;

                if (!hasMenu) {
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      className="aotms-navbar__link"
                      onMouseEnter={closeMegaMenu}
                      onClick={closeMegaMenu}
                    >
                      {item.label}
                    </a>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    className={[
                      'aotms-navbar__link aotms-navbar__link-btn',
                      isOpen ? 'aotms-navbar__link--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onMouseEnter={() => openMegaCategory(item)}
                    onFocus={() => openMegaCategory(item)}
                    onClick={() => {
                      if (isOpen) {
                        closeMegaMenu();
                        if (item.target) navigateToCollection(item.target);
                      } else {
                        openMegaCategory(item);
                      }
                    }}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      size={11}
                      strokeWidth={1.7}
                      className="aotms-navbar__chevron"
                      aria-hidden="true"
                    />
                  </button>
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
                onClick={() => {
                  closeMegaMenu();
                  openWishlist();
                }}
              >
                <Heart
                  size={18}
                  strokeWidth={1.6}
                  fill={wishlistCount > 0 ? (overDark && !activeCategory ? '#D9BF78' : '#C5A34A') : 'none'}
                  color={wishlistCount > 0 ? (overDark && !activeCategory ? '#FFFCF5' : '#7A5C30') : 'currentColor'}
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
                onClick={() => {
                  closeMegaMenu();
                  openBag();
                }}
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
                aria-label="Visit the Store"
                className="aotms-navbar__store-cta"
                onClick={closeMegaMenu}
              >
                <span className="aotms-navbar__store-label--full">Visit the Store</span>
                <span className="aotms-navbar__store-label--short" aria-hidden="true">
                  Store
                </span>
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

        <MegaMenu
          category={activeCategory}
          activeGroupId={activeGroupId}
          onSelectGroup={setActiveGroupId}
          onClose={closeMegaMenu}
          onMouseEnter={cancelCloseTimer}
          onMouseLeave={scheduleCloseMegaMenu}
        />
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

            <nav className="aotms-drawer__nav" aria-label="Mobile Women's Navigation">
              {MEGA_MENU_NAV.map((item) => {
                if (!item.groups?.length) {
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      className="aotms-drawer__link"
                      onClick={() => setDrawerOpen(false)}
                    >
                      <span>{item.label}</span>
                      <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  );
                }

                const isExpanded = expandedMobileId === item.id;
                return (
                  <div key={item.id} className="aotms-drawer__accordion">
                    <button
                      type="button"
                      className="aotms-drawer__acc-trigger"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedMobileId((prev) => (prev === item.id ? null : item.id))
                      }
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={16}
                        strokeWidth={1.5}
                        style={{
                          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                        }}
                        aria-hidden="true"
                      />
                    </button>

                    {isExpanded && (
                      <div className="aotms-drawer__acc-panel">
                        {item.groups.map((group) => (
                          <div key={group.id}>
                            <div className="aotms-drawer__sub-title">{group.title}</div>
                            <div className="aotms-drawer__sub-list">
                              {group.cards.map((card) => (
                                <button
                                  key={card.id}
                                  type="button"
                                  className="aotms-drawer__sub-chip"
                                  onClick={() => {
                                    setDrawerOpen(false);
                                    navigateToCollection(card.target);
                                  }}
                                >
                                  {card.title}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <GoldDivider variant="line" align="center" />

            <Button
              variant="gold"
              size="md"
              href="#footer"
              fullWidth
              className="aotms-drawer__store-cta"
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
