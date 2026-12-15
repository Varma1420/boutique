import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AOTMS_ASSETS } from '@/config/assets';
import { prefersReducedMotion } from '@/lib/gsap';

interface MontageScene {
  src: string;
  label: string;
  zoomFrom: number;
  zoomTo: number;
  panXFrom: number;
  panXTo: number;
  focusY: number;
}

const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 256;
const SCENE_DURATION_MS = 2200;
const TRANSITION_DURATION_MS = 520;
const POSTER_SRC = AOTMS_ASSETS.supporting[1].src;

const MONTAGE_SCENES: MontageScene[] = [
  {
    src: AOTMS_ASSETS.pickASilk[3].src,
    label: 'Kanchipuram Emerald Silk Saree',
    zoomFrom: 1.03,
    zoomTo: 1.12,
    panXFrom: -18,
    panXTo: 18,
    focusY: 0.45,
  },
  {
    src: AOTMS_ASSETS.supporting[1].src,
    label: 'Temple Jewellery & Gold Craftsmanship',
    zoomFrom: 1.08,
    zoomTo: 1.0,
    panXFrom: 16,
    panXTo: -16,
    focusY: 0.5,
  },
  {
    src: AOTMS_ASSETS.lehengas[0].src,
    label: 'North Indian Crimson Bridal Lehenga',
    zoomFrom: 1.02,
    zoomTo: 1.11,
    panXFrom: -14,
    panXTo: 14,
    focusY: 0.36,
  },
  {
    src: AOTMS_ASSETS.bridal[2].src,
    label: 'South Indian Purple Bridal Saree',
    zoomFrom: 1.1,
    zoomTo: 1.02,
    panXFrom: 14,
    panXTo: -14,
    focusY: 0.34,
  },
  {
    src: AOTMS_ASSETS.supporting[2].src,
    label: 'Gold Zari Embroidery & Silk Weaving',
    zoomFrom: 1.0,
    zoomTo: 1.1,
    panXFrom: -20,
    panXTo: 20,
    focusY: 0.5,
  },
  {
    src: AOTMS_ASSETS.northIndian[2].src,
    label: 'Punjabi Patiala Suit',
    zoomFrom: 1.09,
    zoomTo: 1.02,
    panXFrom: 12,
    panXTo: -12,
    focusY: 0.34,
  },
  {
    src: AOTMS_ASSETS.jewellery[4].src,
    label: 'Kundan & Polki Bridal Choker',
    zoomFrom: 1.02,
    zoomTo: 1.12,
    panXFrom: -12,
    panXTo: 12,
    focusY: 0.42,
  },
  {
    src: AOTMS_ASSETS.sixMoods[2].src,
    label: 'Kanchipuram Heritage Gold Weave',
    zoomFrom: 1.1,
    zoomTo: 1.02,
    panXFrom: 14,
    panXTo: -14,
    focusY: 0.34,
  },
  {
    src: AOTMS_ASSETS.lehengas[3].src,
    label: 'Rani Pink Mirror-Work Lehenga',
    zoomFrom: 1.02,
    zoomTo: 1.1,
    panXFrom: -12,
    panXTo: 12,
    focusY: 0.35,
  },
  {
    src: AOTMS_ASSETS.northIndian[3].src,
    label: 'Chikankari Anarkali Dress',
    zoomFrom: 1.09,
    zoomTo: 1.01,
    panXFrom: 12,
    panXTo: -12,
    focusY: 0.34,
  },
  {
    src: AOTMS_ASSETS.sixMoods[5].src,
    label: 'Crimson South Indian Wedding Saree',
    zoomFrom: 1.02,
    zoomTo: 1.11,
    panXFrom: -14,
    panXTo: 14,
    focusY: 0.34,
  },
  {
    src: AOTMS_ASSETS.lehengas[10].src,
    label: 'Peacock Teal Designer Lehenga',
    zoomFrom: 1.1,
    zoomTo: 1.02,
    panXFrom: 14,
    panXTo: -14,
    focusY: 0.36,
  },
  {
    src: AOTMS_ASSETS.northIndian[4].src,
    label: 'Emerald Silk Sharara Set',
    zoomFrom: 1.03,
    zoomTo: 1.11,
    panXFrom: -12,
    panXTo: 12,
    focusY: 0.36,
  },
  {
    src: AOTMS_ASSETS.hero[0].src,
    label: 'Luxury Indian Couture Boutique Interior',
    zoomFrom: 1.08,
    zoomTo: 1.0,
    panXFrom: 18,
    panXTo: -18,
    focusY: 0.5,
  },
];

