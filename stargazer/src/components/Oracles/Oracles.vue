<template>
  <div class="content-start items-start">
    <q-expansion-item
      v-if="activeMode.features.eberronOracles"
      default-opened
      class="overflow-hidden oracles q-mb-sm"
      header-class="text-h6"
      :label="$t('oracles.categories.eberron')"
    >
      <o-eberron class="q-pa-xs" />
    </q-expansion-item>

    <q-expansion-item
      v-if="activeMode.features.falloutOracles"
      default-opened
      class="overflow-hidden oracles q-mb-sm"
      header-class="text-h6"
      :label="$t('oracles.categories.fallout4')"
    >
      <o-fallout4 class="q-pa-xs" />
    </q-expansion-item>

    <q-expansion-item
      v-if="activeMode.features.eberronOracles"
      default-opened
      class="overflow-hidden oracles q-mb-sm"
      header-class="text-h6"
      :label="$t('oracles.categories.eberron')"
    >
      <o-eberron class="q-pa-xs" />
    </q-expansion-item>

    <q-expansion-item
      v-if="activeMode.features.falloutOracles"
      class="overflow-hidden oracles q-mb-sm"
      header-class="text-h6"
      :label="$t('oracles.categories.wasteforged')"
    >
      <o-wasteforged class="q-pa-xs" />
    </q-expansion-item>

    <q-expansion-item
      class="overflow-hidden oracles q-mb-sm"
      header-class="text-h6"
      :label="$t('oracles.categories.core')"
    >
      <o-core />
    </q-expansion-item>

    <q-expansion-item
      class="overflow-hidden oracles q-mb-sm"
      header-class="text-h6"
      :label="$t('oracles.categories.planet')"
    >
      <o-planet />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.settlement')"
    >
      <o-settlement />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.starship')"
    >
      <o-starship />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.character')"
    >
      <o-NPC />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.creature')"
    >
      <o-creature />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.derelict')"
    >
      <o-derelict />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.vault')"
    >
      <o-vault />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.faction')"
    >
      <o-faction />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.locationTheme')"
    >
      <o-location-theme />
    </q-expansion-item>

    <q-expansion-item
      class="shadow-1 overflow-hidden oracles q-mb-sm"
      style="border-radius: 4px"
      header-class="text-h6"
      :label="$t('oracles.categories.misc')"
    >
      <o-misc />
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
import { computed, defineAsyncComponent, defineComponent, ref } from 'vue';

import { ICustomOracle } from '../models';

import { useCampaign } from 'src/store/campaign';
import { useOracles } from 'src/store/oracles';
import { getModeDefinition } from 'src/modes';

import { NewCustomOracle } from 'src/lib/oracles';
import { translateKey } from 'src/i18n';
import { deepCopy } from 'src/lib/util';

const OFallout4 = defineAsyncComponent(() => import('./OFallout4.vue'));
const OWasteforged = defineAsyncComponent(() => import('./OWasteforged.vue'));
const OEberron = defineAsyncComponent(() => import('./OEberron.vue'));
import OPlanet from './OPlanet.vue';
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

export default defineComponent({
  name: 'Oracles',
  components: {
    OFallout4,
    OWasteforged,
    OEberron,
    OCore,
    OCreature,
    OPlanet,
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
      editorData.value = NewCustomOracle(translateKey('oracles.fields.customOracleDefault'));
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
      showEditor,
      editorData,
      addOracle,
      editOracle,
    };
  },
});
</script>

<style lang="sass">
.oracles
  background: var(--pip-bg-surface)
  border: 1px solid var(--pip-border)
</style>
