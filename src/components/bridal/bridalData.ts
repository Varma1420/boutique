import { AOTMS_ASSETS, type ImageAsset } from '@/config/assets';

export interface BridalItem {
  readonly indexLabel: string;
  readonly name: string;
  readonly swatchHex: string;
  readonly objectPosition: string;
  readonly image: ImageAsset;
}

interface BridalConfig {
  readonly indexLabel: string;
  readonly name: string;
  readonly swatchHex: string;
  readonly objectPosition: string;
  readonly assetId: (typeof AOTMS_ASSETS.bridal)[number]['id'];
}

const BRIDAL_CONFIG: readonly BridalConfig[] = [
  {
    indexLabel: '01',
    name: 'Ivory Gold Bridal',
    swatchHex: '#E7D9B8',
    objectPosition: '50% 12%',
    assetId: 'bridal-1-gold',
  },
  {
    indexLabel: '02',
    name: 'Emerald Zari Bridal',
    swatchHex: '#135238',
    objectPosition: '50% 8%',
    assetId: 'bridal-2-emerald',
  },
  {
    indexLabel: '03',
    name: 'Royal Purple Bridal',
    swatchHex: '#531B54',
    objectPosition: '50% 8%',
    assetId: 'bridal-3-purple',
  },
  {
    indexLabel: '04',
    name: 'Lotus Pink Bridal',
    swatchHex: '#D65C7A',
    objectPosition: '50% 8%',
    assetId: 'bridal-4-pink',
  },
  {
    indexLabel: '05',
    name: 'Peacock Blue Bridal',
    swatchHex: '#115173',
    objectPosition: '50% 8%',
    assetId: 'bridal-5-blue',
  },
  {
    indexLabel: '06',
    name: 'Mustard Crimson Bridal',
    swatchHex: '#C88918',
    objectPosition: '50% 8%',
    assetId: 'bridal-6-mustard',
  },
];

function resolveBridalAsset(assetId: BridalConfig['assetId']): ImageAsset {
  const asset = AOTMS_ASSETS.bridal.find((item) => item.id === assetId);
  if (!asset) {
    throw new Error(`Missing verified Bridal asset: ${assetId}`);
  }
  return asset;
}

export const BRIDAL_ITEMS: readonly BridalItem[] = BRIDAL_CONFIG.map((item) => ({
  indexLabel: item.indexLabel,
  name: item.name,
  swatchHex: item.swatchHex,
  objectPosition: item.objectPosition,
  image: resolveBridalAsset(item.assetId),
}));
