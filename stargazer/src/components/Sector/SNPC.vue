<template>
  <div>
    <q-expansion-item
      :icon="`img:${icon.npc()}`"
      header-class="person-header sf-header rounded-borders q-mb-sm"
      :label="`${data.name} ${pronouns}`.trim()"
      :caption="data.role || $t('enums.sectorItem.Person')"
    >
      <div class="q-pa-sm">
        <controls v-if="controls" class="q-mb-sm" @move="$emit('move', $event)" />

        <!-- Row 1: Only Name + Actions -->
        <div class="row q-col-gutter-sm items-center q-mb-sm">
          <div class="col">
            <name-input kind="character" :label="$t('common.name')" v-model="data.name" />
          </div>
          <div class="col-auto row items-center no-wrap q-gutter-xs">
            <q-btn flat dense icon="mdi-account-heart" color="primary" @click="sendToRelationships">
              <q-tooltip>{{ $t('relationships.sendFromSector') }}</q-tooltip>
            </q-btn>
            <q-btn flat dense icon="mdi-dice-6" color="primary" @click="rerollCard">
              <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
            </q-btn>
            <q-btn v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
          </div>
        </div>

        <!-- Row 2: Pronouns & Role -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-4">
            <i-input :label="$t('character.pronouns')" v-model="data.pronouns" />
          </div>
          <div class="col-12 col-sm-8">
            <oracle-field-input
              :label="$t('oracles.fields.role')"
              v-model="data.role"
              oracle-id="Starforged/Oracles/Characters/Role"
              autogrow
            />
          </div>
        </div>

        <!-- Row 3: Callsign & Connection/Bond flags -->
        <div class="row q-col-gutter-sm items-center q-mb-sm">
          <div class="col-12 col-sm-6">
            <name-input kind="callsign" :label="$t('character.callsign')" v-model="data.callsign" />
          </div>
          <div class="col-12 col-sm-6 row items-center q-gutter-md">
            <q-checkbox dense :label="$t('sector.connection')" v-model="data.connection" />
            <q-checkbox v-if="data.connection" dense :label="$t('sector.bond')" v-model="data.bond" />
          </div>
        </div>

        <!-- Row 4: Disposition & Goal -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.disposition')"
              v-model="data.disposition"
              oracle-id="Starforged/Oracles/Characters/Disposition"
              autogrow
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.goal')"
              v-model="data.goal"
              oracle-id="Starforged/Oracles/Characters/Goal"
              autogrow
            />
          </div>
        </div>

        <!-- Row 5: First Look & Revealed Aspect -->
        <div class="row q-col-gutter-sm q-mb-sm">
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.firstLook')"
              v-model="data.firstLook"
              oracle-id="Starforged/Oracles/Characters/First_Look"
              autogrow
            />
          </div>
          <div class="col-12 col-sm-6">
            <oracle-field-input
              :label="$t('oracles.fields.revealedAspect')"
              v-model="data.aspect"
              oracle-id="Starforged/Oracles/Characters/Revealed_Aspect"
              autogrow
            />
          </div>
        </div>

        <i-input class="q-mb-sm" :label="$t('common.notes')" v-model="data.notes" autogrow />

        <q-expansion-item class="q-mb-sm" header-class="sf-header" :label="$t('sector.challengeTracks')" ref="challenge_tracks">
          <progress-track
            class="q-mb-sm"
            :retroactive="Boolean(config.data.retroactiveMilestones)"
            v-model="data.track"
          />
        </q-expansion-item>
      </div>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, watch, computed, onMounted } from 'vue';
import { QExpansionItem, useQuasar } from 'quasar';
import { v4 as uuid } from 'uuid';

import { INPC } from '../models';

import { useConfig } from 'src/store/config';
import { useCampaign } from 'src/store/campaign';

import { icon } from 'src/lib/icons';
import { deepCopy } from 'src/lib/util';
import { translateKey } from 'src/i18n';
import { generateNPC } from 'src/lib/generators';

import ProgressTrack from '../Tracks/ProgressTrack.vue';
import Controls from './Controls.vue';
import IInput from '../Widgets/IInput.vue';
import NameInput from '../Widgets/NameInput.vue';
import OracleFieldInput from '../Widgets/OracleFieldInput.vue';

