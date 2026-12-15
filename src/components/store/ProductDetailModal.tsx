import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { GoldDivider, PriceTag } from '@/components/ui';
import { resolveProductPricing } from '@/config/pricing';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import '@/styles/pricing.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export interface AtelierCardVisual {
  readonly toneLabel: string;
  readonly bgGradient: string;
  readonly accentHex: string;
  readonly crestTitle: string;
  readonly craftLine: string;
}

export interface ProductDetailModalItem {
  readonly id: string;
  readonly name: string;
  readonly collection: string;
  readonly imageSrc: string;
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly aspectRatio: '3/2' | '2/3';
  readonly atelierCard?: AtelierCardVisual;
  readonly colourTone?: string;
  readonly detailNote?: string;
  readonly sectionHref: string;
}

export interface ProductDetailModalProps {
  item: ProductDetailModalItem | null;
  onClose: () => void;
}

/**
 * Reusable on-page Luxury Product Detail dialog for Pick a Silk,
 * Try the Look, and Bridal Collection with uncropped photography, verified INR
 * pricing (or "Price on Request"), quantity selector, Bag & Wishlist controls.
 */
export function ProductDetailModal({ item, onClose }: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const addedTimerRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { isWishlisted, toggleWishlist, addToBag, getBagQuantity } = useBoutiqueStore();

  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
  }, [item?.id]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!item) return;

    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  const wishlisted = item ? isWishlisted(item.id) : false;
  const bagQty = item ? getBagQuantity(item.id) : 0;
  const resolvedPricing = item ? resolveProductPricing(item.id) : null;

  const toStoreProduct = (current: ProductDetailModalItem) => ({
    id: current.id,
    name: current.name,
    collection: current.collection,
    imageSrc: current.imageSrc,
    sectionHref: current.sectionHref,
    priceInr: resolveProductPricing(current.id).sellingPriceInr,
  });

  const handleAddToBag = () => {
    if (!item) return;
    addToBag(toStoreProduct(item), quantity);
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="aotms-prod-modal__backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aotms-product-detail-title"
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
            className="aotms-prod-modal__dialog"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.34, ease: SILK_EASE }}
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="aotms-prod-modal__close"
              aria-label={`Close ${item.name} details`}
              onClick={onClose}
            >
              <X size={18} strokeWidth={1.6} aria-hidden="true" />
            </button>

            <div className="aotms-prod-modal__layout">
              <div
                className={[
                  'aotms-prod-modal__media',
                  item.aspectRatio === '3/2'
                    ? 'aotms-prod-modal__media--3-2'
                    : 'aotms-prod-modal__media--2-3',
                ].join(' ')}
              >
                {item.atelierCard ? (
                  <div
                    className="aotms-prod-modal__plaque"
                    style={{
                      background: item.atelierCard.bgGradient,
                      color: item.atelierCard.accentHex,
                    }}
                  >
                    <span className="aotms-prod-modal__plaque-eyebrow">AOTMS Atelier Vault</span>
                    <span className="aotms-prod-modal__plaque-ornament" aria-hidden="true">
                      &#10022;
                    </span>
                    <strong className="aotms-prod-modal__plaque-title">
                      {item.atelierCard.crestTitle}
                    </strong>
                    <span className="aotms-prod-modal__plaque-tone">
                      {item.atelierCard.toneLabel}
                    </span>
                    <p className="aotms-prod-modal__plaque-craft">{item.atelierCard.craftLine}</p>
                  </div>
                ) : (
                  <img
                    src={item.imageSrc}
                    alt={item.name}
                    width={item.imageWidth}
                    height={item.imageHeight}
                    className="aotms-prod-modal__img"
                  />
                )}
              </div>

              <div className="aotms-prod-modal__info">
                <span className="type-eyebrow">{item.collection}</span>
                <h3 id="aotms-product-detail-title" className="aotms-prod-modal__title">
                  {item.name}
                </h3>

                <PriceTag productId={item.id} size="lg" />

                <div className="aotms-prod-modal__divider">
                  <GoldDivider variant="ornament" align="left" />
                </div>

                {item.detailNote && <p className="aotms-prod-modal__note">{item.detailNote}</p>}

                <dl className="aotms-prod-modal__specs">
                  <div className="aotms-prod-modal__spec-row">
                    <dt className="aotms-prod-modal__spec-label">Collection</dt>
                    <dd className="aotms-prod-modal__spec-val">{item.collection}</dd>
                  </div>
                  {item.colourTone && (
                    <div className="aotms-prod-modal__spec-row">
                      <dt className="aotms-prod-modal__spec-label">Colour Palette</dt>
                      <dd className="aotms-prod-modal__spec-val">{item.colourTone}</dd>
                    </div>
                  )}
                  {resolvedPricing?.availabilityLabel && (
                    <div className="aotms-prod-modal__spec-row">
                      <dt className="aotms-prod-modal__spec-label">Availability</dt>
                      <dd className="aotms-prod-modal__spec-val">
                        {resolvedPricing.availabilityLabel}
                      </dd>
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

                <div className="aotms-prod-modal__actions">
                  <button
                    type="button"
                    className={[
                      'aotms-prod-modal__bag-btn',
                      justAdded ? 'aotms-prod-modal__bag-btn--added' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={handleAddToBag}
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
                    aria-pressed={wishlisted}
                    className={[
                      'aotms-prod-modal__wish-btn',
                      wishlisted ? 'aotms-prod-modal__wish-btn--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => toggleWishlist(toStoreProduct(item))}
                  >
                    <Heart
                      size={15}
                      strokeWidth={1.6}
                      fill={wishlisted ? '#C7A34A' : 'none'}
                      color={wishlisted ? '#7D5D2C' : 'currentColor'}
                      aria-hidden="true"
                    />
                    <span>{wishlisted ? 'Wishlisted' : 'Save to Wishlist'}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
