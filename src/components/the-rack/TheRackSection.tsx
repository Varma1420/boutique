import { useCallback, useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Check, ChevronLeft, ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { PriceTag } from '@/components/ui';
import { resolveProductPricing } from '@/config/pricing';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { RACK_SAREE_ITEMS, type RackSareeItem } from './rackData';
import { RackQuickView } from './RackQuickView';
import '@/styles/the-rack.css';

export interface TheRackSectionProps {
  selectedId: string;
  onSelect: (id: string) => void;
  onInspectDetail: (id: string) => void;
}

/**
 * Launches a lightweight floating saree thumbnail toward the Navbar Shopping Bag icon.
 * Safe no-op under reduced motion or if target anchor is missing.
 */
function animateThumbnailToBag(sourceEl: HTMLElement | null, imageSrc: string) {
  if (prefersReducedMotion() || !sourceEl) return;

  const bagTarget = document.querySelector<HTMLElement>('button[title="Shopping bag"]');
  if (!bagTarget) return;

  const srcRect = sourceEl.getBoundingClientRect();
  const destRect = bagTarget.getBoundingClientRect();
  if (srcRect.width === 0 || destRect.width === 0) return;

  const flyer = document.createElement('img');
  flyer.src = imageSrc;
  flyer.alt = '';
  flyer.setAttribute('aria-hidden', 'true');
  Object.assign(flyer.style, {
    position: 'fixed',
    left: `${srcRect.left + srcRect.width * 0.25}px`,
    top: `${srcRect.top + srcRect.height * 0.2}px`,
    width: `${Math.min(72, srcRect.width * 0.35)}px`,
    height: `${Math.min(108, srcRect.height * 0.35)}px`,
    objectFit: 'contain',
    borderRadius: '2px',
    border: '1px solid #C7A34A',
    backgroundColor: '#F5EFE2',
    boxShadow: '0 12px 24px rgba(15, 36, 30, 0.35)',
    pointerEvents: 'none',
    zIndex: '320',
  });

  document.body.appendChild(flyer);

  gsap.to(flyer, {
    left: destRect.left + destRect.width / 2 - 14,
    top: destRect.top + destRect.height / 2 - 20,
    width: 28,
    height: 40,
    opacity: 0.15,
    duration: 0.65,
    ease: 'power3.inOut',
    onComplete: () => {
      flyer.remove();
    },
  });
}

/**
 * The Rack ("The Silk Room.")
 * Royal Silk Boutique horizontal hanging saree rail with shallow curved gold bar,
 * mouse-wheel & drag momentum inertia, GSAP garment pendulum sway, Quick View modal,
 * and synchronized Wishlist / Shopping Bag / Rack Detail actions.
 */
export function TheRackSection({
  selectedId,
  onSelect,
  onInspectDetail,
}: TheRackSectionProps) {
  const rawId = useId().replace(/:/g, '');
  const railGradId = `aotms-rack-gold-${rawId}`;
  const railSheenId = `aotms-rack-sheen-${rawId}`;

  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const mediaRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const dragState = useRef<{
    isDown: boolean;
    startX: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    scrollLeft: number;
    didDrag: boolean;
    pointerId: number | null;
  }>({
    isDown: false,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    scrollLeft: 0,
    didDrag: false,
    pointerId: null,
  });

  const currentScrollRef = useRef(0);
  const targetScrollRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const lastAppliedScrollRef = useRef(0);
  const isProgrammaticScrollRef = useRef(false);
  const programmaticResetTimerRef = useRef<number | null>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const lastDragEndTimeRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const addedTimer = useRef<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [quickViewId, setQuickViewId] = useState<string | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const {
    isWishlisted,
    toggleWishlist,
    addToBag,
    getBagQuantity,
    setRackScrollLeft,
    getRackScrollLeft,
    registerRackRestorer,
  } = useBoutiqueStore();

  const total = RACK_SAREE_ITEMS.length;
  const activeIndex = Math.max(
    0,
    RACK_SAREE_ITEMS.findIndex((item) => item.id === selectedId),
  );
  const quickViewItem = quickViewId
    ? RACK_SAREE_ITEMS.find((item) => item.id === quickViewId) ?? null
    : null;

  const isRecentDrag = () =>
    dragState.current.didDrag || performance.now() - lastDragEndTimeRef.current < 160;

  const updateProgressDom = useCallback(
    (scrollLeft: number, maxScroll: number) => {
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollLeft / maxScroll)) : 0;
      if (progressFillRef.current) {
        progressFillRef.current.style.width = `${Math.round(Math.max(12, ratio * 100))}%`;
      }
      setRackScrollLeft(scrollLeft);
    },
    [setRackScrollLeft],
  );

  const settleCards = useCallback(() => {
    if (prefersReducedMotion()) return;
    const cards = Object.values(cardRefs.current).filter((el): el is HTMLDivElement => Boolean(el));
    if (cards.length === 0) return;

    gsap.to(cards, {
      rotation: 0,
      duration: 0.55,
      ease: 'power2.out',
      transformOrigin: '50% -22px',
      overwrite: 'auto',
    });
  }, []);

  const applyCardTilt = useCallback((dx: number) => {
    if (prefersReducedMotion() || window.innerWidth < 1024) return;
    const cards = Object.values(cardRefs.current).filter((el): el is HTMLDivElement => Boolean(el));
    if (cards.length === 0) return;

    const tilt = Math.max(-3.2, Math.min(3.2, -dx * 0.12));
    gsap.to(cards, {
      rotation: tilt,
      duration: 0.14,
      ease: 'power1.out',
      transformOrigin: '50% -22px',
      overwrite: 'auto',
    });
  }, []);

  const stopScrollLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (programmaticResetTimerRef.current !== null) {
      window.clearTimeout(programmaticResetTimerRef.current);
      programmaticResetTimerRef.current = null;
    }
    isProgrammaticScrollRef.current = false;
  }, []);

  const startScrollLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const step = () => {
      const track = trackRef.current;
      if (!track) {
        rafIdRef.current = null;
        isProgrammaticScrollRef.current = false;
        return;
      }

      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      targetScrollRef.current = Math.min(maxScroll, Math.max(0, targetScrollRef.current));

      const diff = targetScrollRef.current - currentScrollRef.current;
      if (prefersReducedMotion() || Math.abs(diff) < 0.35) {
        currentScrollRef.current = targetScrollRef.current;
        isProgrammaticScrollRef.current = true;
        track.scrollLeft = currentScrollRef.current;
        lastAppliedScrollRef.current = currentScrollRef.current;
        updateProgressDom(currentScrollRef.current, maxScroll);
        rafIdRef.current = null;
        if (programmaticResetTimerRef.current !== null) {
          window.clearTimeout(programmaticResetTimerRef.current);
        }
        programmaticResetTimerRef.current = window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
          programmaticResetTimerRef.current = null;
        }, 50);
        settleCards();
        return;
      }

      currentScrollRef.current += diff * 0.14;
      const dx = currentScrollRef.current - lastAppliedScrollRef.current;
      isProgrammaticScrollRef.current = true;
      track.scrollLeft = currentScrollRef.current;
      lastAppliedScrollRef.current = currentScrollRef.current;
      updateProgressDom(currentScrollRef.current, maxScroll);
      applyCardTilt(dx);

      rafIdRef.current = window.requestAnimationFrame(step);
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  }, [applyCardTilt, settleCards, updateProgressDom]);

  /* GSAP subtle entrance (keeps cards fully opaque) + desktop idle hanging sway */
  useEffect(() => {
    if (prefersReducedMotion() || !trackRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.aotms-rack__item', trackRef.current);
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 16 },
          {
            y: 0,
            duration: 0.75,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: trackRef.current,
              start: 'top 86%',
              once: true,
            },
          },
        );
      }
    }, sectionRef);

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const pivots = gsap.utils.toArray<HTMLElement>('.aotms-rack__pivot', trackRef.current);
      pivots.forEach((pivot, idx) => {
        const angle = idx % 2 === 0 ? 0.55 : -0.55;
        gsap.fromTo(
          pivot,
          { rotation: -angle },
          {
            rotation: angle,
            duration: 4.2 + (idx % 3) * 0.45,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            transformOrigin: '50% -22px',
          },
        );
      });
    });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  /* Progress sync, two-finger touchpad & wheel horizontal rail control, and scroll restoration */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const restoreScroll = (savedLeft: number) => {
      const el = trackRef.current;
      if (!el) return;
      stopScrollLoop();
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const clamped = Math.min(maxScroll, Math.max(0, savedLeft));
      currentScrollRef.current = clamped;
      targetScrollRef.current = clamped;
      lastAppliedScrollRef.current = clamped;
      isProgrammaticScrollRef.current = true;
      el.scrollLeft = clamped;
      updateProgressDom(clamped, maxScroll);
      window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 50);
    };

    registerRackRestorer(restoreScroll);

    const initialSaved = getRackScrollLeft();
    if (initialSaved > 0) {
      restoreScroll(initialSaved);
    } else {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      updateProgressDom(track.scrollLeft, maxScroll);
    }

    const handleNativeScroll = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (isProgrammaticScrollRef.current || dragState.current.isDown) {
        return;
      }

      const currentLeft = track.scrollLeft;
      const dx = currentLeft - lastAppliedScrollRef.current;
      currentScrollRef.current = currentLeft;
      targetScrollRef.current = currentLeft;
      lastAppliedScrollRef.current = currentLeft;
      updateProgressDom(currentLeft, maxScroll);
      if (Math.abs(dx) > 0.4) {
        applyCardTilt(dx);
      }
    };

    const handleWheel = (event: WheelEvent) => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll <= 0) return;

      const scale =
        event.deltaMode === 1
          ? 32
          : event.deltaMode === 2
            ? track.clientWidth * 0.85
            : 1;
      const dx = event.deltaX * scale;
      const dy = event.deltaY * scale;
      const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;

      if (Math.abs(delta) < 0.5) return;

      const atStart = targetScrollRef.current <= 0.5 && delta < 0;
      const atEnd = targetScrollRef.current >= maxScroll - 0.5 && delta > 0;
      if (atStart || atEnd) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      targetScrollRef.current = Math.min(
        maxScroll,
        Math.max(0, targetScrollRef.current + delta * 1.15),
      );
      startScrollLoop();
    };

    const handleResize = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      currentScrollRef.current = Math.min(maxScroll, track.scrollLeft);
      targetScrollRef.current = currentScrollRef.current;
      lastAppliedScrollRef.current = currentScrollRef.current;
      updateProgressDom(currentScrollRef.current, maxScroll);
    };

    track.addEventListener('scroll', handleNativeScroll, { passive: true });
    track.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      registerRackRestorer(null);
      track.removeEventListener('scroll', handleNativeScroll);
      track.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);
      if (addedTimer.current !== null) window.clearTimeout(addedTimer.current);
      stopScrollLoop();
    };
  }, [
    applyCardTilt,
    getRackScrollLeft,
    registerRackRestorer,
    startScrollLoop,
    stopScrollLoop,
    updateProgressDom,
  ]);

  const toStoreProduct = (item: RackSareeItem) => ({
    id: item.id,
    name: item.name,
    collection: 'The Silk Room',
    imageSrc: item.primaryImage.src,
    archiveCode: item.archiveCode,
    sectionHref: '#the-rack',
    priceInr: resolveProductPricing(item.id).sellingPriceInr,
  });

  const centerItemInTrack = (id: string) => {
    const el = itemRefs.current[id];
    const track = trackRef.current;
    if (!el || !track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft = el.offsetLeft - (track.clientWidth - el.clientWidth) / 2;
    targetScrollRef.current = Math.min(maxScroll, Math.max(0, targetLeft));
    startScrollLoop();
  };

  const handleStep = (direction: -1 | 1) => {
    const nextIndex = (activeIndex + direction + total) % total;
    const nextItem = RACK_SAREE_ITEMS[nextIndex];
    onSelect(nextItem.id);
    centerItemInTrack(nextItem.id);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') {
      touchStartRef.current = { x: event.clientX, y: event.clientY };
      return;
    }

    if (event.button !== 0) return;

    const targetEl = event.target as HTMLElement | null;
    if (targetEl?.closest('.aotms-rack__wish-btn, .aotms-rack__bag-btn, .aotms-rack__inspect-btn')) {
      return;
    }

    const track = trackRef.current;
    if (!track) return;

    stopScrollLoop();
    currentScrollRef.current = track.scrollLeft;
    targetScrollRef.current = track.scrollLeft;
    lastAppliedScrollRef.current = track.scrollLeft;

    const now = performance.now();
    dragState.current = {
      isDown: true,
      startX: event.clientX,
      lastX: event.clientX,
      lastTime: now,
      velocity: 0,
      scrollLeft: track.scrollLeft,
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

    if (!dragState.current.isDown || !trackRef.current) return;

    const deltaFromStart = event.clientX - dragState.current.startX;
    if (Math.abs(deltaFromStart) > 6 && !dragState.current.didDrag) {
      dragState.current.didDrag = true;
      if (dragState.current.pointerId !== null) {
        try {
          trackRef.current.setPointerCapture(dragState.current.pointerId);
        } catch {
          /* Ignore pointer capture errors on detached nodes */
        }
      }
    }

    const now = performance.now();
    const dt = Math.max(8, now - dragState.current.lastTime);
    const dx = dragState.current.lastX - event.clientX;
    dragState.current.velocity = (dx / dt) * 16;
    dragState.current.lastX = event.clientX;
    dragState.current.lastTime = now;

    const maxScroll = Math.max(0, trackRef.current.scrollWidth - trackRef.current.clientWidth);
    targetScrollRef.current = Math.min(
      maxScroll,
      Math.max(0, dragState.current.scrollLeft - deltaFromStart),
    );
    startScrollLoop();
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

    const track = trackRef.current;
    if (
      track &&
      dragState.current.pointerId !== null &&
      typeof track.hasPointerCapture === 'function' &&
      track.hasPointerCapture(dragState.current.pointerId)
    ) {
      try {
        track.releasePointerCapture(dragState.current.pointerId);
      } catch {
        /* Ignore pointer release errors */
      }
    }

    const releaseVelocity = dragState.current.velocity;
    const wasDragged = dragState.current.didDrag;
    dragState.current.isDown = false;
    dragState.current.pointerId = null;
    setIsDragging(false);

    if (wasDragged) {
      lastDragEndTimeRef.current = performance.now();
      if (track && !prefersReducedMotion()) {
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const momentum = Math.max(-320, Math.min(320, releaseVelocity * 8));
        targetScrollRef.current = Math.min(
          maxScroll,
          Math.max(0, targetScrollRef.current + momentum),
        );
        startScrollLoop();
      } else {
        settleCards();
      }
    }

    window.setTimeout(() => {
      dragState.current.didDrag = false;
    }, 0);
  };

  const handleOpenQuickView = (item: RackSareeItem) => {
    if (isRecentDrag()) return;
    onSelect(item.id);
    centerItemInTrack(item.id);
    setQuickViewId(item.id);
  };

  const handleAddToBag = (item: RackSareeItem, sourceEl: HTMLElement | null, quantity = 1) => {
    addToBag(toStoreProduct(item), quantity);
    animateThumbnailToBag(sourceEl, item.primaryImage.src);
    setJustAddedId(item.id);
    if (addedTimer.current !== null) {
      window.clearTimeout(addedTimer.current);
    }
    addedTimer.current = window.setTimeout(() => {
      setJustAddedId(null);
    }, 1400);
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
            {/* Shallow Curved Antique-Gold Boutiqe Garment Rail */}
            <svg
              className="aotms-rack__curved-rail"
              viewBox="0 0 1440 56"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={railGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9E7A32" />
                  <stop offset="22%" stopColor="#DCCB91" />
                  <stop offset="50%" stopColor="#C7A34A" />
                  <stop offset="78%" stopColor="#DCCB91" />
                  <stop offset="100%" stopColor="#9E7A32" />
                </linearGradient>
                <linearGradient id={railSheenId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F5EFE2" stopOpacity="0.15" />
                  <stop offset="50%" stopColor="#F5EFE2" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#F5EFE2" stopOpacity="0.15" />
                </linearGradient>
              </defs>

              {/* Soft shadow trace beneath curved rail */}
              <path
                d="M 28 19 Q 720 49 1412 19"
                fill="none"
                stroke="rgba(10, 26, 21, 0.36)"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Metallic Antique-Gold Curved Bar */}
              <path
                d="M 28 14 Q 720 44 1412 14"
                fill="none"
                stroke={`url(#${railGradId})`}
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              {/* Specular Top Edge */}
              <path
                d="M 28 12.5 Q 720 42.5 1412 12.5"
                fill="none"
                stroke={`url(#${railSheenId})`}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {/* Antique-Gold End Finials */}
              <circle cx="24" cy="14" r="6" fill={`url(#${railGradId})`} stroke="#9E7A32" strokeWidth="1" />
              <circle cx="1416" cy="14" r="6" fill={`url(#${railGradId})`} stroke="#9E7A32" strokeWidth="1" />
            </svg>

            <div
              ref={trackRef}
              className={['aotms-rack__track', isDragging ? 'aotms-rack__track--dragging' : '']
                .filter(Boolean)
                .join(' ')}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerLeave={(event) => {
                if (!dragState.current.didDrag) {
                  endDrag(event);
                }
              }}
              onPointerCancel={endDrag}
              role="region"
              aria-label="Interactive curved silk saree rack"
            >
              {RACK_SAREE_ITEMS.map((item, idx) => {
                const isActive = item.id === selectedId;
                const wishlisted = isWishlisted(item.id);
                const bagQty = getBagQuantity(item.id);
                const justAdded = justAddedId === item.id;
                const isHovered = hoveredIndex === idx;
                const shiftLeft = hoveredIndex !== null && idx === hoveredIndex - 1;
                const shiftRight = hoveredIndex !== null && idx === hoveredIndex + 1;

                return (
                  <div
                    key={item.id}
                    ref={(node) => {
                      itemRefs.current[item.id] = node;
                    }}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex((prev) => (prev === idx ? null : prev))}
                    className={[
                      'aotms-rack__item',
                      isActive ? 'aotms-rack__item--active' : '',
                      isHovered ? 'aotms-rack__item--hovered' : '',
                      shiftLeft ? 'aotms-rack__item--shift-left' : '',
                      shiftRight ? 'aotms-rack__item--shift-right' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <div className="aotms-rack__pivot">
                      <span className="aotms-rack__hook" aria-hidden="true" />

                      <motion.div
                        ref={(node) => {
                          cardRefs.current[item.id] = node;
                        }}
                        className="aotms-rack__card"
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <motion.button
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
                          whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
                          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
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
                            fill={wishlisted ? '#C7A34A' : 'none'}
                            color={wishlisted ? '#7D5D2C' : 'currentColor'}
                            aria-hidden="true"
                          />
                        </motion.button>

                        <button
                          type="button"
                          onClick={() => handleOpenQuickView(item)}
                          aria-pressed={isActive}
                          aria-label={`Quick view ${item.name}`}
                          className="aotms-rack__select-btn"
                        >
                          <div
                            ref={(node) => {
                              mediaRefs.current[item.id] = node;
                            }}
                            className="aotms-rack__media"
                          >
                            <img
                              src={item.primaryImage.src}
                              alt={`${item.name} hanging on wooden boutique hanger`}
                              width={item.primaryImage.width}
                              height={item.primaryImage.height}
                              loading={idx <= 1 ? 'eager' : 'lazy'}
                              decoding="async"
                              draggable={false}
                              className="aotms-rack__img"
                            />
                          </div>

                          <div className="aotms-rack__card-meta">
                            <div className="aotms-rack__card-info">
                              <span className="aotms-rack__card-name">{item.name}</span>
                              <span className="aotms-rack__card-tone">{item.colourTone}</span>
                              <PriceTag
                                productId={item.id}
                                size="sm"
                                className="aotms-rack__card-price"
                              />
                            </div>
                          </div>
                        </button>

                        <div className="aotms-rack__card-actions">
                          <button
                            type="button"
                            className={[
                              'aotms-rack__bag-btn',
                              justAdded ? 'aotms-rack__bag-btn--added' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                            onClick={() => {
                              if (!isRecentDrag()) {
                                handleAddToBag(item, mediaRefs.current[item.id]);
                              }
                            }}
                          >
                            {justAdded ? (
                              <Check size={13} strokeWidth={1.8} aria-hidden="true" />
                            ) : (
                              <ShoppingBag size={12} strokeWidth={1.6} aria-hidden="true" />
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
                            className="aotms-rack__inspect-btn"
                            aria-label={`Quick view ${item.name} details`}
                            onClick={() => handleOpenQuickView(item)}
                          >
                            <span>Detail</span>
                            <ArrowDownRight size={13} strokeWidth={1.7} aria-hidden="true" />
                          </button>
                        </div>
                      </motion.div>
                    </div>

                    <span className="aotms-rack__floor-shadow" aria-hidden="true" />
                  </div>
                );
              })}
            </div>

            <div className="aotms-rack__progress-wrap" aria-hidden="true">
              <div className="aotms-rack__progress-track">
                <div
                  ref={progressFillRef}
                  className="aotms-rack__progress-fill"
                  style={{ width: '12%' }}
                />
              </div>
            </div>

            <p className="type-caption aotms-rack__hint">
              Scroll, drag, or swipe horizontally along the rail, or select any silk drape for Quick View.
            </p>
          </div>
        </div>
      </Container>

      <RackQuickView
        item={quickViewItem}
        onClose={() => setQuickViewId(null)}
        onAddToBag={handleAddToBag}
        onToggleWishlist={(item) => toggleWishlist(toStoreProduct(item))}
        onInspectDetail={onInspectDetail}
        isWishlisted={quickViewItem ? isWishlisted(quickViewItem.id) : false}
        bagQty={quickViewItem ? getBagQuantity(quickViewItem.id) : 0}
        justAdded={quickViewItem ? justAddedId === quickViewItem.id : false}
      />
    </Section>
  );
}
