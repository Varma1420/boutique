import { AOTMS_ASSETS, type ImageAsset } from '@/config/assets';

export interface RackGalleryView {
  readonly id: string;
  readonly label: string;
  readonly image: ImageAsset;
}

export interface RackSareeItem {
  readonly id: string;
  readonly indexLabel: string;
  readonly archiveCode: string;
  readonly name: string;
  readonly colourTone: string;
  readonly swatchHex: string;
  readonly primaryImage: ImageAsset;
  readonly gallery: readonly RackGalleryView[];
}

interface RackConfigItem {
  readonly indexLabel: string;
  readonly archiveCode: string;
  readonly name: string;
  readonly colourTone: string;
  readonly swatchHex: string;
  readonly assetId: (typeof AOTMS_ASSETS.theRack)[number]['id'];
}

const RACK_CONFIG: readonly RackConfigItem[] = [
  {
    indexLabel: '01',
    archiveCode: 'RACK-01',
    name: 'Royal Blue Silk',
    colourTone: 'Royal Blue',
    swatchHex: '#1E2D7D',
    assetId: 'rack-1-blue',
  },
  {
    indexLabel: '02',
    archiveCode: 'RACK-02',
    name: 'Maroon Silk',
    colourTone: 'Deep Maroon',
    swatchHex: '#6E1423',
    assetId: 'rack-2-maroon',
  },
  {
    indexLabel: '03',
    archiveCode: 'RACK-03',
    name: 'Ivory Gold Silk',
    colourTone: 'Ivory & Gold',
    swatchHex: '#E5D7B7',
    assetId: 'rack-3-gold',
  },
  {
    indexLabel: '04',
    archiveCode: 'RACK-04',
    name: 'Emerald Green Silk',
    colourTone: 'Emerald Green',
    swatchHex: '#145338',
    assetId: 'rack-4-green',
  },
  {
    indexLabel: '05',
    archiveCode: 'RACK-05',
    name: 'Mustard Silk',
    colourTone: 'Mustard Gold',
    swatchHex: '#C78817',
    assetId: 'rack-5-musturd',
  },
  {
    indexLabel: '06',
    archiveCode: 'RACK-06',
    name: 'Rose Pink Silk',
    colourTone: 'Rose Pink',
    swatchHex: '#D16B85',
    assetId: 'rack-6-pink',
  },
];

function resolveRackAsset(assetId: RackConfigItem['assetId']): ImageAsset {
  const asset = AOTMS_ASSETS.theRack.find((item) => item.id === assetId);
  if (!asset) {
    throw new Error(`Missing verified The Rack asset: ${assetId}`);
  }
  return asset;
}

export const RACK_SAREE_ITEMS: readonly RackSareeItem[] = RACK_CONFIG.map((item) => {
  const image = resolveRackAsset(item.assetId);
  return {
    id: image.id,
    indexLabel: item.indexLabel,
    archiveCode: item.archiveCode,
    name: item.name,
    colourTone: item.colourTone,
    swatchHex: item.swatchHex,
    primaryImage: image,
    gallery: [
      {
        id: `${image.id}-front`,
        label: 'Showroom Drape View',
        image,
      },
    ],
  };
});
