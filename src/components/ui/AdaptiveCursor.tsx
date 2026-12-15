import { useEffect, useRef } from 'react';
import '@/styles/adaptive-cursor.css';

type CursorTone = 'on-emerald' | 'on-ivory' | 'on-gold';
type CursorMode = 'default' | 'view' | 'drag' | 'click' | 'hidden';

const ACTIVE_HTML_CLASS = 'aotms-cursor-active';

const INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';
const DRAG_CONTAINER_SELECTOR =
  '.aotms-rack__track, .aotms-pick__viewport, .aotms-reels__track, .aotms-cat-carousel__track';
const NON_DRAG_CONTROL_SELECTOR = [
  '.aotms-rack__wish-btn',
  '.aotms-rack__bag-btn',
  '.aotms-rack__inspect-btn',
  '.aotms-pick__wish-btn',
  '.aotms-pick__bag-btn',
  '.aotms-pick__detail-btn',
].join(', ');
const PRODUCT_IMAGE_SELECTOR = [
  '.aotms-arch-card__frame',
  '.aotms-try__stage-frame',
  '.aotms-try__thumb-media',
  '.aotms-pick__card-media',
  '.aotms-rack__media',
  '.aotms-rack-qv__media',
  '.aotms-detail__viewport',
  '.aotms-film__viewport',
  '.aotms-reel-card__media',
  '.aotms-lightbox__media',
  '.aotms-bridal__frame',
  '.aotms-bridal__thumb-media',
  '.aotms-prod-modal__media',
  '.aotms-store-item__media',
  '.aotms-cat-circle__media',
  '.aotms-showcase-card__media',
  '.aotms-mega__card-media',
].join(', ');
const INTERACTIVE_SELECTOR =
  'button:not(:disabled), a[href], [role="button"]:not([aria-disabled="true"]), label[for]';

interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface ClickSurfaceStyle {
  key: string;
  bg: string;
  border: string;
  text: string;
  shadow: string;
}

const ROOT_IVORY: RgbColor = { r: 248, g: 243, b: 232, a: 1 };
const EMERALD_LUM = 0.0442; // #173F36
const IVORY_LUM = 0.8371; // #F3EBDD
const CLICK_TEXT_LIGHT = '#f8f3e8';
const CLICK_TEXT_DARK = '#13312a';
const LIGHT_TEXT_LUM = 0.903;
const DARK_TEXT_LUM = 0.027;
const DEFAULT_CLICK_STYLE: ClickSurfaceStyle = {
  key: 'rgba(242, 235, 220, 0.94)|rgba(197, 163, 77, 0.8)|#13312a',
  bg: 'rgba(242, 235, 220, 0.94)',
  border: 'rgba(197, 163, 77, 0.8)',
  text: CLICK_TEXT_DARK,
  shadow: '0 8px 22px -6px rgba(41, 37, 31, 0.22), 0 0 12px rgba(197, 163, 77, 0.24)',
};

const LENS_ZOOM = 1.6;
const LENS_HALF = 48; // Matches 96px x 96px centered .aotms-cursor__lens
const MIRROR_SCROLL_SELECTOR =
  '.aotms-rack__track, .aotms-pick__viewport, .aotms-reels__track, .aotms-store-drawer__body, .aotms-drawer';
const MIRROR_SOURCE_DIALOG_SELECTOR =
  '.aotms-store-drawer, .aotms-drawer, .aotms-prod-modal__dialog, .aotms-rack-qv__dialog, .aotms-lightbox__dialog';

function clampChannel(v: number): number {
  return Math.round(Math.min(255, Math.max(0, v)));
}

function mixRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  return {
    r: clampChannel(a.r + (b.r - a.r) * t),
    g: clampChannel(a.g + (b.g - a.g) * t),
    b: clampChannel(a.b + (b.b - a.b) * t),
    a: 1,
  };
}

function parseColorToken(raw: string): RgbColor | null {
  const token = raw.trim();
  if (!token || token === 'none') return null;
  if (token === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };

  const rgbMatch = token.match(
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i,
  );
  if (rgbMatch) {
    let alpha = 1;
    if (rgbMatch[4] !== undefined) {
      alpha = rgbMatch[4].endsWith('%')
        ? parseFloat(rgbMatch[4]) / 100
        : Number(rgbMatch[4]);
    }
    return {
      r: Number(rgbMatch[1]),
      g: Number(rgbMatch[2]),
      b: Number(rgbMatch[3]),
      a: Math.min(1, Math.max(0, alpha)),
    };
  }

  const hexMatch = token.match(/^#([0-9a-f]{3,8})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
      return { r, g, b, a };
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      return { r, g, b, a };
    }
  }

  return null;
}

function splitTopLevelCssList(raw: string): string[] {
  const items: string[] = [];
  let depth = 0;
  let start = 0;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      items.push(raw.slice(start, i).trim());
      start = i + 1;
    }
  }

  const tail = raw.slice(start).trim();
  if (tail) items.push(tail);
  return items;
}

