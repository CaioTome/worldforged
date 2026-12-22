<template>
  <div class="card-bg q-pa-xs">
    <div class="row items-center q-mb-xs">
      <q-select
        class="col-grow"
        :label="$t('oracles.fields.wastelandBiome')"
        v-model="biomeKey"
        :options="biomeOpts"
        map-options
        emit-value
        dense
      />
      <q-btn icon="mdi-dice-6" flat dense @click="roll.Biome" />
    </div>

    <o-input :label="$t('oracles.fields.feature')" v-model="data.feature" @roll="roll.Feature" reroll />
    <o-input :label="$t('oracles.fields.peril')" v-model="data.peril" @roll="roll.Peril" reroll />
    <o-input :label="$t('oracles.fields.opportunity')" v-model="data.opportunity" @roll="roll.Opportunity" reroll />

    <o-btns save @save="btns.Save" clear @clear="btns.Clear" initial @initial="btns.Initial" />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { useCampaign } from 'src/store/campaign';
import * as oracle from 'src/lib/oracles';
import { formatOracleAsAnnotation } from 'src/lib/sector';

import OInput from './OInput.vue';
import OBtns from './OBtns.vue';

const BIOME_KEYS = ['UrbanRuins', 'AshDesert', 'Irradiated', 'Rocky', 'MutantSwamp', 'Oceanic'] as const;
type WastelandBiomeKey = typeof BIOME_KEYS[number];

export default defineComponent({
  name: 'OWastelandBiome',
  components: { OInput, OBtns },
  setup() {
    const { t } = useI18n();
    const biomeKey = ref<WastelandBiomeKey>('UrbanRuins');
    const data = ref({
      biome: '',
      feature: '',
      peril: '',
      opportunity: '',
    });

    const biomeOpts = computed(() =>
      BIOME_KEYS.map((key) => ({
        value: key,
        label: t(`oracles.wastelandBiomes.${key}`),
      }))
    );

    const roll = {
      Biome: () => {
        const res = oracle.rollDetailed('Wasteforged/Oracles/Biomes/Class');
        const next = BIOME_KEYS.find((k) => k === res.canonical) ?? 'UrbanRuins';
        biomeKey.value = next;
        data.value.biome = res.result;
      },
      Feature: () => {
        const f = oracle.roll(`Wasteforged/Oracles/Biomes/${biomeKey.value}/Feature`);
        data.value.feature ? (data.value.feature += `, ${f}`) : (data.value.feature = f);
      },
      Peril: () => {
        const p = oracle.roll(`Wasteforged/Oracles/Biomes/${biomeKey.value}/Peril`);
        data.value.peril ? (data.value.peril += `, ${p}`) : (data.value.peril = p);
      },
      Opportunity: () => {
        const o = oracle.roll(`Wasteforged/Oracles/Biomes/${biomeKey.value}/Opportunity`);
        data.value.opportunity ? (data.value.opportunity += `, ${o}`) : (data.value.opportunity = o);
      },
    };

    const btns = {
      Clear: () => {
        data.value = { biome: '', feature: '', peril: '', opportunity: '' };
      },
      Initial: () => {
        btns.Clear();
        roll.Biome();
        roll.Feature();
        roll.Peril();
        roll.Opportunity();
      },
      Save: (args: { sector: number; cell: string | number }) => {
        const title = data.value.biome || t(`oracles.wastelandBiomes.${biomeKey.value}`);
        const c = useCampaign();
        c.addAnnotation(
          args.sector,
          String(args.cell),
          formatOracleAsAnnotation(title, { ...data.value }, 'planet')
        );
      },
    };

    return {
      biomeKey,
      biomeOpts,
      data,
      roll,
      btns,
    };
  },
});
</script>
