<template>
  <div>
    <!-- Move controls toggle -->
    <div class="row full-width q-gutter-xs items-center justify-end q-mb-xs">
      <q-toggle icon="mdi-cog" v-model="showControls" :label="$t('sector.moveControls')" />
    </div>

    <!-- Individual Item Add / Generate -->
    <div class="row full-width q-gutter-xs justify-between items-center q-mb-sm">
      <q-select
        class="col-grow"
        :label="$t('common.add')"
        v-model="addSelect"
        :options="addOpts"
        map-options
        emit-value
        dense
        outlined
      />
      <q-btn
        class="col-shrink"
        icon="mdi-dice-6"
        color="primary"
        flat
        dense
        :disable="!addSelect"
        @click="addGenerated"
      >
        <q-tooltip>{{ $t('sector.generateViaOracle') }}</q-tooltip>
      </q-btn>
      <q-btn
        class="col-shrink"
        icon="add"
        flat
        dense
        :disable="!addSelect"
        @click="addBlank"
      >
        <q-tooltip>{{ $t('sector.addBlank') }}</q-tooltip>
      </q-btn>
    </div>

    <div v-if="show(ESectorOpts.Stars)">
      <s-star
        class="q-mt-sm"
        v-for="(item, i) in cell.stars"
        :key="i"
        v-model="cell.stars[i]"
        @delete="campaign.removeObject(ESectorOpts.Stars, sectorID, cellID, i)"
        :controls="showControls"
        @move="campaign.moveStar(i, { sector: sectorID, cell: cellID }, $event)"
      />
    </div>

    <div v-if="show(ESectorOpts.Planets)">
      <s-planet
        class="q-mt-sm"
        v-for="(item, i) in cell.planets"
        :key="i"
        v-model="cell.planets[i]"
        :region="sectorRegion"
        @delete="campaign.removeObject(ESectorOpts.Planets, sectorID, cellID, i)"
        :controls="showControls"
        @move="campaign.movePlanet(i, { sector: sectorID, cell: cellID }, $event)"
      />
    </div>

    <div v-if="show(ESectorOpts.Settlements)">
      <s-settlement
        class="q-mt-sm"
        v-for="(item, i) in cell.settlements"
        :key="i"
        v-model="cell.settlements[i]"
        :region="sectorRegion"
        @delete="campaign.removeObject(ESectorOpts.Settlements, sectorID, cellID, i)"
        :controls="showControls"
        @move="campaign.moveSettlement(i, { sector: sectorID, cell: cellID }, $event)"
      />
    </div>

    <div v-if="show(ESectorOpts.Ships)">
      <s-starship
        class="q-mt-sm"
        v-for="(item, i) in cell.ships"
        :key="i"
        v-model="cell.ships[i]"
        :region="sectorRegion"
        @delete="campaign.removeObject(ESectorOpts.Ships, sectorID, cellID, i)"
        :controls="showControls"
        @move="campaign.moveStarship(i, { sector: sectorID, cell: cellID }, $event)"
      />
    </div>

    <div v-if="show(ESectorOpts.NPCs)">
      <s-NPC
        class="q-mt-sm"
        v-for="(item, i) in cell.npcs"
        :key="i"
        v-model="cell.npcs[i]"
        :sector-id="sectorID"
        :cell-id="cellID"
        :npc-index="i"
        @delete="campaign.removeObject(ESectorOpts.NPCs, sectorID, cellID, i)"
        :controls="showControls"
        @move="campaign.moveNPC(i, { sector: sectorID, cell: cellID }, $event)"
      />
    </div>

    <div v-if="show(ESectorOpts.Creatures)">
      <s-creature
        class="q-mt-sm"
        v-for="(item, i) in cell.creatures"
        :key="i"
        v-model="cell.creatures[i]"
        @delete="campaign.removeObject(ESectorOpts.Creatures, sectorID, cellID, i)"
        :controls="showControls"
        @move="campaign.moveCreature(i, { sector: sectorID, cell: cellID }, $event)"
      />
    </div>

    <div v-if="show(ESectorOpts.Derelicts)">
      <s-derelict
        class="q-mt-sm"
        v-for="(item, i) in cell.derelicts"
        :key="i"
        v-model="cell.derelicts[i]"
        @delete="campaign.removeObject(ESectorOpts.Derelicts, sectorID, cellID, i)"
        :controls="showControls"
        @move="campaign.moveDerelict(i, { sector: sectorID, cell: cellID }, $event)"
      />
    </div>

    <div v-if="show(ESectorOpts.Vaults)">
      <s-vault
        class="q-mt-sm"
        v-for="(item, i) in cell.vaults"
        :key="i"
        v-model="cell.vaults[i]"
        @delete="campaign.removeObject(ESectorOpts.Vaults, sectorID, cellID, i)"
        :controls="showControls"
        @move="campaign.moveVault(i, { sector: sectorID, cell: cellID }, $event)"
      />
    </div>

    <div v-if="show(ESectorOpts.Sightings)">
      <s-sighting
        class="q-mt-sm"
        v-for="(item, i) in cell.sightings"
        :key="i"
        v-model="cell.sightings[i]"
        :region="sectorRegion"
        @delete="campaign.removeObject(ESectorOpts.Sightings, sectorID, cellID, i)"
        :controls="showControls"
        @move="campaign.moveSighting(i, { sector: sectorID, cell: cellID }, $event)"
      />
    </div>

    <!-- Mission Hooks -->
    <div v-if="hooksList.length > 0" class="q-mt-md">
      <div class="text-overline text-primary">{{ $t('sector.missionHooks') }} ({{ hooksList.length }})</div>
      <q-card v-for="(hook, hIdx) in hooksList" :key="hook.id || hIdx" class="card-bg q-mb-sm" flat bordered>
        <q-card-section class="q-pa-sm q-gutter-y-xs">
          <div class="row items-center q-gutter-xs no-wrap">
            <i-input class="col" :label="$t('common.title')" v-model="hook.title" />
            <q-btn flat dense icon="mdi-dice-6" color="primary" @click="rerollHook(hIdx)">
              <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
            </q-btn>
            <q-btn v-if="config.data.edit" flat dense icon="delete" @click="removeHook(hIdx)" />
          </div>
          <i-input :label="$t('common.description')" v-model="hook.description" autogrow />
          <div class="row items-center justify-between">
            <q-badge v-if="hook.convertedToVow" color="positive" text-color="dark" :label="$t('sector.convertedVowBadge')" />
            <q-space />
            <q-btn
              outline
              dense
              size="sm"
              color="primary"
              icon="mdi-sword-cross"
              :label="$t('sector.convertToVow')"
              @click="convertHookToVow(hook)"
            />
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue';
import { v4 as uuid } from 'uuid';
import { useQuasar } from 'quasar';

