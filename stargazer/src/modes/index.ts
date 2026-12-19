import { CampaignMode, ICampaign } from 'src/components/models';
import { IModeDefinition } from './types';
import { starforgedMode } from './starforged';
import { wasteforgedMode } from './wasteforged';
import { eberronMode } from './eberron';

export * from './types';

export const MODES: Record<CampaignMode, IModeDefinition> = {
  starforged: starforgedMode,
  wasteforged: wasteforgedMode,
  eberron: eberronMode,
};

export const MODE_LIST: IModeDefinition[] = [
  starforgedMode,
  wasteforgedMode,
  eberronMode,
];

export function isCampaignMode(value: unknown): value is CampaignMode {
  return value === 'starforged' || value === 'wasteforged' || value === 'eberron';
}

let currentActiveMode: CampaignMode = 'starforged';

export function getActiveMode(): CampaignMode {
  return currentActiveMode;
}

export function setActiveMode(mode?: CampaignMode): void {
  currentActiveMode = mode && isCampaignMode(mode) ? mode : 'starforged';
}

export function getModeDefinition(mode?: CampaignMode): IModeDefinition {
  if (mode && isCampaignMode(mode)) {
    return MODES[mode];
  }
  return starforgedMode;
}

export function inferCampaignMode(raw: Partial<ICampaign>): CampaignMode {
  if (isCampaignMode(raw.mode)) {
    return raw.mode;
  }
  if (Array.isArray(raw.atlasMaps) && raw.atlasMaps.length > 0) {
    return 'eberron';
  }
  const hasContaminationTicks = Boolean(
    raw.character?.contamination?.boxes?.some((v) => v > 0) ||
      (raw.character?.contamination?.blocks ?? 0) > 0
  );
  const hasScrapEntries = Boolean(
    raw.character?.scrapLedger?.entries && raw.character.scrapLedger.entries.length > 0
  );
  const hasAnnotations = Boolean(
    Array.isArray(raw.sectors) &&
      raw.sectors.some((sec) =>
        Object.values(sec.cells || {}).some(
          (cell) => Array.isArray(cell.annotations) && cell.annotations.length > 0
        )
      )
  );
  if (hasContaminationTicks || hasScrapEntries || hasAnnotations) {
    return 'wasteforged';
  }
  return 'starforged';
}
