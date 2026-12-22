import { CampaignMode } from 'src/components/models';
import { IModeOracleBundle } from './types';
import { wasteforgedOracles } from './wasteforged';
import { eberronOracles } from './eberron';

const MODE_ORACLE_BUNDLES: Partial<Record<CampaignMode, IModeOracleBundle>> = {
  wasteforged: wasteforgedOracles,
  eberron: eberronOracles,
};

export function getModeOracleBundle(mode?: CampaignMode): IModeOracleBundle | null {
  if (!mode || mode === 'starforged') return null;
  return MODE_ORACLE_BUNDLES[mode] ?? null;
}

export * from './types';
