<template>
  <q-page padding class="atlas-page">
    <!-- Top Controls Bar -->
    <div class="row q-col-gutter-sm items-center q-mb-sm">
      <div class="col-12 col-sm-4">
        <q-select
          v-model="activeMapId"
          :options="mapOptions"
          map-options
          emit-value
          outlined
          dense
          :label="$t('atlas.selectMap')"
          data-testid="atlas-map-select"
        />
      </div>

      <div class="col-auto row items-center q-gutter-xs">
        <q-btn
          outline
          dense
          color="primary"
          icon="add_photo_alternate"
          :label="$t('atlas.addMap')"
          data-testid="atlas-add-map-btn"
          @click="openAddMapDialog"
        />

        <q-btn
          v-if="config.data.edit && atlasMaps.length > 1"
          flat
          dense
          color="negative"
          icon="delete"
          @click="deleteActiveMap"
        >
          <q-tooltip>{{ $t('atlas.deleteMap') }}</q-tooltip>
        </q-btn>
      </div>

      <q-space />

      <div class="col-auto row items-center q-gutter-xs">
        <q-toggle
          v-model="showLabels"
          dense
          :label="$t('atlas.showLabels')"
          class="q-mr-xs"
        />
        <q-btn
          :unelevated="placingPin"
          :outline="!placingPin"
          dense
          color="primary"
          icon="mdi-map-marker-plus"
          :label="$t('atlas.addPin')"
          data-testid="atlas-add-pin-btn"
          @click="placingPin = !placingPin"
        />
      </div>
    </div>

    <q-banner
      v-if="placingPin"
      dense
      rounded
      class="bg-primary text-dark q-mb-sm"
      data-testid="atlas-placing-banner"
    >
      <template v-slot:avatar>
        <q-icon name="mdi-crosshairs-gps" />
      </template>
      {{ $t('atlas.placePinHint') }}
      <template v-slot:action>
        <q-btn flat dense :label="$t('common.close')" @click="placingPin = false" />
      </template>
    </q-banner>

    <!-- Interactive Pan & Zoom Viewport -->
    <div
      ref="viewportRef"
      class="atlas-viewport rounded-borders q-mb-md"
      :class="{
        'atlas-viewport--placing': placingPin,
        'atlas-viewport--dragging': isDragging,
        'atlas-viewport--zoomed': zoom > 1,
      }"
      data-testid="atlas-viewport"
      @wheel.prevent="onWheel"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointerleave="onPointerUp"
    >
      <!-- Floating Zoom Controls -->
      <div class="atlas-zoom-controls row items-center q-gutter-xs" @pointerdown.stop @click.stop>
        <q-btn round dense flat size="sm" icon="remove" @click="adjustZoom(-0.25)" />
        <q-badge color="secondary" text-color="white" class="q-px-xs">
          {{ Math.round(zoom * 100) }}%
        </q-badge>
        <q-btn round dense flat size="sm" icon="add" @click="adjustZoom(0.25)" />
        <q-btn round dense flat size="sm" icon="center_focus_strong" @click="resetView">
          <q-tooltip>{{ $t('common.reset') }}</q-tooltip>
        </q-btn>
      </div>

      <!-- Transformed Stage -->
      <div
        v-if="activeMap"
        class="atlas-stage"
        :style="{
          transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
          '--atlas-zoom': zoom,
        }"
      >
        <img
          ref="mapImgRef"
          :src="resolvedImageSrc"
          :alt="activeMap.name"
          class="atlas-image"
          draggable="false"
          data-testid="atlas-image"
          @click="onMapClick"
        />

        <!-- Universal Pins Overlay (city-icon sized teardrop marker) -->
        <button
          v-for="pin in filteredPins"
          :key="pin.id"
          type="button"
          class="atlas-pin"
          :class="{ 'atlas-pin--highlighted': highlightedPinId === pin.id }"
          :style="{
            left: `${pin.xPct}%`,
            top: `${pin.yPct}%`,
            '--pin-color': pinColor(pin.category),
          }"
          :title="pin.title || $t('atlas.untitledPin')"
          :data-testid="`atlas-pin-${pin.id}`"
          @click.stop="openPinEditor(pin.id)"
        >
          <span
            class="atlas-pin__marker"
            :style="{
              backgroundColor: pinColor(pin.category),
              WebkitMaskImage: 'url(maps/eberron/pin-marker.png)',
              maskImage: 'url(maps/eberron/pin-marker.png)',
            }"
          />
          <span v-if="showLabels && pin.title" class="atlas-pin__label">{{ pin.title }}</span>
        </button>
      </div>
    </div>

    <!-- Search & Filter Bar -->
    <div class="row q-col-gutter-sm q-mb-sm items-center">
      <div class="col-12 col-sm-6">
        <q-input
          v-model="searchText"
          outlined
          dense
          clearable
          :label="$t('atlas.searchPins')"
        >
          <template v-slot:prepend>
            <q-icon name="search" />
          </template>
        </q-input>
      </div>
      <div class="col-12 col-sm-6">
        <q-select
          v-model="selectedCategories"
          :options="categoryOptions"
          map-options
          emit-value
          multiple
          use-chips
          outlined
          dense
          clearable
          :label="$t('atlas.filterCategory')"
        />
      </div>
    </div>

    <!-- Pin List -->
    <div v-if="filteredPins.length === 0" class="text-center text-grey-5 q-py-md">
      {{ $t('atlas.noPins') }}
    </div>
    <q-list v-else bordered separator class="rounded-borders">
      <q-expansion-item
        v-for="pin in filteredPins"
        :key="`list-${pin.id}`"
        :icon="pinIcon(pin.category)"
        :label="pin.title || $t('atlas.untitledPin')"
        :caption="[$t(`atlas.categories.${pin.category}`), pin.region].filter(Boolean).join(' · ')"
      >
        <div class="q-pa-sm q-gutter-sm">
          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-input v-model="pin.title" outlined dense :label="$t('common.title')" />
            </div>
            <div class="col-12 col-sm-6">
              <q-select
                v-model="pin.category"
                :options="categoryOptions"
                map-options
                emit-value
                outlined
                dense
                :label="$t('atlas.category')"
              />
            </div>
          </div>
          <q-input v-model="pin.notes" outlined dense autogrow :label="$t('common.notes')" />
          <div class="row justify-end q-gutter-xs">
            <q-btn
              flat
              dense
              size="sm"
              color="primary"
              icon="my_location"
              :label="$t('atlas.focusPin')"
              @click="focusPin(pin)"
            />
            <q-btn
              flat
              dense
              size="sm"
              icon="edit"
              :label="$t('atlas.editPin')"
              @click="openPinEditor(pin.id)"
            />
          </div>
        </div>
      </q-expansion-item>
    </q-list>

    <!-- Add Map Dialog -->
    <q-dialog v-model="showAddMapDialog" :maximized="$q.screen.lt.sm">
      <q-card style="width: 520px; max-width: 95vw">
        <q-card-section class="row items-center justify-between bg-secondary text-white">
          <div class="text-h6 sf-header">{{ $t('atlas.addMap') }}</div>
          <q-btn flat dense round icon="close" @click="showAddMapDialog = false" />
        </q-card-section>

        <q-card-section class="q-gutter-md">
          <q-input
            v-model="newMapName"
            outlined
            dense
            :label="$t('atlas.mapName')"
            placeholder="Ex.: Khorvaire, Sharn, Stormreach"
          />

          <q-btn-toggle
            v-model="newMapSource"
            spread
            no-caps
            unelevated
            toggle-color="primary"
            :options="[
              { label: $t('atlas.sourceUpload'), value: 'db' },
              { label: $t('atlas.sourceUrl'), value: 'url' },
              { label: $t('atlas.sourcePreset'), value: 'preset' },
            ]"
          />

          <q-file
            v-if="newMapSource === 'db'"
            v-model="newMapFile"
            outlined
            dense
            accept=".jpg,.jpeg,.png,.webp,.svg"
            :label="$t('common.selectFile')"
          />

          <q-input
            v-else-if="newMapSource === 'url'"
            v-model="newMapUrl"
            outlined
            dense
            :label="$t('atlas.imageUrl')"
            placeholder="https://..."
          />

          <div v-else class="text-caption text-grey-4">
            {{ $t('atlas.presetHint') }}
          </div>
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat :label="$t('common.close')" @click="showAddMapDialog = false" />
          <q-btn
            unelevated
            color="primary"
            :label="$t('common.add')"
            :disable="!canCreateMap"
            @click="createMap"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Pin Editor Dialog -->
    <q-dialog v-model="showPinEditor" :maximized="$q.screen.lt.sm">
      <q-card v-if="editingPin" style="width: 560px; max-width: 95vw">
        <q-card-section class="row items-center justify-between bg-secondary text-white">
          <div class="row items-center q-gutter-xs text-h6 sf-header">
            <q-icon :name="pinIcon(editingPin.category)" />
            <span>{{ editingPin.title || $t('atlas.untitledPin') }}</span>
          </div>
          <q-btn flat dense round icon="close" @click="showPinEditor = false" />
        </q-card-section>

        <q-card-section class="q-gutter-sm">
          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="editingPin.title"
                outlined
                dense
                :label="$t('common.title')"
                data-testid="atlas-pin-title-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-select
                v-model="editingPin.category"
                :options="categoryOptions"
                map-options
                emit-value
                outlined
                dense
                :label="$t('atlas.category')"
              />
            </div>
          </div>

          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="editingPin.region"
                outlined
                dense
                :label="$t('common.region')"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-select
                v-model="editingPin.factionId"
                :options="factionOptions"
                map-options
                emit-value
                outlined
                dense
                clearable
                :label="$t('oracles.categories.faction')"
              />
            </div>
          </div>

          <q-input
            v-model="editingPin.notes"
            outlined
            dense
            autogrow
            :label="$t('common.notes')"
          />

          <div class="text-caption text-grey-5">
            X: {{ editingPin.xPct }}% · Y: {{ editingPin.yPct }}%
          </div>
        </q-card-section>

        <q-card-actions align="between" class="q-pa-md">
          <q-btn
            flat
            color="negative"
            icon="delete"
            :label="$t('common.delete')"
            @click="deletePin(editingPin.id)"
          />
          <div class="row q-gutter-xs">
            <q-btn
              outline
              color="primary"
              icon="mdi-sword-cross"
              :label="$t('atlas.convertToVow')"
              @click="convertPinToVow(editingPin)"
            />
            <q-btn
              unelevated
              color="primary"
              :label="$t('common.close')"
              data-testid="atlas-pin-save-btn"
              @click="showPinEditor = false"
            />
          </div>
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script lang="ts">
import { computed, defineComponent, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useQuasar } from 'quasar';
import { v4 as uuid } from 'uuid';

