const TICKER_PHRASES = [
  'PURE SILK',
  'BRIDAL HERITAGE',
  'KANCHIPURAM',
  'TIMELESS ELEGANCE',
  'WOVEN WITH LOVE',
] as const;

const TRACK_SEQUENCE = [...TICKER_PHRASES, ...TICKER_PHRASES];

/**
 * Continuous horizontal gold marquee displayed along the bottom edge of the Hero section.
 * Respects reduced-motion preferences by falling back to a static centered strip.
 */
export function GoldTicker() {
  return (
    <div className="aotms-ticker" role="region" aria-label="AOTMS Silk Craftsmanship Highlights">
      <div className="aotms-ticker__track">
        <ul className="aotms-ticker__group">
          {TRACK_SEQUENCE.map((phrase, index) => (
            <li key={`primary-${index}-${phrase}`} className="aotms-ticker__item">
              <span>{phrase}</span>
              <span className="aotms-ticker__sep" aria-hidden="true" />
            </li>
          ))}
        </ul>

        <ul className="aotms-ticker__group" aria-hidden="true">
          {TRACK_SEQUENCE.map((phrase, index) => (
            <li key={`duplicate-${index}-${phrase}`} className="aotms-ticker__item">
              <span>{phrase}</span>
              <span className="aotms-ticker__sep" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
