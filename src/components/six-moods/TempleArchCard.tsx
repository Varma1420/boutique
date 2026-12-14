import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ImageAsset } from '@/config/assets';

export interface TempleArchCardProps {
  indexLabel: string;
  title: string;
  tagline: string;
  image: ImageAsset;
  href?: string;
}

/**
 * Indian temple-inspired ogee arch card with kalasha finial, full dome arch silhouette
 * (preserving head-to-hem saree visibility), and subtle antique-gold double outline.
 */
export function TempleArchCard({
  indexLabel,
  title,
  tagline,
  image,
  href = '#the-rack',
}: TempleArchCardProps) {
  const rawId = useId().replace(/:/g, '');
  const clipId = `aotms-arch-clip-${rawId}`;
  const goldStrokeId = `aotms-arch-gold-${rawId}`;
  const [loaded, setLoaded] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      className="aotms-arch-card"
      whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <a
        href={href}
        className="aotms-arch-card__link"
        aria-label={`${indexLabel} ${title} — ${tagline}`}
      >
        <div className="aotms-arch-card__frame">
          <div className="aotms-arch-card__aura" aria-hidden="true" />

          {/* Normalized objectBoundingBox clipPath matching the fuller inner ogee arch */}
          <svg
            aria-hidden="true"
            width="0"
            height="0"
            style={{ position: 'absolute', pointerEvents: 'none' }}
          >
            <defs>
              <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                <path d="M 0.0625 0.968 L 0.0625 0.324 Q 0.0625 0.3 0.0719 0.282 C 0.0969 0.234 0.1688 0.182 0.2844 0.144 C 0.3781 0.11 0.4594 0.098 0.5 0.08 C 0.5406 0.098 0.6219 0.11 0.7156 0.144 C 0.8313 0.182 0.9031 0.234 0.9281 0.282 Q 0.9375 0.3 0.9375 0.324 L 0.9375 0.968 Z" />
              </clipPath>
            </defs>
          </svg>

          <div
            className="aotms-arch-card__clip"
            style={{ clipPath: `url(#${clipId})` }}
          >
            <div className="aotms-arch-card__photo-box">
              <div className="aotms-arch-card__img-wrap">
                <img
                  src={image.src}
                  alt={`${title} — ${tagline}`}
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  decoding="async"
                  onLoad={() => setLoaded(true)}
                  className="aotms-arch-card__img"
                  style={{ opacity: loaded ? 1 : 0 }}
                />
              </div>
            </div>
          </div>

          {/* Golden Temple Arch Frame & Kalasha Finial Overlay */}
          <svg
            className="aotms-arch-card__svg"
            viewBox="0 0 320 500"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={goldStrokeId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E8D9A8" />
                <stop offset="35%" stopColor="#D4AF37" />
                <stop offset="68%" stopColor="#B89B5E" />
                <stop offset="100%" stopColor="#D4AF37" />
              </linearGradient>
            </defs>

            {/* Top Kalasha & Lotus Temple Finial */}
            <path
              d="M 160 4 L 164 10 L 160 16 L 156 10 Z"
              fill="#D4AF37"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="0.7"
            />
            <circle cx="160" cy="20" r="3" fill="#FFFEFA" stroke={`url(#${goldStrokeId})`} strokeWidth="1.15" />
            <path
              d="M 149 28 Q 154 22 160 22 Q 166 22 171 28"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M 142 30 Q 151 26 160 30 Q 169 26 178 30"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="0.9"
              strokeLinecap="round"
            />

            {/* Outer Fuller Ogee Temple Arch Silhouette */}
            <path
              d="M 12 492 L 12 160 Q 12 148 15 138 C 24 112 48 84 86 64 C 118 46 146 40 160 30 C 174 40 202 46 234 64 C 272 84 296 112 305 138 Q 308 148 308 160 L 308 492 Z"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="1.35"
            />

            {/* Inner Filigree Arch Border */}
            <path
              d="M 20 484 L 20 162 Q 20 150 23 141 C 31 117 54 91 91 72 C 121 55 147 49 160 40 C 173 49 199 55 229 72 C 266 91 289 117 297 141 Q 300 150 300 162 L 300 484 Z"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="0.9"
              strokeOpacity="0.82"
            />

            {/* Plinth Line */}
            <line
              x1="6"
              y1="492"
              x2="314"
              y2="492"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="1.2"
              strokeOpacity="0.7"
            />
          </svg>
        </div>

        <div className="aotms-arch-card__meta">
          <span className="aotms-arch-card__index">{indexLabel}</span>
          <h3 className="aotms-arch-card__title">{title}</h3>
          <p className="aotms-arch-card__tagline">{tagline}</p>
          <span className="aotms-arch-card__rule" aria-hidden="true" />
        </div>
      </a>
    </motion.article>
  );
}
