import { IModeDefinition } from './types';

export const wasteforgedMode: IModeDefinition = {
  id: 'wasteforged',
  badge: 'PIP',
  labelKey: 'modes.wasteforged.label',
  descriptionKey: 'modes.wasteforged.description',
  icon: 'mdi-radioactive',
  navLayout: 'pipboy',
  mapType: 'annotation-hex',
  oraclePanels: [
    'core',
    'space',
    'wastelandBiome',
    'settlement',
    'starship',
    'character',
    'creature',
    'derelict',
    'faction',
    'locationTheme',
    'misc',
  ],
  defaultThemePreset: 'pipBoyGreen',
  themePresets: {
    pipBoyGreen: {
      primary: '#18ff62',
      secondary: '#0c2e16',
      dark: '#040c06',
      card: '#09170c',
      text: '#c8ffd8',
      button: '#18ff62',
      hazard: '#b8ff29',
    },
    mojaveAmber: {
      primary: '#ffb642',
      secondary: '#33220a',
      dark: '#0d0904',
      card: '#1a1207',
      text: '#ffeacc',
      button: '#ffb642',
      hazard: '#ff6f3c',
    },
    vaultTecBlue: {
      primary: '#4dc3ff',
      secondary: '#123c73',
      dark: '#051329',
      card: '#0a1f42',
      text: '#e6f4ff',
      button: '#4dc3ff',
      hazard: '#ffd52e',
    },
    instituteWhite: {
      primary: '#c62828',
      secondary: '#e2e8f0',
      dark: '#f5f7fa',
      card: '#ffffff',
      text: '#111827',
      button: '#c62828',
      hazard: '#ea580c',
    },
    brotherhoodSteel: {
      primary: '#ff8f33',
      secondary: '#2b303a',
      dark: '#0e1116',
      card: '#171c24',
      text: '#e5e9f0',
      button: '#ff8f33',
      hazard: '#ef4444',
    },
    railroad: {
      primary: '#e05a47',
      secondary: '#2d2320',
      dark: '#100c0b',
      card: '#1b1513',
      text: '#f5e6d3',
      button: '#e05a47',
      hazard: '#f59e0b',
    },
    minutemen: {
      primary: '#60a5fa',
      secondary: '#1e3a5f',
      dark: '#07111f',
      card: '#0e1e36',
      text: '#f3ead8',
      button: '#60a5fa',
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
  },
  i18nOverrides: {
    'pt-BR': {
      app: {
        boot: {
          booting: '*** PIP-OS(R) V7.1.0.8 ***',
          assessing: 'COPYRIGHT 2075 ROBCO(R) — LOADER V1.1 EXEC 41.10',
          loading: 'INICIALIZANDO SENSORES GEIGER & HOLOTAPES...',
          welcome: 'SINAL ESTÁVEL. BEM-VINDO, {name}.',
        },
      },
      nav: {
        appTitle: 'PIP-BOY 3000 MK IV',
        sector: 'Mapa',
        combat: 'V.A.T.S.',
        regions: 'Zonas do Ermo',
        wealthTrack: 'Exibir Sucata & Manutenção',
        radiationTrack: 'Exibir Radiação',
      },
      character: {
        wealth: 'Sucata & Manutenção',
      },
      challenges: {
        vows: 'Missões',
      },
      sector: {
        sectorName: 'Nome da Região',
        sectorHeader: 'Região: {name}',
        sectorNotes: 'Notas da Região',
        cellHeader: 'Hexágono: {label}',
        cell: 'Hexágono',
        cellName: 'Nome do Hexágono',
        setCellStatus: 'Definir status do hexágono',
        setCellStatusHint:
          "Defina como 'local' para exibir marcador FO4, salvar anotações e habilitar a busca neste hexágono",
        defaults: {
          newCreature: 'Novo Inimigo / Criatura',
          newVault: 'Refúgio Vault-Tec',
        },
      },
      enums: {
        region: {
          Terminus: 'Zona Urbana / Ruínas Densas',
          Outlands: 'Terras Baldias / Fronteira',
          Expanse: 'Zona Irradiada / Desolação',
        },
        location: {
          Planetside: 'Superfície / Murado',
          Orbital: 'Elevado / Viaduto',
          'Deep Space': 'Subterrâneo / Profundo',
        },
        derelictType: {
          Starship: 'Veículo / Destroço',
          Settlement: 'Complexo / Ruína',
        },
        env: {
          Space: 'Subterrâneo / Bunker',
        },
      },
      settings: {
        radiationTrack: 'Trilha de Radiação / Contaminação',
        wealthTrack: 'Livro-Razão de Sucata',
      },
      oracles: {
        categories: {
          space: 'Viagens no Ermo',
          wastelandBiome: 'Zonas & Biomas do Ermo',
          starship: 'Caravanas, Veículos & Embarcações',
          derelict: 'Ruínas & Bunkers',
        },
        fields: {
          sectorName: 'Nome da Região',
          stellarObject: 'Marco / Fenômeno do Ermo',
          class: 'Tipo de Veículo / Caravana',
          fleet: 'Formação / Comboio',
        },
      },
    },
    'en-US': {
      app: {
        boot: {
          booting: '*** PIP-OS(R) V7.1.0.8 ***',
          assessing: 'COPYRIGHT 2075 ROBCO(R) — LOADER V1.1 EXEC 41.10',
          loading: 'INITIALIZING GEIGER SENSORS & HOLOTAPES...',
          welcome: 'SIGNAL LOCKED. WELCOME, {name}.',
        },
      },
      nav: {
        appTitle: 'PIP-BOY 3000 MK IV',
        sector: 'Map',
        combat: 'V.A.T.S.',
        regions: 'Wasteland Zones',
        wealthTrack: 'Show Scrap & Upkeep',
        radiationTrack: 'Show Radiation',
      },
      character: {
        wealth: 'Scrap & Upkeep',
      },
      challenges: {
        vows: 'Quests',
      },
      sector: {
        sectorName: 'Region name',
        sectorHeader: 'Region: {name}',
        sectorNotes: 'Region Notes',
        cellHeader: 'Hex: {label}',
        cell: 'Hex',
        cellName: 'Hex Name',
        setCellStatus: 'Set cell status',
        setCellStatusHint: "Set to 'location' to display FO4 marker, save annotations and enable search for this cell",
        defaults: {
          newCreature: 'New Enemy / Creature',
          newVault: 'Vault-Tec Vault',
        },
      },
      enums: {
        region: {
          Terminus: 'Urban Ruins / Core',
          Outlands: 'Wasteland / Frontier',
          Expanse: 'Irradiated Expanse / Glowing Sea',
        },
        location: {
          Planetside: 'Surface / Walled',
          Orbital: 'Elevated / Overpass',
          'Deep Space': 'Underground / Deep',
        },
        derelictType: {
          Starship: 'Vehicle / Wreck',
          Settlement: 'Complex / Ruin',
        },
        env: {
          Space: 'Underground / Bunker',
        },
      },
      settings: {
        radiationTrack: 'Radiation / Contamination Track',
        wealthTrack: 'Scrap Ledger',
      },
      oracles: {
        categories: {
          space: 'Wasteland Travel',
          wastelandBiome: 'Wasteland Zones & Biomes',
          starship: 'Caravans, Vehicles & Vessels',
          derelict: 'Ruins & Bunkers',
        },
        fields: {
          sectorName: 'Region Name',
          stellarObject: 'Wasteland Landmark',
          class: 'Vehicle / Caravan Type',
          fleet: 'Formation / Convoy',
        },
      },
    },
  },
};
