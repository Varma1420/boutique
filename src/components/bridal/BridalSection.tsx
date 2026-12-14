import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { ProductDetailModal, type ProductDetailModalItem } from '@/components/store';
import { GoldDivider, PriceTag } from '@/components/ui';
import { resolveProductPricing } from '@/config/pricing';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { BRIDAL_ITEMS } from './bridalData';
import '@/styles/bridal.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Phase 5 — The Bridal Collection ("A Celebration of Forever.")
 * Royal Ivory & Champagne showcase displaying the six verified bridal silk portraits
 * with interactive gallery/carousel selection, touch swipe, and GSAP + Motion reveals.
 */
export function BridalSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailItem, setDetailItem] = useState<ProductDetailModalItem | null>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { isWishlisted, toggleWishlist, addToBag, getBagQuantity } = useBoutiqueStore();

  const total = BRIDAL_ITEMS.length;
  const activeBridal = BRIDAL_ITEMS[activeIndex];
  const activeProduct = {
    id: activeBridal.image.id,
    name: activeBridal.name,
    collection: 'The Bridal Edit',
    imageSrc: activeBridal.image.src,
    sectionHref: '#bridal',
    priceInr: resolveProductPricing(activeBridal.image.id).sellingPriceInr,
  };

  const openBridalDetail = () => {
    setDetailItem({
      id: activeBridal.image.id,
      name: activeBridal.name,
      collection: 'The Bridal Edit',
      imageSrc: activeBridal.image.src,
      imageWidth: activeBridal.image.width,
      imageHeight: activeBridal.image.height,
      aspectRatio: '2/3',
      colourTone: activeBridal.name,
      sectionHref: '#bridal',
    });
  };
  const wishlisted = isWishlisted(activeProduct.id);
  const bagQty = getBagQuantity(activeProduct.id);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) {
      handlePrev();
    } else {
      handleNext();
    }
  };

  useEffect(() => {
    const prevIdx = (activeIndex - 1 + total) % total;
    const nextIdx = (activeIndex + 1) % total;
    [BRIDAL_ITEMS[prevIdx], BRIDAL_ITEMS[nextIdx]].forEach((item) => {
      const img = new Image();
      img.src = item.image.src;
    });
  }, [activeIndex, total]);

  useEffect(() => {
    if (prefersReducedMotion() || !showcaseRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>(
        '.aotms-bridal__stage-col, .aotms-bridal__panel',
        showcaseRef.current,
      );
      if (targets.length === 0) return;

      gsap.fromTo(
        targets,
        { opacity: 0, y: 34 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top 82%',
            once: true,
          },
        },
      );
    }, showcaseRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <Section
      id="bridal"
      surface="champagne"
      spacing="default"
      borderTop
      borderBottom
      className="aotms-bridal"
      aria-labelledby="bridal-heading"
    >
      <Container size="default">
        <Reveal>
          <header className="aotms-bridal__header">
            <span className="type-eyebrow">THE BRIDAL EDIT</span>
            <h2 id="bridal-heading" className="type-h1">
              A Celebration of <span className="aotms-bridal__title-accent">Forever.</span>
            </h2>
            <div className="aotms-bridal__divider">
              <GoldDivider variant="ornament" align="center" tone="dark" />
            </div>
            <p className="type-lead aotms-bridal__subtitle">
              For the moments that become memories, discover bridal silks woven with timeless elegance.
            </p>
          </header>
        </Reveal>

        <div
          ref={showcaseRef}
          className="aotms-bridal__showcase"
          onKeyDown={handleKeyDown}
        >
          {/* Left Column: Grand Bridal Portrait Stage (Touch-Swipeable) */}
          <div className="aotms-bridal__stage-col">
            <div
              className="aotms-bridal__stage"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <span className="aotms-bridal__corner aotms-bridal__corner--tl" aria-hidden="true" />
              <span className="aotms-bridal__corner aotms-bridal__corner--tr" aria-hidden="true" />
              <span className="aotms-bridal__corner aotms-bridal__corner--bl" aria-hidden="true" />
              <span className="aotms-bridal__corner aotms-bridal__corner--br" aria-hidden="true" />

              <div className="aotms-bridal__frame">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeBridal.image.id}
                    className="aotms-bridal__motion"
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.48, ease: SILK_EASE }}
                  >
                    <img
                      src={activeBridal.image.src}
                      alt={`${activeBridal.name} — AOTMS bridal silk saree`}
                      width={activeBridal.image.width}
                      height={activeBridal.image.height}
                      decoding="async"
                      className="aotms-bridal__img"
                      style={{ objectPosition: activeBridal.objectPosition }}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="aotms-bridal__stage-label" aria-live="polite">
                <span className="aotms-bridal__stage-label-name">{activeBridal.name}</span>
                <PriceTag
                  productId={activeBridal.image.id}
                  size="sm"
                  align="center"
                  className="aotms-bridal__stage-label-price"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Controls & 6-Look Bridal Selector Grid / Rail */}
          <div className="aotms-bridal__panel">
            <div className="aotms-bridal__panel-bar">
              <div className="aotms-bridal__active-meta">
                <span className="type-eyebrow">Selected Bridal Silk</span>
                <AnimatePresence mode="wait">
                  <motion.h3
                    key={activeBridal.name}
                    className="aotms-bridal__active-title"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: SILK_EASE }}
                  >
                    {activeBridal.name}
                  </motion.h3>
                </AnimatePresence>
                <PriceTag
                  productId={activeBridal.image.id}
                  size="md"
                  className="aotms-bridal__active-price"
                />
              </div>

              <div className="aotms-bridal__nav-controls" aria-label="Switch bridal saree">
                <button
                  type="button"
                  className="aotms-bridal__nav-btn"
                  aria-label="Previous bridal silk"
                  onClick={handlePrev}
                >
                  <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="aotms-bridal__nav-btn"
                  aria-label="Next bridal silk"
                  onClick={handleNext}
                >
                  <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>

            <LayoutGroup>
              <div
                className="aotms-bridal__thumbs"
                role="group"
                aria-label="Select a bridal silk saree"
              >
                {BRIDAL_ITEMS.map((item, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <motion.button
                      key={item.image.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-pressed={isActive}
                      aria-label={`Select ${item.name}`}
                      className={[
                        'aotms-bridal__thumb',
                        isActive ? 'aotms-bridal__thumb--active' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.975 }}
                      transition={{ duration: 0.2, ease: SILK_EASE }}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={shouldReduceMotion ? undefined : 'aotms-bridal-active'}
                          className="aotms-bridal__thumb-ring"
                          aria-hidden="true"
                          transition={{ duration: 0.35, ease: SILK_EASE }}
                        />
                      )}

                      <div className="aotms-bridal__thumb-media">
                        <img
                          src={item.image.src}
                          alt={item.name}
                          width={item.image.width}
                          height={item.image.height}
                          loading="lazy"
                          decoding="async"
                          className="aotms-bridal__thumb-img"
                          style={{ objectPosition: item.objectPosition }}
                        />
                      </div>

                      <div className="aotms-bridal__thumb-footer">
                        <span className="aotms-bridal__thumb-name">{item.name}</span>
                        <PriceTag productId={item.image.id} size="sm" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </LayoutGroup>

            <div className="aotms-bridal__store-actions">
              <button
                type="button"
                className="aotms-bridal__bag-btn"
                onClick={() => addToBag(activeProduct)}
              >
                <ShoppingBag size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>{bagQty > 0 ? `Add Another (${bagQty} in Bag)` : 'Add Bridal Silk to Bag'}</span>
              </button>

              <button
                type="button"
                aria-pressed={wishlisted}
                className={[
                  'aotms-bridal__wish-btn',
                  wishlisted ? 'aotms-bridal__wish-btn--active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => toggleWishlist(activeProduct)}
              >
                <Heart
                  size={15}
                  strokeWidth={1.6}
                  fill={wishlisted ? '#D4AF37' : 'none'}
                  color={wishlisted ? '#8C7035' : 'currentColor'}
                  aria-hidden="true"
                />
                <span>{wishlisted ? 'Wishlisted' : 'Save to Wishlist'}</span>
              </button>

              <button
                type="button"
                className="aotms-bridal__detail-btn"
                onClick={openBridalDetail}
              >
                <span>View Details</span>
                <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </Container>

      <ProductDetailModal item={detailItem} onClose={() => setDetailItem(null)} />
    </Section>
  );
}
