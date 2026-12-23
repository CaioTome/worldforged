import { CampaignMode, IThemeConfig } from 'src/components/models';

export type ModeNavLayout = 'classic' | 'pipboy';
export type ModeMapType = 'starforged-hex' | 'annotation-hex' | 'image-atlas';

export type OraclePanelKey =
  | 'core'
  | 'space'
  | 'planet'
  | 'wastelandBiome'
  | 'eberronWorld'
  | 'eberronIntrigue'
  | 'eberronBiome'
  | 'eberronPlane'
  | 'eberronOrigins'
  | 'eberronPatrons'
  | 'eberronLandsThemes'
  | 'eberronFactions'
  | 'eberronLastWar'
  | 'eberronSharn'
  | 'eberronArcana'
  | 'settlement'
  | 'starship'
  | 'character'
  | 'creature'
  | 'derelict'
  | 'vault'
  | 'faction'
  | 'locationTheme'
  | 'misc';

export type OraclePanelEntry = OraclePanelKey | 'custom';

export interface IOracleGroupDefinition {
  id: string;
  labelKey: string;
  icon: string;
  panels: OraclePanelEntry[];
}

export interface IModeFeatures {
  truths: boolean;          // true APENAS em starforged
  reputation: boolean;      // true em wasteforged (Fallout) e eberron
  hazardTrack: boolean;     // true em wasteforged (Radiação) e opcional em eberron (Velória)
  resourceLedger: boolean;  // true em wasteforged (Sucata) e eberron (Galifars/Dragonshards)
  radioTab: boolean;        // true APENAS em wasteforged (Fallout)
  crtEffects: boolean;      // true APENAS em wasteforged (Fallout)
  bootScreen: boolean;      // true APENAS em wasteforged (Fallout)
}

export interface IModeDefinition {
  id: CampaignMode;
  badge: string;
  labelKey: string;
  descriptionKey: string;
  icon: string;
  navLayout: ModeNavLayout;
  mapType: ModeMapType;
  oraclePanels: OraclePanelKey[];
  oracleGroups?: IOracleGroupDefinition[];
  defaultThemePreset: string;
  themePresets: Record<string, Omit<IThemeConfig, 'preset'>>;
  features: IModeFeatures;
  i18nOverrides?: {
    'pt-BR'?: Record<string, unknown>;
    'en-US'?: Record<string, unknown>;
  };
}
