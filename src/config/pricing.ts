/**
 * Central Editable Product Pricing & Availability Registry (INR)
 *
 * Rules:
 * - Never invent prices, discounts, or availability.
 * - Enter a verified price by setting `sellingPriceInr` to a positive numeric Rupee value
 *   (e.g., `18500`), setting `priceStatus: 'confirmed'`, and optionally updating `availability`.
 * - Set `originalPriceInr` only when a verified higher prior price exists; discount percentage
 *   is calculated strictly from genuine `originalPriceInr > sellingPriceInr`.
 * - Unconfirmed items (`priceStatus: 'price_on_request'` or `sellingPriceInr: null`) always
 *   display "Price on Request" across every card, detail modal, wishlist, and cart summary,
 *   and cannot enter standard checkout with a fabricated price.
 */

export type PricingSection =
  | 'Try the Look'
  | 'Pick a Silk'
  | 'The Rack & Rack Detail'
  | 'Bridal Collection'
  | 'South Indian Collection'
  | 'North Indian Collection'
  | 'Lehenga Collection'
  | 'Bridal Showcase'
  | 'Ethnic & Contemporary'
  | 'Jewellery & Accessories';

export type ProductAvailability =
  | 'unconfirmed'
  | 'available'
  | 'made_to_order'
  | 'sold_out';

export type PriceDisplayStatus = 'confirmed' | 'price_on_request';

export interface ProductPriceEntry {
  readonly id: string;
  readonly name: string;
  readonly section: PricingSection;
  readonly sellingPriceInr: number | null;
  readonly originalPriceInr: number | null;
  readonly availability: ProductAvailability;
  readonly priceStatus: PriceDisplayStatus;
}

export interface ResolvedProductPrice {
  readonly id: string;
  readonly name: string;
  readonly display: string;
  readonly originalDisplay: string | null;
  readonly discountPercent: number | null;
  readonly isPriced: boolean;
  readonly sellingPriceInr: number | null;
  readonly originalPriceInr: number | null;
  readonly availability: ProductAvailability;
  readonly availabilityLabel: string | null;
  readonly priceStatus: PriceDisplayStatus;
}

