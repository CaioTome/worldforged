import { IModeDefinition } from './types';

export const eberronMode: IModeDefinition = {
  id: 'eberron',
  badge: 'EB',
  labelKey: 'modes.eberron.label',
  descriptionKey: 'modes.eberron.description',
  icon: 'mdi-compass-rose',
  navLayout: 'classic',
  mapType: 'image-atlas',
  defaultThemePreset: 'sharnBrass',
  themePresets: {
    sharnBrass: {
      primary: '#d4af37',
      secondary: '#2c221e',
      dark: '#14100e',
      card: '#1f1916',
      text: '#f5ebd6',
      hazard: '#9b59b6',
    },
    khorvaireParchment: {
      primary: '#8b2635',
      secondary: '#d8ccb8',
      dark: '#f4ece1',
      card: '#fffaf0',
      text: '#2b2118',
      hazard: '#6c3483',
    },
    mournlandMist: {
      primary: '#a3b8c2',
      secondary: '#2e353b',
      dark: '#121518',
      card: '#1c2126',
      text: '#e2e8ec',
      hazard: '#c0392b',
    },
    silverFlame: {
      primary: '#7dd3fc',
      secondary: '#1e293b',
      dark: '#0b1120',
      card: '#152033',
      text: '#f0f9ff',
      hazard: '#f59e0b',
    },
  },
  features: {
    truths: false,
    reputation: true,
    hazardTrack: true,
    resourceLedger: true,
    radioTab: false,
    crtEffects: false,
    bootScreen: false,
    falloutOracles: false,
    eberronOracles: true,
  },
  i18nOverrides: {
    'pt-BR': {
      nav: {
        appTitle: 'WORLDFORGED | EBERRON',
        sector: 'Atlas',
      },
      settings: {
        radiationTrack: 'Trilha de Exposição ao Luto',
        wealthTrack: 'Livro-Razão (Galifars & Dragonshards)',
      },
      contamination: {
        title: 'Exposição ao Luto (Mournland)',
        subtitle: 'Névoa arcana e corrupção aberrante',
      },
      scrap: {
        title: 'Galifars & Dragonshards',
        unit: 'Galifars',
        empty: 'Nenhum recurso registrado (Galifars, Eberron, Khyber ou Siberys).',
      },
    },
    'en-US': {
      nav: {
        appTitle: 'WORLDFORGED | EBERRON',
        sector: 'Atlas',
      },
      settings: {
        radiationTrack: 'Mournland Exposure Track',
        wealthTrack: 'Ledger (Galifars & Dragonshards)',
      },
      contamination: {
        title: 'Mournland Exposure',
        subtitle: 'Arcane mist and aberrant corruption',
      },
      scrap: {
        title: 'Galifars & Dragonshards',
        unit: 'Galifars',
        empty: 'No resources recorded (Galifars, Eberron, Khyber, or Siberys).',
      },
    },
  },
};
