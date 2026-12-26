import { IModeDefinition } from './types';

export const eberronMode: IModeDefinition = {
  id: 'eberron',
  badge: 'EB',
  labelKey: 'modes.eberron.label',
  descriptionKey: 'modes.eberron.description',
  icon: 'mdi-compass-rose',
  navLayout: 'classic',
  mapType: 'image-atlas',
  oraclePanels: [
    'core',
    'eberronWorld',
    'eberronIntrigue',
    'space',
    'eberronBiome',
    'eberronPlane',
    'eberronOrigins',
    'eberronPatrons',
    'eberronLandsThemes',
    'eberronFactions',
    'eberronLastWar',
    'eberronSharn',
    'eberronArcana',
    'settlement',
    'starship',
    'character',
    'creature',
    'derelict',
    'vault',
    'faction',
    'locationTheme',
    'misc',
  ],
  oracleGroups: [
    {
      id: 'coreIntrigue',
      labelKey: 'oracles.groups.coreIntrigue',
      icon: 'mdi-drama-masks',
      panels: ['core', 'eberronWorld', 'eberronIntrigue'],
    },
    {
      id: 'eberronCompendium',
      labelKey: 'oracles.groups.eberronCompendium',
      icon: 'mdi-book-open-page-variant',
      panels: [
        'eberronOrigins',
        'eberronPatrons',
        'eberronLandsThemes',
        'eberronFactions',
        'eberronLastWar',
        'eberronSharn',
        'eberronArcana',
      ],
    },
    {
      id: 'travelBiomesPlanes',
      labelKey: 'oracles.groups.travelBiomesPlanes',
      icon: 'mdi-compass-rose',
      panels: ['space', 'eberronBiome', 'eberronPlane', 'starship'],
    },
    {
      id: 'placesRuins',
      labelKey: 'oracles.groups.placesRuins',
      icon: 'mdi-castle',
      panels: ['settlement', 'derelict', 'vault', 'locationTheme'],
    },
    {
      id: 'peopleFactions',
      labelKey: 'oracles.groups.peopleFactions',
      icon: 'mdi-account-group',
      panels: ['character', 'faction', 'creature'],
    },
    {
      id: 'miscCustom',
      labelKey: 'oracles.groups.miscCustom',
      icon: 'mdi-dots-horizontal-circle-outline',
      panels: ['misc', 'custom'],
    },
  ],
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
    aundairRoyal: {
      primary: '#e6c155',
      secondary: '#1b4399',
      dark: '#0f2557',
      card: '#0b0e14',
      text: '#f8fafc',
      hazard: '#38bdf8',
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
  },
  i18nOverrides: {
    'pt-BR': {
      nav: {
        appTitle: 'A CRÔNICA DE KORRANBERG',
        sector: 'Atlas',
        journal: 'Jornal',
        exportJournal: 'Exportar Jornal',
        exportJournalTip: 'Exportar Jornal como HTML',
        useJournalTab: 'Usar Aba de Jornal',
        scrollToJournal: 'Rolar para Jornal',
        subTabs: {
          journal: 'JORNAL',
        },
      },
      campaign: {
        defaults: {
          newJournal: 'Nova edição do Jornal',
        },
      },
      journal: {
        header: 'A CRÔNICA DE KORRANBERG',
        searchPlaceholder: 'Buscar por manchete ou matéria',
        addEntryTip: 'Publicar nova matéria / edição',
        sortConfirmMsg: 'Isso reordenará as matérias do seu jornal e não poderá ser desfeito. Tem certeza?',
        deleteEntryTip: 'Excluir esta matéria',
      },
      combat: {
        logToJournal: 'Registrar no Jornal',
      },
      settings: {
        radiationTrack: 'Trilha de Exposição a Velória',
        wealthTrack: 'Livro-Razão (Galifars & Dragonshards)',
      },
      contamination: {
        title: 'Exposição a Velória',
        subtitle: 'Névoa arcana e corrupção aberrante',
      },
      scrap: {
        title: 'Galifars & Dragonshards',
        unit: 'Galifars',
        empty: 'Nenhum recurso registrado (Galifars, Eberron, Khyber ou Siberys).',
      },
      oracles: {
        categories: {
          space: 'Viagens em Khorvaire & Céus',
          starship: 'Embarcações & Transportes',
          derelict: 'Ruínas da Última Guerra',
          vault: 'Ruínas Antigas & Santuários',
        },
        fields: {
          sectorName: 'Nome da Região / Distrito',
          stellarObject: 'Marco Geográfico / Planar',
          class: 'Tipo de Embarcação / Transporte',
          fleet: 'Formação / Frota',
        },
      },
      enums: {
        region: {
          Terminus: 'Cinco Nações (Núcleo)',
          Outlands: 'Fronteiras & Nações Jovens',
          Expanse: 'Velória & Xen\'drik',
        },
        location: {
          Planetside: 'Cidade / Superfície',
          Orbital: 'Estação / Porto Aéreo / Torre',
          'Deep Space': 'Fronteira / Velória / Khyber',
        },
        derelictType: {
          Starship: 'Navio Aéreo / Trem-Relâmpago',
          Settlement: 'Fortaleza / Forno / Torre',
        },
        env: {
          Space: 'Khyber / Subterrâneo',
        },
      },
    },
    'en-US': {
      nav: {
        appTitle: 'THE KORRANBERG CHRONICLE',
        sector: 'Atlas',
        journal: 'Chronicle',
        exportJournal: 'Export Chronicle',
        exportJournalTip: 'Export Chronicle as HTML',
        useJournalTab: 'Use Chronicle Tab',
        scrollToJournal: 'Scroll to Chronicle',
        subTabs: {
          journal: 'CHRONICLE',
        },
      },
      campaign: {
        defaults: {
          newJournal: 'New Chronicle Edition',
        },
      },
      journal: {
        header: 'THE KORRANBERG CHRONICLE',
        searchPlaceholder: 'Search headlines or dispatches',
        addEntryTip: 'Publish new dispatch / edition',
        sortConfirmMsg: 'This will re-order your chronicle dispatches and cannot be undone. Are you sure?',
        deleteEntryTip: 'Delete this dispatch',
      },
      combat: {
        logToJournal: 'Log to Chronicle',
      },
      settings: {
        radiationTrack: 'Velória Exposure Track',
        wealthTrack: 'Ledger (Galifars & Dragonshards)',
      },
      contamination: {
        title: 'Velória Exposure',
        subtitle: 'Arcane mist and aberrant corruption',
      },
      scrap: {
        title: 'Galifars & Dragonshards',
        unit: 'Galifars',
        empty: 'No resources recorded (Galifars, Eberron, Khyber, or Siberys).',
      },
      oracles: {
        categories: {
          space: 'Khorvaire & Sky Travel',
          starship: 'Vessels & Elemental Transport',
          derelict: 'Last War Ruins',
          vault: 'Ancient Ruins & Sanctums',
        },
        fields: {
          sectorName: 'Region / District Name',
          stellarObject: 'Landmark / Planar Feature',
          class: 'Vessel / Transport Type',
          fleet: 'Formation / Fleet',
        },
      },
      enums: {
        region: {
          Terminus: 'Five Nations (Core)',
          Outlands: 'Frontier & Young Nations',
          Expanse: 'Velória & Xen\'drik',
        },
        location: {
          Planetside: 'City / Surface',
          Orbital: 'Station / Airship Port / Tower',
          'Deep Space': 'Frontier / Velória / Khyber',
        },
        derelictType: {
          Starship: 'Airship / Lightning Rail',
          Settlement: 'Fortress / Forge / Tower',
        },
        env: {
          Space: 'Khyber / Underground',
        },
      },
    },
  },
};
