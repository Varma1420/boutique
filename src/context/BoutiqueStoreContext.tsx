import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { resolveProductPricing } from '@/config/pricing';

export interface BoutiqueProduct {
  readonly id: string;
  readonly name: string;
  readonly collection: string;
  readonly imageSrc: string;
  readonly archiveCode?: string;
  readonly sectionHref: string;
  readonly priceInr?: number | null;
}

export interface BagItem {
  readonly product: BoutiqueProduct;
  readonly quantity: number;
}

export type DrawerKind = 'wishlist' | 'bag' | null;

export interface StoreFeedback {
  readonly text: string;
  readonly actionLabel?: string;
  readonly targetDrawer?: Exclude<DrawerKind, null>;
}

interface BoutiqueStoreValue {
  wishlist: readonly BoutiqueProduct[];
  wishlistCount: number;
  isWishlisted: (id: string) => boolean;
  toggleWishlist: (product: BoutiqueProduct) => void;
  removeFromWishlist: (id: string) => void;

  bag: readonly BagItem[];
  bagCount: number;
  getBagQuantity: (id: string) => number;
  addToBag: (product: BoutiqueProduct, quantity?: number) => void;
  updateBagQuantity: (id: string, delta: number) => void;
  removeFromBag: (id: string) => void;
  moveWishlistToBag: (product: BoutiqueProduct) => void;

  activeDrawer: DrawerKind;
  openWishlist: () => void;
  openBag: () => void;
  closeDrawer: () => void;

  setRackScrollLeft: (left: number) => void;
  getRackScrollLeft: () => number;
  registerRackRestorer: (fn: ((left: number) => void) | null) => void;
  returnToCollection: () => void;

  feedback: StoreFeedback | null;
  dismissFeedback: () => void;
}

const WISHLIST_STORAGE_KEY = 'aotms_wishlist_v1';
const BAG_STORAGE_KEY = 'aotms_bag_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isValidProduct(candidate: unknown): candidate is BoutiqueProduct {
  if (!candidate || typeof candidate !== 'object') return false;
  const item = candidate as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.collection === 'string' &&
    typeof item.imageSrc === 'string' &&
    typeof item.sectionHref === 'string'
  );
}

function readInitialWishlist(): BoutiqueProduct[] {
  const parsed = readStoredJson<unknown[]>(WISHLIST_STORAGE_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isValidProduct);
}

