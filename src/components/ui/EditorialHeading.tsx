import { GoldDivider } from './GoldDivider';

export interface EditorialHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  size?: 'display' | 'h1' | 'h2' | 'h3';
  align?: 'left' | 'center';
  ornament?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Editorial heading lockup combining eyebrow tracking, serif headline,
 * optional antique gold ornament divider, and modern sans subtitle.
 */
export function EditorialHeading({
  eyebrow,
  title,
  subtitle,
  as: Tag = 'h2',
  size = 'h2',
  align = 'left',
  ornament = false,
  tone = 'light',
  className,
}: EditorialHeadingProps) {
  const classes = ['aotms-heading', `aotms-heading--${align}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={classes}>
      {eyebrow && <span className="type-eyebrow">{eyebrow}</span>}
      <Tag className={`type-${size}`}>{title}</Tag>
      {ornament && <GoldDivider align={align} tone={tone} variant="ornament" />}
      {subtitle && <p className="type-lead aotms-heading__subtitle">{subtitle}</p>}
    </header>
  );
}
