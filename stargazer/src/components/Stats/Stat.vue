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
      :max="progressionMode ? undefined : 4"
      v-model.number="data"
      :label="label"
      @update:modelValue="updateValue"
      outlined
      :input-style="{ color: 'var(--pip-phosphor)', fontSize: $q.screen.lt.sm ? '1.4em' : '2em' }"
    >
      <template v-if="progressionMode" #append>
        <input
          class="stat-unit-sub pip-mono"
          type="number"
          inputmode="numeric"
          :min="0"
          :max="9"
          :value="units"
          :title="`${label} — ${$t('stats.units')} (0–9)`"
          :aria-label="`${label} ${$t('stats.units')}`"
          @input="onUnitInput"
          @click.stop
        />
      </template>
    </q-input>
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
    units: {
      type: Number,
      default: 0,
    },
    marked: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue', 'update:units', 'update:marked'],
  setup(props, ctx) {
    const data = ref(+props.modelValue);
    watch(
      () => props.modelValue,
      () => (data.value = +props.modelValue)
    );

    const updateValue = () => ctx.emit('update:modelValue', Number(data.value) || 0);
    const onUnitInput = (ev: Event) => {
      const target = ev.target as HTMLInputElement;
      const raw = target.value.trim();
      const lastDigit = raw.length > 0 ? Number(raw[raw.length - 1]) : 0;
      const n = Math.max(0, Math.min(9, Number.isNaN(lastDigit) ? 0 : lastDigit));
      target.value = String(n);
      ctx.emit('update:units', n);
    };

    return {
      updateValue,
      onUnitInput,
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
  border: 1.5px solid var(--pip-phosphor);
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
    background: var(--pip-phosphor);
    box-shadow: 0 0 6px var(--pip-phosphor);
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

  :deep(.q-field__append) {
    align-items: flex-end;
    padding-left: 2px;
    padding-bottom: 6px;
  }
}

.stat-unit-sub {
  width: 1.35em;
  padding: 0 1px;
  border: none;
  border-bottom: 1px dotted transparent;
  background: transparent;
  color: var(--pip-phosphor);
  opacity: 0.72;
  font-size: 0.8rem;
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

  &:hover {
    opacity: 1;
    border-bottom-color: var(--pip-border);
  }

  &:focus {
    opacity: 1;
    border-bottom-color: var(--pip-phosphor);
  }
}
</style>
