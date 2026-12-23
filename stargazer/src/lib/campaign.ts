import {
  CampaignMode,
  IAtlasMap,
  ICampaign,
  ICharacter,
  ICombatState,
  IJournalEntry,
  IFaction,
  IRelationship,
  IWealthTrack,
} from 'src/components/models';

import { v4 as uuid } from 'uuid';
import * as oracle from 'src/lib/oracles';
import { translateKey } from 'src/i18n';
import { setActiveMode } from 'src/modes';
import { NewSector } from './sector';
import { NewLegacyTrack, NewProgressTrack } from './tracks';
import { NewContaminationTrack, NewFactionReputation, NewScrapLedger } from './wasteforgedHelpers';

export const NewWealthTrack = (): IWealthTrack => {
  return {
    difficulty: 2,
    boxes: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    plus10: false,
    extraBoxes: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    notes: '',
  };
};

export const NewCharacter = (mode: CampaignMode = 'starforged'): ICharacter => {
  const isStarforged = mode === 'starforged';
  return {
    name: isStarforged
      ? `${oracle.roll('Starforged/Oracles/Characters/Name/Given_Name')} ${oracle.roll(
          'Starforged/Oracles/Characters/Name/Family_Name'
        )}`
      : '',
    pronouns: '',
    callsign: isStarforged ? oracle.roll('Starforged/Oracles/Characters/Name/Callsign') : '',
    characteristics: '',
    location: '',
    stats: {
      edge: 0,
      heart: 0,
      iron: 0,
      shadow: 0,
      wits: 0,
    },
    tracks: {
      health: { value: 5, max: 5, min: 0 },
      spirit: { value: 5, max: 5, min: 0 },
      supply: { value: 5, max: 5, min: 0 },
      momentum: { value: 2, max: 10, min: -6, reset: 2 },
    },
    legacies: {
      quests: NewLegacyTrack(),
      bonds: NewLegacyTrack(),
      discoveries: NewLegacyTrack(),
    },
    clocks: [],
    impacts: {
      Misfortunes: [
        {
          name: 'Wounded',
          marked: false,
        },
        {
          name: 'Shaken',
          marked: false,
        },
        {
          name: 'Unprepared',
          marked: false,
        },
      ],
      'Lasting Effects': [
        {
          name: 'Permanently Harmed',
          marked: false,
        },
        {
          name: 'Traumatized',
          marked: false,
        },
      ],
      Burdens: [
        {
          name: 'Doomed',
          marked: false,
        },
        {
          name: 'Tormented',
          marked: false,
        },
        {
          name: 'Indebted',
          marked: false,
        },
      ],
      'Current Vehicle': [
        {
          name: 'Battered',
          marked: false,
        },
        {
          name: 'Cursed',
          marked: false,
        },
      ],
    },
    vows: [NewProgressTrack()],
    wealth: NewWealthTrack(),
    contamination: NewContaminationTrack(),
    scrapLedger: NewScrapLedger(),
    gear: '',
    assets: [],
  };
};

export const NewJournal = (): IJournalEntry => {
  return {
    title: translateKey('campaign.defaults.newJournal'),
    content: '',
    pinned: false,
  };
};

export const NewFaction = (): IFaction => {
  return {
    id: uuid(),
    name: '',
    type: '',
    influence: '',
    sphere: '',
    projects: '',
    relationships: '',
    quirks: '',
    rumors: '',
    notes: '',
    colour: 'red',
    reputation: NewFactionReputation(),
  };
};

export const NewRelationship = (): IRelationship => {
  return {
    id: uuid(),
    name: '',
    location: '',
    role: '',
    role2: '',
    bond: false,
    specialist: false,
    track: NewProgressTrack(),
    notes: '',
  };
};

export const NewCombatState = (): ICombatState => {
  return {
    inControl: true,
    objectives: [],
    tensionClocks: [],
    foes: [],
    notes: '',
    transientConditions: {},
  };
};

export interface IAtlasPresetMap {
  key: string;
  name: string;
  imageRef: string;
}

export const EBERRON_ATLAS_PRESETS: ReadonlyArray<IAtlasPresetMap> = [
  { key: 'khorvaire', name: 'Khorvaire', imageRef: 'maps/eberron/khorvaire.webp' },
  { key: 'aerenal', name: 'Aerenal', imageRef: 'maps/eberron/aerenal.webp' },
  { key: 'argonnessen', name: 'Argonnessen', imageRef: 'maps/eberron/argonnessen.webp' },
  { key: 'frostfell', name: 'Frostfell', imageRef: 'maps/eberron/frostfell.webp' },
  { key: 'sarlona', name: 'Sarlona', imageRef: 'maps/eberron/sarlona.webp' },
  { key: 'xendrik', name: "Xen'drik", imageRef: 'maps/eberron/xendrik.webp' },
];

export const NewDefaultAtlasMap = (preset: IAtlasPresetMap = EBERRON_ATLAS_PRESETS[0]): IAtlasMap => {
  return {
    id: uuid(),
    name: preset.name,
    imageSource: 'preset',
    imageRef: preset.imageRef,
    pins: [],
  };
};

export const NewDefaultAtlasMaps = (): IAtlasMap[] => {
  return EBERRON_ATLAS_PRESETS.map((preset) => NewDefaultAtlasMap(preset));
};

export const NewCampaign = (mode: CampaignMode = 'starforged', name?: string): ICampaign => {
  setActiveMode(mode);
  const character = NewCharacter(mode);
  const defaultPrefix = translateKey('campaign.defaults.newCampaignPrefix');
  const defaultName = character.name ? `${defaultPrefix} - ${character.name}` : defaultPrefix;
  const trimmedName = name?.trim();
  const campaign: ICampaign = {
    id: uuid(),
    name: trimmedName || defaultName,
    mode,
    character: character,
    truths: {},
    progressTracks: [NewProgressTrack()],
    journal: [NewJournal()],
    sectors: [NewSector()],
    factions: [NewFaction()],
    relationships: [],
    combat: NewCombatState(),
  };

  if (mode === 'eberron') {
    const initialMaps = NewDefaultAtlasMaps();
    campaign.atlasMaps = initialMaps;
    campaign.activeAtlasMapId = initialMaps[0].id;
  }

  return campaign;
};
