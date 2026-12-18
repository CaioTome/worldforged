<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.vault()}`"
      header-class="vault-header sf-header rounded-borders q-mb-sm"
      :label="data.name || $t('enums.sectorItem.Vault')"
      :caption="data.location || $t('enums.sectorItem.Vault')"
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

        <!-- Row 2: Type & Scale -->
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
              :label="$t('oracles.fields.scale')"
              v-model="data.scale"
              oracle-id="Starforged/Oracles/Vaults/Scale"
              autogrow
            />
          </div>
        </div>

        <!-- Row 3: Form & Shape -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.form')"
              v-model="data.form"
              oracle-id="Starforged/Oracles/Vaults/Form"
              autogrow
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.shape')"
              v-model="data.shape"
              oracle-id="Starforged/Oracles/Vaults/Shape"
              autogrow
            />
          </div>
        </div>

        <!-- Row 4: Material & Purpose -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.material')"
              v-model="data.material"
              oracle-id="Starforged/Oracles/Vaults/Material"
              autogrow
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.purpose')"
              v-model="data.purpose"
              oracle-id="Starforged/Oracles/Vaults/Sanctum/Purpose"
              autogrow
            />
          </div>
        </div>

        <!-- Full-width descriptive fields -->
        <oracle-field-input
          class="q-mb-sm"
          :label="$t('oracles.fields.outerFirstLook')"
          v-model="data.outerFirstLook"
          oracle-id="Starforged/Oracles/Vaults/Outer_First_Look"
          autogrow
        />
        <oracle-field-input
          class="q-mb-sm"
          :label="$t('oracles.fields.innerFirstLook')"
          v-model="data.innerFirstLook"
          oracle-id="Starforged/Oracles/Vaults/Interior/First_Look"
          autogrow
        />

        <i-input :label="$t('common.notes')" v-model="data.notes" autogrow />
      </div>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref, PropType, watch } from 'vue';

import { IVault, ESLocation } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { enumOptions } from 'src/i18n';
import { generateVault } from 'src/lib/generators';

import Controls from './Controls.vue';
import IInput from '../Widgets/IInput.vue';
import OracleFieldInput from '../Widgets/OracleFieldInput.vue';

export default defineComponent({
  components: { IInput, OracleFieldInput, Controls },
  name: 'SVault',
  props: {
    modelValue: {
      type: Object as PropType<IVault>,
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
    const locOpts = computed(() => enumOptions(Object.values(ESLocation), 'enums.location'));

    const rerollCard = () => {
      const next = generateVault();
      Object.assign(data.value, next, { notes: data.value.notes });
    };

    return {
      data,
      config,
      ESLocation,
      locOpts,
      icon,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.vault-header
  background-color: $vault
  text-shadow: 1px 1px 1px $dark-page
</style>
