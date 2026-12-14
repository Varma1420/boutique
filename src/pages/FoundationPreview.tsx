import { ArrowRight, Sparkles } from 'lucide-react';
import { Container, Section } from '@/components/layout';
import { Reveal } from '@/components/motion';
import { Button, EditorialHeading, GoldDivider, LuxuryCard } from '@/components/ui';
import { PLANNED_SECTIONS } from '@/config/sections';
import { AOTMS_ASSETS, INVALID_OR_MISSING_ASSETS } from '@/config/assets';
import '@/styles/foundation-preview.css';

interface ColorSwatch {
  readonly name: string;
  readonly hex: string;
  readonly token: string;
  readonly usage: string;
}

const PALETTE_SWATCHES: readonly ColorSwatch[] = [
  {
    name: 'Pure White',
    hex: '#FFFFFF',
    token: '--palette-white',
    usage: 'Primary website background & clean gallery framing',
  },
  {
    name: 'Royal Ivory',
    hex: '#FFFEFA',
    token: '--palette-ivory',
    usage: 'Alternate warm showroom sections & elevated cards',
  },
  {
    name: 'Champagne',
    hex: '#F7F1E3',
    token: '--palette-champagne',
    usage: 'Editorial highlight bands & warm silk backdrops',
  },
  {
    name: 'Antique Gold',
    hex: '#D4AF37',
    token: '--palette-gold-antique',
    usage: 'Primary CTA accents, hairline borders & ornaments',
  },
  {
    name: 'Royal Gold',
    hex: '#B89B5E',
    token: '--palette-gold-royal',
    usage: 'Hover refinements & muted gold accents',
  },
  {
    name: 'Soft Gold',
    hex: '#E8D9A8',
    token: '--palette-gold-soft',
    usage: 'Subtle highlights & gold ink on dark charcoal',
  },
  {
    name: 'Warm Charcoal',
    hex: '#29251F',
    token: '--palette-charcoal',
    usage: 'Editorial serif headings & deep footer surface',
  },
];

const VALID_IMAGE_COUNT =
  AOTMS_ASSETS.hero.length +
  AOTMS_ASSETS.sixMoods.length +
  AOTMS_ASSETS.tryTheLook.models.length +
  AOTMS_ASSETS.tryTheLook.silks.length +
  AOTMS_ASSETS.pickASilk.length +
  AOTMS_ASSETS.theRack.length +
  AOTMS_ASSETS.museFilm.length +
  AOTMS_ASSETS.museReels.length +
  AOTMS_ASSETS.bridal.length +
  AOTMS_ASSETS.supporting.length;

/**
 * Phase 1 Design System & Component Architecture Foundation Preview.
 * Demonstrates the Royal White & Gold design language without implementing
 * Phase 2+ showroom sections or synthetic product data.
 */
