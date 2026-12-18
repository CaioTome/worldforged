<template>
  <!-- Global Scaleform-style multiplicative phosphor SVG filter (Wasteforged / Pip-Boy only) -->
  <svg
    v-if="activeMode.features.crtEffects"
    aria-hidden="true"
    focusable="false"
    style="position: absolute; width: 0; height: 0; overflow: hidden; pointer-events: none"
  >
    <defs>
      <filter id="pipboy-phosphor" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" :values="phosphorMatrix" />
      </filter>
    </defs>
  </svg>

  <router-view v-if="loaded" />
  <div v-else class="pip-boot-screen" :class="{ crt: crtEnabled }" v-on:click="skipIntro">
    <div class="column q-pa-xl text-h6 self-center text-primary" style="height: 100%; width: 100%">
      <div class="pip-mono q-mb-xs" v-for="(line, i) in msg" :key="i">
        {{ line }}
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { defineComponent, watch, ref, onMounted, computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { AppLocale, isAppLocale } from './components/models';
import { applyModeI18n, applyRuntimeLocale } from './i18n';
import { getCurrentStarforged } from './lib/dataforged';
import { applyTheme, computePhosphorMatrix, defaultTheme } from './lib/theme';
import { getModeDefinition } from './modes';
import { useConfig } from './store/config';
import { useCampaign } from './store/campaign';
import { useAssets } from './store/assets';
import { useOracles } from './store/oracles';

import { debounce, useQuasar } from 'quasar';
import { sleep } from './lib/util';
import { isSaving } from './lib/ui';

export default defineComponent({
  name: 'App',
  setup() {
    const { t } = useI18n();
    let skipIntro = () => {
      /* placeholder */
    };
    const skip = new Promise<void>((resolve) => (skipIntro = resolve));
    const skippableSleep = (ms: number) => Promise.race([skip, sleep(ms)]);

    const loaded = ref(false);
    const msg = ref(<string[]>['']);

    const writeLine = async (text: string) => {
      msg.value.push('');
      for (let i = 0; i < text.length; i++) {
        await skippableSleep(40);
        msg.value[msg.value.length - 1] += text.charAt(i);
      }
    };

    const $q = useQuasar();
    $q.dark.set(true);

    const campaign = useCampaign();
    const config = useConfig();

    const activeMode = computed(() => getModeDefinition(campaign.data.mode));

    const renderIntro = async () => {
      await writeLine(t('app.boot.booting'));
      await skippableSleep(500);
      await writeLine(t('app.boot.assessing'));
      await skippableSleep(500);
      await writeLine(t('app.boot.loading'));
      await skippableSleep(500);
      await writeLine(t('app.boot.welcome', { name: (campaign.data.character.name || '').toUpperCase() }));
      await sleep(500);
    };

    const initialiseData = async () => {
      const assets = useAssets();
      const oracles = useOracles();

      getCurrentStarforged();
      await campaign.populateStore().catch((err) => console.log(err));
      await assets.populateStore().catch((err) => console.log(err));
      await oracles.populateStore().catch((err) => console.log(err));
    };

    const resolveActiveTheme = () => {
      const modeId = activeMode.value.id;
      const modeTheme =
        campaign.data.theme ||
        config.data.themesByMode?.[modeId] ||
        defaultTheme(modeId);
      return modeTheme;
    };

    onMounted(async () => {
      await initialiseData();
      const locale: AppLocale = isAppLocale(config.data.locale) ? config.data.locale : 'pt-BR';
      applyModeI18n(locale, activeMode.value.id);
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.mode = activeMode.value.id;
      }
      applyTheme(resolveActiveTheme(), activeMode.value.id);

      if (activeMode.value.features.bootScreen && !config.data.skipBoot) {
        await renderIntro();
      }
      loaded.value = true;
    });

    watch(
      () => campaign.data.mode,
      (newMode) => {
        const modeDef = getModeDefinition(newMode);
        if (typeof document !== 'undefined') {
          document.documentElement.dataset.mode = modeDef.id;
        }
        const locale: AppLocale = isAppLocale(config.data.locale) ? config.data.locale : 'pt-BR';
        applyModeI18n(locale, modeDef.id);
        const modeTheme =
          campaign.data.theme ||
          config.data.themesByMode?.[modeDef.id] ||
          defaultTheme(modeDef.id);
        applyTheme(modeTheme, modeDef.id);
      },
      { immediate: true }
    );

    watch(
      () => config.$state.data.locale,
      (newLocale) => {
        const target: AppLocale = isAppLocale(newLocale) ? newLocale : 'pt-BR';
        applyRuntimeLocale(target, activeMode.value.id);
      },
      { immediate: true }
    );

    watch(
      () => config.$state.data.themesByMode,
      () => {
        applyTheme(resolveActiveTheme(), activeMode.value.id);
      },
      { deep: true }
    );

    watch(
      () => campaign.data.theme,
      () => {
        applyTheme(resolveActiveTheme(), activeMode.value.id);
      },
      { deep: true }
    );

    watch(
      () => config.$state,
      async () => {
        await config.save();
      },
      { deep: true }
    );

    watch(
      () => config.$state.data.current,
      async () => {
        await campaign.load(config.data.current);
      }
    );

    watch(
      () => campaign.$state,
      debounce(async () => {
        isSaving.value = true;
        await campaign.save();
        await sleep(200);
        isSaving.value = false;
      }, 1000),
      { deep: true }
    );

    const crtEnabled = computed(
      () => activeMode.value.features.crtEffects && Boolean(config.data.crtMode)
    );
    const phosphorMatrix = computed(() =>
      computePhosphorMatrix(resolveActiveTheme().primary || '#18ff62')
    );

    return {
      skipIntro,
      loaded,
      msg,
      activeMode,
      crtEnabled,
      phosphorMatrix,
    };
  },
});
</script>

<style lang="sass">
.card-bg
  background: var(--sf-card-bg, $bg-card)

.asset-bg
  background-color: var(--sf-dark-bg, $dark-page)

.asset-card
  width: 350px

.field
  background: $field

p
  margin-bottom: 5px
  padding-bottom: 0px

.asset-text > ul
  padding: 5px
  margin: 0
  list-style-type: '-'

.asset-text > ul > li
  margin-top: 3px
</style>
