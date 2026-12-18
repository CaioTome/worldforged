<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.settlement()}`"
      header-class="settlement-header sf-header rounded-borders q-mb-sm"
      :label="data.name || $t('enums.sectorItem.Settlement')"
      :caption="data.location || $t('enums.sectorItem.Settlement')"
    >
      <div class="q-pa-sm">
        <controls v-if="controls" class="q-mb-sm" @move="$emit('move', $event)" />

        <!-- Row 1: Only Name + Actions -->
        <div class="row q-col-gutter-sm items-center q-mb-sm">
          <div class="col">
            <name-input kind="settlement" :label="$t('common.name')" v-model="data.name" />
          </div>
          <div class="col-auto row items-center no-wrap q-gutter-xs">
            <q-btn icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
              <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
            </q-btn>
            <q-btn v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
          </div>
        </div>

        <!-- Row 2: Location & Population -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <q-select
              :label="$t('common.type')"
              v-model="data.location"
              :options="locOpts"
              map-options
              emit-value
              outlined
              dense
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.population')"
              v-model="populationModel"
              :oracle-id="populationOracleId"
              autogrow
            />
          </div>
        </div>

        <!-- Row 3: Authority & Projects -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.authority')"
              v-model="data.authority"
              oracle-id="Starforged/Oracles/Settlements/Authority"
              autogrow
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('faction.projects')"
              v-model="data.projects"
              oracle-id="Starforged/Oracles/Settlements/Projects"
              autogrow
            />
          </div>
        </div>

        <!-- Full-width descriptive fields -->
        <oracle-field-input
          class="q-mb-sm"
          :label="$t('oracles.fields.firstLook')"
          v-model="data.firstLook"
          oracle-id="Starforged/Oracles/Settlements/First_Look"
          autogrow
        />
        <oracle-field-input
          class="q-mb-sm"
          :label="$t('oracles.fields.initialContact')"
          v-model="data.initialContact"
          oracle-id="Starforged/Oracles/Settlements/Initial_Contact"
          autogrow
        />
        <oracle-field-input
          class="q-mb-sm"
          :label="$t('oracles.fields.trouble')"
          v-model="data.trouble"
          oracle-id="Starforged/Oracles/Settlements/Trouble"
          autogrow
        />
        <i-input :label="$t('common.notes')" v-model="data.notes" autogrow />
      </div>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';

import { ISettlement, ESLocation, ESettPop, ERegion } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { enumOptions, translateKey } from 'src/i18n';
import { generateSettlement } from 'src/lib/generators';

import Controls from './Controls.vue';
import IInput from '../Widgets/IInput.vue';
import NameInput from '../Widgets/NameInput.vue';
import OracleFieldInput from '../Widgets/OracleFieldInput.vue';

export default defineComponent({
  components: { IInput, NameInput, OracleFieldInput, Controls },
  name: 'SSettlement',
  props: {
    modelValue: {
      type: Object as PropType<ISettlement>,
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
    const locOpts = computed(() => enumOptions(Object.values(ESLocation), 'enums.location'));
    const populationOracleId = computed(
      () => `Starforged/Oracles/Settlements/Population/${props.region || ERegion.Terminus}`
    );

    const populationModel = computed({
      get(): string {
        const raw = data.value.population || '';
        if (Object.values(ESettPop).includes(raw as ESettPop)) {
          return translateKey(`enums.settPop.${raw}`);
        }
        return raw;
      },
      set(val: string) {
        data.value.population = val;
      },
    });

    const rerollCard = () => {
      const next = generateSettlement(props.region);
      Object.assign(data.value, next, { notes: data.value.notes });
    };

    return {
      data,
      config,
      ESLocation,
      locOpts,
      populationOracleId,
      populationModel,
      icon,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.settlement-header
  background-color: $settlement
  text-shadow: 1px 1px 1px $dark-page
</style>