const RAW_PRICING_ENTRIES: readonly ProductPriceEntry[] = [
  /* Try the Look */
  {
    id: 'model-1-ivory',
    name: 'Burgundy Zari Silk',
    section: 'Try the Look',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'model-5-gold',
    name: 'Ivory Gold Silk',
    section: 'Try the Look',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'model-2-green',
    name: 'Emerald Green Silk',
    section: 'Try the Look',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'model-3-blue',
    name: 'Royal Blue Silk',
    section: 'Try the Look',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'model-4-yellow',
    name: 'Mustard Yellow Silk',
    section: 'Try the Look',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'model-6-pink',
    name: 'Rose Pink Silk',
    section: 'Try the Look',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },

  /* Pick a Silk (Horizontal Silk Showcase) */
  {
    id: 'silk-01-pink',
    name: 'Rose Pink Silk',
    section: 'Pick a Silk',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'silk-02-ivory',
    name: 'Ivory Gold Silk',
    section: 'Pick a Silk',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'silk-03-mustard',
    name: 'Mustard Gold Silk',
    section: 'Pick a Silk',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'silk-04-emerald',
    name: 'Emerald Green Silk',
    section: 'Pick a Silk',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'silk-05-burgundy',
    name: 'Burgundy Silk',
    section: 'Pick a Silk',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'silk-06-royal-blue',
    name: 'Royal Blue Silk',
    section: 'Pick a Silk',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },

  /* The Rack & Rack Detail */
  {
    id: 'rack-1-blue',
    name: 'Royal Blue Silk',
    section: 'The Rack & Rack Detail',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'rack-2-maroon',
    name: 'Maroon Silk',
    section: 'The Rack & Rack Detail',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'rack-3-gold',
    name: 'Ivory Gold Silk',
    section: 'The Rack & Rack Detail',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'rack-4-green',
    name: 'Emerald Green Silk',
    section: 'The Rack & Rack Detail',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'rack-5-musturd',
    name: 'Mustard Silk',
    section: 'The Rack & Rack Detail',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'rack-6-pink',
    name: 'Rose Pink Silk',
    section: 'The Rack & Rack Detail',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },

  /* Bridal Collection */
  {
    id: 'bridal-1-gold',
    name: 'Ivory Gold Bridal',
    section: 'Bridal Collection',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'bridal-2-emerald',
    name: 'Emerald Zari Bridal',
    section: 'Bridal Collection',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'bridal-3-purple',
    name: 'Royal Purple Bridal',
    section: 'Bridal Collection',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'bridal-4-pink',
    name: 'Lotus Pink Bridal',
    section: 'Bridal Collection',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'bridal-5-blue',
    name: 'Peacock Blue Bridal',
    section: 'Bridal Collection',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },
  {
    id: 'bridal-6-mustard',
    name: 'Mustard Crimson Bridal',
    section: 'Bridal Collection',
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed',
    priceStatus: 'price_on_request',
  },

  /* South Indian Collection */
  ...[
    ['si-kanchipuram-emerald', 'Kanchipuram Emerald Zari Silk'],
    ['si-mysore-teal', 'Peacock Teal Mysore Silk'],
    ['si-uppada-rosegold', 'Rose-Gold Uppada Jamdani Silk'],
    ['si-gadwal-maroon', 'Maroon Temple Gadwal Silk'],
    ['si-dharmavaram-mustard', 'Mustard Gold Dharmavaram Silk'],
    ['si-pochampally-blue', 'Royal Blue Pochampally Ikat'],
    ['si-half-saree-ivory', 'Ivory & Emerald Langa Voni'],
    ['si-bridal-purple', 'Royal Purple South Indian Bridal'],
    ['si-banarasi-heirloom', 'Antique Gold & Crimson Banarasi Silk'],
  ].map(([id, name]) => ({
    id,
    name,
    section: 'South Indian Collection' as const,
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed' as const,
    priceStatus: 'price_on_request' as const,
  })),

  /* North Indian Collection */
  ...[
    ['ni-banarasi-crimson', 'Crimson Kadwa Banarasi Silk'],
    ['ni-punjabi-salwar', 'Mustard Phulkari Punjabi Salwar Suit'],
    ['ni-patiala-mustard', 'Rani & Mustard Patiala Suit'],
    ['ni-anarkali-ivory', 'Lucknowi Chikankari Anarkali Suit'],
    ['ni-sharara-emerald', 'Emerald Gota Patti Sharara Set'],
    ['ni-gharara-rose', 'Dusty Rose Zardozi Gharara Set'],
    ['ni-chikankari-pearl', 'Ivory Pearl Chikankari Suit'],
    ['ni-bandhani-coral', 'Blush Coral Bandhani Organza Saree'],
    ['ni-salwar-kameez-royal', 'Champagne Zari Salwar Kameez'],
  ].map(([id, name]) => ({
    id,
    name,
    section: 'North Indian Collection' as const,
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed' as const,
    priceStatus: 'price_on_request' as const,
  })),

  /* Lehenga Collection */
  ...[
    ['leh-traditional-red-bridal', 'Traditional Red Zardozi Bridal Lehenga'],
    ['leh-maroon-velvet-bridal', 'Wine Maroon Velvet Bridal Lehenga'],
    ['leh-zardozi-embroidered', 'Crimson & Rust Zardozi Bridal Lehenga'],
    ['leh-pastel-blush-bridal', 'Pastel Blush & Ivory Bridal Lehenga'],
    ['leh-antique-gold-reception', 'Antique Gold Zardozi Reception Lehenga'],
    ['leh-rani-pink-designer', 'Rani Pink Scalloped Designer Lehenga'],
    ['leh-floral-organza', 'Rose & Mauve Floral Organza Lehenga'],
    ['leh-peacock-teal-designer', 'Peacock Teal Multicolour Embroidered Lehenga'],
    ['leh-contemporary-blue-cape', 'Powder Blue & Rose Contemporary Cape Lehenga'],
    ['leh-gold-tissue-festive', 'Burnished Gold Tissue Silk Festive Lehenga'],
    ['leh-heritage-panelled', 'Rust & Teal Heritage Panelled Lehenga'],
  ].map(([id, name]) => ({
    id,
    name,
    section: 'Lehenga Collection' as const,
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed' as const,
    priceStatus: 'price_on_request' as const,
  })),

  /* Bridal Showcase */
  ...[
    ['br-south-indian-saree', 'South Indian Bridal Kanchipuram'],
    ['br-north-indian-lehenga', 'North Indian Crimson Bridal Lehenga'],
    ['br-wedding-gown', 'Champagne Ivory Bridal Gown'],
    ['br-engagement-outfit', 'Blush Ivory Engagement Ensemble'],
    ['br-reception-wear', 'Emerald Zari Reception Couture'],
    ['br-haldi-outfit', 'Mustard & Crimson Haldi Ensemble'],
    ['br-mehendi-outfit', 'Gota Patti Emerald Mehendi Set'],
    ['br-bridesmaid-edit', 'Rose & Ivory Bridesmaid Edit'],
  ].map(([id, name]) => ({
    id,
    name,
    section: 'Bridal Showcase' as const,
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed' as const,
    priceStatus: 'price_on_request' as const,
  })),

  /* Ethnic & Contemporary */
  ...[
    ['ec-kurta-champagne', 'Champagne Zari Kurta Set'],
    ['ec-palazzo-ivory', 'Ivory Silk Palazzo Set'],
    ['ec-straight-cut', 'Heritage Straight-Cut Silk Suit'],
    ['ec-anarkali-dress', 'Chikankari Floor-Length Anarkali'],
    ['ec-sharara-festive', 'Emerald Festive Sharara Set'],
    ['ec-gharara-heritage', 'Dusty Rose Zardozi Gharara Set'],
    ['ec-indo-western', 'Champagne Draped Indo-Western'],
    ['ec-cape-ensemble', 'Ivory Gold Contemporary Cape'],
    ['ec-evening-gown', 'Pastel Rose Evening Couture Gown'],
    ['ec-festive-wear', 'Phulkari Silk Festive Ensemble'],
    ['ec-contemporary-drape-blue', 'Sapphire Pre-Draped Contemporary Gown'],
    ['ec-party-wear-emerald', 'Emerald & Gold Party Couture Edit'],
    ['ec-wedding-gown-ivory', 'Ivory Pearl Reception Wedding Gown'],
  ].map(([id, name]) => ({
    id,
    name,
    section: 'Ethnic & Contemporary' as const,
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed' as const,
    priceStatus: 'price_on_request' as const,
  })),

  /* Jewellery & Accessories */
  ...[
    ['ja-temple-jewellery', 'Kemp Lakshmi Temple Jewellery Set'],
    ['ja-antique-gold-necklaces', 'Heritage Ruby & Emerald Antique Gold Necklace'],
    ['ja-kundan-polki', 'Royal Kundan & Polki Bridal Choker Set'],
    ['ja-long-haram', 'Emerald Bead & Temple Lakshmi Long Haram'],
    ['ja-nakshi-jewellery', 'Sculpted Nakshi Temple Gold Kadas'],
    ['ja-rajwadi-bangles', 'Rajwadi Kundan & Elephant Bridal Bangle Stack'],
    ['ja-floral-kadas', '22K Floral Embossed Gold Screw Kadas'],
    ['ja-filigree-jhumkas', 'Heritage Gold Filigree Bell Jhumkas'],
    ['ja-tiered-jhumkas', 'Three-Tier Antique Gold Chain Jhumkas'],
    ['ja-chandbali-earrings', 'Kundan & Cascading Pearl Chandbali Earrings'],
    ['ja-peacock-earrings', '22K Gold Peacock Tassel Drop Earrings'],
    ['ja-potli-bags', 'Antique Gold Brocade Silk Potli'],
    ['ja-bridal-clutches', 'Ruby Maroon Silk Bridal Clutch'],
    ['ja-dupattas', 'Sapphire Zari Woven Silk Dupatta'],
  ].map(([id, name]) => ({
    id,
    name,
    section: 'Jewellery & Accessories' as const,
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed' as const,
    priceStatus: 'price_on_request' as const,
  })),
];

