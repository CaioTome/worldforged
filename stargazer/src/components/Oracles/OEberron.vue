<template>
  <div class="q-gutter-xs">
    <q-card
      v-for="table in oracles"
      :key="table.id"
      flat
      bordered
      class="q-pa-sm"
    >
      <div class="row items-center justify-between no-wrap">
        <div class="text-subtitle2 text-weight-bold col">
          {{ table.label[activeLocale] }}
        </div>
        <q-btn
          flat
          dense
          round
          color="primary"
          icon="mdi-dice-6"
          @click="roll(table)"
        />
      </div>

      <div
        v-if="lastResults[table.id]"
        class="text-caption q-mt-xs q-pa-xs rounded-borders bg-secondary text-white"
      >
        {{ lastResults[table.id] }}
      </div>
    </q-card>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, reactive } from 'vue';
import { AppLocale, isAppLocale } from 'src/components/models';
import { EBERRON_ORACLES, IEberronOracleEntry } from 'src/lib/eberronOracles';
import { useConfig } from 'src/store/config';

export default defineComponent({
  name: 'OEberron',
  setup() {
    const config = useConfig();
    const activeLocale = computed<AppLocale>(() =>
      isAppLocale(config.data.locale) ? config.data.locale : 'pt-BR'
    );
    const lastResults = reactive<Record<string, string>>({});

    const roll = (table: IEberronOracleEntry) => {
      const list = table.items[activeLocale.value];
      if (!list.length) return;
      const idx = Math.floor(Math.random() * list.length);
      lastResults[table.id] = list[idx];
    };

    return {
      oracles: EBERRON_ORACLES,
      activeLocale,
      lastResults,
      roll,
    };
  },
});
</script>
