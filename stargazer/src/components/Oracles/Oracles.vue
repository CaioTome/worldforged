<template>
  <div class="content-start items-start">
    <div class="row q-gutter-xs items-center q-my-sm no-wrap">
      <q-input
        class="col"
        data-testid="oracle-search-input"
        :label="$t('oracles.searchPlaceholder')"
        v-model="filter"
        debounce="200"
        outlined
        dense
        clearable
      >
        <template v-slot:prepend>
          <q-icon name="search" />
        </template>
      </q-input>
      <q-btn
        flat
        dense
        round
        data-testid="oracle-toggle-all-btn"
        :icon="allExpanded ? 'mdi-unfold-less-horizontal' : 'mdi-unfold-more-horizontal'"
        @click="toggleAll"
      >
        <q-tooltip>{{ allExpanded ? $t('oracles.collapseAll') : $t('oracles.expandAll') }}</q-tooltip>
      </q-btn>
    </div>

    <template v-if="hasGroups">
      <q-expansion-item
        v-for="group in filteredGroups"
        :key="group.id"
        :model-value="isSearching ? true : Boolean(openGroups[group.id])"
        @update:model-value="(val) => setGroupOpen(group.id, val)"
        class="oracle-group-accordion q-mb-sm rounded-borders overflow-hidden"
        :data-testid="`oracle-group-${group.id}`"
      >
        <template v-slot:header>
          <q-item-section avatar style="min-width: 34px">
            <q-icon :name="group.icon" size="20px" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="sf-header text-h6">{{ $t(group.labelKey) }}</q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-badge color="secondary" text-color="white" :label="group.panels.length" />
          </q-item-section>
        </template>

        <div class="q-pa-xs">
          <q-expansion-item
            v-for="panel in group.panels"
            :key="panel"
            :model-value="Boolean(openPanels[panel])"
            @update:model-value="(val) => setPanelOpen(panel, val)"
            class="shadow-1 overflow-hidden oracles q-mb-xs"
            style="border-radius: 4px"
            header-class="text-subtitle1"
            :label="$t(`oracles.categories.${panel}`)"
          >
            <o-custom v-if="panel === 'custom'" @new="addOracle" @edit="editOracle" />
            <o-eberron-rising v-else-if="isRisingPanel(panel)" :section="panel" />
            <component v-else :is="panelComponents[panel]" />
          </q-expansion-item>
        </div>
      </q-expansion-item>
    </template>

    <template v-else>
      <q-expansion-item
        v-for="panel in filteredFlatPanels"
        :key="panel"
        :model-value="Boolean(openPanels[panel])"
        @update:model-value="(val) => setPanelOpen(panel, val)"
        class="shadow-1 overflow-hidden oracles q-mb-sm"
        style="border-radius: 4px"
        header-class="text-h6"
        :label="$t(`oracles.categories.${panel}`)"
      >
        <o-custom v-if="panel === 'custom'" @new="addOracle" @edit="editOracle" />
        <component v-else :is="panelComponents[panel]" />
      </q-expansion-item>
    </template>

    <q-dialog v-model="showEditor" :maximized="$q.screen.lt.sm || $q.platform.is.mobile">
      <o-editor @close="showEditor = false" :oracle="editorData" />
    </q-dialog>
  </div>
</template>

