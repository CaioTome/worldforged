<template>
  <q-card v-if="collapsible" class="card-bg progress-track-card" flat bordered>
    <q-card-section
      class="row items-center justify-between bg-secondary q-py-xs q-px-sm cursor-pointer progress-track-header"
      @click="expanded = !expanded"
    >
      <div class="row items-center q-gutter-xs col" style="min-width: 0">
        <q-icon :name="expanded ? 'expand_less' : 'expand_more'" size="xs" />
        <span class="text-h6 sf-header ellipsis">{{ data.name || $t('challenges.unnamed') }}</span>
        <q-badge
          v-if="isRetroactiveCounter"
          color="primary"
          :label="$t('tracks.retroactive.milestonesBadge', { count: retroResolution.milestones })"
        />
        <q-icon v-else-if="isRetroactiveLocked" name="lock" size="xs" color="warning" />
        <q-badge outline color="primary" :label="difficultyLabel" />
        <q-badge color="dark" text-color="primary" :label="`${actionScore}/10`" />
        <q-badge
          v-if="allowSubtracks && subtracksCount > 0"
          outline
          color="grey-4"
          :label="$t('challenges.subtracksCount', { count: subtracksCount })"
        />
      </div>
      <div class="row items-center q-gutter-xs col-shrink" @click.stop>
        <slot name="action" />
      </div>
    </q-card-section>

    <q-slide-transition>
      <q-card-section v-show="expanded" class="q-pa-sm">
        <div class="row q-gutter-sm" v-if="showName">
          <i-input
            class="col-grow"
            input-class="text-h6 text-weight-bold text-center"
            v-model="data.name"
            @update:modelValue="updateValue"
            autogrow
          />
        </div>

        <div v-if="rollData.result" class="col-12 text-h6">
          <div class="row text-center items-center justify-evenly q-gutter-xs">
            <div :class="rollData.action.color">
              {{ $t(`roll.outcomes.${rollData.result}`) }}
              <span v-if="rollData.challenge.match">{{ $t('roll.outcomes.withMatch') }}</span>:
            </div>
            <span :class="rollData.action.color"> {{ rollData.action.score }}</span>
            <span> {{ $t('roll.outcomes.vs') }} </span>
            <span :class="rollData.challenge.die1.color"> {{ rollData.challenge.die1.roll }}</span>
            <span>|</span>
            <span :class="rollData.challenge.die2.color">{{ rollData.challenge.die2.roll }}</span>
            <q-btn
              v-if="canPersist"
              size="sm"
              outline
              dense
              no-caps
              color="warning"
              :label="$t('tracks.retroactive.persistBtn')"
              @click="persist"
            >
              <q-tooltip>{{ $t('tracks.retroactive.persistTip') }}</q-tooltip>
            </q-btn>
            <q-btn icon="mdi-close-circle" flat dense :size="btnSize" @click="rollData.result = ''">
              <q-tooltip>{{ $t('challenges.clearRollResult') }}</q-tooltip>
            </q-btn>
          </div>
        </div>

        <div class="row justify-evenly items-center q-gutter-xs" style="flex-wrap: wrap">
          <template v-if="isRetroactiveCounter">
            <div class="row items-center no-wrap q-gutter-xs">
              <q-btn
                icon="remove"
                dense
                flat
                :size="btnSize"
                :disable="retroResolution.milestones <= 0"
                @click="decMilestone"
              >
                <q-tooltip>{{ $t('tracks.retroactive.decMilestoneTip') }}</q-tooltip>
              </q-btn>
              <q-badge
                color="primary"
                class="q-px-sm q-py-xs text-subtitle2"
                :label="$t('tracks.retroactive.milestonesBadge', { count: retroResolution.milestones })"
              />
              <q-btn
                :label="$t('tracks.retroactive.addMilestone')"
                dense
                flat
                no-caps
                color="primary"
                :size="btnSize"
                @click="incMilestone"
              >
                <q-tooltip>{{ $t('tracks.retroactive.incMilestoneTip') }}</q-tooltip>
              </q-btn>
            </div>
            <div class="row items-center no-wrap">
              <q-icon
                v-for="(value, index) in data.boxes"
                :key="index"
                :name="boxIcon(value)"
                :size="btnSize"
                class="q-pa-xs"
              />
            </div>
          </template>
          <template v-else>
            <q-btn :label="$t('challenges.mark')" dense :size="btnSize" flat @click="mark" />
            <q-btn
              v-for="(value, index) in data.boxes"
              :key="index"
              flat
              dense
              :size="btnSize"
              :icon="boxIcon(value)"
              @click="boxIncrement(index)"
            />
          </template>
          <q-btn icon="mdi-dice-6" flat dense :size="btnSize" @click="conclude">
            <q-tooltip>{{ $t('challenges.makeProgressRoll') }}</q-tooltip>
          </q-btn>
        </div>

        <div class="row justify-center items-center q-gutter-xs q-mt-xs" style="flex-wrap: wrap" v-if="showDifficulty">
          <template v-if="isRetroactiveCounter">
            <div class="row items-center q-gutter-xs q-mr-xs">
              <q-badge outline color="primary" :label="difficultyLabel" />
              <span v-if="retroResolution.milestones > 0" class="text-caption">
                {{
                  $t('tracks.retroactive.rewardHint', {
                    ticks: retroResolution.legacyTicks,
                    xp: retroResolution.legacyXp,
                  })
                }}
              </span>
              <span v-if="nextRankLabel" class="text-caption text-grey-5">· {{ nextRankLabel }}</span>
            </div>
          </template>
          <template v-else-if="isRetroactiveLocked">
            <div class="row items-center q-gutter-xs q-mr-xs">
              <q-badge outline color="warning">
                <q-icon name="lock" size="12px" class="q-mr-xs" />
                {{ difficultyLabel }}
              </q-badge>
              <q-btn icon="lock_open" flat dense size="sm" @click="unlockRetroactive">
                <q-tooltip>{{ $t('tracks.retroactive.unlockTip') }}</q-tooltip>
              </q-btn>
            </div>
          </template>
          <q-btn-toggle
            v-else
            dense
            flat
            no-caps
            class="progress-diff-toggle"
            :size="btnSize"
            v-model="data.difficulty"
            :options="diffOpts"
            @update:modelValue="onManualDifficultyChange"
          />
          <q-btn :icon="clockIcon" flat dense :size="btnSize" @click="showClocks = !showClocks">{{
            clockIndices.length
          }}</q-btn>
          <q-btn :icon="notesIcon" flat dense :size="btnSize" @click="showNotes = !showNotes" />
        </div>

        <div v-if="showNotes" class="q-mt-sm">
          <i-input v-model="data.notes" autogrow :label="$t('common.notes')" />
        </div>

        <div v-if="showClocks">
          <clocks v-model="data.clocks" />
        </div>

        <div v-if="allowSubtracks" class="q-mt-md q-pt-sm subtracks-section">
          <div class="row items-center justify-between q-mb-xs">
            <div class="text-subtitle2 sf-header text-grey-4">
              {{ $t('challenges.subtracks') }} ({{ subtracksCount }})
            </div>
            <q-btn
              flat
              dense
              no-caps
              size="sm"
              icon="add_circle"
              color="primary"
              :label="$t('challenges.addSubtrack')"
              @click="addSubtrack"
            />
          </div>
          <div v-if="data.subtracks && data.subtracks.length > 0" class="q-gutter-y-sm">
            <progress-track
              v-for="(sub, sIndex) in data.subtracks"
              :key="sub.id || sIndex"
              v-model="data.subtracks[sIndex]"
              collapsible
              :allow-subtracks="false"
              :retroactive="retroactive"
              :initial-open="Boolean(sub.id && expandedSubtrackIds.has(sub.id))"
              @update:modelValue="updateValue"
            >
              <template v-slot:action v-if="config.data.edit">
                <q-btn class="col-shrink" icon="delete" flat dense @click="removeSubtrack(sIndex)" />
              </template>
            </progress-track>
          </div>
        </div>
      </q-card-section>
    </q-slide-transition>
  </q-card>

  <div v-else class="q-pa-sm card-bg rounded-borders">
    <div class="row q-gutter-sm" v-if="showName">
      <i-input
        class="col-grow"
        input-class="text-h6 text-weight-bold text-center"
        v-model="data.name"
        @update:modelValue="updateValue"
        autogrow
      />
      <slot name="action" class="col-shrink" />
    </div>

    <div v-if="rollData.result" class="col-12 text-h6">
      <div class="row text-center items-center justify-evenly q-gutter-xs">
        <div :class="rollData.action.color">
          {{ $t(`roll.outcomes.${rollData.result}`) }}
          <span v-if="rollData.challenge.match">{{ $t('roll.outcomes.withMatch') }}</span>:
        </div>
        <span :class="rollData.action.color"> {{ rollData.action.score }}</span>
        <span> {{ $t('roll.outcomes.vs') }} </span> <span :class="rollData.challenge.die1.color"> {{ rollData.challenge.die1.roll }}</span>
        <span>|</span>
        <span :class="rollData.challenge.die2.color">{{ rollData.challenge.die2.roll }}</span>
        <q-btn
          v-if="canPersist"
          size="sm"
          outline
          dense
          no-caps
          color="warning"
          :label="$t('tracks.retroactive.persistBtn')"
          @click="persist"
        >
          <q-tooltip>{{ $t('tracks.retroactive.persistTip') }}</q-tooltip>
        </q-btn>
        <q-btn icon="mdi-close-circle" flat dense :size="btnSize" @click="rollData.result = ''">
          <q-tooltip>{{ $t('challenges.clearRollResult') }}</q-tooltip>
        </q-btn>
      </div>
    </div>

    <div class="row justify-evenly items-center q-gutter-xs" style="flex-wrap: wrap">
      <template v-if="isRetroactiveCounter">
        <div class="row items-center no-wrap q-gutter-xs">
          <q-btn
            icon="remove"
            dense
            flat
            :size="btnSize"
            :disable="retroResolution.milestones <= 0"
            @click="decMilestone"
          >
            <q-tooltip>{{ $t('tracks.retroactive.decMilestoneTip') }}</q-tooltip>
          </q-btn>
          <q-badge
            color="primary"
            class="q-px-sm q-py-xs text-subtitle2"
            :label="$t('tracks.retroactive.milestonesBadge', { count: retroResolution.milestones })"
          />
          <q-btn
            :label="$t('tracks.retroactive.addMilestone')"
            dense
            flat
            no-caps
            color="primary"
            :size="btnSize"
            @click="incMilestone"
          >
            <q-tooltip>{{ $t('tracks.retroactive.incMilestoneTip') }}</q-tooltip>
          </q-btn>
        </div>
        <div class="row items-center no-wrap">
          <q-icon
            v-for="(value, index) in data.boxes"
            :key="index"
            :name="boxIcon(value)"
            :size="btnSize"
            class="q-pa-xs"
          />
        </div>
      </template>
      <template v-else>
        <q-btn :label="$t('challenges.mark')" dense :size="btnSize" flat @click="mark" />
        <q-btn
          v-for="(value, index) in data.boxes"
          :key="index"
          flat
          dense
          :size="btnSize"
          :icon="boxIcon(value)"
          @click="boxIncrement(index)"
        />
      </template>
      <q-btn icon="mdi-dice-6" flat dense :size="btnSize" @click="conclude">
        <q-tooltip>{{ $t('challenges.makeProgressRoll') }}</q-tooltip>
      </q-btn>
    </div>

    <div class="row justify-center items-center q-gutter-xs q-mt-xs" style="flex-wrap: wrap" v-if="showDifficulty">
      <template v-if="isRetroactiveCounter">
        <div class="row items-center q-gutter-xs q-mr-xs">
          <q-badge outline color="primary" :label="difficultyLabel" />
          <span v-if="retroResolution.milestones > 0" class="text-caption">
            {{
              $t('tracks.retroactive.rewardHint', {
                ticks: retroResolution.legacyTicks,
                xp: retroResolution.legacyXp,
              })
            }}
          </span>
          <span v-if="nextRankLabel" class="text-caption text-grey-5">· {{ nextRankLabel }}</span>
        </div>
      </template>
      <template v-else-if="isRetroactiveLocked">
        <div class="row items-center q-gutter-xs q-mr-xs">
          <q-badge outline color="warning">
            <q-icon name="lock" size="12px" class="q-mr-xs" />
            {{ difficultyLabel }}
          </q-badge>
          <q-btn icon="lock_open" flat dense size="sm" @click="unlockRetroactive">
            <q-tooltip>{{ $t('tracks.retroactive.unlockTip') }}</q-tooltip>
          </q-btn>
        </div>
      </template>
      <q-btn-toggle
        v-else
        dense
        flat
        no-caps
        class="progress-diff-toggle"
        :size="btnSize"
        v-model="data.difficulty"
        :options="diffOpts"
        @update:modelValue="onManualDifficultyChange"
      />
      <q-btn :icon="clockIcon" flat dense :size="btnSize" @click="showClocks = !showClocks">{{
        clockIndices.length
      }}</q-btn>
      <q-btn :icon="notesIcon" flat dense :size="btnSize" @click="showNotes = !showNotes" />
    </div>

    <div v-if="showNotes" class="q-mt-sm">
      <i-input v-model="data.notes" autogrow :label="$t('common.notes')" />
    </div>

    <div v-if="showClocks">
      <clocks v-model="data.clocks" />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, watch, computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { IProgressTrack } from 'src/components/models';