export default defineComponent({
  components: { IInput, NameInput, OracleFieldInput, ProgressTrack, Controls },
  name: 'SNPC',
  props: {
    modelValue: {
      type: Object as PropType<INPC>,
      required: true,
    },
    controls: {
      type: Boolean,
    },
    sectorId: {
      type: Number,
      default: -1,
    },
    cellId: {
      type: String,
      default: '',
    },
    npcIndex: {
      type: Number,
      default: -1,
    },
  },
  emits: ['update:modelValue', 'delete', 'move'],
  setup(props, { emit }) {
    const $q = useQuasar();
    const campaign = useCampaign();
    const challenge_tracks = ref<QExpansionItem>();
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
    watch(
      () => data.value.connection,
      () => updateChallengeTracksVisibility()
    );

    const pronouns = computed((): string => {
      return data.value.pronouns ? '(' + data.value.pronouns + ')' : '';
    });

    const updateChallengeTracksVisibility = () => {
      if (challenge_tracks.value !== undefined) {
        const nameOfTrackNotEmpty = data.value.track.name.trim() != '';
        const anyBoxesFilled = data.value.track.boxes.filter((x) => x > 0).length > 0;

        if (data.value.connection || anyBoxesFilled || nameOfTrackNotEmpty) {
          challenge_tracks.value.show();
        }
      }
    };

    onMounted(() => {
      updateChallengeTracksVisibility();
    });

    const config = useConfig();

    const rerollCard = () => {
      const next = generateNPC();
      data.value.name = next.name;
      data.value.callsign = next.callsign;
      data.value.firstLook = next.firstLook;
      data.value.disposition = next.disposition;
      data.value.role = next.role;
      data.value.goal = next.goal;
      data.value.aspect = next.aspect;
    };

    const sendToRelationships = () => {
      if (!campaign.data.relationships) {
        campaign.data.relationships = [];
      }
      const normalizedName = data.value.name.trim().toLowerCase();
      const duplicate = campaign.data.relationships.some(
        (r) =>
          (props.sectorId >= 0 &&
            props.cellId &&
            r.sourceNpcRef?.sector === props.sectorId &&
            r.sourceNpcRef?.cell === props.cellId &&
            r.sourceNpcRef?.npcIndex === props.npcIndex) ||
          (normalizedName !== '' && r.name.trim().toLowerCase() === normalizedName)
      );
      if (duplicate) {
        $q.notify({
          message: translateKey('relationships.alreadyImported'),
          color: 'warning',
          timeout: 1500,
        });
        return;
      }

      const sec = props.sectorId >= 0 ? campaign.data.sectors[props.sectorId] : undefined;
      const cell = sec && props.cellId ? sec.cells?.[props.cellId] : undefined;
      const locationLabel = sec
        ? cell && cell.name && cell.name !== cell.id
          ? `${sec.name} / ${cell.name}`
          : sec.name
        : '';

      const track = deepCopy(data.value.track);
      track.name = data.value.name;
      const noteParts = [data.value.disposition, data.value.goal, data.value.notes].filter((s) => s && s.trim());

      campaign.data.relationships.unshift({
        id: uuid(),
        name: data.value.name,
        location: locationLabel,
        role: data.value.role,
        role2: '',
        bond: Boolean(data.value.bond),
        specialist: false,
        track,
        notes: noteParts.join(' — '),
        sourceNpcRef:
          props.sectorId >= 0 && props.cellId
            ? { sector: props.sectorId, cell: props.cellId, npcIndex: props.npcIndex }
            : undefined,
      });

      $q.notify({
        message: translateKey('relationships.importedNotify', {
          name: data.value.name || translateKey('relationships.unnamed'),
        }),
        color: 'positive',
        timeout: 1500,
      });
    };

    if (data.value.connection === undefined) {
      data.value.connection = true;
    }

    return {
      data,
      config,
      icon,
      pronouns,
      challenge_tracks,
      rerollCard,
      sendToRelationships,
    };
  },
});
</script>

<style lang="sass">
.person-header
  background-color: $person
  text-shadow: none
</style>
