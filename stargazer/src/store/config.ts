import { defineStore } from 'pinia';
import { CampaignMode, IConfig, isAppLocale } from 'components/models';
import { NewConfig } from 'src/lib/config';
import { normalizeTheme } from 'src/lib/theme';
import { db } from 'src/lib/db';
import { inferCampaignMode } from 'src/modes';

export const useConfig = defineStore({
  id: 'config',

  state() {
    return {
      data: NewConfig(),
    };
  },

  actions: {
    async populateStore() {
      if ((await db.config.count()) > 0) {
        try {
          const loaded = await db.config.where('id').equals(1).first();
          if (loaded) {
            this.data = loaded;
          }
          // Remove this on release
          if (!this.data.map) {
            this.data.map = {
              height: 400,
              width: 800,
              hexSize: 20,
              animations: false,
              topoGrid: true,
            };
          }
          if (this.data.map.starfield === undefined) {
            this.data.map.starfield = true;
          }
          if (this.data.map.topoGrid === undefined) {
            this.data.map.topoGrid = true;
          }
          if (this.data.map.showLabels === undefined) {
            this.data.map.showLabels = true;
          }
          if (this.data.wealthTrack === undefined) {
            this.data.wealthTrack = true;
          }
          if (this.data.radiationTrack === undefined) {
            this.data.radiationTrack = false;
          }
          if (this.data.reputationTrack === undefined) {
            this.data.reputationTrack = true;
          }
          if (this.data.attributeProgression === undefined) {
            this.data.attributeProgression = false;
          }
          if (this.data.attributeProgressionCap === undefined) {
            this.data.attributeProgressionCap = true;
          }
          if (this.data.retroactiveMilestones === undefined) {
            this.data.retroactiveMilestones = false;
          }
          if (this.data.retroactiveExpeditions === undefined) {
            this.data.retroactiveExpeditions = false;
          }
          if (this.data.retroactiveCombat === undefined) {
            this.data.retroactiveCombat = false;
          }
          if (this.data.crtMode === undefined) {
            this.data.crtMode = true;
          }
          if (this.data.starforgedCrtMode === undefined) {
            this.data.starforgedCrtMode = false;
          }
          if (!isAppLocale(this.data.locale)) {
            this.data.locale = 'pt-BR';
          }
          this.data.theme = normalizeTheme(this.data.theme);
          if (this.data.themesByMode) {
            (['starforged', 'wasteforged', 'eberron'] as CampaignMode[]).forEach((modeKey) => {
              if (this.data.themesByMode?.[modeKey]) {
                this.data.themesByMode[modeKey] = normalizeTheme(
                  this.data.themesByMode[modeKey],
                  modeKey
                );
              }
            });
          }
        } catch (err) {
          console.log(err);
        }
      } else {
        const conf = NewConfig();
        this.data = conf;
        await db.config.put(conf).catch((err) => console.log(err));
      }
    },

    async save() {
      const storeCopy = JSON.parse(JSON.stringify(this.data)) as IConfig;
      await db.config.update(1, storeCopy).catch((err) => console.log(err));
    },

    async updateIndex() {
      const campaigns = await db.campaign.toArray();
      this.data.index = campaigns.map((c) => ({
        name: c.name,
        id: c.id,
        mode: inferCampaignMode(c),
      }));
    },
  },
});
