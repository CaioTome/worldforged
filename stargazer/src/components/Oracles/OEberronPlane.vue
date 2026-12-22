<template>
  <div class="card-bg q-pa-xs">
    <div class="row items-center q-mb-xs">
      <q-select
        class="col-grow"
        :label="$t('oracles.fields.plane')"
        v-model="planeKey"
        :options="planeOpts"
        map-options
        emit-value
        dense
      />
      <q-btn icon="mdi-dice-6" flat dense @click="roll.Plane" />
    </div>

    <o-input :label="$t('oracles.fields.manifestZoneFeature')" v-model="data.manifestFeature" @roll="roll.Feature" reroll />
    <o-input :label="$t('oracles.fields.anomalyEffect')" v-model="data.anomaly" @roll="roll.Anomaly" />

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

const PLANE_KEYS = [
  'Dolurrh',
  'Daanvi',
  'Fernia',
  'Irian',
  'Kythri',
  'Lamannia',
  'Mabar',
  'Risia',
  'Shavarath',
  'Syrania',
  'Thelanis',
  'Xoriat',
  'Dal_Quor',
] as const;
type EberronPlaneKey = typeof PLANE_KEYS[number];

export default defineComponent({
  name: 'OEberronPlane',
  components: { OInput, OBtns },
  setup() {
    const { t } = useI18n();
    const planeKey = ref<EberronPlaneKey>('Dolurrh');
    const data = ref({
      plane: '',
      manifestFeature: '',
      anomaly: '',
    });

    const planeOpts = computed(() =>
      PLANE_KEYS.map((key) => ({
        value: key,
        label: t(`oracles.eberronPlanes.${key}`),
      }))
    );

    const roll = {
      Plane: () => {
        const res = oracle.rollDetailed('Eberron/Oracles/Planes/Plane');
        const next = PLANE_KEYS.find((k) => k === res.canonical) ?? 'Dolurrh';
        planeKey.value = next;
        data.value.plane = res.result;
      },
      Feature: () => {
        const f = oracle.roll(`Eberron/Oracles/Planes/${planeKey.value}/Features`);
        data.value.manifestFeature ? (data.value.manifestFeature += `, ${f}`) : (data.value.manifestFeature = f);
      },
      Anomaly: () => {
        data.value.anomaly = oracle.roll('Starforged/Oracles/Misc/Anomaly_Effect');
      },
    };

    const btns = {
      Clear: () => {
        data.value = { plane: '', manifestFeature: '', anomaly: '' };
      },
      Initial: () => {
        btns.Clear();
        roll.Plane();
        roll.Feature();
      },
      Save: (args: { sector: number; cell: string | number }) => {
        const title = data.value.plane || t(`oracles.eberronPlanes.${planeKey.value}`);
        const c = useCampaign();
        c.addAnnotation(
          args.sector,
          String(args.cell),
          formatOracleAsAnnotation(title, { ...data.value }, 'anomaly')
        );
      },
    };

    return {
      planeKey,
      planeOpts,
      data,
      roll,
      btns,
    };
  },
});
</script>
