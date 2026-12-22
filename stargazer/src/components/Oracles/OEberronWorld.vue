<template>
  <div class="card-bg q-pa-xs">
    <o-input :label="$t('oracles.fields.nation')" v-model="data.nation" @roll="roll.Nation" />
    <o-input :label="$t('oracles.fields.dragonmarkedHouse')" v-model="data.house" @roll="roll.House" />
    <o-input :label="$t('oracles.fields.houseMission')" v-model="data.houseMission" @roll="roll.HouseMission" />
    <o-input :label="$t('oracles.fields.patron')" v-model="data.patron" @roll="roll.Patron" />
    <o-input :label="$t('oracles.fields.faith')" v-model="data.faith" @roll="roll.Faith" />

    <o-btns save @save="btns.Save" clear @clear="btns.Clear" initial @initial="btns.Initial" />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { useCampaign } from 'src/store/campaign';
import * as oracle from 'src/lib/oracles';
import { formatOracleAsAnnotation } from 'src/lib/sector';

import OInput from './OInput.vue';
import OBtns from './OBtns.vue';

export default defineComponent({
  name: 'OEberronWorld',
  components: { OInput, OBtns },
  setup() {
    const { t } = useI18n();
    const data = ref({
      nation: '',
      house: '',
      houseMission: '',
      patron: '',
      faith: '',
    });

    const roll = {
      Nation: () => {
        data.value.nation = oracle.roll('Eberron/Oracles/World/Nations');
      },
      House: () => {
        data.value.house = oracle.roll('Eberron/Oracles/World/Dragonmarked_Houses');
      },
      HouseMission: () => {
        data.value.houseMission = oracle.roll('Eberron/Oracles/World/House_Missions');
      },
      Patron: () => {
        data.value.patron = oracle.roll('Eberron/Oracles/World/Patrons');
      },
      Faith: () => {
        data.value.faith = oracle.roll('Eberron/Oracles/World/Faiths');
      },
    };

    const btns = {
      Clear: () => {
        data.value = { nation: '', house: '', houseMission: '', patron: '', faith: '' };
      },
      Initial: () => {
        btns.Clear();
        roll.Nation();
        roll.House();
        roll.HouseMission();
        roll.Patron();
      },
      Save: (args: { sector: number; cell: string | number }) => {
        const title = data.value.nation.split('—')[0]?.trim() || t('oracles.categories.eberronWorld');
        const c = useCampaign();
        c.addAnnotation(
          args.sector,
          String(args.cell),
          formatOracleAsAnnotation(title, { ...data.value }, 'settlement')
        );
      },
    };

    return {
      data,
      roll,
      btns,
    };
  },
});
</script>
