import type { CSSProperties } from 'react';
import type {
  OrnamentIntensity,
  OrnamentStyle,
  ParticleType,
  ThemeConfig,
  ThemePresetId,
} from '../types/event';

export interface ThemePresetDefinition {
  id: ThemePresetId;
  name: string;
  tagline: string;
  description: string;
  defaultColors: {
    primary: string;
    background: string;
    accent: string;
  };
  gateBackground: string;
  secondaryCrimsonOrWarm: string;
  cardStyle: 'classic' | 'glass' | 'clean' | 'warm';
  defaultOrnament: OrnamentStyle;
  defaultParticleType: ParticleType;
  defaultParticles: boolean;
  ornamentMotifVariant: 'crimson_pine' | 'navy_tree' | 'winter_twig' | 'gingerbread_bells';
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePresetDefinition> = {
  classic_crimson_pine: {
    id: 'classic_crimson_pine',
    name: 'Classic Crimson & Pine',
    tagline: 'Hangat Klasik',
    description:
      'Merah marun tua, hijau pinus gelap, latar krem hangat, dan aksen emas dengan ornamen daun pinus, beri merah, serta bingkai klasik.',
    defaultColors: {
      primary: '#163B2C',
      background: '#FAF5EC',
      accent: '#C4953B',
    },
    gateBackground: '#4D141C',
    secondaryCrimsonOrWarm: '#8C232C',
    cardStyle: 'classic',
    defaultOrnament: 'pine_berry',
    defaultParticleType: 'snowflakes',
    defaultParticles: true,
    ornamentMotifVariant: 'crimson_pine',
  },
  midnight_navy_gold: {
    id: 'midnight_navy_gold',
    name: 'Midnight Navy & Gold',
    tagline: 'Elegan Formal Kantor',
    description:
      'Biru dongker malam, aksen emas champagne, kartu glassmorphism lembut, dengan lampu fairy lights hangat, lonceng emas, dan kilau bintang.',
    defaultColors: {
      primary: '#DEC07C',
      background: '#0B1629',
      accent: '#E5CA8D',
    },
    gateBackground: '#070F1E',
    secondaryCrimsonOrWarm: '#1A2D4D',
    cardStyle: 'glass',
    defaultOrnament: 'fairy_lights',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    ornamentMotifVariant: 'navy_tree',
  },
  winter_snow_sage: {
    id: 'winter_snow_sage',
    name: 'Winter Snow & Sage',
    tagline: 'Bersih Modern',
    description:
      'Putih salju bersih, hijau sage lembut, abu-abu hangat, dan aksen emas muda dengan rusa kutub elegan, pohon cemara, dan salju kristal.',
    defaultColors: {
      primary: '#3F5E4F',
      background: '#F7FAF9',
      accent: '#BA9B5E',
    },
    gateBackground: '#354F42',
    secondaryCrimsonOrWarm: '#5C7A6B',
    cardStyle: 'clean',
    defaultOrnament: 'reindeer_pine',
    defaultParticleType: 'snowflakes',
    defaultParticles: true,
    ornamentMotifVariant: 'winter_twig',
  },
  warm_ivory_gingerbread: {
    id: 'warm_ivory_gingerbread',
    name: 'Warm Ivory & Gingerbread',
    tagline: 'Ceria & Akrab',
    description:
      'Latar gading terang, cokelat hangat, merah bata, dan hijau zaitun dengan kombinasi fairy lights, lonceng emas, daun pinus, dan rusa Natal.',
    defaultColors: {
      primary: '#6E3B21',
      background: '#FBF6EE',
      accent: '#B5442E',
    },
    gateBackground: '#592E19',
    secondaryCrimsonOrWarm: '#53683B',
    cardStyle: 'warm',
    defaultOrnament: 'complete',
    defaultParticleType: 'holly_pine',
    defaultParticles: true,
    ornamentMotifVariant: 'gingerbread_bells',
  },
};

export const THEME_PRESET_LIST: ThemePresetDefinition[] = [
  THEME_PRESETS.classic_crimson_pine,
  THEME_PRESETS.midnight_navy_gold,
  THEME_PRESETS.winter_snow_sage,
  THEME_PRESETS.warm_ivory_gingerbread,
];

export const ORNAMENT_OPTIONS: Array<{
  id: OrnamentStyle;
  label: string;
  description: string;
}> = [
  {
    id: 'pine_berry',
    label: 'Daun Pinus & Beri',
    description: 'Rangkaian ranting cemara hijau berlapis, daun holly, buah beri merah mengilap, dan pita Natal.',
  },
  {
    id: 'reindeer_pine',
    label: 'Rusa Natal & Pohon Cemara',
    description: 'Ilustrasi vektor rusa kutub bertanduk bercabang dengan siluet pohon cemara dan bintang kecil.',
  },
  {
    id: 'fairy_lights',
    label: 'Fairy Lights & Lonceng Emas',
    description: 'Untaian lampu gantung hangat berkilau lembut bersama lonceng Natal emas dan bola hias.',
  },
  {
    id: 'complete',
    label: 'Kombinasi Lengkap',
    description: 'Paduan menyeluruh fairy lights, lonceng emas, ranting pinus beri merah, dan siluet rusa kutub.',
  },
  {
    id: 'none',
    label: 'Minimalis',
    description: 'Tampilan bersih tipografis tanpa ornamen dekorasi sudut atau pembatas tambahan.',
  },
];

export const PARTICLE_OPTIONS: Array<{
  id: ParticleType;
  label: string;
  description: string;
}> = [
  {
    id: 'snowflakes',
    label: 'Salju Putih (Snowflakes)',
    description: 'Kepingan salju kristal 6-sisi berwarna putih bersih hingga biru es lembut yang melayang alami.',
  },
  {
    id: 'holly_pine',
    label: 'Daun & Beri Natal',
    description: 'Kelopak daun pinus/holly hijau segar dan buah beri merah yang melayang perlahan.',
  },
  {
    id: 'golden_sparkles',
    label: 'Kilau Bintang Emas',
    description: 'Bintang 4-sisi & 5-sisi berwarna emas hangat yang jatuh dengan efek berkelip lembut.',
  },
  {
    id: 'none',
    label: 'Matikan Partikel',
    description: 'Tanpa partikel jatuh untuk tampilan ekstra tenang dan ringan di semua perangkat.',
  },
];

export const ORNAMENT_INTENSITY_OPTIONS: Array<{
  id: OrnamentIntensity;
  label: string;
  description: string;
}> = [
  {
    id: 'minimal',
    label: 'Tenang / Minimal',
    description: 'Ornamen sudut lembut dan rapi tanpa dekorasi tambahan di sisi luar desktop.',
  },
  {
    id: 'festive',
    label: 'Meriah / Festive',
    description: 'Ornamen desktop diperbesar proporsional lengkap dengan hiasan sisi kiri-kanan layar lebar.',
  },
  {
    id: 'super_festive',
    label: 'Super Meriah / Full Festive',
    description: 'Skala maksimal di desktop, rangkaian pohon berhias, rusa & kereta, lilin, kado, serta partikel ekstra.',
  },
];

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  presetId: 'classic_crimson_pine',
  customColors: {
    primary: null,
    background: null,
    accent: null,
  },
  ornamentStyle: 'pine_berry',
  ornamentIntensity: 'festive',
  particleType: 'snowflakes',
  particlesEnabled: true,
};

