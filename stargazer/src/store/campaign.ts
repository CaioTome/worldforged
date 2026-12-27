import { defineStore } from 'pinia';
import {
  CampaignMode,
  ECellStatus,
  ESectorOpts,
  ICampaign,
  ICellAnnotation,
  ICreature,
  IDerelict,
  INPC,
  IPlanet,
  ISectorCell,
  ISettlement,
  ISighting,
  IStar,
  IStarship,
  IVault,
} from 'components/models';
import {
  EBERRON_ATLAS_PRESETS,
  NewCampaign,
  NewCombatState,
  NewDefaultAtlasMap,
  NewDefaultAtlasMaps,
  NewJournal,
  NewWealthTrack,
} from 'src/lib/campaign';
import { NewAnnotation } from 'src/lib/sector';
import { NewContaminationTrack, NewScrapLedger, normalizeFactionReputation } from 'src/lib/wasteforgedHelpers';
import { normalizeTheme } from 'src/lib/theme';
import { inferCampaignMode, setActiveMode } from 'src/modes';
import { translateKey } from 'src/i18n';
import { useConfig } from './config';
import { exportFile } from 'quasar';
import { db } from 'src/lib/db';
import { now } from 'src/lib/util';

const LEGACY_CELL_KEYS = [
  'factions',
  'notes',
  'stars',
  'planets',
  'settlements',
  'derelicts',
  'ships',
  'npcs',
  'creatures',
  'vaults',
  'sightings',
  'hooks',
  'zoneOverride',
];

const normalizeSectorCell = (rawCell: ISectorCell): void => {
  const record = rawCell as unknown as Record<string, unknown>;
  if (!Array.isArray(rawCell.annotations)) {
    rawCell.annotations = [];
  }
  const legacyNotes = typeof record.notes === 'string' ? record.notes.trim() : '';
  if (legacyNotes) {
    rawCell.annotations.push(NewAnnotation(translateKey('common.notes'), legacyNotes));
  }
  LEGACY_CELL_KEYS.forEach((k) => {
    if (k in record) {
      delete record[k];
    }
  });
};

