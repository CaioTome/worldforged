<template>
  <div class="content-start items-start">
    <q-expansion-item
      v-for="panel in activeMode.oraclePanels"
      :key="panel"
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t(`oracles.categories.${panel}`)"
    >
      <component :is="panelComponents[panel]" />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.custom')"
    >
      <o-custom @new="addOracle" @edit="editOracle" />
    </q-expansion-item>

    <q-dialog v-model="showEditor" :maximized="$q.screen.lt.sm || $q.platform.is.mobile">
      <o-editor @close="showEditor = false" :oracle="editorData" />
    </q-dialog>
  </div>
</template>

<script lang="ts">
import { Component, computed, defineComponent, ref } from 'vue';

import { ICustomOracle } from '../models';

import { useCampaign } from 'src/store/campaign';
import { useOracles } from 'src/store/oracles';
import { getModeDefinition } from 'src/modes';
import { OraclePanelKey } from 'src/modes/types';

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

const PANEL_COMPONENTS: Record<OraclePanelKey, Component> = {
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
    const campaign = useCampaign();
    const activeMode = computed(() => getModeDefinition(campaign.data.mode));
    const showEditor = ref(false);
    const editorData = ref(<ICustomOracle>{});
    const addOracle = () => {
      const next = NewCustomOracle(translateKey('oracles.fields.customOracleDefault'));
      next.mode = activeMode.value.id;
      editorData.value = next;
      showEditor.value = true;
    };
    const editOracle = (id: string) => {
      // make a copy so that we don't pass a reference and modify the store
      const d = useOracles().data.find((o) => o.$id === id) as ICustomOracle;
      editorData.value = deepCopy(d);
      showEditor.value = true;
    };

    return {
      activeMode,
      panelComponents: PANEL_COMPONENTS,
      showEditor,
      editorData,
      addOracle,
      editOracle,
    };
  },
});
</script>