export function isValidHexColor(hex: unknown): hex is string {
  return typeof hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(hex.trim());
}

function parseHexRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16) || 0,
    g: parseInt(clean.slice(2, 4), 16) || 0,
    b: parseInt(clean.slice(4, 6), 16) || 0,
  };
}

function toHex({ r, g, b }: { r: number; g: number; b: number }): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return toHex({
    r: a.r * (1 - w) + b.r * w,
    g: a.g * (1 - w) + b.g * w,
    b: a.b * (1 - w) + b.b * w,
  });
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = parseHexRgb(hex);
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function isDarkHex(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.34;
}

const VALID_ORNAMENT_STYLES: ReadonlyArray<OrnamentStyle> = [
  'pine_berry',
  'reindeer_pine',
  'fairy_lights',
  'complete',
  'none',
];

const VALID_PARTICLE_TYPES: ReadonlyArray<ParticleType> = [
  'snowflakes',
  'holly_pine',
  'golden_sparkles',
  'none',
];

const VALID_ORNAMENT_INTENSITIES: ReadonlyArray<OrnamentIntensity> = [
  'minimal',
  'festive',
  'super_festive',
];

export function normalizeThemeConfig(
  raw?: (Partial<Omit<ThemeConfig, 'ornamentStyle'>> & { ornamentStyle?: string }) | null
): ThemeConfig {
  const presetId: ThemePresetId =
    raw?.presetId && raw.presetId in THEME_PRESETS ? raw.presetId : 'classic_crimson_pine';
  const preset = THEME_PRESETS[presetId];

  let ornamentStyle: OrnamentStyle = preset.defaultOrnament;
  if (raw?.ornamentStyle) {
    if (raw.ornamentStyle === 'stars_lights') {
      ornamentStyle = 'fairy_lights';
    } else if (raw.ornamentStyle === 'snowflakes') {
      ornamentStyle = 'reindeer_pine';
    } else if (VALID_ORNAMENT_STYLES.includes(raw.ornamentStyle as OrnamentStyle)) {
      ornamentStyle = raw.ornamentStyle as OrnamentStyle;
    }
  }

  let particleType: ParticleType = preset.defaultParticleType;
  if (raw?.particleType && VALID_PARTICLE_TYPES.includes(raw.particleType)) {
    particleType = raw.particleType;
  } else if (raw?.particlesEnabled === false) {
    particleType = 'none';
  }

  const ornamentIntensity: OrnamentIntensity =
    raw?.ornamentIntensity && VALID_ORNAMENT_INTENSITIES.includes(raw.ornamentIntensity)
      ? raw.ornamentIntensity
      : 'festive';

  const particlesEnabled = particleType !== 'none';

  return {
    presetId,
    customColors: {
      primary: isValidHexColor(raw?.customColors?.primary) ? raw!.customColors!.primary!.trim() : null,
      background: isValidHexColor(raw?.customColors?.background)
        ? raw!.customColors!.background!.trim()
        : null,
      accent: isValidHexColor(raw?.customColors?.accent) ? raw!.customColors!.accent!.trim() : null,
    },
    ornamentStyle,
    ornamentIntensity,
    particleType,
    particlesEnabled,
  };
}

