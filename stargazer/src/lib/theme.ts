import { Dark, setCssVar } from 'quasar';
import { CampaignMode, IThemeConfig } from 'src/components/models';
import { getModeDefinition, MODE_LIST } from 'src/modes';

export const THEME_PRESETS: Record<string, Omit<IThemeConfig, 'preset'>> = MODE_LIST.reduce(
  (acc, modeDef) => {
    Object.assign(acc, modeDef.themePresets);
    return acc;
  },
  {} as Record<string, Omit<IThemeConfig, 'preset'>>
);

export function getModeThemePresets(mode?: CampaignMode): Record<string, Omit<IThemeConfig, 'preset'>> {
  return getModeDefinition(mode).themePresets;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = (hex || '#81a1c1').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  return [129, 161, 193];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * Computes the Scaleform multiplicative luminance matrix for <feColorMatrix type="matrix">
 * so grayscale/white FO4Icons SVGs map white -> exact phosphor hex, gray -> tinted shade,
 * and black -> #000000 (preserving internal outlines and details).
 */
export function computePhosphorMatrix(hexColor: string): string {
  const [r, g, b] = parseHexRgb(hexColor);
  const rp = r / 255;
  const gp = g / 255;
  const bp = b / 255;

  const fmt = (n: number) => n.toFixed(4);
  const lr = 0.2126;
  const lg = 0.7152;
  const lb = 0.0722;

  return [
    fmt(lr * rp), fmt(lg * rp), fmt(lb * rp), '0', '0',
    fmt(lr * gp), fmt(lg * gp), fmt(lb * gp), '0', '0',
    fmt(lr * bp), fmt(lg * bp), fmt(lb * bp), '0', '0',
    '0', '0', '0', '1', '0',
  ].join(' ');
}

export function defaultTheme(mode?: CampaignMode): IThemeConfig {
  const def = getModeDefinition(mode);
  const presetKey = def.defaultThemePreset;
  const preset = def.themePresets[presetKey] || Object.values(def.themePresets)[0];
  return {
    preset: presetKey,
    ...preset,
  };
}

function srgbChannelToLinear(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex);
  return (
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b)
  );
}

export function getContrastColor(
  bgHex: string,
  darkText = '#0b0e14',
  lightText = '#ffffff'
): string {
  const lum = getRelativeLuminance(bgHex);
  const contrastWithWhite = 1.05 / (lum + 0.05);
  const contrastWithDark = (lum + 0.05) / 0.05;
  return contrastWithDark >= contrastWithWhite ? darkText : lightText;
}

export function normalizeTheme(
  theme?: Partial<IThemeConfig> | null,
  mode?: CampaignMode
): IThemeConfig {
  const fallback = defaultTheme(mode);
  if (!theme || !theme.preset) {
    return fallback;
  }
  if (theme.preset !== 'custom') {
    const preset = getModeThemePresets(mode)[theme.preset] || THEME_PRESETS[theme.preset];
    if (!preset) {
      return fallback;
    }
    return {
      preset: theme.preset,
      ...preset,
    };
  }
  const primary = theme.primary || fallback.primary;
  return {
    ...fallback,
    ...theme,
    preset: 'custom',
    primary,
    button: theme.button || primary,
  };
}

export function applyTheme(theme?: Partial<IThemeConfig>, mode?: CampaignMode): void {
  const t = normalizeTheme(theme, mode);
  setCssVar('primary', t.primary);
  setCssVar('secondary', t.secondary);
  setCssVar('positive', t.primary);
  setCssVar('dark', t.dark);
  setCssVar('dark-page', t.dark);

  const darkLuminance = getRelativeLuminance(t.dark);
  const isDark = darkLuminance < 0.25;
  Dark.set(isDark);

  if (typeof document !== 'undefined') {
    const [r, g, b] = parseHexRgb(t.primary);
    const [sr, sg, sb] = parseHexRgb(t.secondary);
    const [tr, tg, tb] = parseHexRgb(t.text);
    const isLightCard = getRelativeLuminance(t.card) > 0.5;
    const mid = rgbToHex(r * 0.72, g * 0.72, b * 0.72);
    const dim = rgbToHex(r * 0.32, g * 0.32, b * 0.32);
    const root = document.documentElement.style;

    root.setProperty('--sf-card-bg', t.card);
    root.setProperty('--sf-text-color', t.text);
    root.setProperty('--sf-dark-bg', t.dark);
    root.setProperty('--wf-primary-color', t.primary);
    root.setProperty('--wf-secondary-color', t.secondary);
    root.setProperty('--wf-button-color', t.button);
    root.setProperty('--wf-button-text-color', getContrastColor(t.button));
    root.setProperty('--wf-on-primary', getContrastColor(t.primary));
    root.setProperty('--wf-on-secondary', getContrastColor(t.secondary));
    root.setProperty('--wf-on-dark', getContrastColor(t.dark));
    root.setProperty('--wf-on-card', getContrastColor(t.card));
    root.setProperty('--wf-muted-color', `rgba(${tr}, ${tg}, ${tb}, ${isDark ? 0.72 : 0.68})`);
    root.setProperty('--wf-border-color', `rgba(${tr}, ${tg}, ${tb}, ${!isDark || isLightCard ? 0.22 : 0.18})`);
    root.setProperty('--wf-border-strong', `rgba(${tr}, ${tg}, ${tb}, ${!isDark || isLightCard ? 0.38 : 0.36})`);
    root.setProperty('--wf-surface-subtle', `rgba(${tr}, ${tg}, ${tb}, ${isDark ? 0.07 : 0.055})`);
    root.setProperty('--wf-hazard-color', t.hazard || '#b8ff29');

    root.setProperty('--pip-bg-deep', t.dark);
    root.setProperty('--pip-bg-surface', t.card);
    root.setProperty('--pip-phosphor', t.primary);
    root.setProperty('--pip-phosphor-mid', mid);
    root.setProperty('--pip-phosphor-dim', dim);
    root.setProperty('--pip-secondary-tint', `rgba(${sr}, ${sg}, ${sb}, 0.35)`);
    root.setProperty('--pip-cell-location', `rgba(${r}, ${g}, ${b}, 0.16)`);
    root.setProperty('--pip-cell-rumor', `rgba(${r}, ${g}, ${b}, 0.06)`);
    root.setProperty('--pip-cell-passage', `rgba(${r}, ${g}, ${b}, 0.08)`);
    root.setProperty('--pip-glow', `rgba(${r}, ${g}, ${b}, 0.34)`);
    root.setProperty('--pip-glow-soft', `rgba(${r}, ${g}, ${b}, 0.14)`);
    root.setProperty('--pip-border', `rgba(${r}, ${g}, ${b}, 0.42)`);
    root.setProperty('--pip-border-strong', `rgba(${r}, ${g}, ${b}, 0.85)`);
    root.setProperty('--pip-rad', '#ff4d36');
  }
}
