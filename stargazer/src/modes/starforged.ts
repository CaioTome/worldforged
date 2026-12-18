import { IModeDefinition } from './types';

export const starforgedMode: IModeDefinition = {
  id: 'starforged',
  badge: 'SF',
  labelKey: 'modes.starforged.label',
  descriptionKey: 'modes.starforged.description',
  icon: 'mdi-rocket-launch',
  navLayout: 'classic',
  mapType: 'starforged-hex',
  defaultThemePreset: 'nord',
  themePresets: {
    nord: {
      primary: '#81a1c1',
      secondary: '#4c566a',
      dark: '#2e3440',
      card: '#3b4252',
      text: '#eceff4',
    },
    amber: {
      primary: '#ebcb8b',
      secondary: '#5c4b37',
      dark: '#1f1a14',
      card: '#2d261e',
      text: '#f5efe6',
    },
    emerald: {
      primary: '#a3be8c',
      secondary: '#3b4d44',
      dark: '#182420',
      card: '#24342f',
      text: '#e8f3ee',
    },
    highContrast: {
      primary: '#4fc3f7',
      secondary: '#263238',
      dark: '#000000',
      card: '#121212',
      text: '#ffffff',
    },
  },
  features: {
    truths: true,
    reputation: false,
    hazardTrack: false,
    resourceLedger: false,
    radioTab: false,
    crtEffects: false,
    bootScreen: false,
    falloutOracles: false,
    eberronOracles: false,
  },
};
