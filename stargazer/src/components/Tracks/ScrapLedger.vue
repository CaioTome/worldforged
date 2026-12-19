<template>
  <div class="q-pa-sm card-bg rounded-borders wf-tactical-card">
    <div class="row items-center justify-between q-gutter-xs q-mb-sm">
      <div class="row items-center q-gutter-xs">
        <q-icon name="mdi-treasure-chest" color="primary" size="sm" />
        <span class="text-h5 sf-header">{{ $t('ledger.title') }}</span>
        <q-badge class="wf-mono" color="secondary" text-color="white">
          {{ $t('ledger.available', { value: totalAvailableValue }) }}
        </q-badge>
      </div>

      <div class="row items-center q-gutter-xs">
        <q-btn-toggle
          dense
          unelevated
          no-caps
          size="xs"
          toggle-color="primary"
          v-model="detailedMode"
          :options="[
            { label: $t('ledger.modeDetailed'), value: true },
            { label: $t('ledger.modeAbstract'), value: false },
          ]"
        />
      </div>
    </div>

    <!-- Treasury Upkeep Header -->
    <div class="row items-center justify-between q-gutter-xs q-pa-xs rounded-borders bg-dark text-white q-mb-sm">
      <div class="row items-center q-gutter-xs">
        <span class="text-caption text-grey-4">{{ $t('ledger.upkeep') }}:</span>
        <q-btn flat dense round size="xs" icon="remove" @click="adjustUpkeep(-1)" :disable="ledger.upkeep <= 0" />
        <span class="text-subtitle2 text-weight-bold wf-mono">{{ ledger.upkeep }}</span>
        <q-btn flat dense round size="xs" icon="add" @click="adjustUpkeep(1)" :disable="ledger.upkeep >= 5" />
      </div>

      <q-btn
        outline
        dense
        no-caps
        size="xs"
        color="warning"
        :label="$t('ledger.payUpkeep')"
        :disable="ledger.upkeep === 0 || totalAvailableValue < ledger.upkeep"
        @click="payUpkeep"
      />
    </div>

    <!-- Detailed Ledger Mode (Sundered Isles Playkit p. 14) -->
    <div v-if="detailedMode" class="q-gutter-y-xs">
      <div v-if="ledger.entries.length === 0" class="text-caption text-grey-5 q-py-xs text-center">
        {{ $t('ledger.empty') }}
      </div>

      <div
        v-for="(entry, idx) in ledger.entries"
        :key="entry.id"
        class="row items-center justify-between q-pa-xs rounded-borders"
        style="border: 1px solid rgba(128, 128, 128, 0.22)"
      >
        <div class="col-12 col-sm-6 row items-center q-gutter-xs no-wrap">
          <q-checkbox
            dense
            :model-value="entry.spent >= entry.value"
            @update:model-value="(val) => toggleSpentAll(entry, Boolean(val))"
          />
          <q-input
            dense
            borderless
            class="col"
            v-model="entry.name"
            :placeholder="$t('ledger.entryPlaceholder')"
          />
        </div>

        <div class="col-12 col-sm-6 row items-center justify-end q-gutter-xs">
          <!-- Value Circles 1..5 -->
          <div class="row items-center no-wrap">
            <q-btn
              v-for="n in entry.value"
              :key="`dot-${entry.id}-${n}`"
              flat
              dense
              round
              size="xs"
              :icon="n <= entry.value - entry.spent ? 'mdi-circle' : 'mdi-circle-outline'"
              :color="n <= entry.value - entry.spent ? 'primary' : 'grey-6'"
              @click="toggleCircle(entry, n)"
            />
          </div>

          <q-btn-dropdown
            flat
            dense
            no-caps
            size="xs"
            color="grey-5"
            :label="`${entry.value}`"
          >
            <q-list dense>
              <q-item
                v-for="v in [1, 2, 3, 4, 5]"
                :key="v"
                clickable
                v-close-popup
                @click="setEntryValue(entry, v as 1 | 2 | 3 | 4 | 5)"
              >
                <q-item-section>{{ $t('ledger.valueOption', { n: v }) }}</q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <q-btn flat dense round size="xs" color="negative" icon="delete" @click="removeEntry(idx)" />
        </div>
      </div>

      <!-- Compact form to add new entry -->
      <div class="row items-center q-gutter-xs q-pt-xs">
        <q-input
          dense
          outlined
          class="col"
          v-model="newName"
          :placeholder="$t('ledger.newEntryPlaceholder')"
          @keyup.enter="addEntry"
        />
        <q-select
          dense
          outlined
          v-model="newValue"
          :options="valueOptions"
          map-options
          emit-value
          style="width: 82px"
        />
        <q-btn outline dense no-caps color="primary" icon="add" :label="$t('common.add')" @click="addEntry" />
      </div>
    </div>

    <!-- Abstract Wealth Track Mode -->
    <div v-else>
      <wealth-track v-model="wealthModel" />
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { v4 as uuid } from 'uuid';
import { useQuasar } from 'quasar';

