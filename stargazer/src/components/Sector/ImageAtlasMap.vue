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
          v-model="config.data.map.showLabels"
          dense
          :label="$t('atlas.showLabels')"
          class="q-mr-xs"
          data-testid="atlas-show-labels-toggle"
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
      @pointercancel="onPointerUp"
      @pointerleave="onPointerUp"
    >
      <!-- Floating Reset Control -->
      <div class="atlas-zoom-controls row items-center" @pointerdown.stop @click.stop>
        <q-btn
          round
          dense
          flat
          size="sm"
          icon="center_focus_strong"
          data-testid="atlas-reset-view-btn"
          @click="resetView"
        >
          <q-tooltip>{{ $t('common.reset') }}</q-tooltip>
        </q-btn>
      </div>

      <!-- Transformed Stage -->
      <div
        v-if="activeMap"
        class="atlas-stage"
        :style="stageStyle"
      >
        <img
          ref="mapImgRef"
          :src="resolvedImageSrc"
          :alt="activeMap.name"
          class="atlas-image"
          draggable="false"
          data-testid="atlas-image"
          @load="onImageLoad"
          @click="onMapClick"
        />

        <!-- Universal Vector Pins Overlay (black with thin white border) -->
        <button
          v-for="pin in filteredPins"
          :key="pin.id"
          type="button"
          class="atlas-pin"
          :class="{ 'atlas-pin--highlighted': highlightedPinId === pin.id }"
          :style="{
            left: `${pin.xPct}%`,
            top: `${pin.yPct}%`,
          }"
          :title="(pin.title || '').trim() || $t('atlas.untitledPin')"
          :data-testid="`atlas-pin-${pin.id}`"
          @click.stop="openPinEditor(pin.id)"
        >
          <svg class="atlas-pin__svg" viewBox="0 0 24 32" aria-hidden="true">
            <path
              d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 7.6 10.5 18.5 10.5 18.5S22.5 19.6 22.5 12C22.5 6.2 17.8 1.5 12 1.5z"
              fill="#000000"
              stroke="#ffffff"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <circle cx="12" cy="11.5" r="3" fill="#ffffff" opacity="0.9" />
          </svg>
          <span
            v-if="config.data.map.showLabels !== false && (pin.title || '').trim()"
            class="atlas-pin__label"
          >{{ pin.title }}</span>
        </button>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="row q-col-gutter-sm q-mb-sm items-center">
      <div class="col-12">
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
    </div>

    <!-- Pin List -->
    <div v-if="filteredPins.length === 0" class="text-center text-grey-5 q-py-md">
      {{ $t('atlas.noPins') }}
    </div>
    <q-list v-else bordered separator class="rounded-borders">
      <q-expansion-item
        v-for="pin in filteredPins"
        :key="`list-${pin.id}`"
        icon="mdi-map-marker"
        :label="(pin.title || '').trim() || $t('atlas.untitledPin')"
      >
        <div class="q-pa-sm q-gutter-sm">
          <q-input v-model="pin.title" outlined dense :label="$t('common.name')" />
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

          <div v-else class="q-gutter-sm">
            <q-select
              v-model="newMapPresetRef"
              :options="presetMapOptions"
              emit-value
              map-options
              outlined
              dense
              :label="$t('atlas.selectPreset')"
            />
            <div class="text-caption text-grey-5">
              {{ $t('atlas.presetHint') }}
            </div>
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

    <!-- Pin Editor Dialog (Simplified: Name optional + Notes) -->
    <q-dialog v-model="showPinEditor" :maximized="$q.screen.lt.sm">
      <q-card v-if="editingPin" style="width: 520px; max-width: 95vw">
        <q-card-section class="row items-center justify-between bg-secondary text-white">
          <div class="row items-center q-gutter-xs text-h6 sf-header">
            <q-icon name="mdi-map-marker" />
            <span>{{ (editingPin.title || '').trim() || $t('atlas.untitledPin') }}</span>
          </div>
          <q-btn flat dense round icon="close" @click="showPinEditor = false" />
        </q-card-section>

        <q-card-section class="q-gutter-sm">
          <q-input
            v-model="editingPin.title"
            outlined
            dense
            :label="$t('common.name')"
            data-testid="atlas-pin-title-input"
          />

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
import { computed, defineComponent, nextTick, onActivated, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useQuasar } from 'quasar';
import { v4 as uuid } from 'uuid';

