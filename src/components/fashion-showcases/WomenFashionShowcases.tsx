import {
  ETHNIC_CONTEMPORARY_ITEMS,
  JEWELLERY_ACCESSORIES_ITEMS,
  LEHENGA_ITEMS,
  NORTH_INDIAN_ITEMS,
  SOUTH_INDIAN_ITEMS,
} from '@/config/womenCatalog';
import { FashionShowcaseSection } from './FashionShowcaseSection';

/**
 * Complete Women's Fashion Collection Showcases:
 * South Indian Heritage, North Indian Couture, Lehengas,
 * Ethnic & Contemporary Wear, and Jewellery & Accessories.
 */
export function WomenFashionShowcases() {
  return (
    <>
      <FashionShowcaseSection
        id="south-indian-collection"
        eyebrow="South Indian Heritage"
        titlePrefix="Temple Silks &"
        titleAccent="Handloom Icons."
        subtitle="Kanchipuram, Mysore, Uppada, Gadwal, Dharmavaram, Pochampally Ikat, and traditional Langa Voni weaves celebrating regional artistry."
        surfaceTone="ivory"
        items={SOUTH_INDIAN_ITEMS}
      />

      <FashionShowcaseSection
        id="north-indian-collection"
        eyebrow="North Indian Couture"
        titlePrefix="Banarasi Zari &"
        titleAccent="Regal Suits."
        subtitle="Heirloom Banarasi silks, Punjabi Patiala and salwar silhouettes, Lucknowi Chikankari Anarkalis, Shararas, Ghararas, and Bandhani drapes."
        surfaceTone="white"
        items={NORTH_INDIAN_ITEMS}
      />

      <FashionShowcaseSection
        id="lehenga-collection"
        eyebrow="The Lehenga Atelier"
        titlePrefix="Ceremonial"
        titleAccent="Lehenga Edit."
        subtitle="From crimson velvet bridal lehengas to pastel organza silhouettes, engagement drapes, and luminous evening reception couture."
        surfaceTone="champagne"
        items={LEHENGA_ITEMS}
      />

      <FashionShowcaseSection
        id="ethnic-contemporary"
        eyebrow="Modern Women's Couture"
        titlePrefix="Ethnic &"
        titleAccent="Contemporary."
        subtitle="Kurta sets, wide-leg palazzos, straight-cut suits, Anarkali dresses, Indo-Western drapes, capes, and evening couture gowns."
        surfaceTone="white"
        items={ETHNIC_CONTEMPORARY_ITEMS}
      />

      <FashionShowcaseSection
        id="jewellery-accessories"
        eyebrow="Heirloom Adornments"
        titlePrefix="Jewellery &"
        titleAccent="Accessories."
        subtitle="Antique temple harams, bridal necklace suites, pearl jhumkas, heritage bangles, couture blouses, dupattas, and zardozi potlis."
        surfaceTone="ivory"
        items={JEWELLERY_ACCESSORIES_ITEMS}
      />
    </>
  );
}