import { AtlasPinCategory, IAtlasMap, IAtlasPin } from 'src/components/models';
import { NewDefaultAtlasMap } from 'src/lib/campaign';
import { db } from 'src/lib/db';
import { NewProgressTrack } from 'src/lib/tracks';
import { useCampaign } from 'src/store/campaign';
import { useConfig } from 'src/store/config';

const PIN_META: Record<AtlasPinCategory, { icon: string; color: string }> = {
  city: { icon: 'mdi-city', color: '#d4af37' },
  district: { icon: 'mdi-office-building', color: '#60a5fa' },
  rail: { icon: 'mdi-train', color: '#38bdf8' },
  airship: { icon: 'mdi-airballoon', color: '#a78bfa' },
  house: { icon: 'mdi-shield-crown', color: '#f59e0b' },
  ruin: { icon: 'mdi-skull-crossbones', color: '#ef4444' },
  quest: { icon: 'mdi-sword-cross', color: '#22c55e' },
  poi: { icon: 'mdi-map-marker', color: '#e2e8f0' },
};

export default defineComponent({
  name: 'ImageAtlasMap',
  setup() {
    const campaign = useCampaign();
    const config = useConfig();
    const { t } = useI18n();
    const $q = useQuasar();

    const ensureAtlasMaps = (): IAtlasMap[] => {
      if (!Array.isArray(campaign.data.atlasMaps) || campaign.data.atlasMaps.length === 0) {
        const initial = NewDefaultAtlasMap();
        campaign.data.atlasMaps = [initial];
        campaign.data.activeAtlasMapId = initial.id;
      }
      return campaign.data.atlasMaps;
    };

    const atlasMaps = computed(() => ensureAtlasMaps());

    const activeMapId = computed<string>({
      get: () => {
        const maps = atlasMaps.value;
        const current = campaign.data.activeAtlasMapId;
        if (current && maps.some((m) => m.id === current)) return current;
        return maps[0]?.id || '';
      },
      set: (id: string) => {
        campaign.data.activeAtlasMapId = id;
        resetView();
      },
    });

    const activeMap = computed<IAtlasMap | undefined>(() =>
      atlasMaps.value.find((m) => m.id === activeMapId.value)
    );

    const mapOptions = computed(() =>
      atlasMaps.value.map((m) => ({ label: m.name, value: m.id }))
    );

    const DEFAULT_KHORVAIRE_MAP = 'maps/eberron/khorvaire.webp';
    const resolvedImageSrc = ref(DEFAULT_KHORVAIRE_MAP);

    const resolveActiveImage = async () => {
      const m = activeMap.value;
      if (!m) {
        resolvedImageSrc.value = DEFAULT_KHORVAIRE_MAP;
        return;
      }
      if (m.imageSource === 'db') {
        const rec = await db.atlasImages.get(m.imageRef);
        resolvedImageSrc.value = rec?.dataUrl || DEFAULT_KHORVAIRE_MAP;
      } else if (m.imageSource === 'url') {
        resolvedImageSrc.value = m.imageRef;
      } else {
        resolvedImageSrc.value =
          !m.imageRef || m.imageRef === 'maps/eberron/khorvaire-placeholder.svg'
            ? DEFAULT_KHORVAIRE_MAP
            : m.imageRef;
      }
    };

    watch(
      () => [activeMap.value?.id, activeMap.value?.imageSource, activeMap.value?.imageRef],
      () => {
        void resolveActiveImage();
      },
      { immediate: true }
    );

    // Pan & Zoom state
    const viewportRef = ref<HTMLElement | null>(null);
    const mapImgRef = ref<HTMLImageElement | null>(null);
    const zoom = ref(1);
    const panX = ref(0);
    const panY = ref(0);
    const isDragging = ref(false);
    let dragStartX = 0;
    let dragStartY = 0;
    let startPanX = 0;
    let startPanY = 0;

    const adjustZoom = (delta: number) => {
      const prevZoom = zoom.value;
      const nextZoom = Math.max(1, Math.min(8, Number((prevZoom + delta).toFixed(2))));
      if (nextZoom === prevZoom) return;

      const vp = viewportRef.value;
      if (vp) {
        const cx = vp.clientWidth / 2;
        const cy = vp.clientHeight / 2;
        const ratio = nextZoom / prevZoom;
        panX.value = cx - (cx - panX.value) * ratio;
        panY.value = cy - (cy - panY.value) * ratio;
      }
      zoom.value = nextZoom;
    };

    const resetView = () => {
      zoom.value = 1;
      panX.value = 0;
      panY.value = 0;
    };

    const onWheel = (ev: WheelEvent) => {
      const step = zoom.value >= 2 ? 0.5 : 0.25;
      const delta = ev.deltaY < 0 ? step : -step;
      const prevZoom = zoom.value;
      const nextZoom = Math.max(1, Math.min(8, Number((prevZoom + delta).toFixed(2))));
      if (nextZoom === prevZoom) return;

      const vp = viewportRef.value;
      if (vp) {
        const rect = vp.getBoundingClientRect();
        const mx = ev.clientX - rect.left;
        const my = ev.clientY - rect.top;
        const ratio = nextZoom / prevZoom;
        panX.value = mx - (mx - panX.value) * ratio;
        panY.value = my - (my - panY.value) * ratio;
      }
      zoom.value = nextZoom;
    };

    const placingPin = ref(false);
    const showLabels = ref(true);
    const highlightedPinId = ref('');

    const onPointerDown = (ev: PointerEvent) => {
      if (placingPin.value) return;
      isDragging.value = true;
      dragStartX = ev.clientX;
      dragStartY = ev.clientY;
      startPanX = panX.value;
      startPanY = panY.value;
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (!isDragging.value) return;
      panX.value = startPanX + (ev.clientX - dragStartX);
      panY.value = startPanY + (ev.clientY - dragStartY);
    };

    const onPointerUp = () => {
      isDragging.value = false;
    };

    // Universal Pins
    const showPinEditor = ref(false);
    const editingPinId = ref('');

    const editingPin = computed<IAtlasPin | undefined>(() =>
      activeMap.value?.pins.find((p) => p.id === editingPinId.value)
    );

    const createPinAt = (xPct: number, yPct: number) => {
      if (!activeMap.value) return;
      const newPin: IAtlasPin = {
        id: uuid(),
        xPct,
        yPct,
        title: t('atlas.untitledPin'),
        category: 'city',
        region: '',
        factionId: '',
        notes: '',
      };
      activeMap.value.pins.push(newPin);
      editingPinId.value = newPin.id;
      showPinEditor.value = true;
    };

    const onMapClick = (ev: MouseEvent) => {
      if (!placingPin.value || !mapImgRef.value) return;
      const rect = mapImgRef.value.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const xPct = Math.max(0, Math.min(100, Number((((ev.clientX - rect.left) / rect.width) * 100).toFixed(2))));
      const yPct = Math.max(0, Math.min(100, Number((((ev.clientY - rect.top) / rect.height) * 100).toFixed(2))));
      createPinAt(xPct, yPct);
      placingPin.value = false;
    };

    const openPinEditor = (id: string) => {
      editingPinId.value = id;
      showPinEditor.value = true;
    };

    const deletePin = (id: string) => {
      if (!activeMap.value) return;
      const idx = activeMap.value.pins.findIndex((p) => p.id === id);
      if (idx !== -1) activeMap.value.pins.splice(idx, 1);
      showPinEditor.value = false;
    };

    const convertPinToVow = (pin: IAtlasPin) => {
      const vow = NewProgressTrack();
      vow.name = pin.title || t('atlas.untitledPin');
      vow.notes = pin.notes || '';
      campaign.data.character.vows.unshift(vow);
      $q.notify({
        message: t('atlas.vowCreated', { name: vow.name }),
        color: 'positive',
        timeout: 1800,
      });
    };

    const focusPin = (pin: IAtlasPin) => {
      highlightedPinId.value = pin.id;
      setTimeout(() => {
        if (highlightedPinId.value === pin.id) highlightedPinId.value = '';
      }, 2200);
      viewportRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const pinIcon = (cat: AtlasPinCategory): string => PIN_META[cat]?.icon || 'mdi-map-marker';
    const pinColor = (cat: AtlasPinCategory): string => PIN_META[cat]?.color || '#e2e8f0';

    const categoryOptions = computed(() =>
      (Object.keys(PIN_META) as AtlasPinCategory[]).map((cat) => ({
        label: t(`atlas.categories.${cat}`),
        value: cat,
      }))
    );

    const factionOptions = computed(() =>
      (campaign.data.factions || []).map((f) => ({
        label: f.name || t('common.none'),
        value: f.id,
      }))
    );

    const searchText = ref('');
    const selectedCategories = ref<AtlasPinCategory[]>([]);

    const filteredPins = computed<IAtlasPin[]>(() => {
      const pins = activeMap.value?.pins || [];
      const q = (searchText.value || '').trim().toLowerCase();
      const cats = selectedCategories.value || [];
      return pins.filter((p) => {
        if (cats.length > 0 && !cats.includes(p.category)) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          (p.region || '').toLowerCase().includes(q) ||
          (p.notes || '').toLowerCase().includes(q)
        );
      });
    });

    // Add Map Dialog
    const showAddMapDialog = ref(false);
    const newMapName = ref('');
    const newMapSource = ref<'db' | 'url' | 'preset'>('db');
    const newMapFile = ref<File | null>(null);
    const newMapUrl = ref('');

    const openAddMapDialog = () => {
      newMapName.value = '';
      newMapSource.value = 'db';
      newMapFile.value = null;
      newMapUrl.value = '';
      showAddMapDialog.value = true;
    };

    const canCreateMap = computed(() => {
      if (!newMapName.value.trim()) return false;
      if (newMapSource.value === 'db') return Boolean(newMapFile.value);
      if (newMapSource.value === 'url') return Boolean(newMapUrl.value.trim());
      return true;
    });

    const readFileAsDataUrl = (file: File): Promise<string> =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });

    const createMap = async () => {
      const maps = ensureAtlasMaps();
      let imageRef = DEFAULT_KHORVAIRE_MAP;

      if (newMapSource.value === 'db' && newMapFile.value) {
        const dataUrl = await readFileAsDataUrl(newMapFile.value);
        const imgId = uuid();
        await db.atlasImages.put({
          id: imgId,
          dataUrl,
          mimeType: newMapFile.value.type || 'image/png',
        });
        imageRef = imgId;
      } else if (newMapSource.value === 'url') {
        imageRef = newMapUrl.value.trim();
      }

      const nextMap: IAtlasMap = {
        id: uuid(),
        name: newMapName.value.trim(),
        imageSource: newMapSource.value,
        imageRef,
        pins: [],
      };
      maps.push(nextMap);
      activeMapId.value = nextMap.id;
      showAddMapDialog.value = false;
    };

    const deleteActiveMap = () => {
      const maps = ensureAtlasMaps();
      if (maps.length <= 1) return;
      const idx = maps.findIndex((m) => m.id === activeMapId.value);
      if (idx === -1) return;
      const removed = maps.splice(idx, 1)[0];
      if (removed.imageSource === 'db') {
        void db.atlasImages.delete(removed.imageRef);
      }
      campaign.data.activeAtlasMapId = maps[0]?.id || '';
      resetView();
    };

    return {
      config,
      atlasMaps,
      activeMapId,
      activeMap,
      mapOptions,
      resolvedImageSrc,
      viewportRef,
      mapImgRef,
      zoom,
      panX,
      panY,
      isDragging,
      adjustZoom,
      resetView,
      onWheel,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      placingPin,
      showLabels,
      highlightedPinId,
      onMapClick,
      showPinEditor,
      editingPin,
      openPinEditor,
      deletePin,
      convertPinToVow,
      focusPin,
      pinIcon,
      pinColor,
      categoryOptions,
      factionOptions,
      searchText,
      selectedCategories,
      filteredPins,
      showAddMapDialog,
      newMapName,
      newMapSource,
      newMapFile,
      newMapUrl,
      canCreateMap,
      openAddMapDialog,
      createMap,
      deleteActiveMap,
    };
  },
});
</script>