import { ECellStatus, ERegion, ESectorItem, ESectorOpts, ICellHook } from '../models';

import { useCampaign } from 'src/store/campaign';
import { useConfig } from 'src/store/config';
import { enumOptions, translateKey } from 'src/i18n';
import { NewProgressTrack } from 'src/lib/tracks';

import {
  NewStar,
  NewPlanet,
  NewSettlement,
  NewShip,
  NewNPC,
  NewCreature,
  NewDerelict,
  NewVault,
  NewSighting,
} from 'src/lib/sector';
import {
  generateCreature,
  generateDerelict,
  generateMissionHook,
  generateNPC,
  generatePlanet,
  generateSettlement,
  generateSighting,
  generateStar,
  generateStarship,
  generateVault,
} from 'src/lib/generators';

import SPlanet from './SPlanet.vue';
import SSettlement from './SSettlement.vue';
import SStar from './SStar.vue';
import SStarship from './SStarship.vue';
import SNPC from './SNPC.vue';
import SCreature from './SCreature.vue';
import SDerelict from './SDerelict.vue';
import SVault from './SVault.vue';
import SSighting from './SSighting.vue';
import IInput from '../Widgets/IInput.vue';

const HOOK_OPTION = 'Hook';

export default defineComponent({
  components: { SStar, SPlanet, SSettlement, SStarship, SNPC, SCreature, SDerelict, SVault, SSighting, IInput },
  name: 'Cell',
  props: {
    sectorID: {
      type: Number,
      required: true,
    },
    cellID: {
      type: String,
      required: true,
    },
  },
  setup(props) {
    const campaign = useCampaign();
    const config = useConfig();
    const $q = useQuasar();

    const cell = computed(() => campaign.data.sectors[props.sectorID].cells[props.cellID]);
    const sectorRegion = computed(() => {
      const reg = campaign.data.sectors[props.sectorID]?.region;
      return Object.values(ERegion).includes(reg as ERegion) ? (reg as ERegion) : ERegion.Terminus;
    });
    const hooksList = computed((): ICellHook[] => cell.value.hooks || []);

    const ensureLocationStatus = () => {
      if (cell.value.stat === ECellStatus.Empty || cell.value.stat === ECellStatus.Passage) {
        cell.value.stat = ECellStatus.Location;
      }
    };

    const ensureHooksArray = (): ICellHook[] => {
      if (!cell.value.hooks) {
        cell.value.hooks = [];
      }
      return cell.value.hooks;
    };

    const addSelect = ref('');
    const addOpts = computed(() => [
      { label: translateKey('common.select'), value: '' },
      ...enumOptions(Object.values(ESectorItem), 'enums.sectorItem'),
      { label: translateKey('sector.missionHook'), value: HOOK_OPTION },
    ]);

    const ensureList = <T,>(key: ESectorOpts): T[] => {
      if (!Array.isArray(cell.value[key])) {
        (cell.value as unknown as Record<string, unknown[]>)[key] = [];
      }
      return cell.value[key] as unknown as T[];
    };

    const addBlank = () => {
      switch (addSelect.value) {
        case ESectorItem.Star:
          ensureList(ESectorOpts.Stars).unshift(NewStar());
          break;
        case ESectorItem.Planet:
          ensureList(ESectorOpts.Planets).unshift(NewPlanet());
          break;
        case ESectorItem.Settlement:
          ensureList(ESectorOpts.Settlements).unshift(NewSettlement());
          break;
        case ESectorItem.Ship:
          ensureList(ESectorOpts.Ships).unshift(NewShip());
          break;
        case ESectorItem.Person:
          ensureList(ESectorOpts.NPCs).unshift(NewNPC());
          break;
        case ESectorItem.Creature:
          ensureList(ESectorOpts.Creatures).unshift(NewCreature());
          break;
        case ESectorItem.Derelict:
          ensureList(ESectorOpts.Derelicts).unshift(NewDerelict());
          break;
        case ESectorItem.Vault:
          ensureList(ESectorOpts.Vaults).unshift(NewVault());
          break;
        case ESectorItem.Sighting:
          ensureList(ESectorOpts.Sightings).unshift(NewSighting());
          break;
        case HOOK_OPTION:
          ensureHooksArray().unshift({
            id: uuid(),
            title: translateKey('sector.missionHook'),
            description: '',
            convertedToVow: false,
          });
          break;
        default:
          break;
      }
    };

    const addGenerated = () => {
      const reg = sectorRegion.value;
      ensureLocationStatus();
      switch (addSelect.value) {
        case ESectorItem.Star:
          ensureList(ESectorOpts.Stars).unshift(generateStar());
          break;
        case ESectorItem.Planet:
          ensureList(ESectorOpts.Planets).unshift(generatePlanet(reg));
          break;
        case ESectorItem.Settlement:
          ensureList(ESectorOpts.Settlements).unshift(generateSettlement(reg));
          break;
        case ESectorItem.Ship:
          ensureList(ESectorOpts.Ships).unshift(generateStarship(reg));
          break;
        case ESectorItem.Person:
          ensureList(ESectorOpts.NPCs).unshift(generateNPC());
          break;
        case ESectorItem.Creature:
          ensureList(ESectorOpts.Creatures).unshift(generateCreature());
          break;
        case ESectorItem.Derelict:
          ensureList(ESectorOpts.Derelicts).unshift(generateDerelict());
          break;
        case ESectorItem.Vault:
          ensureList(ESectorOpts.Vaults).unshift(generateVault());
          break;
        case ESectorItem.Sighting:
          ensureList(ESectorOpts.Sightings).unshift(generateSighting(reg));
          break;
        case HOOK_OPTION:
          ensureHooksArray().unshift(generateMissionHook(reg));
          break;
        default:
          break;
      }
    };

    const rerollHook = (index: number) => {
      const next = generateMissionHook(sectorRegion.value);
      const target = ensureHooksArray()[index];
      if (target) {
        target.title = next.title;
        target.description = next.description;
      }
    };

    const removeHook = (index: number) => {
      ensureHooksArray().splice(index, 1);
    };

    const convertHookToVow = (hook: ICellHook) => {
      const vow = NewProgressTrack();
      vow.name = hook.title || translateKey('sector.missionHook');
      vow.notes = hook.description || '';
      campaign.data.character.vows.unshift(vow);
      hook.convertedToVow = true;
      $q.notify({
        message: translateKey('sector.vowCreated', { name: vow.name }),
        color: 'positive',
        timeout: 1800,
      });
    };

    const show = (type: ESectorOpts): boolean => {
      const list = cell.value[type];
      return Array.isArray(list) && list.length > 0;
    };

    const showControls = ref(false);
    return {
      config,
      campaign,
      cell,
      sectorRegion,
      hooksList,

      ESectorItem,
      ESectorOpts,
      addSelect,
      addOpts,
      addBlank,
      addGenerated,
      rerollHook,
      removeHook,
      convertHookToVow,
      show,
      showControls,
    };
  },
});
</script>
