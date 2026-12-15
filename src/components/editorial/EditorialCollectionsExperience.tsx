import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Container } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { ShopByCategorySection } from '@/components/shop-by-category';
import { FashionShowcaseSection } from '@/components/fashion-showcases';
import { SixMoodsSection } from '@/components/six-moods';
import { TryTheLookSection } from '@/components/try-the-look';
import { PickASilkSection } from '@/components/pick-a-silk';
import { RACK_SAREE_ITEMS, TheRackSection, type RackSareeItem } from '@/components/the-rack';
import { RackDetailSection } from '@/components/rack-detail';
import { MuseFilmSection } from '@/components/muse-film';
import { MuseReelsSection } from '@/components/muse-reels';
import { BridalSection } from '@/components/bridal';
import { GoldDivider } from '@/components/ui';
import { ShowroomCurtainEntrance } from '@/components/hero';
import { AOTMS_ASSETS } from '@/config/assets';
import {
  BRIDAL_SHOWCASE_ITEMS,
  ETHNIC_CONTEMPORARY_ITEMS,
  JEWELLERY_ACCESSORIES_ITEMS,
  LEHENGA_ITEMS,
  NORTH_INDIAN_ITEMS,
  SOUTH_INDIAN_ITEMS,
  type WomenCatalogItem,
} from '@/config/womenCatalog';
import {
  useCatalogNavigation,
  type FashionSectionId,
} from '@/context/CatalogNavigationContext';
import '@/styles/editorial-collections.css';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

interface FocusedCollectionMeta {
  readonly id: FashionSectionId;
  readonly eyebrow: string;
  readonly titlePrefix: string;
  readonly titleAccent: string;
  readonly subtitle: string;
  readonly editorialNote: string;
  readonly surfaceTone: 'ivory' | 'white' | 'champagne';
  readonly items: readonly WomenCatalogItem[];
}

const COLLECTION_META_MAP: Readonly<Record<FashionSectionId, FocusedCollectionMeta>> = {
  'south-indian-collection': {
    id: 'south-indian-collection',
    eyebrow: 'South Indian Heritage',
    titlePrefix: 'Temple Silks &',
    titleAccent: 'Handloom Icons.',
    subtitle:
      'Kanchipuram, Mysore, Uppada, Gadwal, Dharmavaram, Pochampally Ikat, traditional Langa Voni, Banarasi silk, and South Indian bridal weaves.',
    editorialNote:
      'Handwoven mulberry silks in emerald green, peacock teal, ruby maroon, royal blue, and mustard gold.',
    surfaceTone: 'ivory',
    items: SOUTH_INDIAN_ITEMS,
  },
  'north-indian-collection': {
    id: 'north-indian-collection',
    eyebrow: 'North Indian Couture',
    titlePrefix: 'Banarasi Silks,',
    titleAccent: 'Anarkalis & Royal Suits.',
    subtitle:
      'Heirloom Banarasi silk outfits, Punjabi suits, Patiala suits, Lucknowi Chikankari Anarkalis, Sharara sets, Gharara sets, and Bandhani.',
    editorialNote:
      'Celebratory North Indian silhouettes enriched with kadwa zari, gota patti, phulkari needlework, and chikankari.',
    surfaceTone: 'white',
    items: NORTH_INDIAN_ITEMS,
  },
  'lehenga-collection': {
    id: 'lehenga-collection',
    eyebrow: 'The Lehenga Atelier',
    titlePrefix: 'Bridal, Pastel &',
    titleAccent: 'Designer Lehengas.',
    subtitle:
      'Traditional red and maroon velvet bridal lehengas, royal blue, emerald green, pastel pink, lavender, champagne, mirror-work, zardozi, and floral lehengas.',
    editorialNote:
      'Exclusively curated flared lehengas, embroidered cholis, and bespoke bridal dupattas crafted for every wedding ceremony.',
    surfaceTone: 'champagne',
    items: LEHENGA_ITEMS,
  },
  'bridal-showcase': {
    id: 'bridal-showcase',
    eyebrow: 'The Bridal Archive',
    titlePrefix: 'Every Ceremony,',
    titleAccent: 'Uniquely Yours.',
    subtitle:
      'South Indian muhurtham sarees, North Indian bridal lehengas, wedding gowns, Haldi, Mehendi, reception wear, and bridesmaid edits.',
    editorialNote:
      'Heirloom wedding couture honouring regional ceremonies in vibrant crimson, emerald, turquoise, mustard, and ivory.',
    surfaceTone: 'ivory',
    items: BRIDAL_SHOWCASE_ITEMS,
  },
  'ethnic-contemporary': {
    id: 'ethnic-contemporary',
    eyebrow: "Modern Women's Couture",
    titlePrefix: 'Contemporary Drapes &',
    titleAccent: 'Gowns.',
    subtitle:
      'Indo-Western ensembles, evening gowns, wedding gowns, contemporary drapes, kurta and palazzo sets, straight-cut suits, festive and party wear.',
    editorialNote:
      'Modern silhouettes in sapphire blue, emerald, rose pink, mustard, and pearl ivory for cocktail nights and receptions.',
    surfaceTone: 'white',
    items: ETHNIC_CONTEMPORARY_ITEMS,
  },
  'jewellery-accessories': {
    id: 'jewellery-accessories',
    eyebrow: 'Heirloom Adornments',
    titlePrefix: 'Temple, Nakshi &',
    titleAccent: 'Kundan Jewellery.',
    subtitle:
      'Temple jewellery sets, antique gold necklaces, Nakshi jewellery, Kundan & Polki, bridal chokers & long harams, jhumkas, bangles, maang tikka, vaddanam, vanki, and hair accessories.',
    editorialNote:
      'Genuine handcrafted gold, ruby Kemp, uncut Polki, and freshwater pearl ornaments displayed exclusively as dedicated jewellery pieces.',
    surfaceTone: 'ivory',
    items: JEWELLERY_ACCESSORIES_ITEMS,
  },
};

