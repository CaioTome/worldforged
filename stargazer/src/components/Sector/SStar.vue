<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.star(data.description)}`"
      header-class="star-header sf-header rounded-borders q-mb-sm"
      :label="data.name || $t('enums.sectorItem.Star')"
      :caption="$t('enums.sectorItem.Star')"
    >
      <div class="q-pa-sm">
        <div class="row q-mb-sm" v-if="controls">
          <controls class="col" @move="$emit('move', $event)" />
        </div>

        <div class="row q-col-gutter-sm items-center q-mb-sm">
          <div class="col">
            <name-input kind="star" :label="$t('common.name')" v-model="data.name" />
          </div>
          <div class="col-auto row items-center no-wrap q-gutter-xs">
            <q-btn icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
              <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
            </q-btn>
            <q-btn v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
          </div>
        </div>
        <oracle-field-input
          :label="$t('common.description')"
          v-model="data.description"
          oracle-id="Starforged/Oracles/Space/Stellar_Object"
          autogrow
        />
      </div>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, watch } from 'vue';

import { IStar } from '../models';

import { useConfig } from 'src/store/config';

import { icon } from 'src/lib/icons';
import { generateStar } from 'src/lib/generators';

import NameInput from '../Widgets/NameInput.vue';
import OracleFieldInput from '../Widgets/OracleFieldInput.vue';
import Controls from './Controls.vue';

export default defineComponent({
  components: { NameInput, OracleFieldInput, Controls },
  name: 'SStar',
  props: {
    modelValue: {
      type: Object as PropType<IStar>,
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

    const rerollCard = () => {
      const next = generateStar();
      data.value.name = next.name;
      data.value.description = next.description;
    };

    return {
      data,
      config,
      icon,
      rerollCard,
    };
  },
});
</script>

<style lang="sass">
.star-header
  background-color: $star
  text-shadow: 1px 1px 1px $dark-page
</style>
