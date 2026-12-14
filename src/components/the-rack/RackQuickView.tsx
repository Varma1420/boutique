import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Check, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { GoldDivider, PriceTag } from '@/components/ui';
import { resolveProductPricing } from '@/config/pricing';
import type { RackSareeItem } from './rackData';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export interface RackQuickViewProps {
  item: RackSareeItem | null;
  onClose: () => void;
  onAddToBag: (item: RackSareeItem, sourceEl: HTMLElement | null, quantity?: number) => void;
  onToggleWishlist: (item: RackSareeItem) => void;
  onInspectDetail: (id: string) => void;
  isWishlisted: boolean;
  bagQty: number;
  justAdded: boolean;
}

/**
 * Premium on-page Quick View overlay for The Rack.
 * Presents enlarged uncropped saree photography, verified archival metadata
 * (without fabricated prices or unsupported sizes), and live Bag / Wishlist controls.
 */
export function RackQuickView({
  item,
  onClose,
  onAddToBag,
  onToggleWishlist,
  onInspectDetail,
  isWishlisted,
  bagQty,
  justAdded,
}: RackQuickViewProps) {
  const [quantity, setQuantity] = useState(1);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const availabilityLabel = item ? resolveProductPricing(item.id).availabilityLabel : null;

  useEffect(() => {
    setQuantity(1);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;

    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="aotms-rack-qv__backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rack-quickview-title"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.24, ease: SILK_EASE }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            className="aotms-rack-qv__dialog"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.34, ease: SILK_EASE }}
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="aotms-rack-qv__close"
              aria-label="Close saree quick view"
              onClick={onClose}
            >
              <X size={18} strokeWidth={1.6} aria-hidden="true" />
            </button>

            <div className="aotms-rack-qv__layout">
              <div ref={mediaRef} className="aotms-rack-qv__media">
                <img
                  src={item.primaryImage.src}
                  alt={`${item.name} — showroom saree view`}
                  width={item.primaryImage.width}
                  height={item.primaryImage.height}
                  className="aotms-rack-qv__img"
                />
              </div>

              <div className="aotms-rack-qv__info">
                <span className="type-eyebrow">The Silk Room</span>
                <h3 id="rack-quickview-title" className="aotms-rack-qv__title">
                  {item.name}
                </h3>

                <PriceTag productId={item.id} size="lg" />

                <div className="aotms-rack-qv__divider">
                  <GoldDivider variant="ornament" align="left" />
                </div>

                <dl className="aotms-rack-qv__specs">
                  <div className="aotms-rack-qv__spec-row">
                    <dt className="aotms-rack-qv__spec-label">Collection</dt>
                    <dd className="aotms-rack-qv__spec-val">The Silk Room</dd>
                  </div>
                  <div className="aotms-rack-qv__spec-row">
                    <dt className="aotms-rack-qv__spec-label">Colour Tone</dt>
                    <dd className="aotms-rack-qv__spec-val">{item.colourTone}</dd>
                  </div>
                  <div className="aotms-rack-qv__spec-row">
                    <dt className="aotms-rack-qv__spec-label">Imagery</dt>
                    <dd className="aotms-rack-qv__spec-val">
                      {item.gallery[0]?.label ?? 'Showroom Drape View'}
                    </dd>
                  </div>
                  {availabilityLabel && (
                    <div className="aotms-rack-qv__spec-row">
                      <dt className="aotms-rack-qv__spec-label">Availability</dt>
                      <dd className="aotms-rack-qv__spec-val">{availabilityLabel}</dd>
                    </div>
                  )}
                </dl>

                <div className="aotms-qty-row">
                  <span className="aotms-qty-row__label">Quantity</span>
                  <div
                    className="aotms-qty-picker"
                    role="group"
                    aria-label={`Select quantity for ${item.name}`}
                  >
                    <button
                      type="button"
                      className="aotms-qty-picker__btn"
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    >
                      <Minus size={14} strokeWidth={1.7} aria-hidden="true" />
                    </button>
                    <span className="aotms-qty-picker__val">{quantity}</span>
                    <button
                      type="button"
                      className="aotms-qty-picker__btn"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((prev) => prev + 1)}
                    >
                      <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="aotms-rack-qv__actions">
                  <button
                    type="button"
                    className={[
                      'aotms-rack__bag-btn aotms-rack-qv__bag-btn',
                      justAdded ? 'aotms-rack__bag-btn--added' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => onAddToBag(item, mediaRef.current, quantity)}
                  >
                    {justAdded ? (
                      <Check size={15} strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                      <ShoppingBag size={15} strokeWidth={1.6} aria-hidden="true" />
                    )}
                    <span>
                      {justAdded
                        ? 'Added to Bag'
                        : bagQty > 0
                          ? `Add ${quantity} (${bagQty} in Bag)`
                          : 'Add to Bag'}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={isWishlisted}
                    className={[
                      'aotms-rack-qv__wish-btn',
                      isWishlisted ? 'aotms-rack-qv__wish-btn--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => onToggleWishlist(item)}
                  >
                    <Heart
                      size={15}
                      strokeWidth={1.6}
                      fill={isWishlisted ? '#C7A34A' : 'none'}
                      color={isWishlisted ? '#7D5D2C' : 'currentColor'}
                      aria-hidden="true"
                    />
                    <span>{isWishlisted ? 'Wishlisted' : 'Save to Wishlist'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="aotms-rack-qv__detail-link"
                  onClick={() => {
                    onClose();
                    onInspectDetail(item.id);
                  }}
                >
                  <span>Inspect Full Detail</span>
                  <ArrowDownRight size={15} strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
