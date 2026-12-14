import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ImageAsset } from '@/config/assets';

export interface TempleArchCardProps {
  indexLabel: string;
  title: string;
  tagline: string;
  image: ImageAsset;
  objectPosition?: string;
  href?: string;
}

/**
 * Indian temple-inspired ogee arch card with kalasha finial, full dome arch silhouette
 * (preserving head-to-hem saree visibility), and subtle antique-gold double outline.
 */
export function TempleArchCard({
  indexLabel: _indexLabel,
  title,
  tagline,
  image,
  objectPosition = '50% 0%',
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
        aria-label={`${title} — ${tagline}`}
      >
        <div className="aotms-arch-card__frame">
          <div className="aotms-arch-card__aura" aria-hidden="true" />

          {/* Normalized objectBoundingBox clipPath matching the refined fuller inner ogee arch */}
          <svg
            aria-hidden="true"
            width="0"
            height="0"
            style={{ position: 'absolute', pointerEvents: 'none' }}
          >
            <defs>
              <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                <path d="M 0.0625 0.968 L 0.0625 0.272 C 0.0625 0.188 0.1938 0.108 0.3781 0.088 C 0.4469 0.08 0.4844 0.072 0.5 0.062 C 0.5156 0.072 0.5531 0.08 0.6219 0.088 C 0.8063 0.108 0.9375 0.188 0.9375 0.272 L 0.9375 0.968 Z" />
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
                  style={{ opacity: loaded ? 1 : 0, objectPosition }}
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
              d="M 160 1 L 163.5 6.5 L 160 12 L 156.5 6.5 Z"
              fill="#D4AF37"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="0.7"
            />
            <circle cx="160" cy="15.5" r="2.6" fill="#FFFEFA" stroke={`url(#${goldStrokeId})`} strokeWidth="1.15" />
            <path
              d="M 149 21 Q 154 16.5 160 16.5 Q 166 16.5 171 21"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M 142 23 Q 151 19.5 160 22 Q 169 19.5 178 23"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="0.9"
              strokeLinecap="round"
            />

            {/* Outer Fuller Ogee Temple Arch Silhouette */}
            <path
              d="M 12 492 L 12 134 C 12 88 56 46 118 36 C 142 32 154 28 160 22 C 166 28 178 32 202 36 C 264 46 308 88 308 134 L 308 492 Z"
              stroke={`url(#${goldStrokeId})`}
              strokeWidth="1.35"
            />

            {/* Inner Filigree Arch Border */}
            <path
              d="M 20 484 L 20 136 C 20 94 62 54 121 44 C 143 40 155 36 160 31 C 165 36 177 40 199 44 C 258 54 300 94 300 136 L 300 484 Z"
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
          <h3 className="aotms-arch-card__title">{title}</h3>
          <p className="aotms-arch-card__tagline">{tagline}</p>
          <span className="aotms-arch-card__rule" aria-hidden="true" />
        </div>
      </a>
    </motion.article>
  );
}
