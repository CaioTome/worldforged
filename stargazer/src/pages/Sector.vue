<template>
  <starforged-sector-view v-if="mapType === 'starforged-hex'" />
  <image-atlas-map v-else-if="mapType === 'image-atlas'" />
  <wasteforged-sector-view v-else />
</template>

<script lang="ts">
import { computed, defineAsyncComponent, defineComponent } from 'vue';
import { getModeDefinition } from 'src/modes';
import { useCampaign } from 'src/store/campaign';
import ImageAtlasMap from 'src/components/Sector/ImageAtlasMap.vue';

const CHUNK_RELOAD_KEY = 'worldforged:chunk-reload';

const withChunkRecovery = (loader: () => Promise<typeof import('*.vue')>) =>
  defineAsyncComponent({
    loader,
    onError(error, _retry, fail) {
      const msg = String(error?.message || error || '');
      const isChunkError =
        error?.name === 'ChunkLoadError' ||
        /Loading chunk|Failed to fetch dynamically imported module/i.test(msg);
      if (isChunkError && typeof window !== 'undefined' && !sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
        sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
        window.location.reload();
        return;
      }
      fail();
    },
  });

const StarforgedSectorView = withChunkRecovery(
  () => import('src/components/Sector/StarforgedSectorView.vue')
);
const WasteforgedSectorView = withChunkRecovery(
  () => import('src/components/Sector/WasteforgedSectorView.vue')
);

export default defineComponent({
  name: 'SectorPage',
  components: {
    StarforgedSectorView,
    ImageAtlasMap,
    WasteforgedSectorView,
  },
  setup() {
    const campaign = useCampaign();
    const mapType = computed(() => getModeDefinition(campaign.data.mode).mapType);
    return { mapType };
  },
});
</script>
