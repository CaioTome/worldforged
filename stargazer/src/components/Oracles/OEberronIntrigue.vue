<template>
  <div class="card-bg q-pa-xs">
    <o-input :label="$t('oracles.fields.villainOrg')" v-model="data.villainOrg" @roll="roll.VillainOrg" />
    <o-input :label="$t('oracles.fields.ambiguousVillain')" v-model="data.ambiguous" @roll="roll.Ambiguous" />
    <o-input :label="$t('oracles.fields.knownVillain')" v-model="data.known" @roll="roll.Known" />
    <o-input :label="$t('oracles.fields.pulpKickoff')" v-model="data.pulp" @roll="roll.Pulp" />
    <o-input :label="$t('oracles.fields.noirOpening')" v-model="data.noir" @roll="roll.Noir" />
    <o-input :label="$t('oracles.fields.plotTwist')" v-model="data.twist" @roll="roll.Twist" />
    <o-input :label="$t('oracles.fields.prophecy')" v-model="data.prophecy" @roll="roll.Prophecy" />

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
  name: 'OEberronIntrigue',
  components: { OInput, OBtns },
  setup() {
    const { t } = useI18n();
    const data = ref({
      villainOrg: '',
      ambiguous: '',
      known: '',
      pulp: '',
      noir: '',
      twist: '',
      prophecy: '',
    });

    const roll = {
      VillainOrg: () => {
        data.value.villainOrg = oracle.roll('Eberron/Oracles/Intrigue/Villain_Orgs');
      },
      Ambiguous: () => {
        data.value.ambiguous = oracle.roll('Eberron/Oracles/Intrigue/Ambiguous_Villain');
      },
      Known: () => {
        data.value.known = oracle.roll('Eberron/Oracles/Intrigue/Known_Villain');
      },
      Pulp: () => {
        data.value.pulp = oracle.roll('Eberron/Oracles/Intrigue/Pulp_Kickoff');
      },
      Noir: () => {
        data.value.noir = oracle.roll('Eberron/Oracles/Intrigue/Noir_Opening');
      },
      Twist: () => {
        data.value.twist = oracle.roll('Eberron/Oracles/Intrigue/Plot_Twist');
      },
      Prophecy: () => {
        data.value.prophecy = oracle.roll('Eberron/Oracles/Intrigue/Prophecy');
      },
    };

    const btns = {
      Clear: () => {
        data.value = {
          villainOrg: '',
          ambiguous: '',
          known: '',
          pulp: '',
          noir: '',
          twist: '',
          prophecy: '',
        };
      },
      Initial: () => {
        btns.Clear();
        roll.VillainOrg();
        roll.Ambiguous();
        roll.Noir();
        roll.Twist();
      },
      Save: (args: { sector: number; cell: string | number }) => {
        const title = data.value.villainOrg.split('(')[0]?.trim() || t('oracles.categories.eberronIntrigue');
        const c = useCampaign();
        c.addAnnotation(
          args.sector,
          String(args.cell),
          formatOracleAsAnnotation(title, { ...data.value }, 'alert')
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
