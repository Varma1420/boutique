import type { HTMLAttributes, ReactNode } from 'react';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'narrow' | 'default' | 'wide' | 'full';
  children: ReactNode;
}

/**
 * Responsive horizontal container with editorial gutter padding.
 */
export function Container({
  size = 'default',
  className,
  children,
  ...rest
}: ContainerProps) {
  const classes = ['aotms-container', `aotms-container--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
