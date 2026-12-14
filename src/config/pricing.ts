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
  | 'Bridal Collection';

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
