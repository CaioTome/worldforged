import { createI18n } from 'vue-i18n';
import { Quasar, QuasarLanguage } from 'quasar';
import langEnUS from 'quasar/lang/en-US';
import langPtBR from 'quasar/lang/pt-BR';
import { AppLocale, CampaignMode } from 'src/components/models';
import { getActiveLocale, setDataforgedLocale } from 'src/lib/dataforged';
import { getModeDefinition, setActiveMode } from 'src/modes';
import enUS, { MessageSchema } from './en-US';
import ptBR from './pt-BR';

const quasarLangs: Record<AppLocale, QuasarLanguage> = {
  'en-US': langEnUS,
  'pt-BR': langPtBR,
};

const baseMessages: Record<AppLocale, MessageSchema> = {
  'en-US': enUS,
  'pt-BR': ptBR,
};

let activeMode: CampaignMode = 'starforged';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMerge(target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
  const output: Record<string, unknown> = { ...target };
  for (const key of Object.keys(source)) {
    const srcVal = source[key];
    const tgtVal = output[key];
    if (isPlainObject(srcVal) && isPlainObject(tgtVal)) {
      output[key] = deepMerge(tgtVal, srcVal);
    } else {
      output[key] = srcVal;
    }
  }
  return output;
}

export const i18n = createI18n<[MessageSchema], AppLocale, false>({
  legacy: false,
  locale: 'pt-BR',
  fallbackLocale: 'pt-BR',
  globalInjection: true,
  messages: {
    'en-US': enUS,
    'pt-BR': ptBR,
  },
});

export function applyModeI18n(locale: AppLocale, mode: CampaignMode): void {
  activeMode = mode;
  setActiveMode(mode);
  const base = JSON.parse(JSON.stringify(baseMessages[locale])) as Record<string, unknown>;
  const overrides = getModeDefinition(mode).i18nOverrides?.[locale];
  const merged = overrides ? deepMerge(base, overrides) : base;
  i18n.global.setLocaleMessage(locale, merged as MessageSchema);
}

export function applyRuntimeLocale(locale: AppLocale, mode?: CampaignMode): void {
  const targetMode = mode ?? activeMode;
  applyModeI18n(locale, targetMode);
  if (i18n.global.locale.value !== locale) {
    i18n.global.locale.value = locale;
  }
  if (Quasar.lang.isoName !== locale) {
    Quasar.lang.set(quasarLangs[locale]);
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('lang', locale);
  }
  if (getActiveLocale() !== locale) {
    setDataforgedLocale(locale);
  }
}

export function translateKey(key: string, params?: Record<string, string | number>): string {
  const fn = i18n.global.t as unknown as (k: string, p?: Record<string, string | number>) => string;
  return params ? fn(key, params) : fn(key);
}

export function enumOptions(values: readonly string[], prefix: string): Array<{ label: string; value: string }> {
  return values.map((value) => ({
    label: translateKey(`${prefix}.${value}`),
    value,
  }));
}