const CURATED_COLOUR_LABELS = [
  'Emerald',
  'Royal Blue',
  'Ruby Red',
  'Rose Pink',
  'Mustard Gold',
  'Turquoise',
  'Royal Purple',
] as const;

const NORTH_INDIAN_HIGHLIGHTS = [
  'Banarasi Silk Outfits',
  'Punjabi Suits',
  'Patiala Suits',
  'Chikankari Anarkalis',
  'Sharara Sets',
  'Gharara Sets',
] as const;

const LEHENGA_HIGHLIGHTS = [
  'Traditional Red Bridal',
  'Maroon Velvet Bridal',
  'Rani Pink Designer',
  'Peacock Teal Embroidered',
  'Floral Organza',
  'Antique Gold Reception',
  'Contemporary Cape Lehenga',
  'Heritage Mirror-Work',
] as const;

export interface EditorialCollectionsExperienceProps {
  selectedRackId: string;
  selectedRackItem: RackSareeItem;
  onSelectRack: (id: string) => void;
  onInspectDetail: (id: string) => void;
  onBackToRack: () => void;
}

/**
 * Sabyasachi-Inspired Editorial Collection Discovery & Shopping Experience.
 * Preserves a single global Navbar (no duplicate top nav bar), eliminates flat beige
 * washes in favour of rich Indian jewel-toned fashion photography on Royal White & Gold surfaces,
 * and presents alternating wide 16:9 couture stories for North Indian Couture and The Lehenga Atelier.
 */
