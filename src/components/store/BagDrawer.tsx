import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Button, PriceTag } from '@/components/ui';
import { formatInr, resolveProductPricing } from '@/config/pricing';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import '@/styles/store-drawers.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Slide-over Royal Ivory Shopping Bag drawer displaying added sarees,
 * quantity controls, item removal, and honest in-boutique selection summary
 * (no fabricated prices, stock, or fake checkout flow).
 */
export function BagDrawer() {
  const {
    activeDrawer,
    closeDrawer,
    bag,
    bagCount,
    updateBagQuantity,
    removeFromBag,
    returnToCollection,
  } = useBoutiqueStore();

  const isOpen = activeDrawer === 'bag';
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const summary = bag.reduce(
    (acc, { product, quantity }) => {
      const resolved = resolveProductPricing(product.id);
      if (resolved.isPriced && resolved.sellingPriceInr !== null) {
        acc.pricedSubtotal += resolved.sellingPriceInr * quantity;
        acc.pricedItemCount += quantity;
      } else {
        acc.unpricedItemCount += quantity;
      }
      return acc;
    },
    { pricedSubtotal: 0, pricedItemCount: 0, unpricedItemCount: 0 },
  );

  const confirmedSubtotalLabel =
    summary.pricedItemCount > 0 ? formatInr(summary.pricedSubtotal) : 'Price on Request';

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
          aria-label="AOTMS Shopping Bag"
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
            className="aotms-store-drawer aotms-store-drawer--bag"
            initial={shouldReduceMotion ? false : { x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { x: 40, opacity: 0 }}
            transition={{ duration: 0.28, ease: SILK_EASE }}
          >
            <div className="aotms-store-drawer__header aotms-store-drawer__header--stacked">
              <div className="aotms-store-drawer__top-bar">
                <motion.button
                  type="button"
                  className="aotms-store-drawer__back-btn"
                  aria-label="Back to The Silk Room collection"
                  onClick={returnToCollection}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.16, ease: SILK_EASE }}
                >
                  <ArrowLeft
                    size={14}
                    strokeWidth={1.75}
                    className="aotms-store-drawer__back-icon"
                    aria-hidden="true"
                  />
                  <span>Back to Collection</span>
                </motion.button>

                <button
                  ref={closeBtnRef}
                  type="button"
                  className="aotms-store-drawer__close"
                  aria-label="Close shopping bag"
                  onClick={closeDrawer}
                >
                  <X size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>

              <div className="aotms-store-drawer__title-group">
                <span className="type-eyebrow">Your Selection</span>
                <h2 className="type-h3">
                  Shopping Bag ({bagCount})
                </h2>
              </div>
            </div>

            <div className="aotms-store-drawer__body">
              {bag.length === 0 ? (
                <div className="aotms-store-empty">
                  <span className="aotms-store-empty__icon" aria-hidden="true">
                    <ShoppingBag size={24} strokeWidth={1.5} />
                  </span>
                  <h3 className="type-h4">Your shopping bag is empty</h3>
                  <p className="type-caption">
                    Explore The Silk Room, Try the Look, or The Bridal Edit to add handcrafted sarees to your bag.
                  </p>
                  <Button
                    variant="gold"
                    size="md"
                    className="aotms-store-drawer__cta"
                    onClick={returnToCollection}
                  >
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                <ul className="aotms-store-list">
                  {bag.map(({ product, quantity }) => {
                    const resolved = resolveProductPricing(product.id);
                    const unitPrice = resolved.sellingPriceInr;

                    return (
                      <li key={product.id} className="aotms-store-item">
                        <a
                          href={product.sectionHref}
                          className="aotms-store-item__media"
                          onClick={closeDrawer}
                        >
                          <img
                            src={product.imageSrc}
                            alt={product.name}
                            className="aotms-store-item__img"
                          />
                        </a>

                        <div className="aotms-store-item__info">
                          <div>
                            <span className="aotms-store-item__collection">
                              {product.collection}
                              {product.archiveCode ? ` — ${product.archiveCode}` : ''}
                            </span>
                            <h3 className="aotms-store-item__name">{product.name}</h3>
                            <div className="aotms-store-item__price-row">
                              <PriceTag productId={product.id} size="sm" />
                              {unitPrice !== null && (
                                <span className="aotms-store-item__line-total">
                                  Line Total: {formatInr(unitPrice * quantity)}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="aotms-store-item__controls">
                            <div
                              className="aotms-qty"
                              role="group"
                              aria-label={`Quantity for ${product.name}`}
                            >
                              <button
                                type="button"
                                className="aotms-qty__btn"
                                aria-label={`Decrease quantity of ${product.name}`}
                                onClick={() => updateBagQuantity(product.id, -1)}
                              >
                                <Minus size={13} strokeWidth={1.7} aria-hidden="true" />
                              </button>
                              <span className="aotms-qty__val">{quantity}</span>
                              <button
                                type="button"
                                className="aotms-qty__btn"
                                aria-label={`Increase quantity of ${product.name}`}
                                onClick={() => updateBagQuantity(product.id, 1)}
                              >
                                <Plus size={13} strokeWidth={1.7} aria-hidden="true" />
                              </button>
                            </div>

                            <button
                              type="button"
                              className="aotms-store-item__remove-btn"
                              aria-label={`Remove ${product.name} from bag`}
                              onClick={() => removeFromBag(product.id)}
                            >
                              <Trash2 size={13} strokeWidth={1.6} aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {bag.length > 0 && (
              <div className="aotms-store-drawer__footer">
                <div className="aotms-store-drawer__summary-row">
                  <span className="type-eyebrow">Selected Pieces</span>
                  <span className="type-h4">
                    {bagCount} {bagCount === 1 ? 'Saree' : 'Sarees'}
                  </span>
                </div>

                <div className="aotms-store-drawer__summary-row">
                  <span className="type-eyebrow">Confirmed Subtotal</span>
                  <span className="type-h4">{confirmedSubtotalLabel}</span>
                </div>

                {summary.unpricedItemCount > 0 && (
                  <div className="aotms-store-drawer__summary-row">
                    <span className="type-eyebrow">Price on Request</span>
                    <span className="type-caption aotms-store-drawer__request-count">
                      {summary.unpricedItemCount}{' '}
                      {summary.unpricedItemCount === 1 ? 'Piece' : 'Pieces'} awaiting confirmation
                    </span>
                  </div>
                )}

                <Button
                  variant="gold"
                  size="md"
                  fullWidth
                  className="aotms-store-drawer__cta"
                  onClick={returnToCollection}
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
