export interface GoldDividerProps {
  variant?: 'line' | 'ornament' | 'vertical';
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Thin antique gold divider used to separate editorial blocks and sections.
 */
export function GoldDivider({
  variant = 'line',
  align = 'center',
  tone = 'light',
  className,
}: GoldDividerProps) {
  if (variant === 'vertical') {
    return (
      <span
        aria-hidden="true"
        className={['aotms-divider--vertical', className].filter(Boolean).join(' ')}
      />
    );
  }

  const classes = [
    'aotms-divider',
    `aotms-divider--${align}`,
    tone === 'dark' ? 'aotms-divider--dark' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div aria-hidden="true" className={classes}>
      <span className="aotms-divider__line aotms-divider__line--lead" />
      {variant === 'ornament' && <span className="aotms-divider__crest" />}
      <span className="aotms-divider__line aotms-divider__line--trail" />
    </div>
  );
}
