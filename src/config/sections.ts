export type SectionSurface = 'white' | 'ivory' | 'champagne' | 'charcoal';

export interface PlannedSection {
  readonly order: number;
  readonly id: string;
  readonly label: string;
  readonly navLabel?: string;
  readonly surface: SectionSurface;
  readonly status: 'Planned (Phase 2+)';
}

export const PLANNED_SECTIONS: readonly PlannedSection[] = [
  {
    order: 1,
    id: 'hero',
    label: 'Hero — Woven for the Divine',
    navLabel: 'Showroom',
    surface: 'ivory',
    status: 'Planned (Phase 2+)',
  },
  {
    order: 2,
    id: 'six-moods',
    label: 'The AOTMS Archive — Six Moods',
    navLabel: 'Six Moods',
    surface: 'white',
    status: 'Planned (Phase 2+)',
  },
  {
    order: 3,
    id: 'try-the-look',
    label: 'Try the Look',
    navLabel: 'Try the Look',
    surface: 'champagne',
    status: 'Planned (Phase 2+)',
  },
  {
    order: 4,
    id: 'pick-a-silk',
    label: 'Pick a Silk',
    navLabel: 'Pick a Silk',
    surface: 'white',
    status: 'Planned (Phase 2+)',
  },
  {
    order: 5,
    id: 'the-rack',
    label: 'The Rack',
    navLabel: 'The Rack',
    surface: 'ivory',
    status: 'Planned (Phase 2+)',
  },
  {
    order: 6,
    id: 'rack-detail',
    label: 'Rack Detail',
    surface: 'white',
    status: 'Planned (Phase 2+)',
  },
  {
    order: 7,
    id: 'muse-film',
    label: 'The Muse Film',
    navLabel: 'Muse Film',
    surface: 'champagne',
    status: 'Planned (Phase 2+)',
  },
  {
    order: 8,
    id: 'muse-reels',
    label: 'The Muse Reels',
    surface: 'ivory',
    status: 'Planned (Phase 2+)',
  },
  {
    order: 9,
    id: 'bridal',
    label: 'The Bridal Collection',
    navLabel: 'Bridal',
    surface: 'white',
    status: 'Planned (Phase 2+)',
  },
  {
    order: 10,
    id: 'footer',
    label: 'Footer',
    surface: 'charcoal',
    status: 'Planned (Phase 2+)',
  },
];

export const PRIMARY_NAV_ITEMS = PLANNED_SECTIONS.filter(
  (section): section is PlannedSection & { navLabel: string } => Boolean(section.navLabel),
);
