import { AOTMS_ASSETS, type ImageAsset } from '@/config/assets';

export interface MuseReelItem {
  readonly indexLabel: string;
  readonly title: string;
  readonly theme: string;
  readonly image: ImageAsset;
}

interface ReelConfig {
  readonly indexLabel: string;
  readonly title: string;
  readonly theme: string;
  readonly assetId: (typeof AOTMS_ASSETS.museReels)[number]['id'];
}

const MUSE_REELS_CONFIG: readonly ReelConfig[] = [
  {
    indexLabel: '01',
    title: 'Temple Courtyard',
    theme: 'Sacred stone & zari',
    assetId: 'reel-1-temple',
  },
  {
    indexLabel: '02',
    title: 'Palace Veranda',
    theme: 'Ivory & crimson heritage',
    assetId: 'reel-2-place',
  },
  {
    indexLabel: '03',
    title: 'Botanical Courtyard',
    theme: 'Emerald silk & sunlight',
    assetId: 'reel-3-garden',
  },
  {
    indexLabel: '04',
    title: 'Bridal Mandapam',
    theme: 'Ceremonial vermilion',
    assetId: 'reel-4-wedding',
  },
  {
    indexLabel: '05',
    title: 'Handloom Craft',
    theme: 'Master weaver’s loom',
    assetId: 'reel-5-silk-weaving',
  },
];

function resolveReelAsset(assetId: ReelConfig['assetId']): ImageAsset {
  const asset = AOTMS_ASSETS.museReels.find((item) => item.id === assetId);
  if (!asset) {
    throw new Error(`Missing verified Muse Reels asset: ${assetId}`);
  }
  return asset;
}

export const MUSE_REEL_ITEMS: readonly MuseReelItem[] = MUSE_REELS_CONFIG.map((item) => ({
  indexLabel: item.indexLabel,
  title: item.title,
  theme: item.theme,
  image: resolveReelAsset(item.assetId),
}));
