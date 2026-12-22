<template>
  <div class="card-bg q-pa-xs">
    <q-select
      :label="$t('common.region')"
      v-model="regionSelect"
      :options="regionOpts"
      map-options
      emit-value
      dense
    />

    <o-input :label="$t('oracles.fields.sighting')" v-model="data.sighting" @roll="roll.Sight" />

    <o-input :label="$t('oracles.fields.sectorName')" v-model="data.sectorName" @roll="roll.Name" />

    <o-input :label="$t('oracles.fields.stellarObject')" v-model="data.obj" @roll="roll.Obj" />

    <o-input :label="$t('oracles.fields.peril')" v-model="data.peril" @roll="roll.Peril" />

    <o-input :label="$t('oracles.fields.opportunity')" v-model="data.opportunity" @roll="roll.Opp" />

    <o-input v-if="isEberron" :label="$t('oracles.fields.mysteriousPassenger')" v-model="data.passenger" @roll="roll.Passenger" />

    <o-btns clear @clear="btns.Clear" />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { ERegion } from '../models';
import { useCampaign } from 'src/store/campaign';

import * as oracle from 'src/lib/oracles';
import { rollSectorName } from 'src/lib/names';
import { enumOptions } from 'src/i18n';

import OBtns from './OBtns.vue';
import OInput from './OInput.vue';

export default defineComponent({
  components: { OInput, OBtns },
  name: 'OSpace',
  setup() {
    const campaign = useCampaign();
    const isEberron = computed(() => campaign.data.mode === 'eberron');
    const data = ref({
      sighting: '',
      obj: '',
      sectorName: '',
      peril: '',
      opportunity: '',
      passenger: '',
    });

    const regionSelect = ref<string>(ERegion.Terminus);
    const regionOpts = computed(() => enumOptions(Object.values(ERegion), 'enums.region'));

    const roll = {
      Sight: () => {
        const base = (Object.values(ERegion).includes(regionSelect.value as ERegion) ? regionSelect.value : ERegion.Terminus) as ERegion;
        data.value.sighting = oracle.roll(`Starforged/Oracles/Space/Sighting/${base}`);
      },
      Obj: () => {
        data.value.obj = oracle.roll('Starforged/Oracles/Space/Stellar_Object');
      },
      Name: () => {
        data.value.sectorName = rollSectorName();
      },
      Peril: () => {
        data.value.peril = oracle.roll('Starforged/Oracles/Space/Peril');
      },
      Opp: () => {
        data.value.opportunity = oracle.roll('Starforged/Oracles/Space/Opportunity');
      },
      Passenger: () => {
        data.value.passenger = oracle.roll('Eberron/Oracles/Travel/Mysterious_Passengers');
      },
    };

    const btns = {
      Clear: () => {
        data.value = {
          sighting: '',
          obj: '',
          sectorName: '',
          peril: '',
          opportunity: '',
          passenger: '',
        };
      },
    };

    return {
      data,
      isEberron,
      regionSelect,
      regionOpts,
      ERegion,

      roll,
      btns,
    };
  },
});
</script>
