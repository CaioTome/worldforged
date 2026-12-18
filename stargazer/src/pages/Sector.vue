<template>
  <starforged-sector-view v-if="mapType === 'starforged-hex'" />
  <image-atlas-map v-else-if="mapType === 'image-atlas'" />
  <wasteforged-sector-view v-else />
</template>

<script lang="ts">
import { computed, defineAsyncComponent, defineComponent } from 'vue';
import { getModeDefinition } from 'src/modes';
import { useCampaign } from 'src/store/campaign';

const StarforgedSectorView = defineAsyncComponent(
  () => import('src/components/Sector/StarforgedSectorView.vue')
);
const ImageAtlasMap = defineAsyncComponent(
  () => import('src/components/Sector/ImageAtlasMap.vue')
);
const WasteforgedSectorView = defineAsyncComponent(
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
