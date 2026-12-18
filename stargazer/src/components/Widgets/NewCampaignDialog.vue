<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    :maximized="$q.screen.lt.sm"
  >
    <q-card style="width: 720px; max-width: 96vw">
      <q-card-section class="row items-center justify-between bg-secondary text-white">
        <div class="text-h6 sf-header">{{ $t('modes.dialogTitle') }}</div>
        <q-btn flat dense round icon="close" @click="$emit('update:modelValue', false)" />
      </q-card-section>

      <q-card-section class="q-gutter-md">
        <q-input
          v-model="campaignName"
          outlined
          dense
          :label="$t('modes.campaignNameLabel')"
          :hint="$t('modes.campaignNameHint')"
          @keyup.enter="submit"
        />

        <div class="text-subtitle2 text-grey-4 q-mb-xs">
          {{ $t('modes.selectMode') }}
        </div>

        <div class="row q-col-gutter-sm">
          <div
            v-for="m in modeList"
            :key="m.id"
            class="col-12 col-sm-4"
          >
            <q-card
              clickable
              v-ripple
              flat
              bordered
              class="mode-select-card cursor-pointer full-height"
              :class="{ 'mode-select-card--selected': selectedMode === m.id }"
              :data-testid="`mode-card-${m.id}`"
              @click="selectedMode = m.id"
            >
              <q-card-section class="column items-center text-center q-gutter-sm">
                <q-icon
                  :name="m.icon"
                  size="40px"
                  :color="selectedMode === m.id ? 'primary' : 'grey-5'"
                />
                <div class="text-subtitle1 text-bold row items-center q-gutter-xs">
                  <span>{{ $t(m.labelKey) }}</span>
                  <q-badge :color="selectedMode === m.id ? 'primary' : 'grey-7'" :label="m.badge" />
                </div>
                <div class="text-caption text-grey-4">
                  {{ $t(m.descriptionKey) }}
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat :label="$t('common.close')" @click="$emit('update:modelValue', false)" />
        <q-btn
          unelevated
          color="primary"
          :label="$t('modes.createBtn')"
          data-testid="create-campaign-confirm"
          @click="submit"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue';
import { CampaignMode } from 'src/components/models';
import { MODE_LIST } from 'src/modes';

export default defineComponent({
  name: 'NewCampaignDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
    defaultMode: {
      type: String as () => CampaignMode,
      default: 'starforged',
    },
  },
  emits: ['update:modelValue', 'create'],
  setup(props, { emit }) {
    const campaignName = ref('');
    const selectedMode = ref<CampaignMode>(props.defaultMode);

    watch(
      () => props.modelValue,
      (open) => {
        if (open) {
          campaignName.value = '';
          selectedMode.value = props.defaultMode;
        }
      }
    );

    const submit = () => {
      emit('create', {
        name: campaignName.value.trim(),
        mode: selectedMode.value,
      });
      emit('update:modelValue', false);
    };

    return {
      modeList: MODE_LIST,
      campaignName,
      selectedMode,
      submit,
    };
  },
});
</script>

<style scoped lang="scss">
.mode-select-card {
  transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.15s ease;
  &:hover {
    border-color: var(--q-primary);
  }
}

.mode-select-card--selected {
  border-color: var(--q-primary) !important;
  border-width: 2px;
  background: rgba(255, 255, 255, 0.04);
}
</style>
