import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ORNAMENT_INTENSITY_OPTIONS,
  ORNAMENT_OPTIONS,
  PARTICLE_OPTIONS,
  THEME_PRESET_LIST,
  isDarkHex,
  normalizeThemeConfig,
  resolveThemeTokens,
} from './theme';

test('all 4 theme presets, 5 ornament themes, 3 intensities, and 4 particle types are defined and contrast-safe', () => {
  assert.equal(THEME_PRESET_LIST.length, 4);
  assert.equal(ORNAMENT_OPTIONS.length, 5);
  assert.equal(ORNAMENT_INTENSITY_OPTIONS.length, 3);
  assert.equal(PARTICLE_OPTIONS.length, 4);

  const crimson = resolveThemeTokens({ presetId: 'classic_crimson_pine' });
  assert.equal(crimson.isDarkBackground, false);
  assert.equal(crimson.config.ornamentStyle, 'pine_berry');
  assert.equal(crimson.config.ornamentIntensity, 'festive');
  assert.equal(crimson.config.particleType, 'snowflakes');
  assert.equal(crimson.preset.cardStyle, 'classic');

  const navy = resolveThemeTokens({ presetId: 'midnight_navy_gold', ornamentIntensity: 'super_festive' });
  assert.equal(navy.isDarkBackground, true);
  assert.equal(navy.preset.cardStyle, 'glass');
  assert.equal(navy.config.ornamentStyle, 'fairy_lights');
  assert.equal(navy.config.ornamentIntensity, 'super_festive');
  assert.equal(navy.config.particleType, 'golden_sparkles');
  assert.equal(navy.text, '#F5F2EA');

  const sage = resolveThemeTokens({ presetId: 'winter_snow_sage' });
  assert.equal(sage.config.ornamentStyle, 'reindeer_pine');
  assert.equal(sage.config.particleType, 'snowflakes');

  const ginger = resolveThemeTokens({ presetId: 'warm_ivory_gingerbread' });
  assert.equal(ginger.config.ornamentStyle, 'complete');
  assert.equal(ginger.config.particleType, 'holly_pine');
});

test('custom color overrides apply cleanly and derive readable text colors', () => {
  const darkCustom = resolveThemeTokens({
    presetId: 'winter_snow_sage',
    customColors: {
      primary: '#E0B860',
      background: '#111827',
      accent: '#F59E0B',
    },
    ornamentStyle: 'complete',
    ornamentIntensity: 'minimal',
    particleType: 'none',
    particlesEnabled: false,
  });

  assert.equal(darkCustom.background, '#111827');
  assert.equal(darkCustom.isDarkBackground, true);
  assert.equal(darkCustom.text, '#F5F2EA');
  assert.equal(darkCustom.onPrimary, '#131F1A');
  assert.equal(darkCustom.config.ornamentIntensity, 'minimal');
  assert.equal(darkCustom.config.particleType, 'none');
  assert.equal(darkCustom.config.particlesEnabled, false);
});

test('normalizeThemeConfig safely backfills legacy ornament names, intensities, and particle flags', () => {
  const fallback = normalizeThemeConfig(undefined);
  assert.equal(fallback.presetId, 'classic_crimson_pine');
  assert.equal(fallback.customColors.primary, null);
  assert.equal(fallback.ornamentIntensity, 'festive');
  assert.equal(fallback.particleType, 'snowflakes');
  assert.equal(isDarkHex('#0B1629'), true);
  assert.equal(isDarkHex('#FAF5EC'), false);

  const legacyNavy = normalizeThemeConfig({
    presetId: 'midnight_navy_gold',
    ornamentStyle: 'stars_lights',
    particlesEnabled: false,
  });
  assert.equal(legacyNavy.ornamentStyle, 'fairy_lights');
  assert.equal(legacyNavy.ornamentIntensity, 'festive');
  assert.equal(legacyNavy.particleType, 'none');
  assert.equal(legacyNavy.particlesEnabled, false);
});