export const useCampaign = defineStore({
  id: 'campaign',

  state() {
    return {
      data: NewCampaign(),
    };
  },

  actions: {
    ensureCellLocation(sector: number, cell: string | number) {
      const target = this.data.sectors[sector]?.cells[cell];
      if (target && target.stat !== ECellStatus.Location) {
        target.stat = ECellStatus.Location;
      }
    },

    ensureCellAnnotations(sector: number, cell: string): ICellAnnotation[] {
      const target = this.data.sectors[sector]?.cells[cell];
      if (!target) return [];
      if (!Array.isArray(target.annotations)) {
        target.annotations = [];
      }
      return target.annotations;
    },

    addAnnotation(sector: number, cell: string, annotation: ICellAnnotation) {
      const list = this.ensureCellAnnotations(sector, cell);
      list.unshift(annotation);
      this.ensureCellLocation(sector, cell);
    },

    removeAnnotation(sector: number, cell: string, index: number) {
      const list = this.ensureCellAnnotations(sector, cell);
      if (index >= 0 && index < list.length) {
        list.splice(index, 1);
      }
    },

    reorderAnnotation(sector: number, cell: string, fromIndex: number, toIndex: number) {
      const list = this.ensureCellAnnotations(sector, cell);
      if (fromIndex < 0 || fromIndex >= list.length || toIndex < 0 || toIndex >= list.length || fromIndex === toIndex) {
        return;
      }
      const [item] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, item);
    },

    moveAnnotation(
      annotationId: string,
      from: { sector: number; cell: string },
      to: { sector: number; cell: string }
    ) {
      if (!to.cell || to.cell === '__no-data__') return;
      if (from.sector === to.sector && from.cell === to.cell) return;
      const sourceList = this.ensureCellAnnotations(from.sector, from.cell);
      const targetCell = this.data.sectors[to.sector]?.cells[to.cell];
      if (!targetCell) return;
      const idx = sourceList.findIndex((a) => a.id === annotationId);
      if (idx === -1) return;
      const copy = JSON.parse(JSON.stringify(sourceList[idx])) as ICellAnnotation;
      if (!Array.isArray(targetCell.annotations)) {
        targetCell.annotations = [];
      }
      targetCell.annotations.unshift(copy);
      this.ensureCellLocation(to.sector, to.cell);
      sourceList.splice(idx, 1);
    },

    movePowerArmor(from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      if (!to.cell || to.cell === '__no-data__') return;
      if (from.sector === to.sector && from.cell === to.cell) return;
      const sourceCell = this.data.sectors[from.sector]?.cells[from.cell];
      const targetCell = this.data.sectors[to.sector]?.cells[to.cell];
      if (!sourceCell || !targetCell) return;
      sourceCell.powerArmor = false;
      targetCell.powerArmor = true;
      this.ensureCellLocation(to.sector, to.cell);
    },

    moveSighting(index: number, from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      const src = this.data.sectors[from.sector]?.cells[from.cell];
      const dst = this.data.sectors[to.sector]?.cells[to.cell];
      if (!src?.sightings || !dst) return;
      if (!Array.isArray(dst.sightings)) dst.sightings = [];
      const o = JSON.parse(JSON.stringify(src.sightings[index])) as ISighting;
      dst.sightings.unshift(o);
      src.sightings.splice(index, 1);
    },
    moveStar(index: number, from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      const src = this.data.sectors[from.sector]?.cells[from.cell];
      const dst = this.data.sectors[to.sector]?.cells[to.cell];
      if (!src?.stars || !dst) return;
      if (!Array.isArray(dst.stars)) dst.stars = [];
      const o = JSON.parse(JSON.stringify(src.stars[index])) as IStar;
      dst.stars.unshift(o);
      src.stars.splice(index, 1);
    },
    movePlanet(index: number, from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      const src = this.data.sectors[from.sector]?.cells[from.cell];
      const dst = this.data.sectors[to.sector]?.cells[to.cell];
      if (!src?.planets || !dst) return;
      if (!Array.isArray(dst.planets)) dst.planets = [];
      const o = JSON.parse(JSON.stringify(src.planets[index])) as IPlanet;
      dst.planets.unshift(o);
      src.planets.splice(index, 1);
    },
    moveSettlement(index: number, from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      const src = this.data.sectors[from.sector]?.cells[from.cell];
      const dst = this.data.sectors[to.sector]?.cells[to.cell];
      if (!src?.settlements || !dst) return;
      if (!Array.isArray(dst.settlements)) dst.settlements = [];
      const o = JSON.parse(JSON.stringify(src.settlements[index])) as ISettlement;
      dst.settlements.unshift(o);
      src.settlements.splice(index, 1);
    },
    moveStarship(index: number, from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      const src = this.data.sectors[from.sector]?.cells[from.cell];
      const dst = this.data.sectors[to.sector]?.cells[to.cell];
      if (!src?.ships || !dst) return;
      if (!Array.isArray(dst.ships)) dst.ships = [];
      const o = JSON.parse(JSON.stringify(src.ships[index])) as IStarship;
      dst.ships.unshift(o);
      src.ships.splice(index, 1);
    },
    moveNPC(index: number, from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      const src = this.data.sectors[from.sector]?.cells[from.cell];
      const dst = this.data.sectors[to.sector]?.cells[to.cell];
      if (!src?.npcs || !dst) return;
      if (!Array.isArray(dst.npcs)) dst.npcs = [];
      const o = JSON.parse(JSON.stringify(src.npcs[index])) as INPC;
      dst.npcs.unshift(o);
      src.npcs.splice(index, 1);
    },
    moveCreature(index: number, from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      const src = this.data.sectors[from.sector]?.cells[from.cell];
      const dst = this.data.sectors[to.sector]?.cells[to.cell];
      if (!src?.creatures || !dst) return;
      if (!Array.isArray(dst.creatures)) dst.creatures = [];
      const o = JSON.parse(JSON.stringify(src.creatures[index])) as ICreature;
      dst.creatures.unshift(o);
      src.creatures.splice(index, 1);
    },
    moveDerelict(index: number, from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      const src = this.data.sectors[from.sector]?.cells[from.cell];
      const dst = this.data.sectors[to.sector]?.cells[to.cell];
      if (!src?.derelicts || !dst) return;
      if (!Array.isArray(dst.derelicts)) dst.derelicts = [];
      const o = JSON.parse(JSON.stringify(src.derelicts[index])) as IDerelict;
      dst.derelicts.unshift(o);
      src.derelicts.splice(index, 1);
    },
    moveVault(index: number, from: { sector: number; cell: string }, to: { sector: number; cell: string }) {
      const src = this.data.sectors[from.sector]?.cells[from.cell];
      const dst = this.data.sectors[to.sector]?.cells[to.cell];
      if (!src?.vaults || !dst) return;
      if (!Array.isArray(dst.vaults)) dst.vaults = [];
      const o = JSON.parse(JSON.stringify(src.vaults[index])) as IVault;
      dst.vaults.unshift(o);
      src.vaults.splice(index, 1);
    },
    removeObject(type: ESectorOpts, sector: number, cell: string, index: number) {
      const target = this.data.sectors[sector]?.cells[cell]?.[type];
      if (Array.isArray(target)) {
        target.splice(index, 1);
      }
    },

    appendToJournal(index: number, text: string) {
      if (!Array.isArray(this.data.journal) || this.data.journal.length === 0 || !this.data.journal[index]) {
        if (!Array.isArray(this.data.journal)) this.data.journal = [];
        this.data.journal.unshift(NewJournal());
        this.data.journal[0].content += text;
        return;
      }
      this.data.journal[index].content += text;
    },

    exportJournal() {
      const doc = document.implementation.createHTMLDocument('Journal');
      const meta = doc.createElement('meta');
      meta.setAttribute('charset', 'utf-8');
      doc.head.prepend(meta);
      const style = doc.createElement('style');
      const rootStyle = getComputedStyle(document.documentElement);
      const bg = rootStyle.getPropertyValue('--sf-card-bg').trim() || '#2e3440';
      const fg = rootStyle.getPropertyValue('--sf-text-color').trim() || '#eceff4';
      const deep = rootStyle.getPropertyValue('--sf-dark-bg').trim() || '#242933';
      const border = rootStyle.getPropertyValue('--q-secondary').trim() || '#4c566a';
      style.textContent =
        `body{background:${bg};color:${fg};font-family:sans-serif;max-width:860px;margin:2rem auto;padding:0 1rem;line-height:1.55}` +
        `.entry{border:1px solid ${border};border-radius:6px;padding:1rem;margin-bottom:1rem;background:${deep}}` +
        `.entry h3{margin-top:0;border-bottom:1px solid ${border};padding-bottom:.4rem}`;
      doc.head.append(style);

      this.data.journal.forEach((j) => {
        const div = doc.createElement('div');
        div.classList.add('entry');
        const h3 = doc.createElement('h3');
        h3.textContent = j.title || '';
        const contentDiv = doc.createElement('div');
        contentDiv.classList.add('content');
        contentDiv.innerHTML = j.content || '';
        div.append(h3, contentDiv);

        doc.body.prepend(div);
      });

      const mode = this.data.mode || 'starforged';
      const text = '<!DOCTYPE html>\n' + new XMLSerializer().serializeToString(doc);
      const status = exportFile(`worldforged-${mode}-journal-${now()}.html`, text, {
        mimeType: 'text/html;charset=utf-8',
      });
      if (status != true) alert(status);
    },

    async populateStore() {
      const config = useConfig();
      await config.populateStore();

      if ((await db.campaign.count()) > 0 && config.data.current !== '') {
        try {
          await this.load(config.data.current);
        } catch (err) {
          console.log(err);
        }
      } else {
        await this.new();
        await config.updateIndex();
      }
    },

    async new(mode: CampaignMode = 'starforged', name?: string) {
      const config = useConfig();
      config.data.sector = 0;

      const newCam = NewCampaign(mode, name);
      this.data = newCam;

      config.data.current = this.data.id;
      config.data.index.push({
        name: this.data?.name,
        id: this.data.id,
        mode: this.data.mode,
      });

      const storeCopy = JSON.parse(JSON.stringify(this.data)) as ICampaign;
      await db.campaign.put(storeCopy).catch((err) => console.log(err));
    },

    async save() {
      const storeCopy = JSON.parse(JSON.stringify(this.data)) as ICampaign;
      await db.campaign.update(this.data.id, storeCopy).catch((err) => console.log(err));

      const config = useConfig();
      await config.updateIndex();
    },

    async loadFirst() {
      const config = useConfig();
      // Set sector ID to 0 to prevent Sector page crash
      config.data.sector = 0;

      const allCampaigns = await db.campaign.toCollection().sortBy('name');
      const nextCampaign = allCampaigns[0];
      const nextCampaignId = nextCampaign?.id;
      if (nextCampaignId) {
        await this.load(nextCampaignId);
        config.data.current = nextCampaignId;
      } else {
        await this.new();
      }

      await config.updateIndex();
    },

    async load(id: string) {
      try {
        const campaign = await db.campaign.get(id);
        if (campaign) {
          // Set sector ID to 0 to prevent Sector page crash
          const config = useConfig();
          config.data.sector = 0;

          // Load campaign data
          campaign.mode = inferCampaignMode(campaign);
          setActiveMode(campaign.mode);
          if (campaign.theme) {
            campaign.theme = normalizeTheme(campaign.theme, campaign.mode);
          }
          if (campaign.mode === 'eberron') {
            if (!Array.isArray(campaign.atlasMaps) || campaign.atlasMaps.length === 0) {
              const initialMaps = NewDefaultAtlasMaps();
              campaign.atlasMaps = initialMaps;
              campaign.activeAtlasMapId = initialMaps[0].id;
            } else {
              campaign.atlasMaps.forEach((m) => {
                if (m.imageSource === 'preset' && m.imageRef === 'maps/eberron/khorvaire-placeholder.svg') {
                  m.imageRef = 'maps/eberron/khorvaire.webp';
                }
              });
              const hasExtraContinentPreset = campaign.atlasMaps.some(
                (m) => m.imageSource === 'preset' && m.imageRef !== 'maps/eberron/khorvaire.webp'
              );
              if (!hasExtraContinentPreset) {
                const existingRefs = new Set(campaign.atlasMaps.map((m) => m.imageRef));
                EBERRON_ATLAS_PRESETS.forEach((preset) => {
                  if (!existingRefs.has(preset.imageRef)) {
                    campaign.atlasMaps?.push(NewDefaultAtlasMap(preset));
                  }
                });
              }
            }
          }
          if (!campaign.character.wealth) {
            campaign.character.wealth = NewWealthTrack();
          }
          if (!campaign.character.contamination) {
            campaign.character.contamination = NewContaminationTrack();
          }
          if (!campaign.character.scrapLedger) {
            campaign.character.scrapLedger = NewScrapLedger();
          }
          if (!campaign.combat) {
            campaign.combat = NewCombatState();
          } else {
            if (!Array.isArray(campaign.combat.objectives)) campaign.combat.objectives = [];
            if (!Array.isArray(campaign.combat.tensionClocks)) campaign.combat.tensionClocks = [];
            if (!Array.isArray(campaign.combat.foes)) campaign.combat.foes = [];
            if (typeof campaign.combat.notes !== 'string') campaign.combat.notes = '';
            if (!campaign.combat.transientConditions) campaign.combat.transientConditions = {};
          }
          if (!campaign.relationships) {
            campaign.relationships = [];
          }
          if (!Array.isArray(campaign.factions)) {
            campaign.factions = [];
          } else {
            campaign.factions.forEach((f) => {
              f.reputation = normalizeFactionReputation(f.reputation);
              if ('standing' in f) {
                delete (f as unknown as Record<string, unknown>).standing;
              }
            });
          }
          if (Array.isArray(campaign.sectors)) {
            campaign.sectors.forEach((sec) => {
              if (!sec.cells) sec.cells = {};
              if (campaign.mode === 'wasteforged') {
                Object.values(sec.cells).forEach((cell) => normalizeSectorCell(cell));
              }
            });
          }
          this.data = campaign;
        } else {
          // we've entered bad state, rectify
          await this.loadFirst();
        }
      } catch (err) {
        console.log(err);
      }
    },

    async delete(id: string) {
      try {
        const config = useConfig();

        await db.campaign.delete(id);

        // If the deletion is for the active campaign, switch campaign
        if (config.data.current === id) {
          await this.loadFirst();
        }

        await config.updateIndex();
      } catch (err) {
        console.log(err);
      }
    },

    async exportData() {
      const data = JSON.stringify(await db.campaign.toArray());
      const status = exportFile(`worldforged-campaigns-${now()}.json`, data, {
        mimeType: 'application/json',
      });
      if (status != true) alert(status);
    },

    loadData(file: File | null) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const campaigns = JSON.parse(ev.target?.result as string) as ICampaign[];
        campaigns.forEach((c) => {
          c.mode = inferCampaignMode(c);
          if (c.theme) {
            c.theme = normalizeTheme(c.theme, c.mode);
          }
        });
        try {
          await db.campaign.bulkPut(campaigns);
          // Repopulate store with updated content
          await this.populateStore();
        } catch (err) {
          alert(err);
        }
      };
      reader.readAsText(file);
    },
  },
});
