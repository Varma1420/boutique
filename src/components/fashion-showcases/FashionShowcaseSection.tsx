import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, Heart, RotateCcw, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { ProductDetailModal, type ProductDetailModalItem } from '@/components/store';
import { Button, GoldDivider, PriceTag } from '@/components/ui';
import { resolveProductPricing } from '@/config/pricing';
import type { FashionSectionId, WomenCatalogItem } from '@/config/womenCatalog';
import { useBoutiqueStore } from '@/context/BoutiqueStoreContext';
import { useCatalogNavigation } from '@/context/CatalogNavigationContext';
import '@/styles/fashion-showcases.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

type PriceRangeFilter = 'all' | 'under-15000' | '15000-35000' | 'above-35000' | 'price-on-request';

export interface FashionShowcaseSectionProps {
  id: FashionSectionId;
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  subtitle: string;
  surfaceTone?: 'ivory' | 'white' | 'champagne';
  items: readonly WomenCatalogItem[];
}

/**
 * Reusable Royal White / Ivory / Champagne Women's Fashion Showcase Section.
 * Includes sub-category pill tabs, multi-attribute real-data filters,
 * PriceTag integration, Wishlist & Bag actions, and ProductDetailModal.
 */
export function FashionShowcaseSection({
  id,
  eyebrow,
  titlePrefix,
  titleAccent,
  subtitle,
  surfaceTone = 'ivory',
  items,
}: FashionShowcaseSectionProps) {
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('All');
  const [selectedColour, setSelectedColour] = useState<string>('All');
  const [selectedFabric, setSelectedFabric] = useState<string>('All');
  const [selectedOccasion, setSelectedOccasion] = useState<string>('All');
  const [selectedStyle, setSelectedStyle] = useState<string>('All');
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceRangeFilter>('all');
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [detailItem, setDetailItem] = useState<ProductDetailModalItem | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const addedTimerRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { isWishlisted, toggleWishlist, addToBag, getBagQuantity } = useBoutiqueStore();
  const { activePreset, clearPresetForSection } = useCatalogNavigation();

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  /* Apply Mega Menu / Shop by Category navigation filter presets cleanly */
  useEffect(() => {
    if (!activePreset || activePreset.sectionId !== id) return;

    setSelectedSubCategory(activePreset.subCategory ?? 'All');
    setSelectedFabric(activePreset.fabric ?? 'All');
    setSelectedOccasion(activePreset.occasion ?? 'All');
    setSelectedStyle(activePreset.style ?? 'All');
    setSelectedColour(activePreset.colour ?? 'All');
    setSelectedSize('All');
    setSelectedPriceRange('all');

    if (
      activePreset.fabric ||
      activePreset.occasion ||
      activePreset.style ||
      activePreset.colour
    ) {
      setFiltersExpanded(true);
    }

    clearPresetForSection(id);
  }, [activePreset, clearPresetForSection, id]);

  const subCategories = useMemo(
    () => ['All', ...Array.from(new Set(items.map((item) => item.subCategory)))],
    [items],
  );
  const colours = useMemo(
    () => ['All', ...Array.from(new Set(items.map((item) => item.colour)))],
    [items],
  );
  const fabrics = useMemo(
    () => ['All', ...Array.from(new Set(items.map((item) => item.fabric)))],
    [items],
  );
  const occasions = useMemo(
    () => ['All', ...Array.from(new Set(items.map((item) => item.occasion)))],
    [items],
  );
  const styles = useMemo(
    () => ['All', ...Array.from(new Set(items.map((item) => item.style)))],
    [items],
  );
  const sizes = useMemo(() => {
    const allSizes = items.flatMap((item) => item.sizes ?? []);
    return allSizes.length > 0 ? ['All', ...Array.from(new Set(allSizes))] : [];
  }, [items]);

  const hasConfirmedPrices = useMemo(
    () => items.some((item) => resolveProductPricing(item.id).isPriced),
    [items],
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedSubCategory !== 'All' && item.subCategory !== selectedSubCategory) return false;
      if (selectedColour !== 'All' && item.colour !== selectedColour) return false;
      if (selectedFabric !== 'All' && item.fabric !== selectedFabric) return false;
      if (selectedOccasion !== 'All' && item.occasion !== selectedOccasion) return false;
      if (selectedStyle !== 'All' && item.style !== selectedStyle) return false;
      if (selectedSize !== 'All' && !(item.sizes ?? []).includes(selectedSize)) return false;

      if (selectedPriceRange !== 'all') {
        const priced = resolveProductPricing(item.id).sellingPriceInr;
        if (selectedPriceRange === 'price-on-request') return priced === null;
        if (priced === null) return false;
        if (selectedPriceRange === 'under-15000' && priced >= 15000) return false;
        if (selectedPriceRange === '15000-35000' && (priced < 15000 || priced > 35000)) {
          return false;
        }
        if (selectedPriceRange === 'above-35000' && priced <= 35000) return false;
      }

      return true;
    });
  }, [
    items,
    selectedColour,
    selectedFabric,
    selectedOccasion,
    selectedPriceRange,
    selectedSize,
    selectedStyle,
    selectedSubCategory,
  ]);

  const activeFilterCount = [
    selectedSubCategory !== 'All',
    selectedColour !== 'All',
    selectedFabric !== 'All',
    selectedOccasion !== 'All',
    selectedStyle !== 'All',
    selectedSize !== 'All',
    selectedPriceRange !== 'all',
  ].filter(Boolean).length;

  const resetAllFilters = () => {
    setSelectedSubCategory('All');
    setSelectedColour('All');
    setSelectedFabric('All');
    setSelectedOccasion('All');
    setSelectedStyle('All');
    setSelectedSize('All');
    setSelectedPriceRange('all');
  };

  const getFallbackThumbnailSvg = (item: WomenCatalogItem) => {
    const label = item.subCategory.replace(/[&<>"]/g, '');
    const bg = item.atelierCard?.accentHex ? '#29251F' : '#29251F';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 180"><rect width="120" height="180" fill="${bg}"/><rect x="8" y="8" width="104" height="164" fill="none" stroke="#D4AF37" stroke-opacity="0.65"/><text x="60" y="84" text-anchor="middle" fill="#E8D9A8" font-family="Georgia,serif" font-size="11">AOTMS</text><text x="60" y="102" text-anchor="middle" fill="#FFFEFA" font-family="sans-serif" font-size="7">${label}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  const toStoreProduct = (item: WomenCatalogItem) => ({
    id: item.id,
    name: item.name,
    collection: item.sectionName,
    imageSrc: item.image ? item.image.src : getFallbackThumbnailSvg(item),
    sectionHref: `#${item.sectionId}`,
    priceInr: resolveProductPricing(item.id).sellingPriceInr,
  });

  const handleAddToBag = (item: WomenCatalogItem) => {
    addToBag(toStoreProduct(item));
    setJustAddedId(item.id);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAddedId(null);
    }, 1400);
  };

  const handleOpenDetail = (item: WomenCatalogItem) => {
    setDetailItem({
      id: item.id,
      name: item.name,
      collection: `${item.sectionName} — ${item.subCategory}`,
      imageSrc: item.image ? item.image.src : getFallbackThumbnailSvg(item),
      imageWidth: item.image?.width ?? 832,
      imageHeight: item.image?.height ?? 1248,
      aspectRatio: '2/3',
      atelierCard: item.atelierCard,
      colourTone: `${item.colour} • ${item.fabric}`,
      detailNote: `${item.editorialNote} Ideal for ${item.occasion.toLowerCase()} occasions.`,
      sectionHref: `#${item.sectionId}`,
    });
  };

  const showcaseAccent =
    id === 'bridal-showcase' || id === 'lehenga-collection'
      ? 'ruby'
      : id === 'jewellery-accessories'
        ? 'emerald'
        : 'default';

  return (
    <Section
      id={id}
      surface={surfaceTone === 'white' ? 'white' : surfaceTone === 'champagne' ? 'champagne' : 'ivory'}
      spacing="default"
      borderTop
      borderBottom
      data-accent={showcaseAccent}
      className={`aotms-showcase aotms-showcase--${surfaceTone}`}
      aria-labelledby={`${id}-heading`}
    >
      <Container size="wide">
        <Reveal>
          <header className="aotms-showcase__header">
            <span className="type-eyebrow">{eyebrow}</span>
            <h2 id={`${id}-heading`} className="type-h1">
              {titlePrefix}{' '}
              <span className="aotms-showcase__title-accent">{titleAccent}</span>
            </h2>
            <div className="aotms-showcase__divider">
              <GoldDivider variant="ornament" align="center" />
            </div>
            <p className="type-lead aotms-showcase__subtitle">{subtitle}</p>
          </header>
        </Reveal>

        {/* Sub-category quick tabs */}
        <div
          className="aotms-showcase__tabs"
          role="tablist"
          aria-label={`${eyebrow} subcategories`}
        >
          {subCategories.map((cat) => {
            const isActive = selectedSubCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={[
                  'aotms-showcase__tab',
                  isActive ? 'aotms-showcase__tab--active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => setSelectedSubCategory(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Filter bar */}
        <div className="aotms-showcase__toolbar">
          <div className="aotms-showcase__toolbar-left">
            <button
              type="button"
              className="aotms-showcase__filter-toggle"
              aria-expanded={filtersExpanded}
              onClick={() => setFiltersExpanded((prev) => !prev)}
            >
              <SlidersHorizontal size={13} strokeWidth={1.7} aria-hidden="true" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="aotms-showcase__filter-badge">{activeFilterCount}</span>
              )}
            </button>

            <span className="aotms-showcase__count">
              Showing {filteredItems.length} of {items.length} curated pieces
            </span>
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              className="aotms-showcase__reset-btn"
              onClick={resetAllFilters}
            >
              <RotateCcw size={12} strokeWidth={1.7} aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {filtersExpanded && (
          <div
            className="aotms-showcase__filters-panel"
            role="region"
            aria-label={`Filter ${eyebrow}`}
          >
            <label className="aotms-filter-field">
              <span className="aotms-filter-field__label">Colour</span>
              <select
                className="aotms-filter-field__select"
                value={selectedColour}
                onChange={(e) => setSelectedColour(e.target.value)}
              >
                {colours.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Colours' : c}
                  </option>
                ))}
              </select>
            </label>

            <label className="aotms-filter-field">
              <span className="aotms-filter-field__label">Fabric</span>
              <select
                className="aotms-filter-field__select"
                value={selectedFabric}
                onChange={(e) => setSelectedFabric(e.target.value)}
              >
                {fabrics.map((f) => (
                  <option key={f} value={f}>
                    {f === 'All' ? 'All Fabrics' : f}
                  </option>
                ))}
              </select>
            </label>

            <label className="aotms-filter-field">
              <span className="aotms-filter-field__label">Occasion</span>
              <select
                className="aotms-filter-field__select"
                value={selectedOccasion}
                onChange={(e) => setSelectedOccasion(e.target.value)}
              >
                {occasions.map((o) => (
                  <option key={o} value={o}>
                    {o === 'All' ? 'All Occasions' : o}
                  </option>
                ))}
              </select>
            </label>

            <label className="aotms-filter-field">
              <span className="aotms-filter-field__label">Style</span>
              <select
                className="aotms-filter-field__select"
                value={selectedStyle}
                onChange={(e) => setSelectedStyle(e.target.value)}
              >
                {styles.map((s) => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'All Styles' : s}
                  </option>
                ))}
              </select>
            </label>

            {sizes.length > 0 && (
              <label className="aotms-filter-field">
                <span className="aotms-filter-field__label">Size</span>
                <select
                  className="aotms-filter-field__select"
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                >
                  {sizes.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz === 'All' ? 'All Sizes' : sz}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="aotms-filter-field">
              <span className="aotms-filter-field__label">Price Range</span>
              <select
                className="aotms-filter-field__select"
                value={selectedPriceRange}
                onChange={(e) => setSelectedPriceRange(e.target.value as PriceRangeFilter)}
              >
                <option value="all">All Prices</option>
                {hasConfirmedPrices && (
                  <>
                    <option value="under-15000">Under ₹15,000</option>
                    <option value="15000-35000">₹15,000 – ₹35,000</option>
                    <option value="above-35000">Above ₹35,000</option>
                  </>
                )}
                <option value="price-on-request">Price on Request</option>
              </select>
            </label>
          </div>
        )}

        {/* Product Grid */}
        {filteredItems.length === 0 ? (
          <div className="aotms-showcase__empty">
            <p className="type-lead">No pieces match the selected filter combination.</p>
            <Button variant="gold" size="sm" onClick={resetAllFilters}>
              Reset All Filters
            </Button>
          </div>
        ) : (
          <div className="aotms-showcase__grid">
            {filteredItems.map((item) => {
              const wishlisted = isWishlisted(item.id);
              const bagQty = getBagQuantity(item.id);
              const justAdded = justAddedId === item.id;

              return (
                <motion.article
                  key={item.id}
                  className="aotms-showcase-card"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, ease: SILK_EASE }}
                >
                  <button
                    type="button"
                    aria-pressed={wishlisted}
                    aria-label={
                      wishlisted
                        ? `Remove ${item.name} from wishlist`
                        : `Save ${item.name} to wishlist`
                    }
                    className={[
                      'aotms-showcase-card__wish',
                      wishlisted ? 'aotms-showcase-card__wish--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => toggleWishlist(toStoreProduct(item))}
                  >
                    <Heart
                      size={14}
                      strokeWidth={1.6}
                      fill={wishlisted ? '#C5A34A' : 'none'}
                      color={wishlisted ? '#7D5D2C' : 'currentColor'}
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    className="aotms-showcase-card__media"
                    aria-label={`Quick view ${item.name}`}
                    onClick={() => handleOpenDetail(item)}
                  >
                    {item.image ? (
                      <img
                        src={item.image.src}
                        alt={`${item.name} — ${item.subCategory}`}
                        width={item.image.width}
                        height={item.image.height}
                        loading="lazy"
                        decoding="async"
                        className="aotms-showcase-card__img"
                        style={
                          item.objectPosition
                            ? { objectPosition: item.objectPosition }
                            : undefined
                        }
                      />
                    ) : (
                      <div
                        className="aotms-showcase-card__plaque"
                        style={{
                          background:
                            item.atelierCard?.bgGradient ??
                            'linear-gradient(155deg, #522959 0%, #29132E 100%)',
                          color: item.atelierCard?.accentHex ?? '#E8D9A8',
                        }}
                      >
                        <span className="aotms-showcase-card__plaque-kicker">
                          AOTMS Atelier Lookbook
                        </span>
                        <span className="aotms-showcase-card__plaque-crest" aria-hidden="true">
                          &#10022;
                        </span>
                        <span className="aotms-showcase-card__plaque-title">
                          {item.atelierCard?.crestTitle ?? item.subCategory}
                        </span>
                        <span className="aotms-showcase-card__plaque-sub">
                          {item.atelierCard?.toneLabel ?? item.colour}
                        </span>
                        <span className="aotms-showcase-card__plaque-craft">
                          {item.atelierCard?.craftLine ?? item.fabric}
                        </span>
                      </div>
                    )}
                    <span className="aotms-showcase-card__quickview" aria-hidden="true">
                      Quick View
                    </span>
                  </button>

                  <div className="aotms-showcase-card__body">
                    <span className="aotms-showcase-card__cat">{item.subCategory}</span>
                    <h3 className="aotms-showcase-card__title">{item.name}</h3>
                    <span className="aotms-showcase-card__meta">
                      {item.fabric} · {item.colour} · {item.occasion}
                    </span>

                    <PriceTag
                      productId={item.id}
                      size="sm"
                      className="aotms-showcase-card__price"
                    />

                    <div className="aotms-showcase-card__actions">
                      <button
                        type="button"
                        className={[
                          'aotms-showcase-card__bag-btn',
                          justAdded ? 'aotms-showcase-card__bag-btn--added' : '',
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
                        className="aotms-showcase-card__detail-btn"
                        onClick={() => handleOpenDetail(item)}
                      >
                        <span>View Details</span>
                        <ArrowUpRight size={12} strokeWidth={1.7} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </Container>

      <ProductDetailModal item={detailItem} onClose={() => setDetailItem(null)} />
    </Section>
  );
}
