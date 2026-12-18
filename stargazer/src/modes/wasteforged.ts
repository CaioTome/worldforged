import { IModeDefinition } from './types';

export const wasteforgedMode: IModeDefinition = {
  id: 'wasteforged',
  badge: 'PIP',
  labelKey: 'modes.wasteforged.label',
  descriptionKey: 'modes.wasteforged.description',
  icon: 'mdi-radioactive',
  navLayout: 'pipboy',
  mapType: 'annotation-hex',
  defaultThemePreset: 'pipBoyGreen',
  themePresets: {
    pipBoyGreen: {
      primary: '#18ff62',
      secondary: '#0c2e16',
      dark: '#040c06',
      card: '#09170c',
      text: '#c8ffd8',
      hazard: '#b8ff29',
    },
    mojaveAmber: {
      primary: '#ffb642',
      secondary: '#33220a',
      dark: '#0d0904',
      card: '#1a1207',
      text: '#ffeacc',
      hazard: '#ff6f3c',
    },
    vaultTecBlue: {
      primary: '#4dc3ff',
      secondary: '#123c73',
      dark: '#051329',
      card: '#0a1f42',
      text: '#e6f4ff',
      hazard: '#ffd52e',
    },
    instituteWhite: {
      primary: '#c62828',
      secondary: '#e2e8f0',
      dark: '#f5f7fa',
      card: '#ffffff',
      text: '#111827',
      hazard: '#ea580c',
    },
    brotherhoodSteel: {
      primary: '#ff8f33',
      secondary: '#2b303a',
      dark: '#0e1116',
      card: '#171c24',
      text: '#e5e9f0',
      hazard: '#ef4444',
    },
    railroad: {
      primary: '#e05a47',
      secondary: '#2d2320',
      dark: '#100c0b',
      card: '#1b1513',
      text: '#f5e6d3',
      hazard: '#f59e0b',
    },
    minutemen: {
      primary: '#60a5fa',
      secondary: '#1e3a5f',
      dark: '#07111f',
      card: '#0e1e36',
      text: '#f3ead8',
      hazard: '#eab308',
    },
  },
  features: {
    truths: false,
    reputation: true,
    hazardTrack: true,
    resourceLedger: true,
    radioTab: true,
    crtEffects: true,
    bootScreen: true,
    falloutOracles: true,
    eberronOracles: false,
  },
  i18nOverrides: {
    'pt-BR': {
      nav: {
        appTitle: 'PIP-BOY 3000 MK IV',
        sector: 'Mapa',
      },
      settings: {
        radiationTrack: 'Trilha de Radiação / Contaminação',
        wealthTrack: 'Livro-Razão de Sucata',
      },
    },
    'en-US': {
      nav: {
        appTitle: 'PIP-BOY 3000 MK IV',
        sector: 'Map',
      },
      settings: {
        radiationTrack: 'Radiation / Contamination Track',
        wealthTrack: 'Scrap Ledger',
      },
    },
  },
};
