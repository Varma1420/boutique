import type { HTMLAttributes, ReactNode } from 'react';
import type { SectionSurface } from '@/config/sections';

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  surface?: SectionSurface;
  spacing?: 'none' | 'compact' | 'default' | 'spacious';
  borderTop?: boolean;
  borderBottom?: boolean;
  children: ReactNode;
}

/**
 * Semantic section wrapper enforcing AOTMS alternating White, Ivory, Champagne,
 * and Charcoal surface cadence with optional thin antique gold dividers.
 */
export function Section({
  surface = 'white',
  spacing = 'default',
  borderTop = false,
  borderBottom = false,
  className,
  children,
  ...rest
}: SectionProps) {
  const classes = [
    'aotms-section',
    `surface-${surface}`,
    `aotms-section--${spacing}`,
    borderTop ? 'aotms-section--border-top' : '',
    borderBottom ? 'aotms-section--border-bottom' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes} {...rest}>
      {children}
    </section>
  );
}
