import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { SHOP_BY_CATEGORY_ITEMS } from '@/config/womenCatalog';
import { useCatalogNavigation } from '@/context/CatalogNavigationContext';
import { prefersReducedMotion } from '@/lib/gsap';
import '@/styles/shop-by-category.css';

/**
 * Shop by Category — Compact Circular Women's Fashion Carousel.
 * Displays 1:1 circular category portraits (~7 desktop, ~4-5 tablet, ~2-3 mobile)
 * with smooth mouse drag inertia, touch swipe, trackpad scroll, and minimal arrows.
 */
export function ShopByCategorySection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const momentumRafRef = useRef<number | null>(null);
  const lastDragEndRef = useRef(0);
  const dragRef = useRef<{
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

  const [isDragging, setIsDragging] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const { navigateToCollection } = useCatalogNavigation();

  const stopMomentum = useCallback(() => {
    if (momentumRafRef.current !== null) {
      window.cancelAnimationFrame(momentumRafRef.current);
      momentumRafRef.current = null;
    }
  }, []);

  const syncArrowState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    syncArrowState();
    window.addEventListener('resize', syncArrowState, { passive: true });
    return () => {
      window.removeEventListener('resize', syncArrowState);
      stopMomentum();
    };
  }, [stopMomentum, syncArrowState]);

  const scrollByStep = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    stopMomentum();
    const step = Math.max(240, Math.round(track.clientWidth * 0.65));
    track.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    stopMomentum();
    dragRef.current = {
      isDown: true,
      startX: event.clientX,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      scrollLeft: track.scrollLeft,
      didDrag: false,
      pointerId: event.pointerId,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const track = trackRef.current;
    if (!dragRef.current.isDown || !track) return;

    const deltaFromStart = event.clientX - dragRef.current.startX;
    if (Math.abs(deltaFromStart) > 6 && !dragRef.current.didDrag) {
      dragRef.current.didDrag = true;
      if (dragRef.current.pointerId !== null) {
        try {
          track.setPointerCapture(dragRef.current.pointerId);
        } catch {
          /* Ignore pointer capture errors */
        }
      }
    }

    const now = performance.now();
    const dt = Math.max(8, now - dragRef.current.lastTime);
    const dx = dragRef.current.lastX - event.clientX;
    dragRef.current.velocity = (dx / dt) * 16;
    dragRef.current.lastX = event.clientX;
    dragRef.current.lastTime = now;

    track.scrollLeft = dragRef.current.scrollLeft - deltaFromStart;
  };

  const endDrag = () => {
    if (!dragRef.current.isDown) return;
    const track = trackRef.current;

    if (
      track &&
      dragRef.current.pointerId !== null &&
      typeof track.hasPointerCapture === 'function' &&
      track.hasPointerCapture(dragRef.current.pointerId)
    ) {
      try {
        track.releasePointerCapture(dragRef.current.pointerId);
      } catch {
        /* Ignore */
      }
    }

    const wasDragged = dragRef.current.didDrag;
    let vel = dragRef.current.velocity;
    dragRef.current.isDown = false;
    dragRef.current.pointerId = null;
    setIsDragging(false);

    if (wasDragged) {
      lastDragEndRef.current = performance.now();
      if (track && Math.abs(vel) > 0.6 && !prefersReducedMotion()) {
        const glide = () => {
          vel *= 0.92;
          track.scrollLeft += vel;
          syncArrowState();
          if (Math.abs(vel) > 0.35) {
            momentumRafRef.current = window.requestAnimationFrame(glide);
          } else {
            momentumRafRef.current = null;
          }
        };
        momentumRafRef.current = window.requestAnimationFrame(glide);
      }
    }

    window.setTimeout(() => {
      dragRef.current.didDrag = false;
    }, 0);
  };

  const isRecentDrag = () =>
    dragRef.current.didDrag || performance.now() - lastDragEndRef.current < 150;

  return (
    <Section
      id="shop-by-category"
      surface="white"
      spacing="none"
      className="aotms-shop-cat"
      aria-labelledby="shop-by-category-heading"
    >
      <Container size="wide">
        <Reveal>
          <header className="aotms-shop-cat__header">
            <h2 id="shop-by-category-heading" className="aotms-shop-cat__title">
              Shop by Category
            </h2>
            <span className="aotms-shop-cat__rule" aria-hidden="true" />
          </header>
        </Reveal>

        <div className="aotms-shop-cat__carousel">
          <button
            type="button"
            className="aotms-cat-arrow aotms-cat-arrow--prev"
            aria-label="Scroll categories left"
            disabled={!canPrev}
            onClick={() => scrollByStep(-1)}
          >
            <ChevronLeft size={18} strokeWidth={1.6} aria-hidden="true" />
          </button>

          <div
            ref={trackRef}
            className={[
              'aotms-cat-carousel__track',
              isDragging ? 'aotms-cat-carousel__track--dragging' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onScroll={syncArrowState}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerLeave={() => {
              if (!dragRef.current.didDrag) endDrag();
            }}
            onPointerCancel={endDrag}
            role="region"
            aria-label="Shop women's fashion by category"
          >
            {SHOP_BY_CATEGORY_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="aotms-cat-circle"
                onClick={() => {
                  if (!isRecentDrag()) {
                    navigateToCollection(item.target);
                  }
                }}
              >
                <div className="aotms-cat-circle__media">
                  <img
                    src={item.image.src}
                    alt={item.label}
                    width={item.image.width}
                    height={item.image.height}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="aotms-cat-circle__img"
                    style={{ objectPosition: item.objectPosition }}
                  />
                </div>
                <span className="aotms-cat-circle__label">{item.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="aotms-cat-arrow aotms-cat-arrow--next"
            aria-label="Scroll categories right"
            disabled={!canNext}
            onClick={() => scrollByStep(1)}
          >
            <ChevronRight size={18} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </Container>
    </Section>
  );
}
