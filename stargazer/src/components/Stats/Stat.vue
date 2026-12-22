<template>
  <div class="stat-wrapper">
    <div v-if="progressionMode" class="row justify-center q-mb-xs">
      <button
        type="button"
        class="stat-mark-dot"
        :class="{ 'is-marked': marked }"
        :aria-pressed="marked"
        :title="$t('stats.markForImprovement')"
        @click="$emit('update:marked', !marked)"
      />
    </div>
    <q-input
      class="stat-input"
      :class="{ 'stat-input--progression': progressionMode }"
      type="number"
      :min="0"
      :max="progressionMode ? (capEnabled ? 5 : undefined) : 4"
      v-model.number="data"
      :label="label"
      @update:modelValue="updateValue"
      outlined
      :input-style="{ color: 'var(--q-primary)', fontSize: $q.screen.lt.sm ? '1.4em' : '2em' }"
    />
    <div v-if="progressionMode" class="stat-points-row pip-mono">
      <input
        class="stat-points-input pip-mono"
        type="number"
        inputmode="numeric"
        :min="0"
        :max="capEnabled ? 100 : undefined"
        :value="points"
        :title="`${label} — ${$t('stats.points')}${capEnabled ? ' (0–100)' : ''}`"
        :aria-label="`${label} ${$t('stats.points')}`"
        @change="onPointsChange"
        @keyup.enter="onPointsChange"
        @click.stop
      />
      <span class="stat-points-suffix">{{ capEnabled ? '/100' : 'pts' }}</span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue';
export default defineComponent({
  name: 'Stat',
  props: {
    modelValue: {
      type: Number,
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    progressionMode: {
      type: Boolean,
      default: false,
    },
    capEnabled: {
      type: Boolean,
      default: true,
    },
    points: {
      type: Number,
      default: 0,
    },
    marked: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue', 'update:points', 'update:marked'],
  setup(props, ctx) {
    const data = ref(+props.modelValue);
    watch(
      () => props.modelValue,
      () => (data.value = +props.modelValue)
    );

    const updateValue = () => ctx.emit('update:modelValue', Number(data.value) || 0);
    const onPointsChange = (ev: Event) => {
      const target = ev.target as HTMLInputElement;
      const parsed = Math.max(0, Math.floor(Number(target.value) || 0));
      const clamped = props.capEnabled ? Math.min(100, parsed) : parsed;
      target.value = String(clamped);
      ctx.emit('update:points', clamped);
    };

    return {
      updateValue,
      onPointsChange,
      data,
    };
  },
});
</script>

<style lang="scss" scoped>
.stat-mark-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 1.5px solid var(--q-primary);
  background: transparent;
  padding: 0;
  cursor: pointer;
  opacity: 0.45;
  transition: opacity 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    opacity: 0.9;
  }

  &.is-marked {
    opacity: 1;
    background: var(--q-primary);
    box-shadow: 0 0 6px var(--q-primary);
  }
}

.stat-input--progression {
  :deep(input[type='number']::-webkit-outer-spin-button),
  :deep(input[type='number']::-webkit-inner-spin-button) {
    -webkit-appearance: none;
    margin: 0;
  }

  :deep(input[type='number']) {
    -moz-appearance: textfield;
    appearance: textfield;
  }
}

.stat-points-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  margin-top: 2px;
  font-size: 0.72rem;
  line-height: 1.1;
  color: var(--q-primary);
  opacity: 0.8;
}

.stat-points-input {
  width: 2.8em;
  padding: 1px 2px;
  border: none;
  border-bottom: 1px dotted rgba(128, 128, 128, 0.45);
  background: transparent;
  color: var(--q-primary);
  font-size: 0.75rem;
  line-height: 1.1;
  text-align: center;
  outline: none;
  cursor: text;
  transition: opacity 0.15s ease, border-color 0.15s ease;

  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  -moz-appearance: textfield;
  appearance: textfield;

  &:hover,
  &:focus {
    opacity: 1;
    border-bottom-color: var(--q-primary);
  }
}

.stat-points-suffix {
  font-size: 0.65rem;
  opacity: 0.65;
}
</style>
