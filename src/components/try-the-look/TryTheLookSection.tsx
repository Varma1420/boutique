import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { ProductDetailModal, type ProductDetailModalItem } from '@/components/store';
import { GoldDivider, PriceTag } from '@/components/ui';
import { resolveProductPricing } from '@/config/pricing';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { TRY_THE_LOOK_ITEMS } from './lookData';
import { LookThumbnail } from './LookThumbnail';
import '@/styles/try-the-look.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Phase 2 (Part 2) — Try the Look ("Find Your Signature Look.")
 * Interactive Indian fashion editorial showcase pairing six model portraits
 * with six hanging silk saree thumbnails, prev/next controls, and GSAP + Motion reveals.
 */
export function TryTheLookSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailItem, setDetailItem] = useState<ProductDetailModalItem | null>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { isWishlisted, toggleWishlist, addToBag, getBagQuantity } = useBoutiqueStore();

  const totalLooks = TRY_THE_LOOK_ITEMS.length;
  const activeLook = TRY_THE_LOOK_ITEMS[activeIndex];
  const activeProduct = {
    id: activeLook.modelImage.id,
    name: activeLook.name,
    collection: 'The AOTMS Style Edit',
    imageSrc: activeLook.silkImage.src,
    sectionHref: '#try-the-look',
    priceInr: resolveProductPricing(activeLook.modelImage.id).sellingPriceInr,
  };

  const openLookDetail = () => {
    setDetailItem({
      id: activeLook.modelImage.id,
      name: activeLook.name,
      collection: 'The AOTMS Style Edit',
      imageSrc: activeLook.modelImage.src,
      imageWidth: activeLook.modelImage.width,
      imageHeight: activeLook.modelImage.height,
      aspectRatio: '2/3',
      colourTone: activeLook.name,
      sectionHref: '#try-the-look',
    });
  };
  const wishlisted = isWishlisted(activeProduct.id);
  const bagQty = getBagQuantity(activeProduct.id);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalLooks) % totalLooks);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalLooks);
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

  /* Quietly preload adjacent model portraits for smooth switching */
  useEffect(() => {
    const prevIdx = (activeIndex - 1 + totalLooks) % totalLooks;
    const nextIdx = (activeIndex + 1) % totalLooks;
    [TRY_THE_LOOK_ITEMS[prevIdx], TRY_THE_LOOK_ITEMS[nextIdx]].forEach((item) => {
      const img = new Image();
      img.src = item.modelImage.src;
    });
  }, [activeIndex, totalLooks]);

  /* ScrollTrigger entrance for the showcase stage & selector panel */
  useEffect(() => {
    if (prefersReducedMotion() || !showcaseRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const stage = showcaseRef.current?.querySelector('.aotms-try__stage-col');
      const panel = showcaseRef.current?.querySelector('.aotms-try__panel');
      const targets = [stage, panel].filter((el): el is Element => Boolean(el));

      if (targets.length === 0) {
        return;
      }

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
      id="try-the-look"
      surface="ivory"
      spacing="default"
      borderTop
      borderBottom
      className="aotms-try"
      aria-labelledby="try-the-look-heading"
    >
      <Container size="default">
        <Reveal>
          <header className="aotms-try__header">
            <span className="type-eyebrow">THE AOTMS STYLE EDIT</span>
            <h2 id="try-the-look-heading" className="type-h1">
              Find Your <span className="aotms-try__title-accent">Signature Look.</span>
            </h2>
            <div className="aotms-try__divider">
              <GoldDivider variant="ornament" align="center" />
            </div>
            <p className="type-lead aotms-try__subtitle">
              Every drape tells a story. Discover the one that feels like you.
            </p>
          </header>
        </Reveal>

        <div
          ref={showcaseRef}
          className="aotms-try__showcase"
          onKeyDown={handleKeyDown}
        >
          {/* Left Column: Central Model Look Portrait */}
          <div className="aotms-try__stage-col">
            <div className="aotms-try__stage">
              <div className="aotms-try__stage-frame">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeLook.modelImage.id}
                    className="aotms-try__stage-motion"
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.48, ease: SILK_EASE }}
                  >
                    <img
                      src={activeLook.modelImage.src}
                      alt={`Model styled in ${activeLook.name}`}
                      width={activeLook.modelImage.width}
                      height={activeLook.modelImage.height}
                      decoding="async"
                      className="aotms-try__stage-img"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="aotms-try__stage-label" aria-live="polite">
                <span className="aotms-try__stage-label-name">{activeLook.name}</span>
                <PriceTag
                  productId={activeLook.modelImage.id}
                  size="sm"
                  align="center"
                  className="aotms-try__stage-label-price"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Active Look Controls & Saree Thumbnail Selector */}
          <div className="aotms-try__panel">
            <div className="aotms-try__panel-bar">
              <div className="aotms-try__active-meta">
                <span className="type-eyebrow">Selected Look</span>
                <AnimatePresence mode="wait">
                  <motion.h3
                    key={activeLook.name}
                    className="aotms-try__active-title"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: SILK_EASE }}
                  >
                    {activeLook.name}
                  </motion.h3>
                </AnimatePresence>
                <PriceTag
                  productId={activeLook.modelImage.id}
                  size="md"
                  className="aotms-try__active-price"
                />
              </div>

              <div className="aotms-try__nav-controls" aria-label="Switch saree look">
                <button
                  type="button"
                  className="aotms-try__nav-btn"
                  aria-label="Previous look"
                  onClick={handlePrev}
                >
                  <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="aotms-try__nav-btn"
                  aria-label="Next look"
                  onClick={handleNext}
                >
                  <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>

            <LayoutGroup>
              <div
                className="aotms-try__thumbs"
                role="group"
                aria-label="Select a silk saree drape"
              >
                {TRY_THE_LOOK_ITEMS.map((item, index) => (
                  <LookThumbnail
                    key={item.silkImage.id}
                    item={item}
                    isActive={index === activeIndex}
                    onSelect={() => setActiveIndex(index)}
                  />
                ))}
              </div>
            </LayoutGroup>

            <div className="aotms-try__store-actions">
              <button
                type="button"
                className="aotms-try__bag-btn"
                onClick={() => addToBag(activeProduct)}
              >
                <ShoppingBag size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>{bagQty > 0 ? `Add Another (${bagQty} in Bag)` : 'Add Look to Bag'}</span>
              </button>

              <button
                type="button"
                aria-pressed={wishlisted}
                className={[
                  'aotms-try__wish-btn',
                  wishlisted ? 'aotms-try__wish-btn--active' : '',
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
                className="aotms-try__detail-btn"
                onClick={openLookDetail}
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
