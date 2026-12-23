<template>
  <div class="card-bg q-pa-xs">
    <div class="row items-center q-mb-xs no-wrap">
      <q-select
        class="col-grow"
        :label="$t('oracles.fields.risingTable')"
        v-model="selectedId"
        :options="filteredOptions"
        use-input
        hide-selected
        fill-input
        input-debounce="0"
        map-options
        emit-value
        dense
        @filter="filterTables"
        data-testid="eberron-rising-select"
      />
      <q-btn
        icon="mdi-dice-6"
        flat
        dense
        data-testid="eberron-rising-roll-btn"
        @click="rollSelected"
      >
        <q-tooltip>{{ $t('oracles.fields.rollOracleTip') }}</q-tooltip>
      </q-btn>
    </div>

    <o-input
      :label="selectedMeta ? `${selectedMeta.name} (${selectedMeta.dice})` : $t('oracles.fields.risingResult')"
      v-model="result"
      @roll="rollSelected"
      data-testid="eberron-rising-result"
    />

    <q-expansion-item
      v-if="selectedRows.length > 0"
      dense
      class="q-mt-xs"
      header-class="text-caption text-grey-5 q-px-xs"
      :label="`${$t('oracles.fields.viewTable')} (${selectedRows.length})`"
    >
      <q-list dense separator class="q-px-xs">
        <q-item
          v-for="(row, idx) in selectedRows"
          :key="idx"
          clickable
          dense
          @click="pickRow(row.Result)"
        >
          <q-item-section side class="text-caption text-weight-bold" style="min-width: 44px">
            {{ row.Floor === row.Ceiling ? row.Floor : `${row.Floor}–${row.Ceiling}` }}
          </q-item-section>
          <q-item-section class="text-caption">
            {{ row.Result }}
          </q-item-section>
        </q-item>
      </q-list>
    </q-expansion-item>

    <o-btns save @save="btns.Save" clear @clear="btns.Clear" initial @initial="btns.Initial" />
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';

import {
  EBERRON_RISING_CATALOG,
  EBERRON_RISING_EXTRA_TABLES,
  EberronRisingSectionKey,
  IEberronRisingTableMeta,
} from 'src/data/modeOracles/eberronRising';
import * as oracle from 'src/lib/oracles';
import { formatOracleAsAnnotation } from 'src/lib/sector';
import { useCampaign } from 'src/store/campaign';

import OInput from './OInput.vue';
import OBtns from './OBtns.vue';

interface ISelectOpt {
  value: string;
  label: string;
  searchText: string;
}

export default defineComponent({
  name: 'OEberronRising',
  components: { OInput, OBtns },
  props: {
    section: {
      type: String as PropType<EberronRisingSectionKey>,
      required: true,
    },
  },
  setup(props) {
    const sectionTables = computed<IEberronRisingTableMeta[]>(() =>
      EBERRON_RISING_CATALOG.filter((t) => t.section === props.section)
    );

    const allOptions = computed<ISelectOpt[]>(() =>
      sectionTables.value.map((t) => ({
        value: t.id,
        label: `${t.name} (${t.dice.replace(/^1/, '')})`,
        searchText: `${t.name} ${t.enName} ${t.dice}`.toLowerCase(),
      }))
    );

    const filteredOptions = ref<ISelectOpt[]>(allOptions.value);
    const selectedId = ref<string>(sectionTables.value[0]?.id || '');
    const result = ref('');

    watch(
      () => props.section,
      () => {
        filteredOptions.value = allOptions.value;
        selectedId.value = sectionTables.value[0]?.id || '';
        result.value = '';
      }
    );

    const selectedMeta = computed<IEberronRisingTableMeta | undefined>(() =>
      sectionTables.value.find((t) => t.id === selectedId.value)
    );

    const selectedRows = computed(() => {
      if (!selectedId.value) return [];
      return EBERRON_RISING_EXTRA_TABLES[selectedId.value]?.Table || [];
    });

    const filterTables = (val: string, update: (fn: () => void) => void) => {
      update(() => {
        const q = (val || '').trim().toLowerCase();
        if (!q) {
          filteredOptions.value = allOptions.value;
        } else {
          filteredOptions.value = allOptions.value.filter((o) => o.searchText.includes(q));
        }
      });
    };

    const rollSelected = () => {
      if (!selectedId.value) return;
      result.value = oracle.roll(selectedId.value);
    };

    const pickRow = (text: string) => {
      result.value = text;
    };

    const btns = {
      Clear: () => {
        result.value = '';
      },
      Initial: () => {
        const list = sectionTables.value;
        if (list.length === 0) return;
        const picked = list[Math.floor(Math.random() * list.length)];
        selectedId.value = picked.id;
        result.value = oracle.roll(picked.id);
      },
      Save: (args: { sector: number; cell: string | number }) => {
        const title = selectedMeta.value?.name || 'Eberron';
        const c = useCampaign();
        c.addAnnotation(
          args.sector,
          String(args.cell),
          formatOracleAsAnnotation(title, { [title]: result.value }, 'alert')
        );
      },
    };

    return {
      filteredOptions,
      selectedId,
      selectedMeta,
      selectedRows,
      result,
      filterTables,
      rollSelected,
      pickRow,
      btns,
    };
  },
});
</script>
