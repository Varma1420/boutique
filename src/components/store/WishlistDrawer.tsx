import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { Button, PriceTag } from '@/components/ui';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import '@/styles/store-drawers.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Slide-over Royal Ivory Wishlist drawer displaying saved sarees,
 * move-to-bag controls, remove actions, and an empty-state callout.
 */
export function WishlistDrawer() {
  const {
    activeDrawer,
    closeDrawer,
    wishlist,
    wishlistCount,
    removeFromWishlist,
    moveWishlistToBag,
  } = useBoutiqueStore();

  const isOpen = activeDrawer === 'wishlist';
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="aotms-store-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="AOTMS Wishlist"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22, ease: SILK_EASE }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeDrawer();
            }
          }}
        >
          <motion.aside
            className="aotms-store-drawer"
            initial={shouldReduceMotion ? false : { x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { x: 40, opacity: 0 }}
            transition={{ duration: 0.28, ease: SILK_EASE }}
          >
            <div className="aotms-store-drawer__header">
              <div className="aotms-store-drawer__title-group">
                <span className="type-eyebrow">Saved Collection</span>
                <h2 className="type-h3">
                  Wishlist ({wishlistCount})
                </h2>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                className="aotms-store-drawer__close"
                aria-label="Close wishlist"
                onClick={closeDrawer}
              >
                <X size={18} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            <div className="aotms-store-drawer__body">
              {wishlist.length === 0 ? (
                <div className="aotms-store-empty">
                  <span className="aotms-store-empty__icon" aria-hidden="true">
                    <Heart size={24} strokeWidth={1.5} />
                  </span>
                  <h3 className="type-h4">Your wishlist is empty</h3>
                  <p className="type-caption">
                    Save silk drapes from The Rack, Try the Look, or The Bridal Edit to revisit your favourites anytime.
                  </p>
                  <Button
                    variant="gold"
                    size="md"
                    className="aotms-store-drawer__cta"
                    onClick={closeDrawer}
                  >
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                <ul className="aotms-store-list">
                  {wishlist.map((item) => (
                    <li key={item.id} className="aotms-store-item">
                      <a
                        href={item.sectionHref}
                        className="aotms-store-item__media"
                        onClick={closeDrawer}
                      >
                        <img
                          src={item.imageSrc}
                          alt={item.name}
                          className="aotms-store-item__img"
                        />
                      </a>

                      <div className="aotms-store-item__info">
                        <div>
                          <span className="aotms-store-item__collection">
                            {item.collection}
                            {item.archiveCode ? ` — ${item.archiveCode}` : ''}
                          </span>
                          <h3 className="aotms-store-item__name">{item.name}</h3>
                          <div className="aotms-store-item__price-row">
                            <PriceTag productId={item.id} size="sm" />
                          </div>
                        </div>

                        <div className="aotms-store-item__controls">
                          <button
                            type="button"
                            className="aotms-store-item__text-btn"
                            onClick={() => moveWishlistToBag(item)}
                          >
                            <ShoppingBag size={13} strokeWidth={1.6} aria-hidden="true" />
                            <span>Add to Bag</span>
                          </button>

                          <button
                            type="button"
                            className="aotms-store-item__remove-btn"
                            aria-label={`Remove ${item.name} from wishlist`}
                            onClick={() => removeFromWishlist(item.id)}
                          >
                            <Trash2 size={13} strokeWidth={1.6} aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {wishlist.length > 0 && (
              <div className="aotms-store-drawer__footer">
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  className="aotms-store-drawer__cta"
                  onClick={closeDrawer}
                >
                  Continue Shopping
                </Button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
