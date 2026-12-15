import { BRIDAL_SHOWCASE_ITEMS } from '@/config/womenCatalog';
import { FashionShowcaseSection } from './FashionShowcaseSection';

/**
 * Full 8-Category Bridal Couture Showcase (South & North Indian Bridal,
 * Wedding Gowns, Engagement, Reception, Haldi, Mehendi & Bridesmaids).
 */
export function BridalShowcaseGrid() {
  return (
    <FashionShowcaseSection
      id="bridal-showcase"
      eyebrow="Complete Bridal Directory"
      titlePrefix="Every Ceremony,"
      titleAccent="Uniquely Yours."
      subtitle="Explore curated women's bridal couture across South Indian muhurtham sarees, North Indian lehengas, wedding gowns, Haldi, Mehendi, reception, and bridesmaid edits."
      surfaceTone="ivory"
      items={BRIDAL_SHOWCASE_ITEMS}
    />
  );
}
