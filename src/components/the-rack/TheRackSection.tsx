import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, ChevronLeft, ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { RACK_SAREE_ITEMS } from './rackData';
import '@/styles/the-rack.css';

export interface TheRackSectionProps {
  selectedId: string;
  onSelect: (id: string) => void;
  onInspectDetail: (id: string) => void;
}

/**
 * Phase 3 — Section 2: The Rack ("The Silk Room.")
 * Boutique-style horizontal hanging saree rail with pointer drag, touch swipe,
 * previous/next controls, and live synchronization with Rack Detail.
 */
export function TheRackSection({
  selectedId,
  onSelect,
  onInspectDetail,
}: TheRackSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragState = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    didDrag: boolean;
  }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    didDrag: false,
  });

  const [isDragging, setIsDragging] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const { isWishlisted, toggleWishlist, addToBag, getBagQuantity } = useBoutiqueStore();

  const total = RACK_SAREE_ITEMS.length;
  const activeIndex = Math.max(
    0,
    RACK_SAREE_ITEMS.findIndex((item) => item.id === selectedId),
  );

  useEffect(() => {
    if (prefersReducedMotion() || !trackRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.aotms-rack__item', trackRef.current);
      if (cards.length === 0) return;

      gsap.fromTo(
        cards,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: trackRef.current,
            start: 'top 84%',
            once: true,
          },
        },
      );
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const centerItemInTrack = (id: string) => {
    const el = itemRefs.current[id];
    const track = trackRef.current;
    if (!el || !track) return;

    const targetLeft = el.offsetLeft - (track.clientWidth - el.clientWidth) / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const handleStep = (direction: -1 | 1) => {
    const nextIndex = (activeIndex + direction + total) % total;
    const nextItem = RACK_SAREE_ITEMS[nextIndex];
    onSelect(nextItem.id);
    centerItemInTrack(nextItem.id);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const track = trackRef.current;
    if (!track) return;

    dragState.current = {
      isDown: true,
      startX: event.clientX,
      scrollLeft: track.scrollLeft,
      didDrag: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.isDown || !trackRef.current) return;
    const delta = event.clientX - dragState.current.startX;
    if (Math.abs(delta) > 6) {
      dragState.current.didDrag = true;
    }
    trackRef.current.scrollLeft = dragState.current.scrollLeft - delta;
  };

  const endDrag = () => {
    dragState.current.isDown = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragState.current.didDrag = false;
    }, 0);
  };

  const handleSelectCard = (id: string) => {
    if (dragState.current.didDrag) return;
    onSelect(id);
    centerItemInTrack(id);
  };

  return (
    <Section
      id="the-rack"
      surface="ivory"
      spacing="default"
      borderTop
      borderBottom
      className="aotms-rack"
      aria-labelledby="the-rack-heading"
    >
      <Container size="wide">
        <div ref={sectionRef}>
          <Reveal>
            <header className="aotms-rack__header">
              <div className="aotms-rack__heading-group">
                <span className="type-eyebrow">Boutique Gallery</span>
                <h2 id="the-rack-heading" className="type-h1">
                  The <span className="aotms-rack__title-accent">Silk Room.</span>
                </h2>
              </div>

              <div className="aotms-rack__header-right">
                <p className="type-lead aotms-rack__subtitle">
                  Explore the colours, craftsmanship and beauty of our collection.
                </p>

                <div className="aotms-rack__controls" aria-label="Browse sarees on the rack">
                  <button
                    type="button"
                    className="aotms-rack__nav-btn"
                    aria-label="Previous saree on rack"
                    onClick={() => handleStep(-1)}
                  >
                    <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="aotms-rack__nav-btn"
                    aria-label="Next saree on rack"
                    onClick={() => handleStep(1)}
                  >
                    <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </header>
          </Reveal>

          <div className="aotms-rack__stage">
            <div className="aotms-rack__rail" aria-hidden="true" />

            <div
              ref={trackRef}
              className={['aotms-rack__track', isDragging ? 'aotms-rack__track--dragging' : '']
                .filter(Boolean)
                .join(' ')}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerLeave={endDrag}
              onPointerCancel={endDrag}
              role="region"
              aria-label="Hanging silk saree rack"
            >
              {RACK_SAREE_ITEMS.map((item) => {
                const isActive = item.id === selectedId;
                const wishlisted = isWishlisted(item.id);
                const bagQty = getBagQuantity(item.id);
                const storeProduct = {
                  id: item.id,
                  name: item.name,
                  collection: 'The Silk Room',
                  imageSrc: item.primaryImage.src,
                  archiveCode: item.archiveCode,
                  sectionHref: '#the-rack',
                };

                return (
                  <motion.div
                    key={item.id}
                    ref={(node) => {
                      itemRefs.current[item.id] = node;
                    }}
                    className={['aotms-rack__item', isActive ? 'aotms-rack__item--active' : '']
                      .filter(Boolean)
                      .join(' ')}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="aotms-rack__hook" aria-hidden="true" />

                    <div className="aotms-rack__card">
                      <button
                        type="button"
                        className={[
                          'aotms-rack__wish-btn',
                          wishlisted ? 'aotms-rack__wish-btn--active' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        aria-pressed={wishlisted}
                        aria-label={
                          wishlisted
                            ? `Remove ${item.name} from wishlist`
                            : `Save ${item.name} to wishlist`
                        }
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!dragState.current.didDrag) {
                            toggleWishlist(storeProduct);
                          }
                        }}
                      >
                        <Heart
                          size={16}
                          strokeWidth={1.6}
                          fill={wishlisted ? '#D4AF37' : 'none'}
                          color={wishlisted ? '#8C7035' : 'currentColor'}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectCard(item.id)}
                        aria-pressed={isActive}
                        aria-label={`Select ${item.name} (${item.archiveCode})`}
                        className="aotms-rack__select-btn"
                      >
                        <div className="aotms-rack__media">
                          <img
                            src={item.primaryImage.src}
                            alt={`${item.name} hanging on wooden boutique hanger`}
                            width={item.primaryImage.width}
                            height={item.primaryImage.height}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="aotms-rack__img"
                          />
                        </div>

                        <div className="aotms-rack__card-meta">
                          <div className="aotms-rack__card-info">
                            <span className="aotms-rack__card-code">{item.archiveCode}</span>
                            <span className="aotms-rack__card-name">{item.name}</span>
                          </div>
                        </div>
                      </button>

                      <div className="aotms-rack__card-actions">
                        <button
                          type="button"
                          className="aotms-rack__bag-btn"
                          onClick={() => {
                            if (!dragState.current.didDrag) {
                              addToBag(storeProduct);
                            }
                          }}
                        >
                          <ShoppingBag size={13} strokeWidth={1.6} aria-hidden="true" />
                          <span>{bagQty > 0 ? `In Bag (${bagQty})` : 'Add to Bag'}</span>
                        </button>

                        <button
                          type="button"
                          className="aotms-rack__inspect-btn"
                          aria-label={`Inspect ${item.name} details`}
                          onClick={() => {
                            if (!dragState.current.didDrag) {
                              onInspectDetail(item.id);
                            }
                          }}
                        >
                          <span>Detail</span>
                          <ArrowDownRight size={14} strokeWidth={1.7} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <span className="aotms-rack__floor-shadow" aria-hidden="true" />
                  </motion.div>
                );
              })}
            </div>

            <p className="type-caption aotms-rack__hint">
              Drag or swipe horizontally across the rail to browse, or select any saree to inspect it below.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
