<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.creature(data.form)}`"
      header-class="creature-header rounded-borders q-mb-sm"
      :label="data.name || $t('enums.sectorItem.Creature')"
      :caption="[data.environment, data.scale].filter(Boolean).join(' · ') || $t('enums.sectorItem.Creature')"
    >
      <div class="q-pa-sm">
        <controls v-if="controls" class="q-mb-sm" @move="$emit('move', $event)" />

        <!-- Row 1: Only Name + Actions -->
        <div class="row q-col-gutter-sm items-center q-mb-sm">
          <div class="col">
            <i-input :label="$t('common.name')" v-model="data.name" />
          </div>
          <div class="col-auto row items-center no-wrap q-gutter-xs">
            <q-btn icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
              <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
            </q-btn>
            <q-btn v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
          </div>
        </div>

        <!-- Row 2: Scale & Environment -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.scale')"
              v-model="data.scale"
              :options="scaleOpts"
              :roll-fn="rollScale"
              autogrow
            />
          </div>
          <div class="col-12 col-sm-6">
            <q-select
              :label="$t('oracles.fields.environment')"
              v-model="data.environment"
              :options="envOpts"
              map-options
              emit-value
              outlined
              dense
            />
          </div>
        </div>

        <!-- Row 3: Form & First Look -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.form')"
              v-model="data.form"
              :oracle-id="`Starforged/Oracles/Creatures/Basic_Form/${data.environment || EEnv.Land}`"
              autogrow
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.firstLook')"
              v-model="data.firstLook"
              oracle-id="Starforged/Oracles/Creatures/First_Look"
              autogrow
            />
          </div>
        </div>

        <!-- Row 4: Observed Behaviour & Revealed Aspect -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.observedBehaviour')"
              v-model="data.behaviour"
              oracle-id="Starforged/Oracles/Creatures/Encountered_Behavior"
              autogrow
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.revealedAspect')"
              v-model="data.aspect"
              oracle-id="Starforged/Oracles/Creatures/Revealed_Aspect"
              autogrow
            />
          </div>
        </div>

        <i-input :label="$t('common.notes')" v-model="data.notes" autogrow />
      </div>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';

import { ICreature, EEnv } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { enumOptions } from 'src/i18n';
import * as oracle from 'src/lib/oracles';
import { d } from 'src/lib/roll';
import { generateCreature } from 'src/lib/generators';

import IInput from '../Widgets/IInput.vue';
import OracleFieldInput from '../Widgets/OracleFieldInput.vue';
import Controls from './Controls.vue';

export default defineComponent({
  components: { IInput, OracleFieldInput, Controls },
  name: 'SCreature',
  props: {
    modelValue: {
      type: Object as PropType<ICreature>,
      required: true,
    },
    controls: {
      type: Boolean,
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
    const envOpts = computed(() => enumOptions(Object.values(EEnv), 'enums.env'));
    const scaleOpts = computed((): string[] =>
      Array.from(
        new Set([
          ...oracle.options('Starforged/Oracles/Creatures/Scale'),
          ...oracle.options('Starforged/Oracles/Creatures/Ultra-scale'),
        ])
      )
    );

    const rollScale = (): string => {
      const r = d(100);
      let val = oracle.roll('Starforged/Oracles/Creatures/Scale', r);
      if (r === 100) {
        val = `${val} (${oracle.roll('Starforged/Oracles/Creatures/Ultra-scale')})`;
      }
      return val;
    };

    const rerollCard = () => {
      const next = generateCreature();
      Object.assign(data.value, next, { notes: data.value.notes });
    };

    return {
      data,
      config,
      EEnv,
      envOpts,
      scaleOpts,
      rollScale,
      icon,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.creature-header
  background-color: $creature
  text-shadow: 1px 1px 1px $dark-page
</style>