export const PRODUCT_PRICING_LIST: readonly ProductPriceEntry[] = RAW_PRICING_ENTRIES;

export const PRODUCT_PRICING: Readonly<Record<string, ProductPriceEntry>> =
  Object.fromEntries(RAW_PRICING_ENTRIES.map((entry) => [entry.id, entry]));

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const AVAILABILITY_LABELS: Readonly<Record<ProductAvailability, string | null>> = {
  unconfirmed: null,
  available: 'Available in Showroom',
  made_to_order: 'Made to Order',
  sold_out: 'Currently Unavailable',
};

export function formatInr(amount: number): string {
  return inrFormatter.format(amount);
}

export function getProductPrice(
  productId: string,
): ProductPriceEntry & { readonly priceInr: number | null } {
  const entry = PRODUCT_PRICING[productId] ?? {
    id: productId,
    name: productId,
    section: 'The Rack & Rack Detail' as const,
    sellingPriceInr: null,
    originalPriceInr: null,
    availability: 'unconfirmed' as const,
    priceStatus: 'price_on_request' as const,
  };

  const validSellingPrice =
    entry.priceStatus === 'confirmed' &&
    typeof entry.sellingPriceInr === 'number' &&
    Number.isFinite(entry.sellingPriceInr) &&
    entry.sellingPriceInr > 0
      ? entry.sellingPriceInr
      : null;

  return {
    ...entry,
    priceInr: validSellingPrice,
  };
}

export function resolveProductPricing(productId: string): ResolvedProductPrice {
  const entry = getProductPrice(productId);
  const validSellingPrice = entry.priceInr;

  const validOriginal =
    validSellingPrice !== null &&
    typeof entry.originalPriceInr === 'number' &&
    Number.isFinite(entry.originalPriceInr) &&
    entry.originalPriceInr > validSellingPrice
      ? entry.originalPriceInr
      : null;

  const computedDiscount =
    validSellingPrice !== null && validOriginal !== null
      ? Math.round(((validOriginal - validSellingPrice) / validOriginal) * 100)
      : null;

  const discountPercent =
    computedDiscount !== null && computedDiscount >= 1 ? computedDiscount : null;

  return {
    id: entry.id,
    name: entry.name,
    display: validSellingPrice !== null ? formatInr(validSellingPrice) : 'Price on Request',
    originalDisplay: validOriginal !== null ? formatInr(validOriginal) : null,
    discountPercent,
    isPriced: validSellingPrice !== null,
    sellingPriceInr: validSellingPrice,
    originalPriceInr: validOriginal,
    availability: entry.availability,
    availabilityLabel: AVAILABILITY_LABELS[entry.availability],
    priceStatus: validSellingPrice !== null ? 'confirmed' : 'price_on_request',
  };
}
