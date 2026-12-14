import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Heart, Minus, Plus, ShoppingBag, ZoomIn, ZoomOut } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Button, GoldDivider, PriceTag } from '@/components/ui';
import type { RackSareeItem } from '@/components/the-rack';
import { resolveProductPricing } from '@/config/pricing';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import '@/styles/rack-detail.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export interface RackDetailSectionProps {
  items: readonly RackSareeItem[];
  selectedItem: RackSareeItem;
  onSelect: (id: string) => void;
  onBackToRack: () => void;
}

/**
 * Phase 3 — Section 3: Rack Detail.
 * Connected showroom detail view synchronized with The Rack selection.
 * Presents verified imagery and neutral archival labels without fabricated
 * prices, fabric specifications, or stock assertions.
 */
export function RackDetailSection({
  items,
  selectedItem,
  onSelect,
  onBackToRack,
}: RackDetailSectionProps) {
  const [activeViewIndex, setActiveViewIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const sectionRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { isWishlisted, toggleWishlist, addToBag, getBagQuantity } = useBoutiqueStore();

  const resolvedPricing = resolveProductPricing(selectedItem.id);
  const detailProduct = {
    id: selectedItem.id,
    name: selectedItem.name,
    collection: 'The Silk Room',
    imageSrc: selectedItem.primaryImage.src,
    archiveCode: selectedItem.archiveCode,
    sectionHref: '#rack-detail',
    priceInr: resolvedPricing.sellingPriceInr,
  };
  const wishlisted = isWishlisted(selectedItem.id);
  const bagQty = getBagQuantity(selectedItem.id);

  useEffect(() => {
    setActiveViewIndex(0);
    setIsZoomed(false);
    setQuantity(1);
  }, [selectedItem.id]);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>(
        '.aotms-detail__media-col, .aotms-detail__info-col',
        sectionRef.current,
      );
      if (targets.length === 0) return;

      gsap.fromTo(
        targets,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        },
      );
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const currentView = selectedItem.gallery[activeViewIndex] ?? selectedItem.gallery[0];
  const hasMultipleViews = selectedItem.gallery.length > 1;

  return (
    <Section
      id="rack-detail"
      surface="white"
      spacing="compact"
      className="aotms-detail"
      aria-labelledby="rack-detail-heading"
    >
      <Container size="default">
        <div ref={sectionRef} className="aotms-detail__layout">
          {/* Left Column: Main Saree Portrait & Optional Gallery Thumbnails */}
          <div className="aotms-detail__media-col">
            <div className="aotms-detail__frame">
              <div
                className={[
                  'aotms-detail__viewport',
                  isZoomed ? 'aotms-detail__viewport--zoomed' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${selectedItem.id}-${currentView.id}`}
                    className="aotms-detail__motion"
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.025 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.42, ease: SILK_EASE }}
                  >
                    <img
                      src={currentView.image.src}
                      alt={`${selectedItem.name} — ${currentView.label}`}
                      width={currentView.image.width}
                      height={currentView.image.height}
                      decoding="async"
                      className="aotms-detail__img"
                    />
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  className="aotms-detail__zoom-btn"
                  aria-pressed={isZoomed}
                  onClick={() => setIsZoomed((prev) => !prev)}
                >
                  {isZoomed ? (
                    <>
                      <ZoomOut size={15} strokeWidth={1.6} aria-hidden="true" />
                      <span>Reset View</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn size={15} strokeWidth={1.6} aria-hidden="true" />
                      <span>Inspect Weave</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {hasMultipleViews && (
              <div className="aotms-detail__thumbs" role="group" aria-label="Saree gallery views">
                {selectedItem.gallery.map((view, idx) => {
                  const isViewActive = idx === activeViewIndex;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      aria-pressed={isViewActive}
                      onClick={() => setActiveViewIndex(idx)}
                      className={[
                        'aotms-detail__thumb-btn',
                        isViewActive ? 'aotms-detail__thumb-btn--active' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <img
                        src={view.image.src}
                        alt={view.label}
                        width={view.image.width}
                        height={view.image.height}
                        className="aotms-detail__thumb-img"
                      />
                      <span className="type-micro">{view.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Synchronized Archival Details & Back-to-Rack Action */}
          <div className="aotms-detail__info-col">
            <button
              type="button"
              className="aotms-detail__back-btn"
              onClick={onBackToRack}
            >
              <ArrowUp size={14} strokeWidth={1.7} aria-hidden="true" />
              <span>Back to The Rack</span>
            </button>

            <div className="aotms-detail__heading-block" aria-live="polite">
              <span className="type-eyebrow">The Silk Room</span>
              <AnimatePresence mode="wait">
                <motion.h2
                  key={selectedItem.id}
                  id="rack-detail-heading"
                  className="type-h1"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: SILK_EASE }}
                >
                  {selectedItem.name}
                </motion.h2>
              </AnimatePresence>
              <PriceTag
                productId={selectedItem.id}
                size="lg"
                className="aotms-detail__price"
              />
            </div>

            <div className="aotms-detail__divider">
              <GoldDivider variant="ornament" align="left" />
            </div>

            <dl className="aotms-detail__spec-list">
              <div className="aotms-detail__spec-row">
                <dt className="aotms-detail__spec-label">Collection</dt>
                <dd className="aotms-detail__spec-value">The Silk Room</dd>
              </div>
              <div className="aotms-detail__spec-row">
                <dt className="aotms-detail__spec-label">Archive Code</dt>
                <dd className="aotms-detail__spec-value">{selectedItem.archiveCode}</dd>
              </div>
              <div className="aotms-detail__spec-row">
                <dt className="aotms-detail__spec-label">Colour Tone</dt>
                <dd className="aotms-detail__spec-value">
                  <span>{selectedItem.colourTone}</span>
                </dd>
              </div>
              <div className="aotms-detail__spec-row">
                <dt className="aotms-detail__spec-label">Verified Imagery</dt>
                <dd className="aotms-detail__spec-value">
                  {selectedItem.gallery.length === 1
                    ? 'Showroom Drape View'
                    : `${selectedItem.gallery.length} Showroom Views`}
                </dd>
              </div>
              {resolvedPricing.availabilityLabel && (
                <div className="aotms-detail__spec-row">
                  <dt className="aotms-detail__spec-label">Availability</dt>
                  <dd className="aotms-detail__spec-value">
                    {resolvedPricing.availabilityLabel}
                  </dd>
                </div>
              )}
            </dl>

            <div className="aotms-detail__note">
              <p className="type-caption">
                Selected directly from The Silk Room rail. Select another drape on the rack or switch pieces below to inspect each silhouette.
              </p>
            </div>

            <div className="aotms-detail__switcher">
              <span className="type-eyebrow">Switch Rack Piece</span>
              <div className="aotms-detail__switcher-grid" role="group" aria-label="Switch saree piece">
                {items.map((item) => {
                  const isActive = item.id === selectedItem.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      aria-label={`${item.name} (${item.archiveCode})`}
                      onClick={() => onSelect(item.id)}
                      className={[
                        'aotms-detail__piece-btn',
                        isActive ? 'aotms-detail__piece-btn--active' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <span>{item.indexLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="aotms-qty-row">
              <span className="aotms-qty-row__label">Quantity</span>
              <div
                className="aotms-qty-picker"
                role="group"
                aria-label={`Select quantity for ${selectedItem.name}`}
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

            <div className="aotms-detail__actions">
              <Button
                variant="gold"
                size="md"
                className="aotms-detail__cta-curve"
                icon={<ShoppingBag size={16} strokeWidth={1.6} />}
                iconPosition="left"
                onClick={() => addToBag(detailProduct, quantity)}
              >
                {bagQty > 0 ? `Add ${quantity} (${bagQty} in Bag)` : 'Add to Bag'}
              </Button>

              <Button
                variant="ivory"
                size="md"
                className="aotms-detail__cta-curve"
                aria-pressed={wishlisted}
                icon={
                  <Heart
                    size={16}
                    strokeWidth={1.6}
                    fill={wishlisted ? '#D4AF37' : 'none'}
                    color={wishlisted ? '#8C7035' : 'currentColor'}
                  />
                }
                iconPosition="left"
                onClick={() => toggleWishlist(detailProduct)}
              >
                {wishlisted ? 'Wishlisted' : 'Save to Wishlist'}
              </Button>

              <Button
                variant="outline"
                size="md"
                className="aotms-detail__cta-curve"
                onClick={onBackToRack}
              >
                Return to The Rack
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