function readInitialBag(): BagItem[] {
  const parsed = readStoredJson<unknown[]>(BAG_STORAGE_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((entry): entry is BagItem => {
    if (!entry || typeof entry !== 'object') return false;
    const bagEntry = entry as Record<string, unknown>;
    return (
      isValidProduct(bagEntry.product) &&
      typeof bagEntry.quantity === 'number' &&
      Number.isFinite(bagEntry.quantity) &&
      bagEntry.quantity >= 1
    );
  });
}

const BoutiqueStoreContext = createContext<BoutiqueStoreValue | null>(null);

export function BoutiqueStoreProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<BoutiqueProduct[]>(readInitialWishlist);
  const [bag, setBag] = useState<BagItem[]>(readInitialBag);
  const [activeDrawer, setActiveDrawer] = useState<DrawerKind>(null);
  const [feedback, setFeedback] = useState<StoreFeedback | null>(null);
  const timerRef = useRef<number | null>(null);
  const rackScrollLeftRef = useRef(0);
  const rackRestorerRef = useRef<((left: number) => void) | null>(null);
  const activeDrawerRef = useRef<DrawerKind>(null);
  const ignoringPopRef = useRef(false);

  activeDrawerRef.current = activeDrawer;

  useEffect(() => {
    const handlePopState = () => {
      if (ignoringPopRef.current) {
        ignoringPopRef.current = false;
        return;
      }
      if (activeDrawerRef.current === 'bag' && window.history.state?.aotmsDrawer !== 'bag') {
        setActiveDrawer(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const showFeedback = useCallback((next: StoreFeedback) => {
    setFeedback(next);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setFeedback(null);
      timerRef.current = null;
    }, 2800);
  }, []);

  const dismissFeedback = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setFeedback(null);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      /* Ignore storage quota errors */
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      /* Ignore storage quota errors */
    }
  }, [bag]);

  const isWishlisted = useCallback(
    (id: string) => wishlist.some((item) => item.id === id),
    [wishlist],
  );

  const toggleWishlist = useCallback(
    (product: BoutiqueProduct) => {
      const normalizedProduct: BoutiqueProduct = {
        ...product,
        priceInr: resolveProductPricing(product.id).sellingPriceInr,
      };
      setWishlist((prev) => {
        const exists = prev.some((item) => item.id === normalizedProduct.id);
        if (exists) {
          showFeedback({
            text: `Removed ${normalizedProduct.name} from your wishlist.`,
            actionLabel: 'View Wishlist',
            targetDrawer: 'wishlist',
          });
          return prev.filter((item) => item.id !== normalizedProduct.id);
        }
        showFeedback({
          text: `Saved ${normalizedProduct.name} to your wishlist.`,
          actionLabel: 'View Wishlist',
          targetDrawer: 'wishlist',
        });
        return [normalizedProduct, ...prev];
      });
    },
    [showFeedback],
  );

  const removeFromWishlist = useCallback(
    (id: string) => {
      setWishlist((prev) => {
        const target = prev.find((item) => item.id === id);
        if (target) {
          showFeedback({ text: `Removed ${target.name} from your wishlist.` });
        }
        return prev.filter((item) => item.id !== id);
      });
    },
    [showFeedback],
  );

  const getBagQuantity = useCallback(
    (id: string) => bag.find((entry) => entry.product.id === id)?.quantity ?? 0,
    [bag],
  );

  const addToBag = useCallback(
    (product: BoutiqueProduct, quantity = 1) => {
      const qtyToAdd = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
      const normalizedProduct: BoutiqueProduct = {
        ...product,
        priceInr: resolveProductPricing(product.id).sellingPriceInr,
      };

      setBag((prev) => {
        const idx = prev.findIndex((entry) => entry.product.id === normalizedProduct.id);
        if (idx >= 0) {
          return prev.map((entry, i) =>
            i === idx
              ? { ...entry, product: normalizedProduct, quantity: entry.quantity + qtyToAdd }
              : entry,
          );
        }
        return [{ product: normalizedProduct, quantity: qtyToAdd }, ...prev];
      });
      showFeedback({
        text:
          qtyToAdd > 1
            ? `Added ${qtyToAdd} × ${normalizedProduct.name} to your shopping bag.`
            : `Added ${normalizedProduct.name} to your shopping bag.`,
        actionLabel: 'View Bag',
        targetDrawer: 'bag',
      });
    },
    [showFeedback],
  );

  const updateBagQuantity = useCallback(
    (id: string, delta: number) => {
      setBag((prev) => {
        const target = prev.find((entry) => entry.product.id === id);
        if (!target) return prev;
        const nextQty = target.quantity + delta;
        if (nextQty <= 0) {
          showFeedback({ text: `Removed ${target.product.name} from your bag.` });
          return prev.filter((entry) => entry.product.id !== id);
        }
        return prev.map((entry) =>
          entry.product.id === id ? { ...entry, quantity: nextQty } : entry,
        );
      });
    },
    [showFeedback],
  );

  const removeFromBag = useCallback(
    (id: string) => {
      setBag((prev) => {
        const target = prev.find((entry) => entry.product.id === id);
        if (target) {
          showFeedback({ text: `Removed ${target.product.name} from your bag.` });
        }
        return prev.filter((entry) => entry.product.id !== id);
      });
    },
    [showFeedback],
  );

  const moveWishlistToBag = useCallback(
    (product: BoutiqueProduct) => {
      addToBag(product);
      setWishlist((prev) => prev.filter((item) => item.id !== product.id));
    },
    [addToBag],
  );

  const openWishlist = useCallback(() => setActiveDrawer('wishlist'), []);

  const openBag = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.state?.aotmsDrawer !== 'bag') {
      const baseState =
        window.history.state && typeof window.history.state === 'object'
          ? window.history.state
          : {};
      window.history.pushState({ ...baseState, aotmsDrawer: 'bag' }, '');
    }
    setActiveDrawer('bag');
  }, []);

  const closeDrawer = useCallback(() => {
    const wasBag = activeDrawerRef.current === 'bag';
    setActiveDrawer(null);
    if (wasBag && typeof window !== 'undefined' && window.history.state?.aotmsDrawer === 'bag') {
      ignoringPopRef.current = true;
      window.history.back();
    }
  }, []);

  const setRackScrollLeft = useCallback((left: number) => {
    rackScrollLeftRef.current = left;
  }, []);

  const getRackScrollLeft = useCallback(() => rackScrollLeftRef.current, []);

  const registerRackRestorer = useCallback((fn: ((left: number) => void) | null) => {
    rackRestorerRef.current = fn;
  }, []);

  const returnToCollection = useCallback(() => {
    closeDrawer();
    if (typeof window === 'undefined') return;

    window.requestAnimationFrame(() => {
      const rackEl = document.getElementById('the-rack');
      if (rackEl) {
        const rect = rackEl.getBoundingClientRect();
        if (rect.top < -80 || rect.bottom < 160 || rect.top > window.innerHeight * 0.65) {
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          rackEl.scrollIntoView({
            behavior: reduced ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }
      rackRestorerRef.current?.(rackScrollLeftRef.current);
    });
  }, [closeDrawer]);

  const wishlistCount = wishlist.length;
  const bagCount = useMemo(
    () => bag.reduce((sum, entry) => sum + entry.quantity, 0),
    [bag],
  );

  const value = useMemo<BoutiqueStoreValue>(
    () => ({
      wishlist,
      wishlistCount,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      bag,
      bagCount,
      getBagQuantity,
      addToBag,
      updateBagQuantity,
      removeFromBag,
      moveWishlistToBag,
      activeDrawer,
      openWishlist,
      openBag,
      closeDrawer,
      setRackScrollLeft,
      getRackScrollLeft,
      registerRackRestorer,
      returnToCollection,
      feedback,
      dismissFeedback,
    }),
    [
      wishlist,
      wishlistCount,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      bag,
      bagCount,
      getBagQuantity,
      addToBag,
      updateBagQuantity,
      removeFromBag,
      moveWishlistToBag,
      activeDrawer,
      openWishlist,
      openBag,
      closeDrawer,
      setRackScrollLeft,
      getRackScrollLeft,
      registerRackRestorer,
      returnToCollection,
      feedback,
      dismissFeedback,
    ],
  );

  return (
    <BoutiqueStoreContext.Provider value={value}>{children}</BoutiqueStoreContext.Provider>
  );
}

export function useBoutiqueStore(): BoutiqueStoreValue {
  const ctx = useContext(BoutiqueStoreContext);
  if (!ctx) {
    throw new Error('useBoutiqueStore must be used inside BoutiqueStoreProvider');
  }
  return ctx;
}