function extractGradientLayerColor(layer: string): RgbColor | null {
  if (!layer || layer === 'none' || !/gradient\(/i.test(layer)) return null;
  const matches = layer.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/gi);
  if (!matches || matches.length === 0) return null;

  const stops = matches
    .map((token) => parseColorToken(token))
    .filter((c): c is RgbColor => c !== null);
  if (stops.length === 0) return null;

  const hasZeroAlphaStop = stops.some((stop) => stop.a <= 0.02);
  const maxAlpha = Math.max(...stops.map((stop) => stop.a));
  if (hasZeroAlphaStop || maxAlpha < 0.55) {
    return null;
  }

  const opaqueStops = stops.filter((stop) => stop.a >= 0.45);
  const source = opaqueStops.length > 0 ? opaqueStops : stops;
  return source[Math.floor(source.length / 2)];
}

function compositeOver(fg: RgbColor, bg: RgbColor): RgbColor {
  const a = fg.a + bg.a * (1 - fg.a);
  if (a <= 0.001) {
    return { r: 0, g: 0, b: 0, a: 0 };
  }
  return {
    r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
    g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
    b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
    a,
  };
}

function channelLuminance(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance({ r, g, b }: RgbColor): number {
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

function contrastRatio(lumA: number, lumB: number): number {
  const bright = Math.max(lumA, lumB);
  const dark = Math.min(lumA, lumB);
  return (bright + 0.05) / (dark + 0.05);
}

function classifyBackgroundTone(color: RgbColor): CursorTone {
  const { r, g, b } = color;
  const bgLum = relativeLuminance(color);
  const chromaRatio = (r - b) / Math.max(1, r);

  /* Detect Antique / Warm / Soft Gold surfaces while keeping Sand Beige & Champagne on-ivory */
  if (
    r >= 150 &&
    g >= 110 &&
    b <= 150 &&
    r >= g &&
    g > b &&
    r - b >= 65 &&
    chromaRatio >= 0.32
  ) {
    return 'on-gold';
  }

  /* Compare WCAG contrast against Ivory (#F3EBDD) vs Deep Emerald (#173F36) */
  const ivoryContrast = contrastRatio(bgLum, IVORY_LUM);
  const emeraldContrast = contrastRatio(bgLum, EMERALD_LUM);

  return ivoryContrast >= emeraldContrast ? 'on-emerald' : 'on-ivory';
}

function resolveClickSurface(color: RgbColor): ClickSurfaceStyle {
  const { r, g, b } = color;
  const bgLum = relativeLuminance(color);
  const chromaRatio = (r - b) / Math.max(1, r);

  const isGold =
    r >= 150 &&
    g >= 110 &&
    b <= 150 &&
    r >= g &&
    g > b &&
    r - b >= 65 &&
    chromaRatio >= 0.32;
  const isEmerald = !isGold && g >= r + 10 && g >= b - 4 && bgLum < 0.22;
  const isBurgundy =
    !isGold &&
    r >= 70 &&
    r >= g + 22 &&
    r >= b + 14 &&
    b >= g - 12 &&
    bgLum < 0.24;
  const isIvoryChampagne =
    !isGold &&
    bgLum >= 0.48 &&
    r >= g - 4 &&
    g >= b - 4 &&
    r - b <= 68;

  let fill: RgbColor;
  let text: string;
  let border: string;
  let shadow: string;

  if (isGold) {
    fill = mixRgb(color, { r: 222, g: 194, b: 116, a: 1 }, 0.32);
    text = CLICK_TEXT_DARK;
    border = 'rgba(248, 243, 232, 0.86)';
    shadow = '0 8px 22px -6px rgba(41, 37, 31, 0.34), 0 0 14px rgba(248, 243, 232, 0.28)';
  } else if (isEmerald) {
    fill = mixRgb(color, { r: 62, g: 132, b: 112, a: 1 }, 0.38);
    text = CLICK_TEXT_LIGHT;
    border = 'rgba(217, 191, 120, 0.74)';
    shadow = '0 8px 22px -6px rgba(8, 22, 18, 0.45), 0 0 14px rgba(197, 163, 77, 0.24)';
  } else if (isBurgundy) {
    fill = mixRgb(color, { r: 162, g: 92, b: 102, a: 1 }, 0.38);
    text = CLICK_TEXT_LIGHT;
    border = 'rgba(217, 191, 120, 0.78)';
    shadow = '0 8px 22px -6px rgba(38, 14, 18, 0.48), 0 0 14px rgba(217, 191, 120, 0.22)';
  } else if (isIvoryChampagne) {
    fill =
      bgLum >= 0.8
        ? mixRgb(color, { r: 232, g: 221, b: 200, a: 1 }, 0.36)
        : mixRgb(color, { r: 248, g: 243, b: 232, a: 1 }, 0.36);
    text = CLICK_TEXT_DARK;
    border = 'rgba(197, 163, 77, 0.8)';
    shadow = '0 8px 22px -6px rgba(41, 37, 31, 0.22), 0 0 12px rgba(197, 163, 77, 0.24)';
  } else {
    if (bgLum < 0.16) {
      fill = mixRgb(color, { r: 248, g: 243, b: 232, a: 1 }, 0.14);
    } else if (bgLum < 0.34) {
      fill = mixRgb(color, { r: 24, g: 22, b: 20, a: 1 }, 0.18);
    } else if (bgLum < 0.78) {
      fill = mixRgb(color, { r: 248, g: 243, b: 232, a: 1 }, 0.2);
    } else {
      fill = mixRgb(color, { r: 226, g: 218, b: 204, a: 1 }, 0.14);
    }

    const fillLum = relativeLuminance(fill);
    const useLightText =
      contrastRatio(fillLum, LIGHT_TEXT_LUM) >= contrastRatio(fillLum, DARK_TEXT_LUM);

    text = useLightText ? CLICK_TEXT_LIGHT : CLICK_TEXT_DARK;
    border = useLightText
      ? 'rgba(217, 191, 120, 0.72)'
      : 'rgba(197, 163, 77, 0.78)';
    shadow = useLightText
      ? '0 8px 22px -6px rgba(12, 12, 12, 0.42), 0 0 12px rgba(217, 191, 120, 0.2)'
      : '0 8px 22px -6px rgba(41, 37, 31, 0.24), 0 0 12px rgba(197, 163, 77, 0.2)';
  }

  const bg = `rgba(${fill.r}, ${fill.g}, ${fill.b}, 0.94)`;
  return {
    key: `${bg}|${border}|${text}`,
    bg,
    border,
    text,
    shadow,
  };
}

function sampleEffectiveBackground(target: Element | null): RgbColor {
  let accum: RgbColor = { r: 0, g: 0, b: 0, a: 0 };
  let el: Element | null = target;

  while (el && el !== document.documentElement) {
    const style = window.getComputedStyle(el);

    if (style.backgroundImage && style.backgroundImage !== 'none') {
      const layers = splitTopLevelCssList(style.backgroundImage);
      for (const layer of layers) {
        const layerColor = extractGradientLayerColor(layer);
        if (layerColor && layerColor.a > 0.01) {
          accum = compositeOver(accum, layerColor);
          if (accum.a >= 0.96) return accum;
        }
      }
    }

    const bgColor = parseColorToken(style.backgroundColor);
    if (bgColor && bgColor.a > 0.01) {
      accum = compositeOver(accum, bgColor);
      if (accum.a >= 0.96) return accum;
    }

    el = el.parentElement;
  }

  return compositeOver(accum, ROOT_IVORY);
}

function isMagnifierMode(mode: CursorMode): boolean {
  return mode === 'view' || mode === 'default';
}

function resolveMirrorSource(target: Element | null): Element | null {
  if (!target) return document.querySelector('main');

  const dialogEl = target.closest(MIRROR_SOURCE_DIALOG_SELECTOR);
  if (dialogEl) return dialogEl;

  const navEl = target.closest('.aotms-navbar');
  if (navEl) return navEl;

  const pinWrapEl = target.closest('.aotms-pick__pin-wrap');
  if (pinWrapEl) return pinWrapEl;

  const sectionEl = target.closest('section, footer');
  if (sectionEl) return sectionEl;

  return document.querySelector('main');
}

function collectScrollablePairs(
  sourceRoot: Element,
  cloneRoot: Element,
): Array<[Element, Element]> {
  const origList = Array.from(sourceRoot.querySelectorAll(MIRROR_SCROLL_SELECTOR));
  const cloneList = Array.from(cloneRoot.querySelectorAll(MIRROR_SCROLL_SELECTOR));
  const count = Math.min(origList.length, cloneList.length);
  const pairs: Array<[Element, Element]> = [];

  for (let i = 0; i < count; i++) {
    const origEl = origList[i];
    const cloneEl = cloneList[i];
    cloneEl.scrollLeft = origEl.scrollLeft;
    cloneEl.scrollTop = origEl.scrollTop;
    pairs.push([origEl, cloneEl]);
  }

  return pairs;
}

function buildSanitizedClone(source: Element): {
  cloneEl: HTMLElement;
  scrollPairs: Array<[Element, Element]>;
  origRail: HTMLElement | null;
  cloneRail: HTMLElement | null;
  needsSettleRefresh: boolean;
} {
  const rect = source.getBoundingClientRect();
  const cloneEl = source.cloneNode(true) as HTMLElement;
  let needsSettleRefresh = false;

  if (source.tagName === 'SECTION') {
    cloneEl.querySelectorAll('[role="dialog"]').forEach((dialog) => {
      dialog.remove();
    });
  }

  if (cloneEl.hasAttribute('id')) {
    cloneEl.removeAttribute('id');
  }
  cloneEl.querySelectorAll('[id]').forEach((node) => {
    node.removeAttribute('id');
  });

  cloneEl
    .querySelectorAll('a, button, input, select, textarea, [tabindex]')
    .forEach((node) => {
      node.setAttribute('tabindex', '-1');
    });

  cloneEl.setAttribute('aria-hidden', 'true');

  const origImgs = source.querySelectorAll('img');
  const cloneImgs = cloneEl.querySelectorAll('img');
  const imgCount = Math.min(origImgs.length, cloneImgs.length);
  for (let i = 0; i < imgCount; i++) {
    const origImg = origImgs[i];
    const cloneImg = cloneImgs[i];
    cloneImg.loading = 'eager';
    if (origImg.complete && origImg.naturalWidth > 0) {
      const opacity = window.getComputedStyle(origImg).opacity;
      if (opacity && opacity !== '0') {
        cloneImg.style.opacity = opacity;
      }
    } else {
      needsSettleRefresh = true;
    }
  }

  if (!needsSettleRefresh) {
    const animatedNodes = source.querySelectorAll(
      '.aotms-reveal, .aotms-arch-card, .aotms-reel-card, .aotms-film__frame, .aotms-hero__reveal-item',
    );
    for (const node of animatedNodes) {
      if (parseFloat(window.getComputedStyle(node).opacity) < 0.98) {
        needsSettleRefresh = true;
        break;
      }
    }
  }

  if (source.classList.contains('aotms-pick__pin-wrap')) {
    const parentSection = source.closest('section');
    if (parentSection) {
      const sectionStyle = window.getComputedStyle(parentSection);
      cloneEl.style.backgroundColor = sectionStyle.backgroundColor;
      cloneEl.style.backgroundImage = sectionStyle.backgroundImage;
    }
  }

  cloneEl.style.position = 'relative';
  cloneEl.style.top = '0';
  cloneEl.style.left = '0';
  cloneEl.style.right = 'auto';
  cloneEl.style.bottom = 'auto';
  cloneEl.style.margin = '0';
  cloneEl.style.transform = 'none';
  cloneEl.style.maxWidth = 'none';
  cloneEl.style.minWidth = '0';
  cloneEl.style.pointerEvents = 'none';
  cloneEl.style.boxSizing = 'border-box';
  cloneEl.style.width = `${rect.width.toFixed(2)}px`;
  cloneEl.style.height = `${rect.height.toFixed(2)}px`;

  const scrollPairs = collectScrollablePairs(source, cloneEl);
  const origRail = source.classList.contains('aotms-pick__pin-wrap')
    ? source.querySelector<HTMLElement>('.aotms-pick__rail')
    : null;
  const cloneRail = origRail
    ? cloneEl.querySelector<HTMLElement>('.aotms-pick__rail')
    : null;

  return { cloneEl, scrollPairs, origRail, cloneRail, needsSettleRefresh };
}

function isDraggableHorizontalContainer(el: Element): boolean {
  if (el.classList.contains('aotms-reels__track')) {
    return el.scrollWidth > el.clientWidth + 4;
  }
  return true;
}

function resolveCursorContext(
  target: Element | null,
  activeDrag: boolean,
): {
  mode: CursorMode;
  label: string;
} {
  if (!target) {
    return { mode: 'default', label: '' };
  }

  if (target.closest(INPUT_SELECTOR)) {
    return { mode: 'hidden', label: '' };
  }

  if (activeDrag) {
    return { mode: 'drag', label: 'DRAG' };
  }

  const mediaEl = target.closest(PRODUCT_IMAGE_SELECTOR);
  const interactiveEl = target.closest(INTERACTIVE_SELECTOR);

  if (mediaEl && interactiveEl) {
    if (mediaEl.contains(interactiveEl) && mediaEl !== interactiveEl) {
      return { mode: 'click', label: 'CLICK' };
    }
    return { mode: 'view', label: 'VIEW' };
  }

  if (mediaEl) {
    return { mode: 'view', label: 'VIEW' };
  }

  if (interactiveEl) {
    return { mode: 'click', label: 'CLICK' };
  }

  const dragEl = target.closest(DRAG_CONTAINER_SELECTOR);
  if (dragEl && isDraggableHorizontalContainer(dragEl)) {
    return { mode: 'drag', label: 'DRAG' };
  }

  return { mode: 'default', label: '' };
}

/**
 * Shared global Adaptive Chameleon Cursor for desktop fine pointers.
 * Samples effective multi-layer backgrounds to switch smoothly between
 * Ivory/Gold, Emerald/Gold, and Emerald/Ivory palettes with frame-rate-independent
 * requestAnimationFrame trailing, zero pointer-move React re-renders, and subtle gold ripples.
 */
export function AdaptiveCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringPosRef = useRef<HTMLDivElement>(null);
  const dotPosRef = useRef<HTMLDivElement>(null);
  const mirrorHostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const rippleLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let enabled = false;
    let visible = false;
    let activeDrag = false;
    let dragOrigin: { x: number; y: number } | null = null;
    let lastTouchTime = -Infinity;

    let mouseX = -100;
    let mouseY = -100;
    let dotX = -100;
    let dotY = -100;
    let ringX = -100;
    let ringY = -100;
    let latestPointerTarget: Element | null = null;
    let pointerDirty = false;
    let scrollDirty = false;
    let rectDirty = true;

    let rafId: number | null = null;
    let toneDebounceTimer: number | null = null;
    let hoverResampleTimer: number | null = null;
    let postInteractionTimers: number[] = [];
    let settleTimers: number[] = [];
    let lastSampleTime = 0;
    let lastSampledElement: Element | null = null;
    let currentTone: CursorTone = 'on-ivory';
    let pendingTone: CursorTone = 'on-ivory';
    let currentClickKey = DEFAULT_CLICK_STYLE.key;
    let pendingClickStyle: ClickSurfaceStyle = DEFAULT_CLICK_STYLE;
    let currentMode: CursorMode = 'default';
    let mirrorSourceEl: Element | null = null;
    let mirrorCloneEl: HTMLElement | null = null;
    let mirrorScrollPairs: Array<[Element, Element]> = [];
    let cachedOrigRail: HTMLElement | null = null;
    let cachedCloneRail: HTMLElement | null = null;
    let cachedSrcRect: { left: number; top: number; width: number; height: number } | null = null;
    let mirrorObserver: MutationObserver | null = null;
    let rootObserver: MutationObserver | null = null;
    let mirrorRefreshTimer: number | null = null;
    let mediaLoadTimer: number | null = null;
    let resizeTimer: number | null = null;
    let lensActive = false;

    const setRootAttr = (name: string, value: string) => {
      rootRef.current?.setAttribute(name, value);
    };

    const setLensActive = (active: boolean) => {
      if (active !== lensActive) {
        lensActive = active;
        setRootAttr('data-lens', active ? 'true' : 'false');
      }
    };

    const clearMirrorRefreshTimer = () => {
      if (mirrorRefreshTimer !== null) {
        window.clearTimeout(mirrorRefreshTimer);
        mirrorRefreshTimer = null;
      }
    };

    const clearMediaLoadTimer = () => {
      if (mediaLoadTimer !== null) {
        window.clearTimeout(mediaLoadTimer);
        mediaLoadTimer = null;
      }
    };

    const clearSettleTimers = () => {
      if (settleTimers.length === 0) return;
      for (const timerId of settleTimers) {
        window.clearTimeout(timerId);
      }
      settleTimers = [];
    };

    const disconnectMirrorObserver = () => {
      if (mirrorObserver) {
        mirrorObserver.disconnect();
        mirrorObserver = null;
      }
    };

    const clearMirror = () => {
      clearMirrorRefreshTimer();
      clearMediaLoadTimer();
      clearSettleTimers();
      disconnectMirrorObserver();
      mirrorSourceEl = null;
      mirrorCloneEl = null;
      mirrorScrollPairs = [];
      cachedOrigRail = null;
      cachedCloneRail = null;
      cachedSrcRect = null;
      rectDirty = true;
      if (mirrorHostRef.current) {
        mirrorHostRef.current.replaceChildren();
      }
      setLensActive(false);
    };

    const syncMirrorTransform = (syncScrollState: boolean) => {
      const hostEl = mirrorHostRef.current;
      if (
        !isMagnifierMode(currentMode) ||
        !mirrorSourceEl ||
        !mirrorCloneEl ||
        !hostEl ||
        !mirrorSourceEl.isConnected
      ) {
        setLensActive(false);
        return;
      }

      if (syncScrollState) {
        for (const [origEl, cloneNode] of mirrorScrollPairs) {
          if (cloneNode.scrollLeft !== origEl.scrollLeft) {
            cloneNode.scrollLeft = origEl.scrollLeft;
          }
          if (cloneNode.scrollTop !== origEl.scrollTop) {
            cloneNode.scrollTop = origEl.scrollTop;
          }
        }

        if (
          cachedOrigRail &&
          cachedCloneRail &&
          cachedCloneRail.style.transform !== cachedOrigRail.style.transform
        ) {
          cachedCloneRail.style.transform = cachedOrigRail.style.transform;
        }
      }

      if (rectDirty || !cachedSrcRect) {
        const box = mirrorSourceEl.getBoundingClientRect();
        if (box.width < 1 || box.height < 1) {
          setLensActive(false);
          return;
        }
        const curW = parseFloat(mirrorCloneEl.style.width) || 0;
        const curH = parseFloat(mirrorCloneEl.style.height) || 0;
        if (Math.abs(curW - box.width) > 0.5) {
          mirrorCloneEl.style.width = `${box.width.toFixed(2)}px`;
        }
        if (Math.abs(curH - box.height) > 0.5) {
          mirrorCloneEl.style.height = `${box.height.toFixed(2)}px`;
        }
        cachedSrcRect = {
          left: box.left,
          top: box.top,
          width: box.width,
          height: box.height,
        };
        rectDirty = false;
      }

      const tx = LENS_HALF - (ringX - cachedSrcRect.left) * LENS_ZOOM;
      const ty = LENS_HALF - (ringY - cachedSrcRect.top) * LENS_ZOOM;
      hostEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${LENS_ZOOM})`;
      setLensActive(true);
    };

    const rebuildMirrorClone = (source: Element) => {
      const hostEl = mirrorHostRef.current;
      if (!hostEl) return;

      clearMirrorRefreshTimer();
      clearSettleTimers();
      disconnectMirrorObserver();

      const { cloneEl, scrollPairs, origRail, cloneRail, needsSettleRefresh } =
        buildSanitizedClone(source);
      hostEl.replaceChildren(cloneEl);
      mirrorSourceEl = source;
      mirrorCloneEl = cloneEl;
      mirrorScrollPairs = scrollPairs;
      cachedOrigRail = origRail;
      cachedCloneRail = cloneRail;
      cachedSrcRect = null;
      rectDirty = true;

      if (needsSettleRefresh) {
        for (const delay of [350, 950]) {
          const timerId = window.setTimeout(() => {
            if (
              enabled &&
              visible &&
              isMagnifierMode(currentMode) &&
              mirrorSourceEl === source &&
              source.isConnected
            ) {
              rebuildMirrorClone(source);
              syncMirrorTransform(true);
            }
          }, delay);
          settleTimers.push(timerId);
        }
      }

      mirrorObserver = new MutationObserver(() => {
        if (
          !enabled ||
          !visible ||
          !isMagnifierMode(currentMode) ||
          mirrorSourceEl !== source ||
          !source.isConnected
        ) {
          return;
        }
        clearMirrorRefreshTimer();
        mirrorRefreshTimer = window.setTimeout(() => {
          mirrorRefreshTimer = null;
          if (
            enabled &&
            visible &&
            isMagnifierMode(currentMode) &&
            mirrorSourceEl === source &&
            source.isConnected
          ) {
            rebuildMirrorClone(source);
            syncMirrorTransform(true);
          }
        }, 110);
      });

      mirrorObserver.observe(source, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'src'],
      });
    };

    const writeClickCssVars = (style: ClickSurfaceStyle) => {
      const el = rootRef.current;
      if (!el || style.key === currentClickKey) return;
      currentClickKey = style.key;
      el.style.setProperty('--cursor-click-bg', style.bg);
      el.style.setProperty('--cursor-click-border', style.border);
      el.style.setProperty('--cursor-click-text', style.text);
      el.style.setProperty('--cursor-click-shadow', style.shadow);
    };

    const clearHoverResampleTimer = () => {
      if (hoverResampleTimer !== null) {
        window.clearTimeout(hoverResampleTimer);
        hoverResampleTimer = null;
      }
    };

    const clearPostInteractionTimers = () => {
      if (postInteractionTimers.length === 0) return;
      for (const timerId of postInteractionTimers) {
        window.clearTimeout(timerId);
      }
      postInteractionTimers = [];
    };

    const setMode = (nextMode: CursorMode, nextLabel: string) => {
      if (nextMode !== currentMode) {
        currentMode = nextMode;
        setRootAttr('data-mode', nextMode);
      }
      if (labelRef.current && labelRef.current.textContent !== nextLabel) {
        labelRef.current.textContent = nextLabel;
      }
    };

    const applySurface = (
      nextTone: CursorTone,
      nextClickStyle: ClickSurfaceStyle,
      immediate = false,
    ) => {
      if (immediate) {
        if (toneDebounceTimer !== null) {
          window.clearTimeout(toneDebounceTimer);
          toneDebounceTimer = null;
        }
        pendingTone = nextTone;
        pendingClickStyle = nextClickStyle;
        if (nextTone !== currentTone) {
          currentTone = nextTone;
          setRootAttr('data-tone', currentTone);
        }
        writeClickCssVars(nextClickStyle);
        return;
      }

      if (nextTone === currentTone && nextClickStyle.key === currentClickKey) {
        if (toneDebounceTimer !== null) {
          window.clearTimeout(toneDebounceTimer);
          toneDebounceTimer = null;
        }
        pendingTone = nextTone;
        pendingClickStyle = nextClickStyle;
        return;
      }

      if (
        pendingTone === nextTone &&
        pendingClickStyle.key === nextClickStyle.key &&
        toneDebounceTimer !== null
      ) {
        return;
      }

      pendingTone = nextTone;
      pendingClickStyle = nextClickStyle;
      if (toneDebounceTimer !== null) {
        window.clearTimeout(toneDebounceTimer);
      }
      toneDebounceTimer = window.setTimeout(() => {
        if (pendingTone !== currentTone) {
          currentTone = pendingTone;
          setRootAttr('data-tone', currentTone);
        }
        writeClickCssVars(pendingClickStyle);
        toneDebounceTimer = null;
      }, 55);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      pointerDirty = false;
      scrollDirty = false;
    };

    const renderCursorPositions = () => {
      if (ringPosRef.current) {
        ringPosRef.current.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      }
      if (dotPosRef.current) {
        dotPosRef.current.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0)`;
      }
    };

    const sampleElement = (
      target: Element | null,
      immediateTone = false,
      syncScrollState = false,
    ) => {
      const now = performance.now();
      const ctx = resolveCursorContext(target, activeDrag);
      setMode(ctx.mode, ctx.label);

      if (isMagnifierMode(ctx.mode)) {
        const nextSource = resolveMirrorSource(target);
        if (nextSource) {
          if (
            nextSource !== mirrorSourceEl ||
            !mirrorCloneEl ||
            !mirrorSourceEl.isConnected
          ) {
            rebuildMirrorClone(nextSource);
            syncMirrorTransform(true);
          } else {
            syncMirrorTransform(syncScrollState);
          }
        } else {
          setLensActive(false);
        }
      } else {
        setLensActive(false);
        clearMirrorRefreshTimer();
      }

      const elementChanged = target !== lastSampledElement;
      if (elementChanged && ctx.mode === 'click') {
        clearHoverResampleTimer();
        hoverResampleTimer = window.setTimeout(() => {
          hoverResampleTimer = null;
          if (enabled && visible && currentMode === 'click') {
            sampleAtPoint(mouseX, mouseY, true, false);
          }
        }, 200);
      }

      if (
        immediateTone ||
        elementChanged ||
        (ctx.mode === 'click' && now - lastSampleTime >= 80)
      ) {
        lastSampledElement = target;
        lastSampleTime = now;
        const effectiveBg = sampleEffectiveBackground(target);
        const sampledTone = classifyBackgroundTone(effectiveBg);
        const sampledClickStyle = resolveClickSurface(effectiveBg);
        applySurface(sampledTone, sampledClickStyle, immediateTone);
      }
    };

    const sampleAtPoint = (
      x: number,
      y: number,
      immediateTone = false,
      syncScrollState = false,
    ) => {
      const target = document.elementFromPoint(x, y);
      sampleElement(target, immediateTone, syncScrollState);
    };

    const runFrame = () => {
      rafId = null;
      if (!enabled) return;

      const hadPointer = pointerDirty;
      const hadScroll = scrollDirty;
      pointerDirty = false;
      scrollDirty = false;

      if (hadPointer) {
        dotX = mouseX;
        dotY = mouseY;
        ringX = mouseX;
        ringY = mouseY;
        renderCursorPositions();

        const targetEl =
          latestPointerTarget && latestPointerTarget.isConnected
            ? latestPointerTarget
            : document.elementFromPoint(mouseX, mouseY);

        if (!visible) {
          visible = true;
          sampleElement(targetEl, true, true);
          document.documentElement.classList.add(ACTIVE_HTML_CLASS);
          setRootAttr('data-visible', 'true');
        } else {
          sampleElement(targetEl, false, hadScroll);
        }
      } else if (hadScroll && visible) {
        const targetEl = document.elementFromPoint(mouseX, mouseY);
        sampleElement(targetEl, false, true);
      }
    };

    const scheduleFrame = () => {
      if (rafId === null && enabled) {
        rafId = window.requestAnimationFrame(runFrame);
      }
    };

    const scheduleDeferredResample = (delays: readonly number[] = [100, 280]) => {
      if (!enabled || !visible) return;
      clearPostInteractionTimers();
      for (const delay of delays) {
        const timerId = window.setTimeout(() => {
          if (enabled && visible) {
            rectDirty = true;
            sampleAtPoint(mouseX, mouseY, true, true);
          }
        }, delay);
        postInteractionTimers.push(timerId);
      }
    };

    const hideCursor = () => {
      visible = false;
      activeDrag = false;
      dragOrigin = null;
      latestPointerTarget = null;
      clearMirror();
      stopLoop();
      clearHoverResampleTimer();
      clearPostInteractionTimers();
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
        resizeTimer = null;
      }
      if (toneDebounceTimer !== null) {
        window.clearTimeout(toneDebounceTimer);
        toneDebounceTimer = null;
      }
      document.documentElement.classList.remove(ACTIVE_HTML_CLASS);
      setRootAttr('data-visible', 'false');
      setRootAttr('data-pressed', 'false');
    };

    const disableCursor = () => {
      enabled = false;
      hideCursor();
    };

    const evaluateCapability = () => {
      const canEnable = finePointerQuery.matches && !reducedMotionQuery.matches;
      if (!canEnable) {
        disableCursor();
      } else {
        enabled = true;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!enabled || event.pointerType !== 'mouse') return;
      if (performance.now() - lastTouchTime < 600) return;

      mouseX = event.clientX;
      mouseY = event.clientY;
      latestPointerTarget = event.target instanceof Element ? event.target : null;
      pointerDirty = true;

      if (dragOrigin && !activeDrag) {
        const dx = mouseX - dragOrigin.x;
        const dy = mouseY - dragOrigin.y;
        if (dx * dx + dy * dy > 36) {
          activeDrag = true;
        }
      }

      clearHoverResampleTimer();
      clearPostInteractionTimers();
      scheduleFrame();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!enabled || event.pointerType !== 'mouse' || event.button !== 0) return;
      if (performance.now() - lastTouchTime < 600) return;

      setRootAttr('data-pressed', 'true');

      const target =
        event.target instanceof Element
          ? event.target
          : document.elementFromPoint(event.clientX, event.clientY);

      const dragContainer = target?.closest(DRAG_CONTAINER_SELECTOR);
      if (
        dragContainer &&
        isDraggableHorizontalContainer(dragContainer) &&
        !target?.closest(NON_DRAG_CONTROL_SELECTOR)
      ) {
        dragOrigin = { x: event.clientX, y: event.clientY };
      } else {
        dragOrigin = null;
      }

      const layer = rippleLayerRef.current;
      if (!layer) return;

      const ripple = document.createElement('span');
      ripple.className = 'aotms-cursor__ripple';
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      layer.appendChild(ripple);

      const cleanupTimer = window.setTimeout(() => {
        ripple.remove();
      }, 600);

      ripple.addEventListener(
        'animationend',
        () => {
          window.clearTimeout(cleanupTimer);
          ripple.remove();
        },
        { once: true },
      );
    };

    const handlePointerUp = () => {
      if (!enabled) return;
      activeDrag = false;
      dragOrigin = null;
      setRootAttr('data-pressed', 'false');
      if (visible) {
        rectDirty = true;
        sampleAtPoint(mouseX, mouseY, false, true);
      }
    };

    const handleClick = () => {
      scheduleDeferredResample([120, 320]);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        scheduleDeferredResample([120, 320]);
      }
    };

    const handleScroll = () => {
      if (!enabled || !visible) return;
      scrollDirty = true;
      rectDirty = true;
      scheduleFrame();
    };

    const handleNavigation = () => {
      if (!enabled) return;
      clearMirror();
      if (visible) {
        scheduleDeferredResample([80, 280, 650]);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        hideCursor();
      } else if (enabled && visible) {
        rectDirty = true;
        scheduleDeferredResample([80, 240]);
      }
    };

    const handleMediaLoad = (event: Event) => {
      if (!enabled || !visible || !isMagnifierMode(currentMode) || !mirrorSourceEl) {
        return;
      }
      const loadedEl = event.target;
      if (loadedEl instanceof HTMLImageElement && mirrorSourceEl.contains(loadedEl)) {
        clearMediaLoadTimer();
        mediaLoadTimer = window.setTimeout(() => {
          mediaLoadTimer = null;
          if (
            enabled &&
            visible &&
            isMagnifierMode(currentMode) &&
            mirrorSourceEl &&
            mirrorSourceEl.isConnected
          ) {
            rebuildMirrorClone(mirrorSourceEl);
            syncMirrorTransform(true);
          }
        }, 80);
      }
    };

    const handleResize = () => {
      if (!enabled || !visible || !isMagnifierMode(currentMode) || !mirrorSourceEl) {
        return;
      }
      rectDirty = true;
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        if (
          enabled &&
          visible &&
          isMagnifierMode(currentMode) &&
          mirrorSourceEl &&
          mirrorSourceEl.isConnected
        ) {
          rebuildMirrorClone(mirrorSourceEl);
          syncMirrorTransform(true);
        }
      }, 150);
    };

    const handleTouchStart = () => {
      lastTouchTime = performance.now();
      hideCursor();
    };

    evaluateCapability();
    setRootAttr('data-tone', currentTone);
    setRootAttr('data-mode', currentMode);
    setRootAttr('data-visible', 'false');
    setRootAttr('data-lens', 'false');

    const rootContainer = document.getElementById('top') ?? document.body;
    const mainContainer = document.getElementById('main-content');
    rootObserver = new MutationObserver(() => {
      if (!enabled || !visible) return;
      rectDirty = true;
      if (mirrorSourceEl && !mirrorSourceEl.isConnected) {
        clearMirror();
      }
      scheduleDeferredResample([80, 280]);
    });
    if (rootContainer) {
      rootObserver.observe(rootContainer, { childList: true });
    }
    if (mainContainer && mainContainer !== rootContainer) {
      rootObserver.observe(mainContainer, { childList: true });
    }

    finePointerQuery.addEventListener('change', evaluateCapability);
    reducedMotionQuery.addEventListener('change', evaluateCapability);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    window.addEventListener('click', handleClick, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });
    window.addEventListener('hashchange', handleNavigation, { passive: true });
    window.addEventListener('popstate', handleNavigation, { passive: true });
    window.addEventListener('aotms:viewchange', handleNavigation);
    window.addEventListener('blur', hideCursor);
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('load', handleMediaLoad, true);
    document.addEventListener('mouseleave', hideCursor);

    return () => {
      disableCursor();
      if (rootObserver) {
        rootObserver.disconnect();
        rootObserver = null;
      }
      finePointerQuery.removeEventListener('change', evaluateCapability);
      reducedMotionQuery.removeEventListener('change', evaluateCapability);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', handleNavigation);
      window.removeEventListener('popstate', handleNavigation);
      window.removeEventListener('aotms:viewchange', handleNavigation);
      window.removeEventListener('blur', hideCursor);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('load', handleMediaLoad, true);
      document.removeEventListener('mouseleave', hideCursor);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="aotms-cursor"
      data-tone="on-ivory"
      data-mode="default"
      data-visible="false"
      data-pressed="false"
      data-lens="false"
      aria-hidden="true"
    >
      <div ref={rippleLayerRef} className="aotms-cursor__ripples" />
      <div ref={ringPosRef} className="aotms-cursor__ring-pos">
        <div className="aotms-cursor__ring">
          <div className="aotms-cursor__lens" aria-hidden="true">
            <div ref={mirrorHostRef} className="aotms-cursor__mirror-host" />
          </div>
          <div className="aotms-cursor__glass-sheen" aria-hidden="true" />
          <span ref={labelRef} className="aotms-cursor__label" />
        </div>
      </div>
      <div ref={dotPosRef} className="aotms-cursor__dot-pos">
        <div className="aotms-cursor__dot" />
      </div>
    </div>
  );
}