import { IAtlasMap, IAtlasPin } from 'src/components/models';
import { EBERRON_ATLAS_PRESETS, NewDefaultAtlasMaps } from 'src/lib/campaign';
import { db } from 'src/lib/db';
import { NewProgressTrack } from 'src/lib/tracks';
import { useCampaign } from 'src/store/campaign';
import { useConfig } from 'src/store/config';

export default defineComponent({
  name: 'ImageAtlasMap',
  setup() {
    const campaign = useCampaign();
    const config = useConfig();
    const { t } = useI18n();
    const $q = useQuasar();

    if (!config.data.map) {
      config.data.map = {
        height: 400,
        width: 800,
        hexSize: 20,
        animations: false,
        topoGrid: true,
        showLabels: true,
      };
    } else if (config.data.map.showLabels === undefined) {
      config.data.map.showLabels = true;
    }

    // Pan & Zoom state (declared before watchers/setters to avoid TDZ issues)
    const MIN_ZOOM = 1;
    const MAX_ZOOM = 8;
    const viewportRef = ref<HTMLElement | null>(null);
    const mapImgRef = ref<HTMLImageElement | null>(null);
    const stageWidth = ref<number>(0);
    const stageHeight = ref<number>(0);
    const zoom = ref(1);
    const panX = ref(0);
    const panY = ref(0);
    const isDragging = ref(false);

    const clampZoom = (val: number): number =>
      Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(val.toFixed(4))));

    const fitToViewport = () => {
      const vp = viewportRef.value;
      const img = mapImgRef.value;
      if (!vp || !img || !img.naturalWidth || !img.naturalHeight) {
        zoom.value = 1;
        panX.value = 0;
        panY.value = 0;
        return;
      }
      const vpW = vp.clientWidth;
      const vpH = vp.clientHeight;
      if (vpW <= 0 || vpH <= 0) return;

      const fitScale = Math.min(vpW / img.naturalWidth, vpH / img.naturalHeight);
      const w = img.naturalWidth * fitScale;
      const h = img.naturalHeight * fitScale;

      stageWidth.value = w;
      stageHeight.value = h;
      zoom.value = 1;
      panX.value = (vpW - w) / 2;
      panY.value = (vpH - h) / 2;
    };

    const onImageLoad = () => {
      fitToViewport();
    };

    const resetView = () => {
      fitToViewport();
    };

    const ensureAtlasMaps = (): IAtlasMap[] => {
      if (!Array.isArray(campaign.data.atlasMaps) || campaign.data.atlasMaps.length === 0) {
        const initialMaps = NewDefaultAtlasMaps();
        campaign.data.atlasMaps = initialMaps;
        campaign.data.activeAtlasMapId = initialMaps[0].id;
      } else {
        campaign.data.atlasMaps.forEach((m) => {
          if (!Array.isArray(m.pins)) m.pins = [];
        });
      }
      return campaign.data.atlasMaps;
    };

    ensureAtlasMaps();
    watch(
      () => campaign.data.id,
      () => {
        ensureAtlasMaps();
      }
    );

    const atlasMaps = computed<IAtlasMap[]>(() => campaign.data.atlasMaps || []);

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
        void resolveActiveImage().then(() =>
          nextTick(() => {
            if (mapImgRef.value?.complete && mapImgRef.value.naturalWidth > 0) {
              fitToViewport();
            }
          })
        );
      },
      { immediate: true }
    );

    const stageStyle = computed(() => {
      const base: Record<string, string | number> = {
        transform: `translate(${panX.value}px, ${panY.value}px) scale(${zoom.value})`,
        '--atlas-zoom': zoom.value,
      };
      if (stageWidth.value > 0 && stageHeight.value > 0) {
        base.width = `${stageWidth.value}px`;
        base.height = `${stageHeight.value}px`;
      } else {
        base.width = '100%';
        base.height = 'auto';
      }
      return base;
    });

    let resizeObserver: ResizeObserver | null = null;
    onMounted(() => {
      if (typeof ResizeObserver !== 'undefined' && viewportRef.value) {
        resizeObserver = new ResizeObserver(() => {
          if (zoom.value <= 1.001) {
            fitToViewport();
          }
        });
        resizeObserver.observe(viewportRef.value);
      }
      if (mapImgRef.value?.complete && mapImgRef.value.naturalWidth > 0) {
        fitToViewport();
      }
    });
    onActivated(() => {
      void nextTick(() => {
        if (zoom.value <= 1.001 || stageWidth.value === 0) {
          fitToViewport();
        }
      });
    });
    onBeforeUnmount(() => {
      resizeObserver?.disconnect();
      resizeObserver = null;
    });

    const onWheel = (ev: WheelEvent) => {
      const factor = ev.deltaY < 0 ? 1.15 : 1 / 1.15;
      const prevZoom = zoom.value;
      const nextZoom = clampZoom(prevZoom * factor);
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
    const highlightedPinId = ref('');

    // Multi-touch (pinch-to-zoom + pan) and single-pointer pan
    const activePointers = new Map<number, { x: number; y: number }>();
    let dragStartX = 0;
    let dragStartY = 0;
    let startPanX = 0;
    let startPanY = 0;
    let lastPinchDist = 0;
    let lastPinchMidX = 0;
    let lastPinchMidY = 0;

    const getPinchMetrics = () => {
      const pts = Array.from(activePointers.values());
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      return {
        dist: Math.hypot(dx, dy),
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
    };

    const onPointerDown = (ev: PointerEvent) => {
      if (placingPin.value) return;
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (activePointers.size === 1) {
        isDragging.value = true;
        dragStartX = ev.clientX;
        dragStartY = ev.clientY;
        startPanX = panX.value;
        startPanY = panY.value;
      } else if (activePointers.size === 2) {
        isDragging.value = true;
        const { dist, midX, midY } = getPinchMetrics();
        lastPinchDist = dist;
        lastPinchMidX = midX;
        lastPinchMidY = midY;
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (!activePointers.has(ev.pointerId)) return;
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (activePointers.size === 1 && isDragging.value) {
        panX.value = startPanX + (ev.clientX - dragStartX);
        panY.value = startPanY + (ev.clientY - dragStartY);
      } else if (activePointers.size >= 2) {
        const { dist, midX, midY } = getPinchMetrics();
        const vp = viewportRef.value;
        if (vp && lastPinchDist > 0 && dist > 0) {
          const rect = vp.getBoundingClientRect();
          const prevZoom = zoom.value;
          const nextZoom = clampZoom(prevZoom * (dist / lastPinchDist));
          const ratio = nextZoom / prevZoom;

          const prevRelX = lastPinchMidX - rect.left;
          const prevRelY = lastPinchMidY - rect.top;
          const nextRelX = midX - rect.left;
          const nextRelY = midY - rect.top;

          panX.value = nextRelX - (prevRelX - panX.value) * ratio;
          panY.value = nextRelY - (prevRelY - panY.value) * ratio;
          zoom.value = nextZoom;
        }
        lastPinchDist = dist;
        lastPinchMidX = midX;
        lastPinchMidY = midY;
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      activePointers.delete(ev.pointerId);
      if (activePointers.size === 1) {
        // Smoothly hand off from pinch back to 1-finger pan without jumping
        const remaining = Array.from(activePointers.values())[0];
        dragStartX = remaining.x;
        dragStartY = remaining.y;
        startPanX = panX.value;
        startPanY = panY.value;
        lastPinchDist = 0;
        isDragging.value = true;
      } else if (activePointers.size === 0) {
        lastPinchDist = 0;
        isDragging.value = false;
      }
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
        title: '',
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
      vow.name = pin.title.trim() || t('atlas.untitledPin');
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

    const searchText = ref('');

    const filteredPins = computed<IAtlasPin[]>(() => {
      const pins = activeMap.value?.pins || [];
      const q = (searchText.value || '').trim().toLowerCase();
      if (!q) return pins;
      return pins.filter(
        (p) =>
          (p.title || '').toLowerCase().includes(q) ||
          (p.notes || '').toLowerCase().includes(q)
      );
    });

    // Add Map Dialog
    const showAddMapDialog = ref(false);
    const newMapName = ref('');
    const newMapSource = ref<'db' | 'url' | 'preset'>('db');
    const newMapFile = ref<File | null>(null);
    const newMapUrl = ref('');
    const newMapPresetRef = ref(EBERRON_ATLAS_PRESETS[0].imageRef);

    const presetMapOptions = EBERRON_ATLAS_PRESETS.map((preset) => ({
      label: preset.name,
      value: preset.imageRef,
    }));

    const presetNameSet = new Set(EBERRON_ATLAS_PRESETS.map((p) => p.name));

    watch([newMapSource, newMapPresetRef], ([src, presetRef]) => {
      if (src !== 'preset') return;
      const preset = EBERRON_ATLAS_PRESETS.find((p) => p.imageRef === presetRef);
      if (preset && (!newMapName.value.trim() || presetNameSet.has(newMapName.value.trim()))) {
        newMapName.value = preset.name;
      }
    });

    const openAddMapDialog = () => {
      newMapName.value = '';
      newMapSource.value = 'db';
      newMapFile.value = null;
      newMapUrl.value = '';
      newMapPresetRef.value = EBERRON_ATLAS_PRESETS[0].imageRef;
      showAddMapDialog.value = true;
    };

    const canCreateMap = computed(() => {
      if (!newMapName.value.trim()) return false;
      if (newMapSource.value === 'db') return Boolean(newMapFile.value);
      if (newMapSource.value === 'url') return Boolean(newMapUrl.value.trim());
      return Boolean(newMapPresetRef.value);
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
      let imageRef = newMapPresetRef.value || DEFAULT_KHORVAIRE_MAP;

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
      stageStyle,
      zoom,
      panX,
      panY,
      isDragging,
      onImageLoad,
      resetView,
      onWheel,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      placingPin,
      highlightedPinId,
      onMapClick,
      showPinEditor,
      editingPin,
      openPinEditor,
      deletePin,
      convertPinToVow,
      focusPin,
      searchText,
      filteredPins,
      showAddMapDialog,
      newMapName,
      newMapSource,
      newMapFile,
      newMapUrl,
      newMapPresetRef,
      presetMapOptions,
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
  height: 68vh;
  min-height: 360px;
  max-height: 760px;
  overflow: hidden;
  border: 1px solid rgba(128, 128, 128, 0.3);
  background: rgba(0, 0, 0, 0.25);
  cursor: grab;
  user-select: none;
  touch-action: none;

  &--dragging {
    cursor: grabbing;
  }

  &--placing {
    cursor: crosshair;
  }
}

.atlas-zoom-controls {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 20;
  background: rgba(15, 15, 15, 0.78);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 6px;
  padding: 2px;
}

.atlas-stage {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
}

.atlas-image {
  display: block;
  width: 100%;
  height: 100%;
  user-select: none;
}

.atlas-pin {
  position: absolute;
  width: 1.15%;
  min-width: 10px;
  max-width: 22px;
  aspect-ratio: 3 / 4;
  transform: translate(-50%, -100%);
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  z-index: 10;
  overflow: visible;

  // Comfortable invisible hit area so small city-scale pins remain easy to click
  &::after {
    content: '';
    position: absolute;
    inset: -6px;
  }

  &__svg {
    display: block;
    width: 100%;
    height: 100%;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.7));
    transition: transform 0.15s ease, filter 0.15s ease;
  }

  &:hover &__svg {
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
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
    color: #fff;
    background: rgba(0, 0, 0, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.45);
    border-radius: 3px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
    pointer-events: none;
  }

  &--highlighted &__svg {
    transform: scale(1.55);
    transform-origin: center bottom;
    filter: drop-shadow(0 0 4px var(--q-primary)) drop-shadow(0 1px 2px #000);
  }
}
</style>
