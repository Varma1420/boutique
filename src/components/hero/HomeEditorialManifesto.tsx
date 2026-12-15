import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { GoldDivider } from '@/components/ui';
import { useCatalogNavigation } from '@/context/CatalogNavigationContext';

/**
 * Minimal Royal White & Gold House Manifesto Band shown below the Hero on Home.
 * Pure brand philosophy strip with zero dress cards, pricing, or shopping grids.
 */
export function HomeEditorialManifesto() {
  const { openExplore } = useCatalogNavigation();

  return (
    <section
      className="aotms-home-manifesto"
      aria-label="AOTMS House Philosophy"
    >
      <Container size="narrow">
        <Reveal>
          <div className="aotms-home-manifesto__inner">
            <span className="aotms-home-manifesto__eyebrow">The House of AOTMS</span>
            <blockquote className="aotms-home-manifesto__quote">
              &ldquo;For heritage to remain timeless, every weave must carry the quiet grace of
              generations.&rdquo;
            </blockquote>
            <div className="aotms-home-manifesto__divider">
              <GoldDivider variant="ornament" align="center" tone="dark" />
            </div>
            <p className="aotms-home-manifesto__sub">
              Handloom silks from Kanchipuram and Banaras, royal bridal couture, and fine
              adornments curated exclusively for Indian women.
            </p>
            <button
              type="button"
              className="aotms-home-manifesto__link"
              onClick={() => openExplore('overview')}
            >
              <span>Explore the Collections</span>
              <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
