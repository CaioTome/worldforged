<template>
  <q-expansion-item
    class="shadow-1 overflow-hidden"
    :label="move.Name"
    :caption="caption"
    :header-class="cardStyle"
    style="border-radius: 4px"
  >
    <q-card class="card-bg">
      <q-card-section class="move-body" v-html="mdToHtml(move.Text)" />
      <q-card-section v-if="move.Oracles" class="q-gutter-md">
        <q-btn
          v-for="(oracleID, index) in move.Oracles"
          :key="index"
          :label="$t('moves.rollOracle', { name: oracle.name(oracleID) })"
          @click="click(oracleID)"
          outline
        />
        <q-btn :label="$t('common.clearResults')" outline @click="results = []" />
        <q-btn icon="save" outline @click="save" />
        <div>
          <span v-for="(res, index) in results" :key="index" class="q-pr-md" v-html="res"></span>
        </div>
      </q-card-section>
    </q-card>
  </q-expansion-item>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { IMove } from 'dataforged';

import { useCampaign } from 'src/store/campaign';

import { mdToHtml } from 'src/lib/util';

import * as oracle from 'src/lib/oracles';

export default defineComponent({
  name: 'Move',
  props: {
    move: {
      type: Object as PropType<IMove>,
      required: true,
    },
    moveType: {
      type: String,
      required: true,
    },
    categoryId: {
      type: String,
      default: '',
    },
  },
  setup(props) {
    const { t } = useI18n();
    const results = ref([] as string[]);

    const click = (o: string) => {
      if (props.move.Oracles !== undefined) {
        try {
          results.value.push(oracle.roll(o));
        } catch (err) {
          alert(t('moves.dataNotFound'));
        }
      }
    };

    const cardStyle = computed((): string => {
      const catSource = props.categoryId || props.move.Category || '';
      const segment = catSource.split('/').pop()?.split('_')[0].toLowerCase() || '';
      return 'text-h6 move-header ' + segment;
    });

    const caption = computed((): string => {
      return `${props.move.Source.Title} (${t('moves.pageAbbr')} ${
        props.move.Source.Page ? props.move.Source.Page : '?'
      })`;
    });

    const save = () => {
      const campaign = useCampaign();
      results.value.forEach((v) => {
        campaign.appendToJournal(0, `<div class="note moveoracleroll"><b>[${props.move.Name}: ${v}]</b>&nbsp;</div>`);
      });
    };

    return {
      click,
      results,
      save,
      mdToHtml,
      oracle,
      cardStyle,
      caption,
    };
  },
});
</script>

<style lang="sass" scoped>
.move-body
  :deep(ul)
    margin: 0em
    padding: 1.5em

  :deep(ul li)
    margin: 0
    padding: 0

:deep(.move-header)
  text-shadow: 1px 1px 1px #4C566A

:deep(.session)
  background-color: $session

:deep(.legacy)
  background-color: $legacy

:deep(.adventure)
  background-color: $adventure

:deep(.combat)
  background-color: $combat

:deep(.fate)
  background-color: $fate

:deep(.quest)
  background-color: $quest

:deep(.connection)
  background-color: $connection

:deep(.suffer)
  background-color: $suffer

:deep(.exploration)
  background-color: $exploration

:deep(.threshold)
  background-color: $threshold

:deep(.recover)
  background-color: $recover

:deep(.scene)
  background-color: $scene
</style>