<style scoped lang="scss">
.atlas-viewport {
  position: relative;
  width: 100%;
  min-height: 360px;
  max-height: 70vh;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(0, 0, 0, 0.35);
  cursor: grab;
  user-select: none;

  &--dragging {
    cursor: grabbing;
  }

  &--placing {
    cursor: crosshair;
  }

  &--zoomed {
    touch-action: none;
  }
}

.atlas-zoom-controls {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 20;
  background: rgba(15, 15, 15, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 6px;
  padding: 2px 6px;
}

.atlas-stage {
  position: relative;
  display: inline-block;
  width: 100%;
  transform-origin: 0 0;
}

.atlas-image {
  display: block;
  width: 100%;
  height: auto;
  user-select: none;
}

.atlas-pin {
  position: absolute;
  width: 0.9%;
  min-width: 7px;
  aspect-ratio: 1 / 1;
  transform: translate(-50%, -100%);
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  z-index: 10;
  overflow: visible;

  // Comfortable invisible hit area so tiny city-scale pins remain easy to click
  &::after {
    content: '';
    position: absolute;
    inset: -6px;
  }

  &__marker {
    display: block;
    width: 100%;
    height: 100%;
    -webkit-mask-size: contain;
    mask-size: contain;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center bottom;
    mask-position: center bottom;
    filter: drop-shadow(0 0 1px rgba(0, 0, 0, 0.95)) drop-shadow(0 1px 2px rgba(0, 0, 0, 0.75));
    transition: transform 0.15s ease, filter 0.15s ease;
  }

  &:hover &__marker {
    transform: scale(1.25);
    transform-origin: center bottom;
  }

  &__label {
    position: absolute;
    top: calc(100% + 2px);
    left: 50%;
    transform: translateX(-50%) scale(calc(1 / var(--atlas-zoom, 1)));
    transform-origin: top center;
    padding: 1px 5px;
    font-size: 11px;
    font-weight: 600;
    line-height: 1.2;
    white-space: nowrap;
    color: #fff;
    background: rgba(15, 15, 15, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 3px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
    pointer-events: none;
  }

  &--highlighted &__marker {
    transform: scale(1.55);
    transform-origin: center bottom;
    filter: drop-shadow(0 0 3px var(--q-primary)) drop-shadow(0 0 1px #000);
  }
}
</style>
