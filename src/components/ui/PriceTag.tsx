import { resolveProductPricing } from '@/config/pricing';
import '@/styles/pricing.css';

export interface PriceTagProps {
  productId: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark';
  align?: 'left' | 'center' | 'right';
  className?: string;
}

/**
 * Editorial luxury INR price display.
 * Resolves confirmed pricing cleanly or shows "Price on Request" when unpriced,
 * never displaying fabricated prices or speculative discounts.
 */
export function PriceTag({
  productId,
  size = 'md',
  tone = 'light',
  align = 'left',
  className,
}: PriceTagProps) {
  const { display, originalDisplay, discountPercent, isPriced } =
    resolveProductPricing(productId);

  const classes = [
    'aotms-price',
    `aotms-price--${size}`,
    `aotms-price--${tone}`,
    `aotms-price--align-${align}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <span className="aotms-price__accent" aria-hidden="true" />
      <div className="aotms-price__body">
        <span className={isPriced ? 'aotms-price__current' : 'aotms-price__request'}>
          {display}
        </span>
        {originalDisplay && (
          <span className="aotms-price__original">{originalDisplay}</span>
        )}
        {discountPercent !== null && (
          <span className="aotms-price__discount">{discountPercent}% off</span>
        )}
      </div>
    </div>
  );
}
