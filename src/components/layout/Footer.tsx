import { useEffect, useState } from 'react';
import { ArrowUp, X } from 'lucide-react';
import { Container } from './Container';
import { FooterVideoWordmark } from './FooterVideoWordmark';
import { useCatalogNavigation } from '@/context/CatalogNavigationContext';
import { prefersReducedMotion } from '@/lib/gsap';
import '@/styles/footer.css';

type PolicyDialogKey = 'privacy' | 'terms' | null;

/**
 * Minimal Luxury Multi-Column Boutique Footer in AOTMS Royal White & Gold.
 * Preserves `#footer` anchor target for Navbar "Visit the Store" without adding clutter.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();
  const [policyDialog, setPolicyDialog] = useState<PolicyDialogKey>(null);
  const { goHome, openExplore, navigateToCollection } = useCatalogNavigation();

  useEffect(() => {
    if (!policyDialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPolicyDialog(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [policyDialog]);

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <footer id="footer" className="aotms-footer" aria-label="AOTMS Boutique Footer">
        <Container size="wide">
          <div className="aotms-footer__grid">
            {/* 1. AOTMS Brand Identity */}
            <div className="aotms-footer__brand-col">
              <button
                type="button"
                className="aotms-footer__brand-btn"
                aria-label="AOTMS Home"
                onClick={goHome}
              >
                <span className="type-brand-mark">AOTMS</span>
              </button>
              <p className="aotms-footer__brand-copy">
                An Indian luxury women&apos;s fashion house celebrating Kanchipuram handloom
                silks, bridal couture, regional artistry, and heirloom ornaments.
              </p>
            </div>

            {/* 2. What's New */}
            <nav className="aotms-footer__col" aria-label="What's New">
              <h2 className="aotms-footer__col-title">What&apos;s New</h2>
              <ul className="aotms-footer__list">
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() => openExplore('south-indian-collection')}
                  >
                    Kanchipuram Silk Edit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() => openExplore('bridal-showcase')}
                  >
                    Bridal Couture Archive
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() => openExplore('north-indian-collection')}
                  >
                    Anarkalis &amp; Royal Suits
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() => openExplore('ethnic-contemporary')}
                  >
                    Contemporary Drapes
                  </button>
                </li>
              </ul>
            </nav>

            {/* 3. Women's Collections */}
            <nav className="aotms-footer__col" aria-label="Women's Collections">
              <h2 className="aotms-footer__col-title">Women&apos;s Collections</h2>
              <ul className="aotms-footer__list">
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() =>
                      navigateToCollection({ sectionId: 'south-indian-collection' })
                    }
                  >
                    South Indian Sarees
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() =>
                      navigateToCollection({ sectionId: 'north-indian-collection' })
                    }
                  >
                    North Indian Couture
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() => navigateToCollection({ sectionId: 'lehenga-collection' })}
                  >
                    Designer Lehengas
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() =>
                      navigateToCollection({ sectionId: 'jewellery-accessories' })
                    }
                  >
                    Jewellery &amp; Accessories
                  </button>
                </li>
              </ul>
            </nav>

            {/* 4. About AOTMS, Customer Care & Contact */}
            <div className="aotms-footer__col">
              <h2 className="aotms-footer__col-title">The House &amp; Care</h2>
              <ul className="aotms-footer__list">
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() => navigateToCollection({ sectionId: 'muse-film' })}
                  >
                    About AOTMS
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() => openExplore('atelier')}
                  >
                    Heritage Silk Atelier
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="aotms-footer__link-btn"
                    onClick={() => setPolicyDialog('privacy')}
                  >
                    Customer Care
                  </button>
                </li>
                <li>
                  <p className="aotms-footer__contact-note">
                    Private Atelier Inquiries &amp; Showroom Contact: Available by scheduled
                    boutique consultation.
                  </p>
                </li>
              </ul>
            </div>

            {/* 5. Social Media */}
            <div className="aotms-footer__col">
              <h2 className="aotms-footer__col-title">Follow AOTMS</h2>
              <ul className="aotms-footer__list">
                <li>
                  <a
                    href="#collections"
                    className="aotms-footer__link"
                    onClick={(event) => {
                      event.preventDefault();
                      navigateToCollection({ sectionId: 'muse-reels' });
                    }}
                  >
                    Instagram Lookbook
                  </a>
                </li>
                <li>
                  <a
                    href="#collections"
                    className="aotms-footer__link"
                    onClick={(event) => {
                      event.preventDefault();
                      openExplore('overview');
                    }}
                  >
                    Editorial Journal
                  </a>
                </li>
                <li>
                  <a
                    href="#muse-film"
                    className="aotms-footer__link"
                    onClick={(event) => {
                      event.preventDefault();
                      navigateToCollection({ sectionId: 'muse-film' });
                    }}
                  >
                    YouTube House Film
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="aotms-footer__bottom">
            <p className="aotms-footer__copyright">
              &copy; {currentYear} AOTMS. All rights reserved. Exclusively Indian Women&apos;s
              Couture.
            </p>

            <div className="aotms-footer__legal">
              <button
                type="button"
                className="aotms-footer__legal-btn"
                onClick={() => setPolicyDialog('privacy')}
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                className="aotms-footer__legal-btn"
                onClick={() => setPolicyDialog('terms')}
              >
                Terms &amp; Conditions
              </button>
              <button
                type="button"
                className="aotms-footer__top-btn"
                onClick={handleBackToTop}
              >
                <span>Top</span>
                <ArrowUp size={13} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>
          </div>
        </Container>
        <FooterVideoWordmark />
      </footer>

      {policyDialog && (
        <div
          className="aotms-policy-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aotms-policy-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setPolicyDialog(null);
            }
          }}
        >
          <div className="aotms-policy-modal">
            <div className="aotms-policy-modal__header">
              <h2 id="aotms-policy-title" className="aotms-policy-modal__title">
                {policyDialog === 'privacy'
                  ? 'AOTMS Privacy & Customer Care'
                  : 'Terms & Conditions'}
              </h2>
              <button
                type="button"
                className="aotms-policy-modal__close"
                aria-label="Close dialog"
                onClick={() => setPolicyDialog(null)}
              >
                <X size={18} strokeWidth={1.6} />
              </button>
            </div>
            <div className="aotms-policy-modal__body">
              {policyDialog === 'privacy' ? (
                <p>
                  AOTMS respects your privacy across all browsing, wishlist curation, and
                  private consultation requests. Wishlist and bag selections remain private to
                  your session, and verified pricing or made-to-order couture assistance is
                  provided directly through AOTMS Client Care.
                </p>
              ) : (
                <p>
                  All handloom sarees, bridal lehengas, and heirloom jewellery curated by AOTMS
                  are crafted in limited artisanal runs. Custom bridal orders and availability
                  are confirmed upon consultation with our boutique specialists.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
