<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.planet(data.type)}`"
      header-class="planet-header sf-header rounded-borders q-mb-sm"
      :label="data.name || $t('enums.sectorItem.Planet')"
      :caption="data.type || $t('enums.sectorItem.Planet')"
    >
      <div class="q-pa-sm">
        <controls v-if="controls" class="q-mb-sm" @move="$emit('move', $event)" />

        <!-- Row 1: Only Name + Actions -->
        <div class="row q-col-gutter-sm items-center q-mb-sm">
          <div class="col">
            <name-input kind="planet" :planet-class="data.type" :label="$t('common.name')" v-model="data.name" />
          </div>
          <div class="col-auto row items-center no-wrap q-gutter-xs">
            <q-btn icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
              <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
            </q-btn>
            <q-btn v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
          </div>
        </div>

        <!-- Row 2: Type & Atmosphere -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <q-select
              :label="$t('common.type')"
              v-model="data.type"
              :options="planetClassOpts"
              map-options
              emit-value
              outlined
              dense
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.atmosphere')"
              v-model="data.atmosphere"
              :oracle-id="`${planetBase}/Atmosphere`"
              autogrow
            />
          </div>
        </div>

        <!-- Row 3: Settlements & Life -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.settlements')"
              v-model="data.settlements"
              :oracle-id="`${planetBase}/Settlements/${region || ERegion.Terminus}`"
              autogrow
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.life')"
              v-model="data.life"
              :oracle-id="`${planetBase}/Life`"
              autogrow
            />
          </div>
        </div>

        <oracle-field-input
          v-if="data.type == EPClass.Vital"
          class="q-mb-sm"
          :label="$t('oracles.fields.diversity')"
          v-model="data.diversity"
          :oracle-id="`${planetBase}/Diversity`"
          autogrow
        />
        <oracle-field-input
          v-if="data.type == EPClass.Vital"
          class="q-mb-sm"
          :label="$t('oracles.fields.biomes')"
          v-model="data.biomes"
          :oracle-id="`${planetBase}/Biomes`"
          autogrow
        />

        <!-- Full-width descriptive fields -->
        <oracle-field-input
          class="q-mb-sm"
          :label="$t('common.description')"
          v-model="data.description"
          :options="descriptionOpts"
          :roll-fn="rollDescription"
          autogrow
        />
        <oracle-field-input
          class="q-mb-sm"
          :label="$t('oracles.fields.observedFromSpace')"
          v-model="data.observed"
          :oracle-id="`${planetBase}/Observed_From_Space`"
          autogrow
        />
        <oracle-field-input
          class="q-mb-sm"
          :label="$t('oracles.fields.planetsideFeatures')"
          v-model="data.feature"
          :oracle-id="`${planetBase}/Feature`"
          autogrow
        />
        <i-input :label="$t('common.notes')" v-model="data.notes" autogrow />
      </div>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';

import { IPlanet, EPClass, ERegion } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { enumOptions } from 'src/i18n';
import * as oracle from 'src/lib/oracles';
import { generatePlanet } from 'src/lib/generators';

import Controls from './Controls.vue';
import IInput from '../Widgets/IInput.vue';
import NameInput from '../Widgets/NameInput.vue';
import OracleFieldInput from '../Widgets/OracleFieldInput.vue';

export default defineComponent({
  components: { IInput, NameInput, OracleFieldInput, Controls },
  name: 'SPlanet',
  props: {
    modelValue: {
      type: Object as PropType<IPlanet>,
      required: true,
    },
    controls: {
      type: Boolean,
    },
    region: {
      type: String,
      default: ERegion.Terminus,
    },
  },
  emits: ['update:modelValue', 'delete', 'move'],
  setup(props, { emit }) {
    const data = ref(props.modelValue);
    watch(
      () => props.modelValue,
      () => (data.value = props.modelValue),
      { deep: true }
    );
    watch(
      () => data.value,
      () => emit('update:modelValue', data.value),
      { deep: true }
    );

    const config = useConfig();
    const planetClassOpts = computed(() => enumOptions(Object.values(EPClass), 'enums.planetClass'));
    const planetBase = computed(() => `Starforged/Oracles/Planets/${data.value.type || EPClass.Rocky}`);

    const descriptionOpts = computed((): string[] => {
      const currentDesc = oracle.description(planetBase.value);
      const others = Object.values(EPClass).map((cls) => oracle.description(`Starforged/Oracles/Planets/${cls}`));
      return Array.from(new Set([currentDesc, ...others].filter(Boolean)));
    });

    const rollDescription = (): string => oracle.description(planetBase.value);

    const rerollCard = () => {
      const next = generatePlanet(props.region);
      Object.assign(data.value, next, { notes: data.value.notes });
    };

    return {
      data,
      config,
      EPClass,
      ERegion,
      planetClassOpts,
      planetBase,
      descriptionOpts,
      rollDescription,
      icon,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.planet-header
  background-color: $planet
  text-shadow: 1px 1px 1px $dark-page
</style>
