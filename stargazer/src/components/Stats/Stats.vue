<template>
  <div>
    <div v-if="progressionMode" class="row justify-end q-mb-xs">
      <q-btn
        flat
        dense
        no-caps
        size="xs"
        color="primary"
        icon="mdi-trending-up"
        :label="improveLabel"
        class="pip-mono stat-improve-btn"
        :class="{ 'stat-improve-btn--active': markedCount > 0 }"
        @click="improveAttributes"
      />
    </div>

    <div class="row justify-evenly q-col-gutter-xs">
      <div v-for="key in statKeys" :key="key" class="col" style="min-width: 56px">
        <stat
          :model-value="data[key]"
          :label="$t(`stats.${key}`)"
          :progression-mode="progressionMode"
          :cap-enabled="capEnabled"
          :points="getPoints(key)"
          :marked="getProg(key).marked"
          @update:model-value="(v: number) => setStatValue(key, v)"
          @update:points="(p: number) => setPoints(key, p)"
          @update:marked="(m: boolean) => setProg(key, { marked: m })"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';
import { useQuasar } from 'quasar';
import { useI18n } from 'vue-i18n';
import Stat from 'src/components/Stats/Stat.vue';
import { useConfig } from 'src/store/config';
import { IStatProgress, IStats, StatKey } from '../models';

const STAT_KEYS: StatKey[] = ['edge', 'heart', 'iron', 'shadow', 'wits'];
const STAT_STEP = 20;
const MAX_POINTS_CAPPED = 100;
const MAX_MOD_CAPPED = 5;

export default defineComponent({
  name: 'Stats',
  components: { Stat },
  props: {
    modelValue: {
      type: Object as PropType<IStats>,
      required: true,
    },
    progression: {
      type: Object as PropType<Partial<Record<StatKey, IStatProgress>>>,
      default: undefined,
    },
  },
  emits: ['update:modelValue', 'update:progression'],
  setup(props, ctx) {
    const $q = useQuasar();
    const { t } = useI18n();
    const config = useConfig();
    const data = ref(props.modelValue);

    watch(
      () => props.modelValue,
      () => (data.value = props.modelValue),
      { deep: true }
    );

    const progressionMode = computed(() => Boolean(config.data.attributeProgression));
    const capEnabled = computed(() => config.data.attributeProgressionCap !== false);

    const getProg = (key: StatKey): IStatProgress => {
      return props.progression?.[key] ?? { marked: false };
    };

    const getPoints = (key: StatKey): number => {
      const stored = props.progression?.[key]?.points;
      if (typeof stored === 'number' && Number.isFinite(stored)) {
        return Math.max(0, Math.floor(stored));
      }
      const mod = Math.max(0, Math.floor(Number(data.value[key]) || 0));
      return mod * STAT_STEP;
    };

    const markedCount = computed(() => STAT_KEYS.filter((k) => getProg(k).marked).length);
    const improveLabel = computed(() =>
      markedCount.value > 0
        ? `${t('stats.improveAttributes')} (${markedCount.value})`
        : t('stats.improveAttributes')
    );

    const setProg = (key: StatKey, patch: Partial<IStatProgress>) => {
      const next: Partial<Record<StatKey, IStatProgress>> = { ...(props.progression || {}) };
      const prev = getProg(key);
      next[key] = {
        ...prev,
        points: patch.points ?? getPoints(key),
        marked: patch.marked ?? prev.marked,
      };
      ctx.emit('update:progression', next);
    };

    const setStatValue = (key: StatKey, rawMod: number) => {
      const parsed = Math.max(0, Math.floor(Number(rawMod) || 0));
      const maxMod = progressionMode.value ? (capEnabled.value ? MAX_MOD_CAPPED : Infinity) : 4;
      const mod = Math.min(maxMod, parsed);
      data.value[key] = mod;
      ctx.emit('update:modelValue', data.value);
      if (progressionMode.value) {
        const next: Partial<Record<StatKey, IStatProgress>> = { ...(props.progression || {}) };
        const prev = getProg(key);
        next[key] = {
          ...prev,
          points: mod * STAT_STEP,
          marked: prev.marked,
        };
        ctx.emit('update:progression', next);
      }
    };

    const setPoints = (key: StatKey, rawPoints: number) => {
      const parsed = Math.max(0, Math.floor(Number(rawPoints) || 0));
      const points = capEnabled.value ? Math.min(MAX_POINTS_CAPPED, parsed) : parsed;
      const newMod = Math.floor(points / STAT_STEP);
      const next: Partial<Record<StatKey, IStatProgress>> = { ...(props.progression || {}) };
      const prev = getProg(key);
      next[key] = {
        ...prev,
        points,
        marked: prev.marked,
      };
      data.value[key] = newMod;
      ctx.emit('update:progression', next);
      ctx.emit('update:modelValue', data.value);
    };

    const improveAttributes = () => {
      const markedKeys = STAT_KEYS.filter((k) => getProg(k).marked);
      if (markedKeys.length === 0) {
        $q.notify({
          message: t('stats.noMarkedAttributes'),
          color: 'warning',
          position: 'top',
          timeout: 2500,
        });
        return;
      }

      const nextProg: Partial<Record<StatKey, IStatProgress>> = { ...(props.progression || {}) };
      const lines: string[] = [];
      for (const key of markedKeys) {
        const target = getPoints(key);
        const d100 = Math.floor(Math.random() * 100) + 1;
        const label = t(`stats.${key}`);

        if (d100 > target) {
          const d10 = Math.floor(Math.random() * 10) + 1;
          const rawTotal = target + d10;
          const total = capEnabled.value ? Math.min(MAX_POINTS_CAPPED, rawTotal) : rawTotal;
          const newMod = Math.floor(total / STAT_STEP);
          data.value[key] = newMod;
          nextProg[key] = { points: total, marked: false };
          lines.push(`${label}: d100=${d100} > ${target} → +${d10} (${total} pts, mod ${newMod})`);
        } else {
          nextProg[key] = { points: target, marked: false };
          lines.push(`${label}: d100=${d100} ≤ ${target} (${target} pts)`);
        }
      }

      ctx.emit('update:progression', nextProg);
      ctx.emit('update:modelValue', data.value);
      $q.notify({
        message: lines.join(' | '),
        color: 'primary',
        position: 'top',
        timeout: 6000,
        multiLine: true,
      });
    };

    return {
      statKeys: STAT_KEYS,
      progressionMode,
      capEnabled,
      markedCount,
      improveLabel,
      getProg,
      getPoints,
      setProg,
      setStatValue,
      setPoints,
      improveAttributes,
      data,
    };
  },
});
</script>

<style lang="scss" scoped>
.stat-improve-btn {
  opacity: 0.6;
  transition: opacity 0.15s ease;

  &:hover,
  &--active {
    opacity: 1;
  }
}
</style>
