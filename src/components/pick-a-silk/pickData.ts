import { AOTMS_ASSETS, type ImageAsset } from '@/config/assets';

export interface PickSilkItem {
  readonly indexLabel: string;
  readonly name: string;
  readonly colourTone: string;
  readonly swatchHex: string;
  readonly editorialNote: string;
  readonly image: ImageAsset;
}

interface PickSilkConfig {
  readonly indexLabel: string;
  readonly name: string;
  readonly colourTone: string;
  readonly swatchHex: string;
  readonly editorialNote: string;
  readonly assetId: (typeof AOTMS_ASSETS.pickASilk)[number]['id'];
}

const PICK_SILK_CONFIG: readonly PickSilkConfig[] = [
  {
    indexLabel: '01',
    name: 'Rose Pink Silk',
    colourTone: 'Rose Pink',
    swatchHex: '#D64D8B',
    editorialNote:
      'Luminous rose silk illuminated with fine antique-gold floral motifs and temple-inspired border work.',
    assetId: 'silk-01-pink',
  },
  {
    indexLabel: '02',
    name: 'Ivory Gold Silk',
    colourTone: 'Ivory & Gold',
    swatchHex: '#E6D7B4',
    editorialNote:
      'Warm royal ivory silk woven with soft champagne and gold accents for serene heritage elegance.',
    assetId: 'silk-02-ivory',
  },
  {
    indexLabel: '03',
    name: 'Mustard Gold Silk',
    colourTone: 'Mustard Gold',
    swatchHex: '#CA8A18',
    editorialNote:
      'Radiant saffron-mustard silk paired with intricate gold zari butis and rich bordered pallu drapery.',
    assetId: 'silk-03-mustard',
  },
  {
    indexLabel: '04',
    name: 'Emerald Green Silk',
    colourTone: 'Emerald Green',
    swatchHex: '#0F5C3B',
    editorialNote:
      'Deep heirloom emerald silk contrasted with antique-gold woven borders and classical floral motifs.',
    assetId: 'silk-04-emerald',
  },
  {
    indexLabel: '05',
    name: 'Burgundy Silk',
    colourTone: 'Deep Burgundy',
    swatchHex: '#6C1628',
    editorialNote:
      'Rich ceremonial burgundy silk framed in gleaming gold zari patterns built for grand celebrations.',
    assetId: 'silk-05-burgundy',
  },
  {
    indexLabel: '06',
    name: 'Royal Blue Silk',
    colourTone: 'Royal Blue',
    swatchHex: '#192A82',
    editorialNote:
      'Regal sapphire-blue silk illuminated by delicate antique-gold weaves and traditional border artistry.',
    assetId: 'silk-06-royal-blue',
  },
];

function resolvePickAsset(assetId: PickSilkConfig['assetId']): ImageAsset {
  const asset = AOTMS_ASSETS.pickASilk.find((item) => item.id === assetId);
  if (!asset) {
    throw new Error(`Missing verified Pick a Silk asset: ${assetId}`);
  }
  return asset;
}

export const PICK_A_SILK_ITEMS: readonly PickSilkItem[] = PICK_SILK_CONFIG.map((item) => ({
  indexLabel: item.indexLabel,
  name: item.name,
  colourTone: item.colourTone,
  swatchHex: item.swatchHex,
  editorialNote: item.editorialNote,
  image: resolvePickAsset(item.assetId),
}));
