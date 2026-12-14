import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PriceTag } from '@/components/ui';
import type { TryLookItem } from './lookData';

export interface LookThumbnailProps {
  item: TryLookItem;
  isActive: boolean;
  onSelect: () => void;
}

/**
 * Interactive saree thumbnail button with animated antique-gold active ring
 * and proportion-safe 2:3 portrait framing.
 */
export function LookThumbnail({ item, isActive, onSelect }: LookThumbnailProps) {
  const [loaded, setLoaded] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-pressed={isActive}
      aria-label={`Select ${item.name}`}
      className={['aotms-try__thumb', isActive ? 'aotms-try__thumb--active' : '']
        .filter(Boolean)
        .join(' ')}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.975 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      {isActive && (
        <motion.span
          layoutId={shouldReduceMotion ? undefined : 'aotms-try-active-ring'}
          className="aotms-try__thumb-active-ring"
          aria-hidden="true"
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      )}

      <div className="aotms-try__thumb-media">
        <img
          src={item.silkImage.src}
          alt={`${item.name} hanging silk saree`}
          width={item.silkImage.width}
          height={item.silkImage.height}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className="aotms-try__thumb-img"
          style={{ opacity: loaded ? 1 : 0 }}
        />
      </div>

      <div className="aotms-try__thumb-footer">
        <span className="aotms-try__thumb-name">{item.name}</span>
        <PriceTag productId={item.modelImage.id} size="sm" />
      </div>
    </motion.button>
  );
}
