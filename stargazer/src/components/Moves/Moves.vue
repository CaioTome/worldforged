<template>
  <div>
    <div class="row q-gutter-xs items-center q-my-sm no-wrap">
      <q-input
        class="col"
        :label="$t('moves.searchPlaceholder')"
        v-model="filter"
        debounce="300"
        outlined
        dense
        clearable
      >
        <template v-slot:prepend>
          <q-icon name="search" />
        </template>
      </q-input>
      <q-btn
        flat
        dense
        round
        :icon="allExpanded ? 'mdi-unfold-less-horizontal' : 'mdi-unfold-more-horizontal'"
        @click="toggleAll"
      >
        <q-tooltip>{{ allExpanded ? $t('moves.collapseAll') : $t('moves.expandAll') }}</q-tooltip>
      </q-btn>
    </div>

    <q-expansion-item
      v-for="cat in filteredCategories"
      :key="cat.id"
      :model-value="isSearching ? true : Boolean(openCategories[cat.id])"
      @update:model-value="(val) => setCategoryOpen(cat.id, val)"
      class="move-category-accordion q-mb-sm rounded-borders overflow-hidden"
      :class="`move-cat--${cat.slug}`"
    >
      <template v-slot:header>
        <q-item-section avatar style="min-width: 34px">
          <q-icon :name="cat.icon" size="20px" color="primary" />
        </q-item-section>
        <q-item-section>
          <q-item-label class="sf-header text-h6">{{ cat.name }}</q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-badge color="secondary" text-color="white" :label="cat.moves.length" />
        </q-item-section>
      </template>

      <div class="q-pa-xs">
        <div v-for="(move, mIndex) in cat.moves" :key="move.$id || mIndex" class="q-mb-xs">
          <move :move="move" :moveType="cat.name" :categoryId="cat.id" />
        </div>
      </div>
    </q-expansion-item>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, ref } from 'vue';

import { IMove } from 'dataforged';
import { currentStarforged } from 'src/lib/dataforged';

import Move from 'src/components/Moves/Move.vue';

const CATEGORY_ICONS: Record<string, string> = {
  session: 'mdi-calendar-clock',
  adventure: 'mdi-run-fast',
  quest: 'mdi-sword-cross',
  connection: 'mdi-handshake',
  exploration: 'mdi-compass',
  combat: 'mdi-shield-sword',
  suffer: 'mdi-heart-broken',
  threshold: 'mdi-skull-outline',
  recover: 'mdi-hospital-box',
  legacy: 'mdi-star-circle',
  fate: 'mdi-dice-multiple',
  scene: 'mdi-timer-sand',
};

const getSlug = (catId: string): string => {
  return catId.split('/').pop()?.split('_')[0].toLowerCase() || '';
};

export default defineComponent({
  name: 'Moves',
  components: { Move },
  setup() {
    const filter = ref('');
    const openCategories = ref<Record<string, boolean>>({});

    const isSearching = computed(() => Boolean((filter.value || '').trim()));

    const show = (category: string, move: IMove): boolean => {
      const q = (filter.value || '').trim().toLowerCase();
      if (!q) return true;
      if (category.toLowerCase().includes(q)) return true;
      if (move.Name !== undefined && move.Name.toLowerCase().includes(q)) return true;
      if (move.Tags !== undefined && move.Tags.join(', ').toLowerCase().includes(q)) return true;
      if (move.Text !== undefined && move.Text.toLowerCase().includes(q)) return true;
      if (move.Source !== undefined && move.Source.Title.toLowerCase().includes(q)) return true;
      return false;
    };

    const filteredCategories = computed(() => {
      return (currentStarforged.value['Move Categories'] || [])
        .map((category) => {
          const slug = getSlug(category.$id || '');
          const moves = (category.Moves || []).filter((m) => show(category.Name, m));
          return {
            id: category.$id || category.Name,
            name: category.Name,
            slug,
            icon: CATEGORY_ICONS[slug] || 'mdi-file-document-outline',
            moves,
          };
        })
        .filter((cat) => cat.moves.length > 0);
    });

    const setCategoryOpen = (id: string, val: boolean) => {
      if (!isSearching.value) {
        openCategories.value[id] = val;
      }
    };

    const allExpanded = computed(() => {
      const cats = filteredCategories.value;
      return cats.length > 0 && cats.every((c) => Boolean(openCategories.value[c.id]));
    });

    const toggleAll = () => {
      const next = !allExpanded.value;
      const updated: Record<string, boolean> = {};
      for (const c of currentStarforged.value['Move Categories'] || []) {
        updated[c.$id || c.Name] = next;
      }
      openCategories.value = updated;
    };

    return {
      filter,
      isSearching,
      openCategories,
      filteredCategories,
      setCategoryOpen,
      allExpanded,
      toggleAll,
    };
  },
});
</script>

<style lang="sass" scoped>
.move-category-accordion
  background: var(--sf-card-bg)
  border: 1px solid rgba(128, 128, 128, 0.24)
  border-left: 3px solid var(--q-primary)

[data-mode='wasteforged'] .move-category-accordion
  background: var(--pip-bg-surface)
  border: 1px solid var(--pip-border)
  border-left: 3px solid var(--pip-phosphor)
</style>