import { useQuasar } from 'quasar';
import { useCampaign } from 'src/store/campaign';
import { useConfig } from 'src/store/config';

import {
  boxIcon,
  Difficulty,
  inferMilestonesFromTrack,
  NewProgressTrack,
  persistRetroactiveTrack,
  resolveRetroactiveMilestones,
  syncTrackWithRetroactiveMilestones,
} from 'src/lib/tracks';
import { d, moveRoll, NewRollData } from 'src/lib/roll';
import { sleep } from 'src/lib/util';

import IInput from 'src/components/Widgets/IInput.vue';
import Clocks from 'src/components/Tracks/Clocks.vue';

export default defineComponent({
  name: 'ProgressTrack',
  components: { IInput, Clocks },
  props: {
    modelValue: {
      type: Object as PropType<IProgressTrack>,
      required: true,
    },
    showName: {
      type: Boolean,
      default: true,
    },
    showDifficulty: {
      type: Boolean,
      default: true,
    },
    setDifficulty: {
      type: Number,
      default: 0,
    },
    collapsible: {
      type: Boolean,
      default: false,
    },
    initialOpen: {
      type: Boolean,
      default: false,
    },
    allowSubtracks: {
      type: Boolean,
      default: false,
    },
    retroactive: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue'],
  setup(props, ctx) {
    const config = useConfig();
    const expanded = ref(props.initialOpen);
    const data = ref(props.modelValue);
    watch(
      () => props.modelValue,
      (nextVal, prevVal) => {
        data.value = nextVal;
        if (nextVal !== prevVal) {
          ensureRetroactiveSync();
        }
      },
      { deep: true }
    );

    const updateValue = () => ctx.emit('update:modelValue', data.value);

    const onManualDifficultyChange = () => {
      if (!props.retroactive) {
        delete data.value.milestones;
      }
      updateValue();
    };

    const ensureRetroactiveSync = () => {
      if (props.retroactive && !data.value.retroactiveLocked) {
        syncTrackWithRetroactiveMilestones(data.value);
      }
    };

    ensureRetroactiveSync();

    watch(
      () => props.retroactive,
      (isRetro) => {
        if (isRetro && !data.value.retroactiveLocked) {
          syncTrackWithRetroactiveMilestones(data.value);
          updateValue();
        }
      }
    );

    // Set difficulty externally
    if (props.setDifficulty !== 0 && !props.retroactive) {
      // eslint-disable-next-line vue/no-setup-props-destructure
      data.value.difficulty = props.setDifficulty;
    }

    const boxIncrement = (index: number) => {
      if (!props.retroactive) {
        delete data.value.milestones;
      }
      if (data.value.boxes[index] === 4) {
        data.value.boxes[index] = 0;
      } else {
        data.value.boxes[index]++;
      }
      updateValue();
    };

    const { t } = useI18n();
    const diffOpts = computed(() => [
      { label: t('tracks.difficulty.1'), value: 1 },
      { label: t('tracks.difficulty.2'), value: 2 },
      { label: t('tracks.difficulty.3'), value: 3 },
      { label: t('tracks.difficulty.4'), value: 4 },
      { label: t('tracks.difficulty.5'), value: 5 },
    ]);

    const difficultyLabel = computed(() => {
      const diff = data.value.difficulty || 1;
      return t(`tracks.difficulty.${diff}`);
    });

    const isRetroactiveCounter = computed(() => props.retroactive && !data.value.retroactiveLocked);
    const isRetroactiveLocked = computed(() => props.retroactive && Boolean(data.value.retroactiveLocked));

    const retroResolution = computed(() => {
      return resolveRetroactiveMilestones(inferMilestonesFromTrack(data.value));
    });

    const nextRankLabel = computed(() => {
      const res = retroResolution.value;
      if (!res.nextRankDifficulty || !res.nextRankAtMilestones) return '';
      return t('tracks.retroactive.nextRankHint', {
        rank: t(`tracks.difficulty.${res.nextRankDifficulty}`),
        at: res.nextRankAtMilestones,
      });
    });

    const incMilestone = () => {
      const next = inferMilestonesFromTrack(data.value) + 1;
      const res = syncTrackWithRetroactiveMilestones(data.value, next);
      updateValue();
      const mLabel = t('tracks.retroactive.milestonesBadge', { count: res.milestones });
      campaign.appendToJournal(
        0,
        `<div class="note progress"><b>[Mark Progress: ${data.value.name} :${mLabel} (${difficultyLabel.value} ${res.filledBoxes}/10)]</b>&nbsp;</div>`
      );
    };

    const decMilestone = () => {
      const cur = inferMilestonesFromTrack(data.value);
      if (cur <= 0) return;
      syncTrackWithRetroactiveMilestones(data.value, cur - 1);
      updateValue();
    };

    const mark = () => {
      if (!props.retroactive) {
        delete data.value.milestones;
      }
      let ticks = Difficulty[data.value.difficulty].mark * 4;

      void (async () => {
        for (let i = 0; i < data.value.boxes.length; i++) {
          while (data.value.boxes[i] < 4 && ticks > 0) {
            data.value.boxes[i]++;
            ticks--;
            await sleep(100);
          }
        }
        updateValue();
        campaign.appendToJournal(
          0,
          `<div class="note progress"><b>[Mark Progress: ${data.value.name} :${actionScore.value} boxes]</b>&nbsp;</div>`
        );
      })();
    };

    const $q = useQuasar();
    const btnSize = computed(() => {
      if ($q.screen.lt.sm) {
        return 'sm';
      }
      return 'md';
    });

    const actionScore = computed((): number => {
      let n = 0;
      data.value.boxes.forEach((b) => {
        if (b === 4) {
          n++;
        }
      });
      return n;
    });
    const rollData = ref(NewRollData());
    const canPersist = computed(() => props.retroactive && rollData.value.result === 'Miss');

    const persist = () => {
      if (!canPersist.value) return;
      const res = persistRetroactiveTrack(data.value, rollData.value.action.score, d);
      rollData.value.result = '';
      updateValue();
      const rankLabel = t(`tracks.difficulty.${res.newDifficulty}`);
      const msg = t('tracks.retroactive.persistNotify', {
        d1: res.d1,
        d2: res.d2,
        drop: res.droppedBoxes,
        remaining: res.remainingBoxes,
        rank: rankLabel,
      });
      $q.notify({
        message: msg,
        color: 'warning',
        textColor: 'dark',
        timeout: 4000,
      });
      campaign.appendToJournal(0, `<div class="note progressroll"><b>[${data.value.name} — ${msg}]</b>&nbsp;</div>`);
    };

    const unlockRetroactive = () => {
      data.value.retroactiveLocked = false;
      syncTrackWithRetroactiveMilestones(data.value);
      updateValue();
    };

    const conclude = () => {
      rollData.value = moveRoll(0, 0, 0, actionScore.value);

      campaign.appendToJournal(
        0,
        `<div class="note progressroll"><b>[Progress Roll: ${data.value.name} :${rollData.value.result} = ${rollData.value.action.score} vs ${rollData.value.challenge.die1.roll} | ${rollData.value.challenge.die2.roll}]</b>&nbsp;</div>`
      );
    };

    const campaign = useCampaign();
    const showClocks = ref(false);
    const clockIcon = computed(() => (showClocks.value ? 'mdi-clock-time-two' : 'mdi-clock-time-two-outline'));
    const clockIndices = computed(() => {
      const out: number[] = [];
      if (!data.value.clocks) return out;
      data.value.clocks.forEach((id) => {
        campaign.data.character.clocks.forEach((c, i) => {
          if (c.id === id) {
            out.push(i);
          }
        });
      });
      return out;
    });
    const showNotes = ref(false);
    const notesIcon = computed(() => (showNotes.value ? 'mdi-note' : 'mdi-note-outline'));
    if (data.value.notes === undefined) {
      data.value.notes = '';
    }

    const expandedSubtrackIds = ref<Set<string>>(new Set());
    const subtracksCount = computed(() => data.value.subtracks?.length || 0);
    const addSubtrack = () => {
      if (!data.value.subtracks) {
        data.value.subtracks = [];
      }
      const sub = NewProgressTrack();
      if (sub.id) expandedSubtrackIds.value.add(sub.id);
      data.value.subtracks.unshift(sub);
      updateValue();
    };
    const removeSubtrack = (index: number) => {
      if (!data.value.subtracks) return;
      data.value.subtracks.splice(index, 1);
      updateValue();
    };

    return {
      config,
      expanded,
      data,
      boxIncrement,
      boxIcon,
      diffOpts,
      difficultyLabel,
      isRetroactiveCounter,
      isRetroactiveLocked,
      retroResolution,
      nextRankLabel,
      incMilestone,
      decMilestone,
      canPersist,
      persist,
      unlockRetroactive,
      actionScore,
      mark,
      updateValue,
      onManualDifficultyChange,
      btnSize,

      conclude,
      rollData,

      showClocks,
      clockIcon,
      clockIndices,

      showNotes,
      notesIcon,
      campaign,

      expandedSubtrackIds,
      subtracksCount,
      addSubtrack,
      removeSubtrack,
    };
  },
});
</script>

<style lang="scss" scoped>
.subtracks-section {
  border-top: 1px solid var(--wf-border-color);
}
</style>
