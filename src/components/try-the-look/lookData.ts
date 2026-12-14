import { AOTMS_ASSETS, type ImageAsset } from '@/config/assets';

export interface TryLookItem {
  readonly indexLabel: string;
  readonly name: string;
  readonly swatchHex: string;
  readonly modelImage: ImageAsset;
  readonly silkImage: ImageAsset;
}

interface LookPairConfig {
  readonly indexLabel: string;
  readonly name: string;
  readonly swatchHex: string;
  readonly modelId: (typeof AOTMS_ASSETS.tryTheLook.models)[number]['id'];
  readonly silkId: (typeof AOTMS_ASSETS.tryTheLook.silks)[number]['id'];
}

/**
 * Visually verified pairings between the six model portraits and the six hanging silk drapes
 * in `public/image/try-the-look/` (preserving verbatim asset filenames).
 */
const LOOK_PAIRINGS: readonly LookPairConfig[] = [
  {
    indexLabel: '01',
    name: 'Burgundy Zari Silk',
    swatchHex: '#6B1829',
    modelId: 'model-1-ivory', // Visually depicts burgundy gold-zari silk drape
    silkId: 'silk-1-burgandi',
  },
  {
    indexLabel: '02',
    name: 'Ivory Gold Silk',
    swatchHex: '#E6D8B8',
    modelId: 'model-5-gold', // Visually depicts ivory & gold tissue silk drape
    silkId: 'silk-2-gold',
  },
  {
    indexLabel: '03',
    name: 'Emerald Green Silk',
    swatchHex: '#16523A',
    modelId: 'model-2-green',
    silkId: 'silk-3-green',
  },
  {
    indexLabel: '04',
    name: 'Royal Blue Silk',
    swatchHex: '#1E2D7D',
    modelId: 'model-3-blue',
    silkId: 'silk-4-blue',
  },
  {
    indexLabel: '05',
    name: 'Mustard Yellow Silk',
    swatchHex: '#C98A1A',
    modelId: 'model-4-yellow',
    silkId: 'silk-5-musturd',
  },
  {
    indexLabel: '06',
    name: 'Rose Pink Silk',
    swatchHex: '#D4768E',
    modelId: 'model-6-pink',
    silkId: 'silk-6-pink',
  },
];

function findModel(id: LookPairConfig['modelId']): ImageAsset {
  const asset = AOTMS_ASSETS.tryTheLook.models.find((item) => item.id === id);
  if (!asset) {
    throw new Error(`Missing verified Try the Look model asset: ${id}`);
  }
  return asset;
}

function findSilk(id: LookPairConfig['silkId']): ImageAsset {
  const asset = AOTMS_ASSETS.tryTheLook.silks.find((item) => item.id === id);
  if (!asset) {
    throw new Error(`Missing verified Try the Look silk asset: ${id}`);
  }
  return asset;
}

export const TRY_THE_LOOK_ITEMS: readonly TryLookItem[] = LOOK_PAIRINGS.map((pair) => ({
  indexLabel: pair.indexLabel,
  name: pair.name,
  swatchHex: pair.swatchHex,
  modelImage: findModel(pair.modelId),
  silkImage: findSilk(pair.silkId),
}));