export function EditorialCollectionsExperience({
  selectedRackId,
  selectedRackItem,
  onSelectRack,
  onInspectDetail,
  onBackToRack,
}: EditorialCollectionsExperienceProps) {
  const shouldReduceMotion = useReducedMotion();
  const { activeCollectionId, openExplore } = useCatalogNavigation();

  const heroCampaignImg = AOTMS_ASSETS.hero[1];
  const southIndianBannerImg = AOTMS_ASSETS.pickASilk[3];
  const northBanarasiImg = AOTMS_ASSETS.northIndian[0];
  const northPatialaImg = AOTMS_ASSETS.northIndian[2];
  const northShararaImg = AOTMS_ASSETS.northIndian[4];
  const lehengaRaniPinkImg = AOTMS_ASSETS.lehengas[3];
  const lehengaTealImg = AOTMS_ASSETS.lehengas[10];
  const lehengaGoldImg = AOTMS_ASSETS.lehengas[2];
  const bridalBannerImg = AOTMS_ASSETS.museFilm[0];
  const contemporaryImg = AOTMS_ASSETS.tryTheLook.models[4];
  const templeJewelleryImg = AOTMS_ASSETS.jewellery[0];

  const focusedCollection: FocusedCollectionMeta | null =
    activeCollectionId !== 'overview' && activeCollectionId !== 'atelier'
      ? COLLECTION_META_MAP[activeCollectionId]
      : null;

  return (
    <div
      id="collections"
      className={
        activeCollectionId === 'overview'
          ? 'aotms-editorial-view aotms-editorial-view--overview'
          : 'aotms-editorial-view'
      }
    >
      {/* MODE A: EDITORIAL CAMPAIGN DISCOVERY OVERVIEW */}
      {activeCollectionId === 'overview' && (
        <div className="aotms-editorial-overview">
          <ShowroomCurtainEntrance>
            {/* Editorial Opening Campaign Masthead */}
            <section
              className="aotms-editorial-masthead"
              aria-labelledby="collections-masthead-title"
            >
              <img
                src={heroCampaignImg.src}
                alt=""
                width={heroCampaignImg.width}
                height={heroCampaignImg.height}
                className="aotms-editorial-masthead__img"
                loading="eager"
                decoding="async"
              />
              <div className="aotms-editorial-masthead__veil" aria-hidden="true" />
              <Container size="wide">
                <motion.div
                  className="aotms-editorial-masthead__content"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, ease: SILK_EASE }}
                >
                  <span className="aotms-editorial-masthead__eyebrow">
                    AOTMS — Women&apos;s Couture Archive
                  </span>
                  <h1 id="collections-masthead-title" className="aotms-editorial-masthead__title">
                    The Curated <span className="aotms-editorial-accent">Collections</span>
                  </h1>
                  <p className="aotms-editorial-masthead__sub">
                    South Indian handloom silks, North Indian bridal trousseaus, ceremonial
                    lehengas, contemporary silhouettes, and heirloom temple adornments.
                  </p>
                  <div className="aotms-colour-palette-strip" aria-label="Curated colour spectrum">
                    {CURATED_COLOUR_LABELS.map((label) => (
                      <span key={label} className="aotms-colour-pill">
                        <span>{label}</span>
                      </span>
                    ))}
                  </div>
                </motion.div>
              </Container>
            </section>

            {/* Compact Circular Shop by Category */}
            <ShopByCategorySection />
          </ShowroomCurtainEntrance>

          {/* Wide Full-Bleed Campaign Banner 1 — South Indian Heritage */}
          <section
            className="aotms-campaign-banner"
            aria-labelledby="campaign-south-indian-title"
          >
            <img
              src={southIndianBannerImg.src}
              alt="South Indian Emerald Kanchipuram Silk Saree Campaign"
              width={southIndianBannerImg.width}
              height={southIndianBannerImg.height}
              loading="lazy"
              decoding="async"
              className="aotms-campaign-banner__img"
            />
            <div className="aotms-campaign-banner__scrim" aria-hidden="true" />
            <div className="aotms-campaign-banner__overlay">
              <span className="aotms-campaign-banner__eyebrow">South Indian Heritage</span>
              <h2 id="campaign-south-indian-title" className="aotms-campaign-banner__title">
                Kanchipuram, Mysore &amp; Temple Silks
              </h2>
              <p className="aotms-campaign-banner__sub">
                Emerald · Peacock Teal · Ruby Maroon · Royal Blue · Mustard Gold · Rose Pink
              </p>
              <button
                type="button"
                className="aotms-campaign-btn"
                onClick={() => openExplore('south-indian-collection')}
              >
                <span>View Collection</span>
                <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Royal White Quote Band */}
          <section className="aotms-quote-band" aria-label="Craftsmanship Note">
            <Container size="narrow">
              <Reveal>
                <div className="aotms-quote-band__inner">
                  <p className="aotms-quote-band__text">
                    &ldquo;Crafted on heritage looms, draped in radiant regional colour for modern
                    celebrations.&rdquo;
                  </p>
                  <div className="aotms-quote-band__divider">
                    <GoldDivider variant="ornament" align="center" tone="dark" />
                  </div>
                </div>
              </Reveal>
            </Container>
          </section>

          {/* SECTION A: Wide 16:9 North Indian Couture (Visual Left | Editorial Right) */}
          <section
            className="aotms-couture-feature aotms-couture-feature--white"
            aria-labelledby="couture-north-indian-title"
          >
            <Container size="wide">
              <div className="aotms-couture-grid aotms-couture-grid--media-left">
                <button
                  type="button"
                  className="aotms-couture-stage"
                  aria-label="View North Indian Couture Collection"
                  onClick={() => openExplore('north-indian-collection')}
                >
                  <div className="aotms-couture-triptych">
                    <img
                      src={northBanarasiImg.src}
                      alt="Crimson Kadwa Banarasi Silk Outfit"
                      width={northBanarasiImg.width}
                      height={northBanarasiImg.height}
                      loading="lazy"
                      decoding="async"
                      className="aotms-couture-triptych__img"
                      style={{ objectPosition: '50% 6%' }}
                    />
                    <img
                      src={northPatialaImg.src}
                      alt="Mustard Gold and Rani Pink Punjabi Patiala Suit"
                      width={northPatialaImg.width}
                      height={northPatialaImg.height}
                      loading="lazy"
                      decoding="async"
                      className="aotms-couture-triptych__img"
                      style={{ objectPosition: '50% 6%' }}
                    />
                    <img
                      src={northShararaImg.src}
                      alt="Emerald Green Gota Patti Silk Sharara Set"
                      width={northShararaImg.width}
                      height={northShararaImg.height}
                      loading="lazy"
                      decoding="async"
                      className="aotms-couture-triptych__img"
                      style={{ objectPosition: '50% 6%' }}
                    />
                  </div>
                </button>

                <div className="aotms-couture-copy">
                  <span className="aotms-couture-copy__eyebrow">North Indian Couture</span>
                  <h2 id="couture-north-indian-title" className="aotms-couture-copy__title">
                    Banarasi Silks, Anarkalis &amp; Royal Suits
                  </h2>
                  <p className="aotms-couture-copy__desc">
                    Vibrant ruby Banarasi weaves, Punjabi and Patiala silhouettes in mustard and
                    rani pink, emerald silk shararas, dusty-rose ghararas, and ivory Lucknowi
                    Chikankari Anarkalis.
                  </p>
                  <ul className="aotms-couture-tags" aria-label="North Indian categories">
                    {NORTH_INDIAN_HIGHLIGHTS.map((tag) => (
                      <li key={tag} className="aotms-couture-tag">
                        {tag}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="aotms-split-card__cta"
                    onClick={() => openExplore('north-indian-collection')}
                  >
                    <span>View Collection</span>
                    <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </Container>
          </section>

          {/* SECTION B: Wide 16:9 The Lehenga Atelier (Editorial Left | Visual Right — STRICTLY LEHENGAS ONLY) */}
          <section
            className="aotms-couture-feature aotms-couture-feature--champagne aotms-couture-feature--bridal"
            aria-labelledby="couture-lehenga-title"
          >
            <Container size="wide">
              <div className="aotms-couture-grid aotms-couture-grid--media-right">
                <div className="aotms-couture-copy">
                  <span className="aotms-couture-copy__eyebrow">The Lehenga Atelier</span>
                  <h2 id="couture-lehenga-title" className="aotms-couture-copy__title">
                    Bridal, Pastel &amp; Designer Lehengas
                  </h2>
                  <p className="aotms-couture-copy__desc">
                    Exclusively lehenga silhouettes uniting flared embroidered skirts, sculpted
                    cholis, and sheer bridal dupattas — from deep crimson velvet zardozi bridal sets
                    to pastel floral and royal jewel-toned reception couture.
                  </p>
                  <ul className="aotms-couture-tags" aria-label="Lehenga styles">
                    {LEHENGA_HIGHLIGHTS.map((tag) => (
                      <li key={tag} className="aotms-couture-tag">
                        {tag}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="aotms-split-card__cta"
                    onClick={() => openExplore('lehenga-collection')}
                  >
                    <span>View Collection</span>
                    <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  className="aotms-couture-stage"
                  aria-label="View The Lehenga Atelier Collection"
                  onClick={() => openExplore('lehenga-collection')}
                >
                  <div className="aotms-couture-triptych">
                    <img
                      src={lehengaRaniPinkImg.src}
                      alt="Rani Pink Scalloped Designer Lehenga"
                      width={lehengaRaniPinkImg.width}
                      height={lehengaRaniPinkImg.height}
                      loading="lazy"
                      decoding="async"
                      className="aotms-couture-triptych__img"
                      style={{ objectPosition: '50% 4%' }}
                    />
                    <img
                      src={lehengaTealImg.src}
                      alt="Peacock Teal Multicolour Embroidered Designer Lehenga"
                      width={lehengaTealImg.width}
                      height={lehengaTealImg.height}
                      loading="lazy"
                      decoding="async"
                      className="aotms-couture-triptych__img"
                      style={{ objectPosition: '50% 4%' }}
                    />
                    <img
                      src={lehengaGoldImg.src}
                      alt="Antique Gold Zardozi Reception Lehenga"
                      width={lehengaGoldImg.width}
                      height={lehengaGoldImg.height}
                      loading="lazy"
                      decoding="async"
                      className="aotms-couture-triptych__img"
                      style={{ objectPosition: '50% 4%' }}
                    />
                  </div>
                </button>
              </div>
            </Container>
          </section>

          {/* Wide Full-Bleed Campaign Banner 2 — Bridal Couture Archive */}
          <section
            className="aotms-campaign-banner aotms-campaign-banner--tall aotms-campaign-banner--bridal"
            aria-labelledby="campaign-bridal-title"
          >
            <img
              src={bridalBannerImg.src}
              alt="AOTMS Bridal Couture Campaign"
              width={bridalBannerImg.width}
              height={bridalBannerImg.height}
              loading="lazy"
              decoding="async"
              className="aotms-campaign-banner__img"
            />
            <div className="aotms-campaign-banner__scrim" aria-hidden="true" />
            <div className="aotms-campaign-banner__overlay">
              <span className="aotms-campaign-banner__eyebrow">The Bridal Sanctuary</span>
              <h2 id="campaign-bridal-title" className="aotms-campaign-banner__title">
                Bridal Couture &amp; Wedding Trousseau
              </h2>
              <p className="aotms-campaign-banner__sub">
                South Indian Bridal Sarees · North Indian Lehengas · Wedding Gowns · Haldi &amp;
                Mehendi
              </p>
              <button
                type="button"
                className="aotms-campaign-btn"
                onClick={() => openExplore('bridal-showcase')}
              >
                <span>View Collection</span>
                <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Asymmetrical 2-Column Editorial Spread — Contemporary Gowns & Genuine Jewellery */}
          <section
            className="aotms-editorial-split-section"
            aria-label="Contemporary Couture and Adornments"
          >
            <Container size="wide">
              <div className="aotms-editorial-split aotms-editorial-split--wide-right">
                <article className="aotms-split-card">
                  <button
                    type="button"
                    className="aotms-split-card__media"
                    aria-label="Explore Contemporary Drapes & Gowns"
                    onClick={() => openExplore('ethnic-contemporary')}
                  >
                    <img
                      src={contemporaryImg.src}
                      alt="Contemporary Gold Silk Indo-Western Drape"
                      width={contemporaryImg.width}
                      height={contemporaryImg.height}
                      loading="lazy"
                      decoding="async"
                      className="aotms-split-card__img"
                      style={{ objectPosition: '50% 5%' }}
                    />
                  </button>
                  <div className="aotms-split-card__caption">
                    <span className="aotms-split-card__eyebrow">Contemporary Women&apos;s Edit</span>
                    <h3 className="aotms-split-card__title">
                      Indo-Western, Evening &amp; Wedding Gowns
                    </h3>
                    <p className="aotms-split-card__desc">
                      Sculpted capes, pre-pleated drapes, sapphire and rose-pink party wear, festive
                      kurta sets, and cocktail gowns.
                    </p>
                    <button
                      type="button"
                      className="aotms-split-card__cta"
                      onClick={() => openExplore('ethnic-contemporary')}
                    >
                      <span>View Collection</span>
                      <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  </div>
                </article>

                <article className="aotms-split-card aotms-split-card--emerald">
                  <button
                    type="button"
                    className="aotms-split-card__media aotms-split-card__media--landscape"
                    aria-label="Explore Temple, Nakshi & Kundan Jewellery"
                    onClick={() => openExplore('jewellery-accessories')}
                  >
                    <img
                      src={templeJewelleryImg.src}
                      alt="Antique Gold Temple Lakshmi Necklace Set & Kemp Jhumkas on Burgundy Velvet"
                      width={templeJewelleryImg.width}
                      height={templeJewelleryImg.height}
                      loading="lazy"
                      decoding="async"
                      className="aotms-split-card__img"
                      style={{ objectPosition: '50% 45%' }}
                    />
                  </button>
                  <div className="aotms-split-card__caption">
                    <span className="aotms-split-card__eyebrow">Heirloom Jewellery &amp; Craft</span>
                    <h3 className="aotms-split-card__title">
                      Temple Jewellery, Nakshi, Kundan &amp; Vaddanam
                    </h3>
                    <p className="aotms-split-card__desc">
                      Temple jewellery sets, antique gold necklaces, Nakshi craftsmanship, Kundan &amp;
                      Polki, bridal chokers, harams, jhumkas, bangles, maang tikka, vaddanam, and
                      vanki.
                    </p>
                    <button
                      type="button"
                      className="aotms-split-card__cta"
                      onClick={() => openExplore('jewellery-accessories')}
                    >
                      <span>View Collection</span>
                      <ArrowRight size={13} strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </div>
            </Container>
          </section>
        </div>
      )}

      {/* MODE B: FOCUSED INDIVIDUAL COLLECTION PRODUCT EXPERIENCE */}
      {focusedCollection && (
        <div className="aotms-editorial-focused">
          <div className="aotms-focused-banner">
            <Container size="wide">
              <div className="aotms-focused-banner__row">
                <button
                  type="button"
                  className="aotms-focused-banner__back"
                  onClick={() => openExplore('overview')}
                >
                  <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>Back to Collections</span>
                </button>
                <p className="aotms-focused-banner__note">{focusedCollection.editorialNote}</p>
              </div>
            </Container>
          </div>

          <FashionShowcaseSection
            key={focusedCollection.id}
            id={focusedCollection.id}
            eyebrow={focusedCollection.eyebrow}
            titlePrefix={focusedCollection.titlePrefix}
            titleAccent={focusedCollection.titleAccent}
            subtitle={focusedCollection.subtitle}
            surfaceTone={focusedCollection.surfaceTone}
            items={focusedCollection.items}
          />
        </div>
      )}

      {/* MODE C: EXISTING SIGNATURE SHOWROOM EXPERIENCES (REACHABLE VIA MAIN NAVBAR) */}
      {activeCollectionId === 'atelier' && (
        <div className="aotms-editorial-atelier">
          <div className="aotms-focused-banner">
            <Container size="wide">
              <div className="aotms-focused-banner__row">
                <button
                  type="button"
                  className="aotms-focused-banner__back"
                  onClick={() => openExplore('overview')}
                >
                  <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>Back to Collections</span>
                </button>
                <p className="aotms-focused-banner__note">
                  Signature Showroom Experiences — Six Moods, Try the Look, Pick a Silk, The Rack
                  &amp; Muse Film.
                </p>
              </div>
            </Container>
          </div>

          <SixMoodsSection />
          <TryTheLookSection />
          <PickASilkSection />
          <TheRackSection
            selectedId={selectedRackId}
            onSelect={onSelectRack}
            onInspectDetail={onInspectDetail}
          />
          <RackDetailSection
            items={RACK_SAREE_ITEMS}
            selectedItem={selectedRackItem}
            onSelect={onSelectRack}
            onBackToRack={onBackToRack}
          />
          <MuseFilmSection />
          <MuseReelsSection />
          <BridalSection />
        </div>
      )}
    </div>
  );
}