export interface ResolvedThemeTokens {
  preset: ThemePresetDefinition;
  config: ThemeConfig;
  isDarkBackground: boolean;
  primary: string;
  onPrimary: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  onAccent: string;
  gateBackground: string;
  gateSurface: string;
  gateText: string;
  gateMuted: string;
  headingColor: string;
  badgeDanger: string;
  cssVars: CSSProperties;
}

export function resolveThemeTokens(raw?: Partial<ThemeConfig> | null): ResolvedThemeTokens {
  const config = normalizeThemeConfig(raw);
  const preset = THEME_PRESETS[config.presetId];

  const primary = config.customColors.primary || preset.defaultColors.primary;
  const background = config.customColors.background || preset.defaultColors.background;
  const accent = config.customColors.accent || preset.defaultColors.accent;

  const isDarkBackground = isDarkHex(background);
  const isDarkPrimary = isDarkHex(primary);
  const isDarkAccent = isDarkHex(accent);

  const text = isDarkBackground ? '#F5F2EA' : '#1D2420';
  const textMuted = isDarkBackground ? '#B7C2D1' : '#56625B';

  const surface = isDarkBackground
    ? preset.cardStyle === 'glass'
      ? 'rgba(255, 255, 255, 0.06)'
      : mixHex(background, '#FFFFFF', 0.07)
    : '#FFFFFF';

  const surfaceAlt = isDarkBackground
    ? mixHex(background, '#FFFFFF', 0.04)
    : mixHex(background, '#D9CEB8', 0.28);

  const border = isDarkBackground
    ? 'rgba(229, 202, 141, 0.24)'
    : mixHex(background, '#9E937B', 0.28);

  const onPrimary = isDarkPrimary ? '#FAF7F2' : '#131F1A';
  const onAccent = isDarkAccent ? '#FAF7F2' : '#16201B';

  // Gate uses preset gateBackground unless user customized background/primary explicitly
  const gateBackground = config.customColors.background
    ? isDarkBackground
      ? background
      : isDarkPrimary
        ? primary
        : preset.gateBackground
    : preset.gateBackground;

  const gateDark = isDarkHex(gateBackground);
  const gateText = gateDark ? '#FAF7F2' : '#1D2420';
  const gateMuted = gateDark ? 'rgba(250, 247, 242, 0.78)' : '#56625B';
  const gateSurface = gateDark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(255, 255, 255, 0.72)';

  const headingColor = isDarkBackground
    ? isDarkPrimary
      ? '#F5F2EA'
      : primary
    : isDarkPrimary
      ? primary
      : '#1D2420';

  const badgeDanger = isDarkBackground ? '#F29494' : '#9B2C2C';

  const cssVars = {
    '--t-primary': primary,
    '--t-on-primary': onPrimary,
    '--t-bg': background,
    '--t-surface': surface,
    '--t-surface-alt': surfaceAlt,
    '--t-text': text,
    '--t-muted': textMuted,
    '--t-border': border,
    '--t-accent': accent,
    '--t-on-accent': onAccent,
    '--t-gate-bg': gateBackground,
    '--t-gate-surface': gateSurface,
    '--t-gate-text': gateText,
    '--t-gate-muted': gateMuted,
    '--t-heading': headingColor,
    '--t-danger': badgeDanger,
    '--t-secondary': preset.secondaryCrimsonOrWarm,
  } as CSSProperties;

  return {
    preset,
    config,
    isDarkBackground,
    primary,
    onPrimary,
    background,
    surface,
    surfaceAlt,
    text,
    textMuted,
    border,
    accent,
    onAccent,
    gateBackground,
    gateSurface,
    gateText,
    gateMuted,
    headingColor,
    badgeDanger,
    cssVars,
  };
}