function smoothStep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  scene: MontageScene,
  progress: number,
  alpha: number
) {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (!imgW || !imgH) return;

  const eased = smoothStep(progress);
  const zoom = scene.zoomFrom + (scene.zoomTo - scene.zoomFrom) * eased;
  const panX = scene.panXFrom + (scene.panXTo - scene.panXFrom) * eased;

  const baseScale = Math.max(CANVAS_WIDTH / imgW, CANVAS_HEIGHT / imgH);
  const drawW = imgW * baseScale * zoom;
  const drawH = imgH * baseScale * zoom;

  const rawX = (CANVAS_WIDTH - drawW) * 0.5 + panX;
  const minX = CANVAS_WIDTH - drawW;
  const drawX = Math.max(minX, Math.min(0, rawX));

  const excessH = drawH - CANVAS_HEIGHT;
  const drawY = -Math.max(0, excessH) * scene.focusY;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

export const FooterVideoWordmark: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rawMaskId = useId();
  const maskId = useMemo(
    () => `aotms-wordmark-mask-${rawMaskId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [rawMaskId]
  );

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const [useCssFallback, setUseCssFallback] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const containerEl = containerRef.current;
    const videoEl = videoRef.current;
    if (!containerEl || !videoEl || reducedMotion) return;

    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext('2d', { alpha: false });

    if (!ctx || typeof canvas.captureStream !== 'function') {
      setUseCssFallback(true);
      return;
    }

    let isDisposed = false;
    let isInView = false;
    let isTabVisible = document.visibilityState !== 'hidden';
    let rafId: number | null = null;
    let stream: MediaStream | null = null;
    let lastTimestamp = performance.now();
    let elapsedMs = 0;

    const loadedImages = new Map<string, HTMLImageElement>();

    MONTAGE_SCENES.forEach((scene) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = scene.src;
      img.onload = () => {
        if (!isDisposed) {
          loadedImages.set(scene.src, img);
        }
      };
    });

    const getAvailableScenes = (): Array<{ scene: MontageScene; img: HTMLImageElement }> => {
      const ready: Array<{ scene: MontageScene; img: HTMLImageElement }> = [];
      for (const scene of MONTAGE_SCENES) {
        const img = loadedImages.get(scene.src);
        if (img && img.complete && img.naturalWidth > 0) {
          ready.push({ scene, img });
        }
      }
      return ready;
    };

    const renderFrame = (now: number) => {
      if (isDisposed) return;

      const delta = Math.min(64, Math.max(0, now - lastTimestamp));
      lastTimestamp = now;

      if (isInView && isTabVisible) {
        elapsedMs += delta;
        const readyScenes = getAvailableScenes();

        ctx.fillStyle = '#10372B';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        if (readyScenes.length === 1) {
          const only = readyScenes[0];
          const progress = (elapsedMs % SCENE_DURATION_MS) / SCENE_DURATION_MS;
          drawCoverImage(ctx, only.img, only.scene, progress, 1);
        } else if (readyScenes.length > 1) {
          const totalCycle = SCENE_DURATION_MS * readyScenes.length;
          const cyclePos = elapsedMs % totalCycle;
          const currentIndex = Math.floor(cyclePos / SCENE_DURATION_MS);
          const nextIndex = (currentIndex + 1) % readyScenes.length;
          const sceneElapsed = cyclePos % SCENE_DURATION_MS;
          const currentProgress = sceneElapsed / SCENE_DURATION_MS;

          const currentEntry = readyScenes[currentIndex];
          drawCoverImage(ctx, currentEntry.img, currentEntry.scene, currentProgress, 1);

          if (sceneElapsed >= SCENE_DURATION_MS - TRANSITION_DURATION_MS) {
            const fadeRaw =
              (sceneElapsed - (SCENE_DURATION_MS - TRANSITION_DURATION_MS)) /
              TRANSITION_DURATION_MS;
            const fadeAlpha = smoothStep(fadeRaw);
            const nextEntry = readyScenes[nextIndex];
            const nextProgress = Math.max(0, (fadeRaw * TRANSITION_DURATION_MS) / SCENE_DURATION_MS);
            drawCoverImage(ctx, nextEntry.img, nextEntry.scene, nextProgress, fadeAlpha);
          }
        }

        // Subtle dark vignette inside letterforms to keep serif contours razor-crisp
        const sheen = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        sheen.addColorStop(0, 'rgba(16, 55, 43, 0.14)');
        sheen.addColorStop(0.5, 'rgba(16, 55, 43, 0.02)');
        sheen.addColorStop(1, 'rgba(16, 55, 43, 0.22)');
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const syncPlayback = () => {
      if (isDisposed) return;
      const shouldRun = isInView && isTabVisible;
      if (shouldRun) {
        if (rafId === null) {
          lastTimestamp = performance.now();
          rafId = requestAnimationFrame(renderFrame);
        }
        if (videoEl.paused) {
          videoEl.play().catch(() => {
            if (!isDisposed) {
              setUseCssFallback(true);
            }
          });
        }
      } else {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (!videoEl.paused) {
          videoEl.pause();
        }
      }
    };

    try {
      ctx.fillStyle = '#10372B';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      stream = canvas.captureStream(30);
      videoEl.srcObject = stream;
    } catch {
      setUseCssFallback(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { rootMargin: '220px 0px' }
    );
    observer.observe(containerEl);

    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState !== 'hidden';
      syncPlayback();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isDisposed = true;
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (videoEl) {
        videoEl.pause();
        videoEl.srcObject = null;
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="aotms-footer-video-band"
      role="img"
      aria-label="AOTMS Luxury Indian Couture Film Showcase"
    >
      <div className="aotms-video-wordmark__stage">
        {!reducedMotion && !useCssFallback ? (
          <video
            ref={videoRef}
            className="aotms-video-wordmark__video"
            muted
            autoPlay
            loop
            playsInline
            preload="metadata"
            poster={POSTER_SRC}
            aria-hidden="true"
          />
        ) : reducedMotion ? (
          <img
            src={POSTER_SRC}
            alt=""
            className="aotms-video-wordmark__video"
            loading="lazy"
            aria-hidden="true"
          />
        ) : (
          <div className="aotms-video-wordmark__fallback" aria-hidden="true">
            {MONTAGE_SCENES.slice(0, 7).map((scene, idx) => (
              <img
                key={scene.src}
                src={scene.src}
                alt=""
                className="aotms-video-wordmark__fallback-slide"
                style={{ animationDelay: `${idx * 3}s` }}
                loading="lazy"
              />
            ))}
          </div>
        )}

        <svg
          className="aotms-video-wordmark__mask-svg"
          viewBox="0 0 1200 240"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <mask id={maskId} x="0" y="0" width="1200" height="240" maskUnits="userSpaceOnUse">
              <rect x="0" y="0" width="1200" height="240" fill="#FFFFFF" />
              <text
                x="600"
                y="236"
                textAnchor="middle"
                fill="#000000"
                className="aotms-video-wordmark__glyph"
              >
                AOTMS
              </text>
            </mask>
          </defs>

          <rect
            x="0"
            y="0"
            width="1200"
            height="240"
            fill="#10372B"
            mask={`url(#${maskId})`}
          />
        </svg>
      </div>
    </div>
  );
};
