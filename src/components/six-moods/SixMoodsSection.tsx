import { useEffect, useRef } from 'react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { AOTMS_ASSETS, type ImageAsset } from '@/config/assets';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { TempleArchCard } from './TempleArchCard';
import '@/styles/six-moods.css';

interface MoodCollectionItem {
  readonly indexLabel: string;
  readonly title: string;
  readonly tagline: string;
  readonly assetId: (typeof AOTMS_ASSETS.sixMoods)[number]['id'];
  readonly objectPosition: string;
}

const SIX_MOOD_COLLECTIONS: readonly MoodCollectionItem[] = [
  {
    indexLabel: '01',
    title: 'Wedding Edit',
    tagline: 'Bridal crimson & pure gold zari',
    assetId: 'mood-wedding',
    objectPosition: '46% 0%',
  },
  {
    indexLabel: '02',
    title: 'Kanchipuram Icons',
    tagline: 'Mulberry silk & temple borders',
    assetId: 'mood-kanchipuram',
    objectPosition: '43% 0%',
  },
  {
    indexLabel: '03',
    title: 'Banarasi Heirlooms',
    tagline: 'Ivory luminosity & brocade artistry',
    assetId: 'mood-classic',
    objectPosition: '49% 0%',
  },
  {
    indexLabel: '04',
    title: 'Temple Classics',
    tagline: 'Sacred motifs in emerald & gold',
    assetId: 'mood-temple',
    objectPosition: '48% 0%',
  },
  {
    indexLabel: '05',
    title: 'Heritage Collection',
    tagline: 'Sunlit turmeric weaves & korvai',
    assetId: 'mood-heritage',
    objectPosition: '50% 0%',
  },
  {
    indexLabel: '06',
    title: 'Pastel Dreams',
    tagline: 'Soft rose silk & gossamer pallu',
    assetId: 'mood-pastel',
    objectPosition: '50% 0%',
  },
];

function resolveSixMoodAsset(assetId: MoodCollectionItem['assetId']): ImageAsset {
  const asset = AOTMS_ASSETS.sixMoods.find((item) => item.id === assetId);
  if (!asset) {
    throw new Error(`Missing verified Six Moods asset: ${assetId}`);
  }
  return asset;
}

/**
 * Part 4 — The AOTMS Archive: Six Moods.
 * Staggered temple-arch GSAP ScrollTrigger reveal, subtle image zoom settle,
 * and gentle desktop vertical parallax as the visitor scrolls through the archive.
 */
export function SixMoodsSection() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !gridRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.aotms-arch-card', gridRef.current);
      const imgWraps = gsap.utils.toArray<HTMLElement>('.aotms-arch-card__img-wrap', gridRef.current);
      if (cards.length === 0) {
        return;
      }

      gsap.fromTo(
        cards,
        { opacity: 0, y: 44 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.13,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 84%',
            once: true,
          },
        },
      );

      gsap.fromTo(
        imgWraps,
        { scale: 1.04 },
        {
          scale: 1,
          duration: 1.05,
          stagger: 0.13,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 84%',
            once: true,
          },
        },
      );
    }, gridRef);

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('.aotms-arch-card', gridRef.current);
      const centerColumnCards = cards.filter((_, idx) => idx % 3 === 1);
      const imgWraps = gsap.utils.toArray<HTMLElement>('.aotms-arch-card__img-wrap', gridRef.current);

      if (centerColumnCards.length > 0) {
        gsap.fromTo(
          centerColumnCards,
          { y: 14 },
          {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }

      if (imgWraps.length > 0) {
        gsap.fromTo(
          imgWraps,
          { yPercent: 0 },
          {
            yPercent: 2.5,
            ease: 'none',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
    });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <Section
      id="six-moods"
      surface="white"
      spacing="default"
      className="aotms-moods"
      aria-labelledby="six-moods-heading"
    >
      <Container size="default">
        <Reveal>
          <header className="aotms-moods__header">
            <div className="aotms-moods__heading-group">
              <div className="aotms-moods__eyebrow-row">
                <span className="aotms-moods__eyebrow-rule" aria-hidden="true" />
                <span className="type-eyebrow">The AOTMS Archive</span>
              </div>
              <h2 id="six-moods-heading" className="type-h1 aotms-moods__title">
                Six Moods.{' '}
                <span className="aotms-moods__title-gold">Timeless Drapes.</span>
              </h2>
            </div>

            <div className="aotms-moods__supporting-wrap">
              <p className="aotms-moods__supporting">Woven by hand, worn for a lifetime.</p>
            </div>
          </header>
        </Reveal>

        <div ref={gridRef} className="aotms-moods__grid">
          {SIX_MOOD_COLLECTIONS.map((item) => (
            <TempleArchCard
              key={item.assetId}
              indexLabel={item.indexLabel}
              title={item.title}
              tagline={item.tagline}
              objectPosition={item.objectPosition}
              image={resolveSixMoodAsset(item.assetId)}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