import { IScrapEntry, IScrapLedger, IWealthTrack } from 'src/components/models';
import { useCampaign } from 'src/store/campaign';
import { NewWealthTrack } from 'src/lib/campaign';
import { getAbstractWealthValue, spendAbstractWealth } from 'src/lib/wasteforgedHelpers';
import WealthTrack from './WealthTrack.vue';

export default defineComponent({
  name: 'ScrapLedger',
  components: { WealthTrack },
  props: {
    modelValue: {
      type: Object as PropType<IScrapLedger>,
      required: true,
    },
  },
  emits: ['update:modelValue'],
  setup(props, ctx) {
    const campaign = useCampaign();
    const $q = useQuasar();
    const { t } = useI18n();

    const ledger = computed({
      get: () => props.modelValue,
      set: (val: IScrapLedger) => ctx.emit('update:modelValue', val),
    });

    const detailedMode = computed({
      get: () => ledger.value.detailedMode !== false,
      set: (val: boolean) => {
        ledger.value.detailedMode = val;
      },
    });

    const fallbackWealth = NewWealthTrack();
    watch(
      () => campaign.data.character,
      (ch) => {
        if (ch && !ch.wealth) {
          ch.wealth = NewWealthTrack();
        }
      },
      { immediate: true }
    );

    const wealthModel = computed({
      get: (): IWealthTrack => campaign.data.character.wealth || fallbackWealth,
      set: (val: IWealthTrack) => {
        campaign.data.character.wealth = val;
      },
    });

    const totalAvailableValue = computed(() => {
      if (!detailedMode.value) {
        return getAbstractWealthValue(wealthModel.value);
      }
      return ledger.value.entries.reduce((sum, e) => sum + Math.max(0, e.value - (e.spent || 0)), 0);
    });

    const newName = ref('');
    const newValue = ref<1 | 2 | 3 | 4 | 5>(1);
    const valueOptions = computed(() =>
      ([1, 2, 3, 4, 5] as const).map((v) => ({
        label: t('ledger.valueOption', { n: v }),
        value: v,
      }))
    );

    const addEntry = () => {
      const name = newName.value.trim() || t('ledger.defaultEntryName');
      ledger.value.entries.push({
        id: uuid(),
        name,
        value: newValue.value,
        spent: 0,
        divisible: true,
      });
      newName.value = '';
    };

    const removeEntry = (idx: number) => {
      ledger.value.entries.splice(idx, 1);
    };

    const setEntryValue = (entry: IScrapEntry, val: 1 | 2 | 3 | 4 | 5) => {
      entry.value = val;
      entry.spent = Math.min(entry.spent || 0, val);
    };

    const toggleSpentAll = (entry: IScrapEntry, spentAll: boolean) => {
      entry.spent = spentAll ? entry.value : 0;
    };

    const toggleCircle = (entry: IScrapEntry, circleNum: number) => {
      const unspent = entry.value - (entry.spent || 0);
      if (circleNum <= unspent) {
        entry.spent = Math.min(entry.value, (entry.spent || 0) + 1);
      } else {
        entry.spent = Math.max(0, (entry.spent || 0) - 1);
      }
    };

    const adjustUpkeep = (delta: number) => {
      ledger.value.upkeep = Math.max(0, Math.min(5, (ledger.value.upkeep || 0) + delta));
    };

    const spendPoints = (points: number): boolean => {
      if (totalAvailableValue.value < points) return false;
      if (!detailedMode.value) {
        return spendAbstractWealth(wealthModel.value, points);
      }
      let rem = points;
      for (let i = 0; i < ledger.value.entries.length && rem > 0; i++) {
        const entry = ledger.value.entries[i];
        const avail = entry.value - (entry.spent || 0);
        if (avail <= 0) continue;
        const take = Math.min(avail, rem);
        entry.spent = (entry.spent || 0) + take;
        rem -= take;
      }
      return rem === 0;
    };

    const payUpkeep = () => {
      if (ledger.value.upkeep <= 0) return;
      if (!spendPoints(ledger.value.upkeep)) {
        $q.notify({ message: t('ledger.insufficientFunds'), color: 'negative', timeout: 1800 });
        return;
      }
      $q.notify({
        message: t('ledger.upkeepPaid', { value: ledger.value.upkeep }),
        color: 'positive',
        timeout: 1800,
      });
    };

    return {
      ledger,
      detailedMode,
      wealthModel,
      totalAvailableValue,
      newName,
      newValue,
      valueOptions,
      addEntry,
      removeEntry,
      setEntryValue,
      toggleSpentAll,
      toggleCircle,
      adjustUpkeep,
      payUpkeep,
    };
  },
});
</script>
