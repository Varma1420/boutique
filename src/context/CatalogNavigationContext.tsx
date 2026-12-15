import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { ScrollTrigger, prefersReducedMotion } from '@/lib/gsap';

export type SiteView = 'home' | 'collections';

export type FashionSectionId =
  | 'south-indian-collection'
  | 'north-indian-collection'
  | 'lehenga-collection'
  | 'bridal-showcase'
  | 'ethnic-contemporary'
  | 'jewellery-accessories';

export type CollectionViewKey = 'overview' | FashionSectionId | 'atelier';

export interface CatalogNavigationPreset {
  readonly sectionId: string;
  readonly subCategory?: string;
  readonly fabric?: string;
  readonly occasion?: string;
  readonly style?: string;
  readonly colour?: string;
  readonly nonce: number;
}

export interface NavigateToCollectionInput {
  readonly sectionId: string;
  readonly subCategory?: string;
  readonly fabric?: string;
  readonly occasion?: string;
  readonly style?: string;
  readonly colour?: string;
}

interface CatalogNavigationContextValue {
  activeView: SiteView;
  activeCollectionId: CollectionViewKey;
  activePreset: CatalogNavigationPreset | null;
  curtainCleared: boolean;
  isNavbarVisible: boolean;
  setCurtainCleared: (cleared: boolean) => void;
  openExplore: (collectionId?: CollectionViewKey) => void;
  goHome: () => void;
  navigateToCollection: (input: NavigateToCollectionInput) => void;
  clearPresetForSection: (sectionId: string) => void;
}

const FASHION_SECTION_IDS = new Set<string>([
  'south-indian-collection',
  'north-indian-collection',
  'lehenga-collection',
  'bridal-showcase',
  'ethnic-contemporary',
  'jewellery-accessories',
]);

const ATELIER_SECTION_IDS = new Set<string>([
  'six-moods',
  'try-the-look',
  'pick-a-silk',
  'the-rack',
  'rack-detail',
  'muse-film',
  'muse-reels',
  'bridal',
]);

function resolveCollectionKeyFromSection(sectionId: string): CollectionViewKey {
  if (FASHION_SECTION_IDS.has(sectionId)) {
    return sectionId as FashionSectionId;
  }
  if (ATELIER_SECTION_IDS.has(sectionId) || sectionId === 'atelier') {
    return 'atelier';
  }
  return 'overview';
}

function resolveStateFromHash(hash: string): {
  view: SiteView;
  collectionId: CollectionViewKey;
} | null {
  const normalized = hash.replace(/^#/, '').trim();
  if (!normalized || normalized === 'hero' || normalized === 'top') {
    return { view: 'collections', collectionId: 'overview' };
  }
  if (normalized === 'footer' || normalized === 'main-content') {
    return null;
  }
  if (normalized === 'collections' || normalized === 'shop-by-category') {
    return { view: 'collections', collectionId: 'overview' };
  }
  if (FASHION_SECTION_IDS.has(normalized)) {
    return { view: 'collections', collectionId: normalized as FashionSectionId };
  }
  if (ATELIER_SECTION_IDS.has(normalized) || normalized === 'atelier') {
    return { view: 'collections', collectionId: 'atelier' };
  }
  return null;
}

function pushHashSafely(hash: string) {
  if (typeof window === 'undefined') return;
  const normalizedHash = hash.startsWith('#') ? hash : `#${hash}`;
  if (window.location.hash !== normalizedHash) {
    try {
      window.history.pushState(null, '', normalizedHash);
    } catch {
      window.location.hash = normalizedHash;
    }
  }
}

function notifyViewChanged() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('aotms:viewchange'));
  window.requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

const CatalogNavigationContext = createContext<CatalogNavigationContextValue | null>(null);

export function CatalogNavigationProvider({ children }: { children: ReactNode }) {
  const initialHashState =
    typeof window !== 'undefined' ? resolveStateFromHash(window.location.hash) : null;

  const initialCollectionId = initialHashState?.collectionId ?? 'overview';

  const [activeView, setActiveView] = useState<SiteView>(initialHashState?.view ?? 'collections');
  const [activeCollectionId, setActiveCollectionId] = useState<CollectionViewKey>(initialCollectionId);
  const [activePreset, setActivePreset] = useState<CatalogNavigationPreset | null>(null);
  const [curtainCleared, setCurtainCleared] = useState<boolean>(
    initialCollectionId !== 'overview' || prefersReducedMotion(),
  );

  const isNavbarVisible = activeCollectionId !== 'overview' || curtainCleared;

  const openExplore = useCallback((collectionId: CollectionViewKey = 'overview') => {
    setActiveView('collections');
    setActiveCollectionId(collectionId);
    setActivePreset(null);
    setCurtainCleared(collectionId !== 'overview' || prefersReducedMotion());

    const targetHash =
      collectionId === 'overview'
        ? '#collections'
        : collectionId === 'atelier'
          ? '#atelier'
          : `#${collectionId}`;
    pushHashSafely(targetHash);

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      notifyViewChanged();
    }
  }, []);

  const goHome = useCallback(() => {
    setActiveView('collections');
    setActiveCollectionId('overview');
    setActivePreset(null);
    setCurtainCleared(prefersReducedMotion());
    pushHashSafely('#top');

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      notifyViewChanged();
    }
  }, []);

  const navigateToCollection = useCallback((input: NavigateToCollectionInput) => {
    const resolvedCollection = resolveCollectionKeyFromSection(input.sectionId);

    setActiveView('collections');
    setActiveCollectionId(resolvedCollection);
    setCurtainCleared(resolvedCollection !== 'overview' || prefersReducedMotion());
    setActivePreset({
      ...input,
      nonce: Date.now() + Math.random(),
    });

    pushHashSafely(`#${input.sectionId}`);

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      notifyViewChanged();
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const target = document.getElementById(input.sectionId);
          if (target) {
            target.scrollIntoView({
              behavior: prefersReducedMotion() ? 'auto' : 'smooth',
              block: 'start',
            });
          } else {
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
          ScrollTrigger.refresh();
        });
      });
    }
  }, []);

  const clearPresetForSection = useCallback((sectionId: string) => {
    setActivePreset((prev) => (prev?.sectionId === sectionId ? null : prev));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const syncFromHash = () => {
      const next = resolveStateFromHash(window.location.hash);
      if (!next) return;
      setActiveView(next.view);
      setActiveCollectionId(next.collectionId);
      setCurtainCleared(next.collectionId !== 'overview' || prefersReducedMotion());
      notifyViewChanged();
    };

    const handleHomeAnchorClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest('a[href="#hero"], a[href="#top"]');
      if (!anchor) return;
      event.preventDefault();
      goHome();
    };

    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    document.addEventListener('click', handleHomeAnchorClick);

    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
      document.removeEventListener('click', handleHomeAnchorClick);
    };
  }, [goHome]);

  return (
    <CatalogNavigationContext.Provider
      value={{
        activeView,
        activeCollectionId,
        activePreset,
        curtainCleared,
        isNavbarVisible,
        setCurtainCleared,
        openExplore,
        goHome,
        navigateToCollection,
        clearPresetForSection,
      }}
    >
      {children}
    </CatalogNavigationContext.Provider>
  );
}

export function useCatalogNavigation(): CatalogNavigationContextValue {
  const ctx = useContext(CatalogNavigationContext);
  if (!ctx) {
    throw new Error('useCatalogNavigation must be used inside CatalogNavigationProvider');
  }
  return ctx;
}
