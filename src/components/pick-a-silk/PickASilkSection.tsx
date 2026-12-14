import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { ProductDetailModal, type ProductDetailModalItem } from '@/components/store';
import { GoldDivider, PriceTag } from '@/components/ui';
import { resolveProductPricing } from '@/config/pricing';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap';
import { PICK_A_SILK_ITEMS, type PickSilkItem } from './pickData';
import '@/styles/pick-a-silk.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Pick a Silk ("Discover the Art of Silk.")
 * Cinematic, compact 3D horizontal silk showcase:
 * - Desktop (>=1024px): Pinned GSAP ScrollTrigger scrub translating the horizontal track
 *   with central scale/sharpness, subtle 3D perspective tilt, internal card parallax,
 *   thin gold progress bar, and gentle ScrollTrigger snap points.
 * - Tablet & Mobile (<1024px): Natural horizontal touch-swipe & mouse drag without scroll pinning.
 */
export function PickASilkSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [detailItem, setDetailItem] = useState<ProductDetailModalItem | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const imgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const activeIndexRef = useRef(0);
  const addedTimerRef = useRef<number | null>(null);
  const lastDragEndTimeRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const dragState = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    didDrag: boolean;
    pointerId: number | null;
  }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    didDrag: false,
    pointerId: null,
  });

  const shouldReduceMotion = useReducedMotion();
  const { isWishlisted, toggleWishlist, addToBag, getBagQuantity } = useBoutiqueStore();

  const total = PICK_A_SILK_ITEMS.length;
  const activeSilk = PICK_A_SILK_ITEMS[activeIndex] ?? PICK_A_SILK_ITEMS[0];

  const isRecentDrag = () =>
    dragState.current.didDrag || performance.now() - lastDragEndTimeRef.current < 160;

  const updateProgressBar = useCallback((ratio: number) => {
    if (!progressFillRef.current) return;
    const clamped = Math.min(1, Math.max(0.08, ratio));
    progressFillRef.current.style.transform = `scaleX(${clamped})`;
  }, []);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  /* Desktop (>=1024px) Pinned GSAP ScrollTrigger Horizontal Motion + 3D Depth */
  useEffect(() => {
    const pinEl = pinRef.current;
    const viewportEl = viewportRef.current;
    const railEl = railRef.current;
    if (!pinEl || !viewportEl || !railEl || prefersReducedMotion()) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const getMaxTravel = () => Math.max(0, railEl.scrollWidth - viewportEl.clientWidth);

      const getSnapPoints = () => {
        const maxTravel = getMaxTravel();
        if (maxTravel <= 0) return [0, 1];

        const rawPoints = cardRefs.current
          .filter((el): el is HTMLElement => Boolean(el))
          .map((card) => {
            const centerScroll = card.offsetLeft - (viewportEl.clientWidth - card.clientWidth) / 2;
            return Math.min(1, Math.max(0, centerScroll / maxTravel));
          });

        const sorted = Array.from(new Set([0, ...rawPoints, 1])).sort((a, b) => a - b);
        const deduped: number[] = [];
        sorted.forEach((pt) => {
          if (deduped.length === 0 || pt - deduped[deduped.length - 1] > 0.04) {
            deduped.push(pt);
          }
        });
        if (deduped[deduped.length - 1] < 0.99) {
          deduped.push(1);
        }
        return deduped;
      };

      const applyDepthEffects = (progress: number, velocity = 0) => {
        updateProgressBar(progress);

        const vpRect = viewportEl.getBoundingClientRect();
        const vpCenter = vpRect.left + vpRect.width / 2;
        const firstCard = cardRefs.current[0];
        const cardSpan = Math.max(280, (firstCard?.clientWidth ?? 320) + 24);
        const velTilt = Math.max(-3.5, Math.min(3.5, -velocity * 0.0018));

        let closest = 0;
        let closestDist = Infinity;

        cardRefs.current.forEach((card, idx) => {
          if (!card) return;
          const rect = card.getBoundingClientRect();
          const cardCenter = rect.left + rect.width / 2;
          const d = (cardCenter - vpCenter) / cardSpan;
          const absD = Math.abs(d);

          if (absD < closestDist) {
            closestDist = absD;
            closest = idx;
          }

          const scale = Math.max(0.91, 1.03 - absD * 0.065);
          const rotateY = Math.max(-10, Math.min(10, -d * 5.2 + velTilt));
          const opacity = Math.max(0.76, 1 - absD * 0.14);

          gsap.set(card, {
            scale,
            rotateY,
            opacity,
            transformPerspective: 1200,
            transformOrigin: '50% 50%',
          });

          const imgEl = imgRefs.current[idx];
          if (imgEl) {
            gsap.set(imgEl, {
              xPercent: Math.max(-4.5, Math.min(4.5, -d * 3.8)),
            });
          }
        });

        if (closest !== activeIndexRef.current) {
          activeIndexRef.current = closest;
          setActiveIndex(closest);
        }
      };

      gsap.set(railEl, { x: 0 });
      applyDepthEffects(0, 0);

      const tween = gsap.to(railEl, {
        x: () => -getMaxTravel(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${Math.max(1150, getMaxTravel() * 1.05)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          snap: {
            snapTo: (value: number) => gsap.utils.snap(getSnapPoints(), value),
            duration: { min: 0.22, max: 0.5 },
            delay: 0.08,
            ease: 'power2.out',
          },
          onUpdate: (self) => {
            applyDepthEffects(self.progress, self.getVelocity());
          },
        },
      });

      const st = tween.scrollTrigger ?? null;
      pinTriggerRef.current = st;

      /* Forward two-finger horizontal touchpad swipes while inside the pinned showcase */
      const handleDesktopHorizontalWheel = (event: WheelEvent) => {
        if (!st || Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 1) {
          return;
        }
        const scrollY = window.scrollY;
        if (scrollY < st.start - 4 || scrollY > st.end + 4) {
          return;
        }
        if ((scrollY <= st.start + 1 && event.deltaX < 0) || (scrollY >= st.end - 1 && event.deltaX > 0)) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        window.scrollBy({
          top: event.deltaX * 1.15,
          behavior: 'auto',
        });
      };

      viewportEl.addEventListener('wheel', handleDesktopHorizontalWheel, { passive: false });

      return () => {
        viewportEl.removeEventListener('wheel', handleDesktopHorizontalWheel);
        pinTriggerRef.current = null;
        cardRefs.current.forEach((card, idx) => {
          if (card) {
            gsap.set(card, { clearProps: 'scale,rotateY,opacity,transformPerspective,transformOrigin' });
          }
          const img = imgRefs.current[idx];
          if (img) {
            gsap.set(img, { clearProps: 'xPercent' });
          }
        });
        tween.kill();
      };
    });

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      pinTriggerRef.current = null;
      mm.revert();
    };
  }, [updateProgressBar]);

  /* Sync active card & subtle scale on Tablet/Mobile native horizontal scroll */
  const handleViewportScroll = () => {
    if (pinTriggerRef.current) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
    const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
    updateProgressBar(ratio);

    const vpCenter = viewport.scrollLeft + viewport.clientWidth / 2;
    let closest = 0;
    let closestDist = Infinity;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const dist = Math.abs(cardCenter - vpCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closest = idx;
      }
    });

    if (closest !== activeIndexRef.current) {
      activeIndexRef.current = closest;
      setActiveIndex(closest);
    }
  };

  /* Lightweight Drag Fallback when ScrollTrigger Pinning is Inactive (Tablet / Reduced Motion) */
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') {
      touchStartRef.current = { x: event.clientX, y: event.clientY };
      return;
    }
    if (pinTriggerRef.current || event.button !== 0) return;

    const targetEl = event.target as HTMLElement | null;
    if (
      targetEl?.closest(
        '.aotms-pick__wish-btn, .aotms-pick__bag-btn, .aotms-pick__detail-btn',
      )
    ) {
      return;
    }

    const viewport = viewportRef.current;
    if (!viewport) return;

    dragState.current = {
      isDown: true,
      startX: event.clientX,
      scrollLeft: viewport.scrollLeft,
      didDrag: false,
      pointerId: event.pointerId,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') {
      if (touchStartRef.current && Math.abs(event.clientX - touchStartRef.current.x) > 8) {
        lastDragEndTimeRef.current = performance.now();
      }
      return;
    }

    if (!dragState.current.isDown || !viewportRef.current) return;
    const delta = event.clientX - dragState.current.startX;
    if (Math.abs(delta) > 6 && !dragState.current.didDrag) {
      dragState.current.didDrag = true;
      if (dragState.current.pointerId !== null) {
        try {
          viewportRef.current.setPointerCapture(dragState.current.pointerId);
        } catch {
          /* Ignore detached capture */
        }
      }
    }

    viewportRef.current.scrollLeft = dragState.current.scrollLeft - delta;
  };

  const endDrag = (event?: PointerEvent<HTMLDivElement>) => {
    if (event?.pointerType === 'touch') {
      if (touchStartRef.current && Math.abs(event.clientX - touchStartRef.current.x) > 8) {
        lastDragEndTimeRef.current = performance.now();
      }
      touchStartRef.current = null;
      return;
    }

    if (!dragState.current.isDown) return;
    const viewport = viewportRef.current;
    if (
      viewport &&
      dragState.current.pointerId !== null &&
      typeof viewport.hasPointerCapture === 'function' &&
      viewport.hasPointerCapture(dragState.current.pointerId)
    ) {
      try {
        viewport.releasePointerCapture(dragState.current.pointerId);
      } catch {
        /* Ignore */
      }
    }

    const wasDragged = dragState.current.didDrag;
    dragState.current.isDown = false;
    dragState.current.pointerId = null;
    setIsDragging(false);

    if (wasDragged) {
      lastDragEndTimeRef.current = performance.now();
    }
    window.setTimeout(() => {
      dragState.current.didDrag = false;
    }, 0);
  };

  const goToIndex = (targetIdx: number) => {
    const clamped = ((targetIdx % total) + total) % total;
    const st = pinTriggerRef.current;
    const card = cardRefs.current[clamped];
    const viewport = viewportRef.current;
    const rail = railRef.current;

    if (st && viewport && rail && card) {
      const maxTravel = Math.max(1, rail.scrollWidth - viewport.clientWidth);
      const centeredX = card.offsetLeft - (viewport.clientWidth - card.clientWidth) / 2;
      const progress = Math.min(1, Math.max(0, centeredX / maxTravel));
      const targetScrollY = st.start + progress * (st.end - st.start);
      window.scrollTo({
        top: targetScrollY,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
      return;
    }

    activeIndexRef.current = clamped;
    setActiveIndex(clamped);
    updateProgressBar(clamped / Math.max(1, total - 1));

    if (card && viewport) {
      const targetLeft = card.offsetLeft - (viewport.clientWidth - card.clientWidth) / 2;
      viewport.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  };

  const toStoreProduct = (item: PickSilkItem) => ({
    id: item.image.id,
    name: item.name,
    collection: 'The Silk Atelier',
    imageSrc: item.image.src,
    sectionHref: '#pick-a-silk',
    priceInr: resolveProductPricing(item.image.id).sellingPriceInr,
  });

  const handleAddToBag = (item: PickSilkItem) => {
    if (isRecentDrag()) return;
    addToBag(toStoreProduct(item));
    setJustAddedId(item.image.id);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAddedId(null);
    }, 1400);
  };

  const handleOpenDetail = (item: PickSilkItem) => {
    if (isRecentDrag()) return;
    setDetailItem({
      id: item.image.id,
      name: item.name,
      collection: 'The Silk Atelier',
      imageSrc: item.image.src,
      imageWidth: item.image.width,
      imageHeight: item.image.height,
      aspectRatio: '3/2',
      colourTone: item.colourTone,
      detailNote: item.editorialNote,
      sectionHref: '#pick-a-silk',
    });
  };

  return (
    <Section
      id="pick-a-silk"
      surface="white"
      spacing="compact"
      className="aotms-pick"
      aria-labelledby="pick-a-silk-heading"
    >
      <div ref={pinRef} className="aotms-pick__pin-wrap">
        <Container size="wide">
          <Reveal>
            <header className="aotms-pick__header">
              <span className="type-eyebrow">The Silk Atelier</span>
              <h2 id="pick-a-silk-heading" className="type-h1">
                Discover the <span className="aotms-pick__title-accent">Art of Silk.</span>
              </h2>
              <div className="aotms-pick__divider">
                <GoldDivider variant="ornament" align="center" tone="dark" />
              </div>
              <p className="type-lead aotms-pick__subtitle">
                A collection of timeless weaves, each with its own story.
              </p>
            </header>
          </Reveal>
        </Container>

        <div className="aotms-pick__stage">
          <div
            ref={viewportRef}
            className={['aotms-pick__viewport', isDragging ? 'aotms-pick__viewport--dragging' : '']
              .filter(Boolean)
              .join(' ')}
            onScroll={handleViewportScroll}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerLeave={(event) => {
              if (!dragState.current.didDrag) endDrag(event);
            }}
            onPointerCancel={endDrag}
            role="region"
            aria-label="Pick a Silk 3D horizontal collection gallery"
          >
            <div ref={railRef} className="aotms-pick__rail">
              {PICK_A_SILK_ITEMS.map((item, index) => {
                const isActive = index === activeIndex;
                const wishlisted = isWishlisted(item.image.id);
                const bagQty = getBagQuantity(item.image.id);
                const justAdded = justAddedId === item.image.id;

                return (
                  <article
                    key={item.image.id}
                    ref={(node) => {
                      cardRefs.current[index] = node;
                    }}
                    className={[
                      'aotms-pick__card',
                      isActive ? 'aotms-pick__card--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <motion.button
                      type="button"
                      className={[
                        'aotms-pick__wish-btn',
                        wishlisted ? 'aotms-pick__wish-btn--active' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      aria-pressed={wishlisted}
                      aria-label={
                        wishlisted
                          ? `Remove ${item.name} from wishlist`
                          : `Save ${item.name} to wishlist`
                      }
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
                      transition={{ duration: 0.16, ease: SILK_EASE }}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (!isRecentDrag()) {
                          toggleWishlist(toStoreProduct(item));
                        }
                      }}
                    >
                      <Heart
                        size={14}
                        strokeWidth={1.6}
                        fill={wishlisted ? '#C6A24A' : 'none'}
                        color={wishlisted ? '#7D5D2C' : 'currentColor'}
                        aria-hidden="true"
                      />
                    </motion.button>

                    <button
                      type="button"
                      className="aotms-pick__card-media"
                      aria-label={`View details for ${item.name}`}
                      onClick={() => handleOpenDetail(item)}
                    >
                      <img
                        ref={(node) => {
                          imgRefs.current[index] = node;
                        }}
                        src={item.image.src}
                        alt={`${item.name} — Kanchipuram heritage silk saree`}
                        width={item.image.width}
                        height={item.image.height}
                        loading={index <= 2 ? 'eager' : 'lazy'}
                        decoding="async"
                        draggable={false}
                        className="aotms-pick__card-img"
                      />
                    </button>

                    <div className="aotms-pick__card-body">
                      <span className="aotms-pick__card-tone">{item.colourTone}</span>
                      <h3 className="aotms-pick__card-title">{item.name}</h3>

                      <PriceTag
                        productId={item.image.id}
                        size="sm"
                        className="aotms-pick__card-price"
                      />

                      <div className="aotms-pick__card-actions">
                        <button
                          type="button"
                          className={[
                            'aotms-pick__bag-btn',
                            justAdded ? 'aotms-pick__bag-btn--added' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          onClick={() => handleAddToBag(item)}
                        >
                          {justAdded ? (
                            <Check size={13} strokeWidth={1.8} aria-hidden="true" />
                          ) : (
                            <ShoppingBag size={13} strokeWidth={1.6} aria-hidden="true" />
                          )}
                          <span>
                            {justAdded
                              ? 'Added'
                              : bagQty > 0
                                ? `In Bag (${bagQty})`
                                : 'Add to Bag'}
                          </span>
                        </button>

                        <button
                          type="button"
                          className="aotms-pick__detail-btn"
                          onClick={() => handleOpenDetail(item)}
                        >
                          <span>View Details</span>
                          <ArrowUpRight size={13} strokeWidth={1.7} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        <Container size="wide">
          <div className="aotms-pick__hud">
            <div className="aotms-pick__progress-track" aria-hidden="true">
              <div
                ref={progressFillRef}
                className="aotms-pick__progress-fill"
                style={{ transform: 'scaleX(0.08)' }}
              />
            </div>

            <div className="aotms-pick__hud-row">
              <div className="aotms-pick__active-label" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeSilk.name}
                    className="aotms-pick__active-name"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: SILK_EASE }}
                  >
                    {activeSilk.name}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="aotms-pick__segments" role="group" aria-label="Collection positions">
                {PICK_A_SILK_ITEMS.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.image.id}
                      type="button"
                      aria-pressed={isActive}
                      aria-label={`View ${item.name}`}
                      onClick={() => goToIndex(idx)}
                      className={[
                        'aotms-pick__segment',
                        isActive ? 'aotms-pick__segment--active' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    />
                  );
                })}
              </div>

              <div className="aotms-pick__step-btns" aria-label="Collection step controls">
                <button
                  type="button"
                  className="aotms-pick__step-btn"
                  aria-label="Previous silk"
                  onClick={() => goToIndex(activeIndex - 1)}
                >
                  <ChevronLeft size={15} strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="aotms-pick__step-btn"
                  aria-label="Next silk"
                  onClick={() => goToIndex(activeIndex + 1)}
                >
                  <ChevronRight size={15} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <ProductDetailModal item={detailItem} onClose={() => setDetailItem(null)} />
    </Section>
  );
}
