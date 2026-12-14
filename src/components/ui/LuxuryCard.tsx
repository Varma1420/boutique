import type { HTMLAttributes, ReactNode } from 'react';

export interface LuxuryCardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: 'white' | 'ivory' | 'champagne';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  children: ReactNode;
}

/**
 * Bright white/ivory/champagne luxury card with subtle antique gold border and warm elevation.
 */
export function LuxuryCard({
  surface = 'white',
  padding = 'md',
  interactive = false,
  className,
  children,
  ...rest
}: LuxuryCardProps) {
  const classes = [
    'aotms-card',
    `aotms-card--${surface}`,
    `aotms-card--pad-${padding}`,
    interactive ? 'aotms-card--interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
