import { CampaignMode, IThemeConfig } from 'src/components/models';

export type ModeNavLayout = 'classic' | 'pipboy';
export type ModeMapType = 'starforged-hex' | 'annotation-hex' | 'image-atlas';

export interface IModeFeatures {
  truths: boolean;          // true APENAS em starforged
  reputation: boolean;      // true em wasteforged e eberron
  hazardTrack: boolean;     // true em wasteforged (Radiação) e opcional em eberron (Luto)
  resourceLedger: boolean;  // true em wasteforged (Sucata) e eberron (Galifars/Dragonshards)
  radioTab: boolean;        // true APENAS em wasteforged
  crtEffects: boolean;      // true APENAS em wasteforged
  bootScreen: boolean;      // true APENAS em wasteforged
  falloutOracles: boolean;  // true APENAS em wasteforged
  eberronOracles: boolean;  // true APENAS em eberron
}

export interface IModeDefinition {
  id: CampaignMode;
  badge: string;
  labelKey: string;
  descriptionKey: string;
  icon: string;
  navLayout: ModeNavLayout;
  mapType: ModeMapType;
  defaultThemePreset: string;
  themePresets: Record<string, Omit<IThemeConfig, 'preset'>>;
  features: IModeFeatures;
  i18nOverrides?: {
    'pt-BR'?: Record<string, unknown>;
    'en-US'?: Record<string, unknown>;
  };
}