<script lang="ts">
import { Component, computed, defineComponent, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { ICustomOracle } from '../models';

import { useCampaign } from 'src/store/campaign';
import { useOracles } from 'src/store/oracles';
import { getModeDefinition } from 'src/modes';
import { OraclePanelEntry, OraclePanelKey } from 'src/modes/types';

import { NewCustomOracle } from 'src/lib/oracles';
import { translateKey } from 'src/i18n';
import { deepCopy } from 'src/lib/util';

import OSpace from './OSpace.vue';
import OPlanet from './OPlanet.vue';
import OWastelandBiome from './OWastelandBiome.vue';
import OEberronWorld from './OEberronWorld.vue';
import OEberronIntrigue from './OEberronIntrigue.vue';
import OEberronBiome from './OEberronBiome.vue';
import OEberronPlane from './OEberronPlane.vue';
import OEberronRising from './OEberronRising.vue';
import { EBERRON_RISING_CATALOG, EberronRisingSectionKey } from 'src/data/modeOracles/eberronRising';
import OSettlement from './OSettlement.vue';
import OStarship from './OStarship.vue';
import ODerelict from './ODerelict.vue';
import OCreature from './OCreature.vue';
import OCore from './OCore.vue';
import OVault from './OVault.vue';
import ONPC from './ONPC.vue';
import OFaction from './OFaction.vue';
import OLocationTheme from './OLocationTheme.vue';
import OMisc from './OMisc.vue';
import OCustom from './OCustom.vue';
import OEditor from './OEditor.vue';

const RISING_PANEL_SET = new Set<string>([
  'eberronOrigins',
  'eberronPatrons',
  'eberronLandsThemes',
  'eberronFactions',
  'eberronLastWar',
  'eberronSharn',
  'eberronArcana',
]);

const isRisingPanel = (panel: OraclePanelEntry): panel is EberronRisingSectionKey =>
  RISING_PANEL_SET.has(panel);

const PANEL_COMPONENTS: Record<Exclude<OraclePanelKey, EberronRisingSectionKey>, Component> = {
  core: OCore,
  space: OSpace,
  planet: OPlanet,
  wastelandBiome: OWastelandBiome,
  eberronWorld: OEberronWorld,
  eberronIntrigue: OEberronIntrigue,
  eberronBiome: OEberronBiome,
  eberronPlane: OEberronPlane,
  settlement: OSettlement,
  starship: OStarship,
  character: ONPC,
  creature: OCreature,
  derelict: ODerelict,
  vault: OVault,
  faction: OFaction,
  locationTheme: OLocationTheme,
  misc: OMisc,
};

export default defineComponent({
  name: 'Oracles',
  components: {
    OCore,
    OSpace,
    OCreature,
    OPlanet,
    OWastelandBiome,
    OEberronWorld,
    OEberronIntrigue,
    OEberronBiome,
    OEberronPlane,
    OEberronRising,
    OSettlement,
    OStarship,
    ODerelict,
    OVault,
    ONPC,
    OFaction,
    OLocationTheme,
    OMisc,
    OCustom,
    OEditor,
  },
  setup() {
    const { t } = useI18n();
    const campaign = useCampaign();
    const oraclesStore = useOracles();
    const activeMode = computed(() => getModeDefinition(campaign.data.mode));
    const showEditor = ref(false);
    const editorData = ref(<ICustomOracle>{});

    const filter = ref('');
    const openGroups = ref<Record<string, boolean>>({});
    const openPanels = ref<Record<string, boolean>>({});

    watch(
      () => activeMode.value.id,
      () => {
        filter.value = '';
        openGroups.value = {};
        openPanels.value = {};
      }
    );

    const isSearching = computed(() => Boolean((filter.value || '').trim()));
    const hasGroups = computed(() => Boolean(activeMode.value.oracleGroups?.length));

    const panelMatches = (panel: OraclePanelEntry, q: string): boolean => {
      if (!q) return true;
      const label = t(`oracles.categories.${panel}`).toLowerCase();
      if (label.includes(q)) return true;
      if (panel === 'custom') {
        return oraclesStore.data.some((o) => (o.Name || '').toLowerCase().includes(q));
      }
      if (isRisingPanel(panel)) {
        return EBERRON_RISING_CATALOG.some(
          (entry) =>
            entry.section === panel &&
            (entry.name.toLowerCase().includes(q) || entry.enName.toLowerCase().includes(q))
        );
      }
      return false;
    };

    const allFlatPanels = computed<OraclePanelEntry[]>(() => [
      ...activeMode.value.oraclePanels,
      'custom',
    ]);

    const filteredFlatPanels = computed<OraclePanelEntry[]>(() => {
      const q = (filter.value || '').trim().toLowerCase();
      return allFlatPanels.value.filter((panel) => panelMatches(panel, q));
    });

    const filteredGroups = computed(() => {
      const groups = activeMode.value.oracleGroups || [];
      const q = (filter.value || '').trim().toLowerCase();
      return groups
        .map((group) => {
          const groupLabel = t(group.labelKey).toLowerCase();
          const matchesGroup = !q || groupLabel.includes(q);
          const panels = matchesGroup
            ? group.panels
            : group.panels.filter((panel) => panelMatches(panel, q));
          return { ...group, panels };
        })
        .filter((group) => group.panels.length > 0);
    });

    const setGroupOpen = (id: string, val: boolean) => {
      if (!isSearching.value) {
        openGroups.value[id] = val;
      }
    };

    const setPanelOpen = (panel: OraclePanelEntry, val: boolean) => {
      openPanels.value[panel] = val;
    };

    const allExpanded = computed(() => {
      if (hasGroups.value) {
        const groups = filteredGroups.value;
        return groups.length > 0 && groups.every((g) => Boolean(openGroups.value[g.id]));
      }
      const panels = filteredFlatPanels.value;
      return panels.length > 0 && panels.every((p) => Boolean(openPanels.value[p]));
    });

    const toggleAll = () => {
      const next = !allExpanded.value;
      if (hasGroups.value) {
        const updatedGroups: Record<string, boolean> = {};
        for (const g of activeMode.value.oracleGroups || []) {
          updatedGroups[g.id] = next;
        }
        openGroups.value = updatedGroups;
        if (!next) {
          openPanels.value = {};
        }
      } else {
        const updatedPanels: Record<string, boolean> = {};
        for (const p of allFlatPanels.value) {
          updatedPanels[p] = next;
        }
        openPanels.value = updatedPanels;
      }
    };

    const addOracle = () => {
      const next = NewCustomOracle(translateKey('oracles.fields.customOracleDefault'));
      next.mode = activeMode.value.id;
      editorData.value = next;
      showEditor.value = true;
    };
    const editOracle = (id: string) => {
      // make a copy so that we don't pass a reference and modify the store
      const d = oraclesStore.data.find((o) => o.$id === id) as ICustomOracle;
      editorData.value = deepCopy(d);
      showEditor.value = true;
    };

    return {
      activeMode,
      panelComponents: PANEL_COMPONENTS,
      isRisingPanel,
      filter,
      isSearching,
      hasGroups,
      openGroups,
      openPanels,
      filteredGroups,
      filteredFlatPanels,
      setGroupOpen,
      setPanelOpen,
      allExpanded,
      toggleAll,
      showEditor,
      editorData,
      addOracle,
      editOracle,
    };
  },
});
</script>

<style lang="sass" scoped>
.oracle-group-accordion
  background: var(--sf-card-bg)
  border: 1px solid rgba(128, 128, 128, 0.24)
  border-left: 3px solid var(--q-primary)

[data-mode='wasteforged'] .oracle-group-accordion
  background: var(--pip-bg-surface)
  border: 1px solid var(--pip-border)
  border-left: 3px solid var(--pip-phosphor)
</style>
