import { IConfig, ICampaign, ISGAsset, ICustomOracle } from 'components/models';
import Dexie from 'dexie';

export class WorldforgedDB extends Dexie {
  config: Dexie.Table<IConfig, number>;
  campaign: Dexie.Table<ICampaign, string>;
  assets: Dexie.Table<ISGAsset, string>;
  oracles: Dexie.Table<ICustomOracle, string>;
  atlasImages: Dexie.Table<{ id: string; dataUrl: string; mimeType: string }, string>;

  constructor() {
    super('WorldforgedDB');

    this.version(1).stores({
      config: '&id',
      campaign: '&id',
      assets: '&id',
      oracles: '&$id',
      atlasImages: '&id',
    });

    this.config = this.table('config');
    this.campaign = this.table('campaign');
    this.assets = this.table('assets');
    this.oracles = this.table('oracles');
    this.atlasImages = this.table('atlasImages');
  }
}

export const db = new WorldforgedDB();
