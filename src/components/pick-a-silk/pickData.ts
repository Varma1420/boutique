import { AOTMS_ASSETS, type ImageAsset } from '@/config/assets';

export interface PickSilkItem {
  readonly indexLabel: string;
  readonly name: string;
  readonly swatchHex: string;
  readonly image: ImageAsset;
}

interface PickSilkConfig {
  readonly indexLabel: string;
  readonly name: string;
  readonly swatchHex: string;
  readonly assetId: (typeof AOTMS_ASSETS.pickASilk)[number]['id'];
}

const PICK_SILK_CONFIG: readonly PickSilkConfig[] = [
  {
    indexLabel: '01',
    name: 'Rose Pink Silk',
    swatchHex: '#D64D8B',
    assetId: 'silk-01-pink',
  },
  {
    indexLabel: '02',
    name: 'Ivory Gold Silk',
    swatchHex: '#E6D7B4',
    assetId: 'silk-02-ivory',
  },
  {
    indexLabel: '03',
    name: 'Mustard Gold Silk',
    swatchHex: '#CA8A18',
    assetId: 'silk-03-mustard',
  },
  {
    indexLabel: '04',
    name: 'Emerald Green Silk',
    swatchHex: '#0F5C3B',
    assetId: 'silk-04-emerald',
  },
  {
    indexLabel: '05',
    name: 'Burgundy Silk',
    swatchHex: '#6C1628',
    assetId: 'silk-05-burgundy',
  },
  {
    indexLabel: '06',
    name: 'Royal Blue Silk',
    swatchHex: '#192A82',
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
  swatchHex: item.swatchHex,
  image: resolvePickAsset(item.assetId),
}));