export function FoundationPreview() {
  return (
    <>
      {/* 1. Pure White Surface — Phase 1 Overview */}
      <Section surface="white" spacing="compact" borderBottom>
        <Container size="default">
          <Reveal>
            <EditorialHeading
              as="h1"
              size="h1"
              eyebrow="Phase 1 • Frontend Architecture &amp; Design System"
              title="AOTMS — Royal White &amp; Gold Atelier Foundation"
              subtitle="Global colour system, editorial typography, responsive container grid, glass navigation, and reusable component primitives ready for Phase 2 Hero development."
              ornament
            />
            <div className="foundation-header-meta">
              <span className="foundation-badge">
                <Sparkles size={13} strokeWidth={1.6} aria-hidden="true" />
                {VALID_IMAGE_COUNT} Verified Assets Indexed
              </span>
              <span className="foundation-badge">
                {INVALID_OR_MISSING_ASSETS.length} Supporting Assets Flagged
              </span>
              <span className="foundation-badge">
                {PLANNED_SECTIONS.length} Planned Sections Registered
              </span>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 2. Royal Ivory Surface — Colour System */}
      <Section surface="ivory" spacing="compact" borderBottom>
        <Container size="default">
          <Reveal>
            <EditorialHeading
              as="h2"
              size="h2"
              eyebrow="01 • Colour Language"
              title="Royal White, Ivory, Champagne &amp; Antique Gold"
              subtitle="Bright, serene surfaces paired with restrained antique gold borders and warm charcoal typography."
            />
          </Reveal>

          <div className="foundation-swatch-grid">
            {PALETTE_SWATCHES.map((swatch, index) => (
              <Reveal key={swatch.token} delay={index * 0.04}>
                <LuxuryCard surface="white" padding="none" interactive>
                  <div
                    className="foundation-swatch-chip"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <div className="foundation-swatch-body">
                    <span className="type-h4">{swatch.name}</span>
                    <span className="type-micro">{swatch.hex} • {swatch.token}</span>
                    <p className="type-caption">{swatch.usage}</p>
                  </div>
                </LuxuryCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* 3. Pure White Surface — Editorial Typography Specimen */}
      <Section surface="white" spacing="compact" borderBottom>
        <Container size="default">
          <Reveal>
            <EditorialHeading
              as="h2"
              size="h2"
              eyebrow="02 • Typography Scale"
              title="Editorial Serif &amp; Modern Sans Pairing"
              subtitle="Cormorant Garamond provides sculptural atelier presence while Plus Jakarta Sans keeps body copy effortless across desktop, tablet, and mobile."
            />
          </Reveal>

          <div className="foundation-type-stack">
            <div className="foundation-type-row">
              <span className="type-micro">Display / Clamp 2.85–5.5rem</span>
              <p className="type-display">
                Woven <span className="type-editorial-italic">for the</span> Divine
              </p>
            </div>
            <div className="foundation-type-row">
              <span className="type-micro">Heading H1 / Clamp 2.25–3.75rem</span>
              <p className="type-h1">The Kanchipuram Heritage Archive</p>
            </div>
            <div className="foundation-type-row">
              <span className="type-micro">Heading H2 / Clamp 1.75–2.75rem</span>
              <p className="type-h2">Pure Mulberry Silk &amp; Handwoven Gold Zari</p>
            </div>
            <div className="foundation-type-row">
              <span className="type-micro">Eyebrow / 0.75rem • 0.2em Tracking</span>
              <span className="type-eyebrow">AOTMS Bridal Couture • Handloom Guild</span>
            </div>
            <div className="foundation-type-row">
              <span className="type-micro">Body / 1rem • 1.68 Line-Height</span>
              <p className="type-body">
                Crafted to evoke the calm luminescence of a luxury Indian silk showroom—bright white galleries, champagne silk tones, and thin antique gold framing.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* 4. Champagne Surface — Interactive Primitives & Cards */}
      <Section surface="champagne" spacing="compact" borderBottom>
        <Container size="default">
          <Reveal>
            <EditorialHeading
              as="h2"
              size="h2"
              eyebrow="03 • Reusable Primitives"
              title="Buttons, Gold Dividers &amp; Elevated Cards"
              ornament
            />
          </Reveal>

          <div className="aotms-grid aotms-grid--2" style={{ marginTop: 'var(--space-8)' }}>
            <Reveal>
              <LuxuryCard surface="white" padding="lg">
                <span className="type-eyebrow">Button System</span>
                <p className="type-caption" style={{ marginTop: 'var(--space-2)' }}>
                  44px minimum accessible touch targets with silk sheen and subtle hover transitions.
                </p>
                <div className="foundation-component-row">
                  <Button variant="gold" size="md" icon={<ArrowRight size={15} />}>
                    Gold Primary
                  </Button>
                  <Button variant="outline" size="md">
                    Outline Gold
                  </Button>
                  <Button variant="ghost" size="md">
                    Ghost Link
                  </Button>
                  <Button variant="charcoal" size="md">
                    Charcoal
                  </Button>
                </div>
              </LuxuryCard>
            </Reveal>

            <Reveal delay={0.08}>
              <LuxuryCard surface="ivory" padding="lg" interactive>
                <span className="type-eyebrow">Gold Ornament &amp; Card Elevation</span>
                <p className="type-caption" style={{ marginTop: 'var(--space-2)' }}>
                  Thin antique gold framing with gentle lift and warm shadow on pointer hover.
                </p>
                <div style={{ marginBlock: 'var(--space-5)' }}>
                  <GoldDivider variant="ornament" align="center" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <GoldDivider variant="vertical" />
                </div>
              </LuxuryCard>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* 5. Pure White Surface — Planned 10-Section Showroom Architecture */}
      <Section surface="white" spacing="compact" borderBottom>
        <Container size="default">
          <Reveal>
            <EditorialHeading
              as="h2"
              size="h2"
              eyebrow="04 • Upcoming Showroom Blueprint"
              title="Planned Scrolling Experience (Phases 2+)"
              subtitle="Each section is registered in the layout system and awaits approval before Phase 2 Hero Section implementation."
            />
          </Reveal>

          <div style={{ overflowX: 'auto' }}>
            <table className="foundation-roadmap-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Planned Section</th>
                  <th>Anchor ID</th>
                  <th>Assigned Surface</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {PLANNED_SECTIONS.map((section) => (
                  <tr key={section.id}>
                    <td>{String(section.order).padStart(2, '0')}</td>
                    <td style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', color: 'var(--text-heading)' }}>
                      {section.label}
                    </td>
                    <td>
                      <code>#{section.id}</code>
                    </td>
                    <td>
                      <span className="foundation-surface-pill">{section.surface}</span>
                    </td>
                    <td className="type-caption">{section.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </Section>

      {/* 6. Warm Charcoal Reference Band — Footer Colour Token Verification */}
      <Section surface="charcoal" spacing="compact">
        <Container size="default">
          <EditorialHeading
            as="h2"
            size="h3"
            tone="dark"
            align="center"
            eyebrow="Footer Palette Token Preview"
            title="Deep Warm Charcoal (#29251F) &amp; Soft Gold (#E8D9A8)"
            subtitle="Reserved exclusively for the final Footer band in a later phase, preserving a bright white and champagne showroom above."
            ornament
          />
        </Container>
      </Section>
    </>
  );
}
