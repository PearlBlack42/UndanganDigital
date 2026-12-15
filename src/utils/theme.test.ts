import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANIMATION_MODE_OPTIONS,
  ORNAMENT_INTENSITY_OPTIONS,
  ORNAMENT_OPTIONS,
  ORNAMENT_SECTION_OPTIONS,
  PARTICLE_OPTIONS,
  THEME_CATALOG_CATEGORIES,
  THEME_PRESETS,
  THEME_PRESET_LIST,
  TYPOGRAPHY_PRESET_LIST,
  getRelativeLuminance,
  isDarkHex,
  normalizeThemeConfig,
  resolveThemeTokens,
  shouldShowSectionOrnaments,
} from './theme';

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

test('all 27 theme presets (including 10+ cultural/ethnic), 23 ornament styles, 4 intensities, 9 particle types, 6 typography presets, and 3 animation modes are defined', () => {
  assert.equal(THEME_PRESET_LIST.length, 27);
  assert.equal(ORNAMENT_OPTIONS.length, 23);
  assert.equal(ORNAMENT_INTENSITY_OPTIONS.length, 4);
  assert.equal(PARTICLE_OPTIONS.length, 9);
  assert.equal(TYPOGRAPHY_PRESET_LIST.length, 6);
  assert.equal(ANIMATION_MODE_OPTIONS.length, 3);
  assert.equal(ORNAMENT_SECTION_OPTIONS.length, 11);
  assert.equal(THEME_CATALOG_CATEGORIES.length, 6);

  const culturalPresets = THEME_PRESET_LIST.filter((p) => p.catalogCategory === 'cultural');
  assert.ok(culturalPresets.length >= 10);

  // Verify every preset resolves cleanly with readable heading/text contrast on its background
  for (const preset of THEME_PRESET_LIST) {
    const tokens = resolveThemeTokens({ presetId: preset.id });
    assert.equal(tokens.preset.id, preset.id);
    assert.ok(
      contrastRatio(tokens.text, tokens.background) >= 4.5,
      `Body text contrast too low for ${preset.id}`
    );
    assert.ok(
      contrastRatio(tokens.headingColor, tokens.background) >= 3.0,
      `Heading contrast too low for ${preset.id}`
    );
    assert.ok(
      contrastRatio(tokens.gateText, tokens.gateBackground) >= 4.5,
      `Gate text contrast too low for ${preset.id}`
    );
  }

  // Spot check key cultural & modern presets
  const jawa = resolveThemeTokens({ presetId: 'jawa_klasik_gebyok' });
  assert.equal(jawa.config.ornamentStyle, 'jawa_batik_gebyok');
  assert.equal(jawa.config.typographyPreset, 'heritage_serif');

  const moroccan = resolveThemeTokens({ presetId: 'moroccan_arabesque' });
  assert.equal(moroccan.isDarkBackground, true);
  assert.equal(moroccan.config.ornamentStyle, 'moroccan_arabesque');

  const japan = resolveThemeTokens({ presetId: 'japan_wabi_sabi_sakura' });
  assert.equal(japan.config.ornamentStyle, 'japan_sakura_washi');
  assert.equal(japan.config.particleType, 'sakura_petals');

  const vogue = resolveThemeTokens({ presetId: 'editorial_vogue_monochrome' });
  assert.equal(vogue.config.ornamentStyle, 'editorial_monochrome');
  assert.equal(vogue.config.particleType, 'none');
  assert.equal(vogue.config.particlesEnabled, false);
});

test('custom color overrides (including secondary), typography, animationMode, and section ornament hiding work cleanly', () => {
  const darkCustom = resolveThemeTokens({
    presetId: 'winter_snow_sage',
    customColors: {
      primary: '#E0B860',
      secondary: '#7C2D12',
      background: '#111827',
      accent: '#F59E0B',
    },
    ornamentStyle: 'complete',
    ornamentIntensity: 'minimal',
    particleType: 'none',
    particlesEnabled: false,
    typographyPreset: 'editorial_vogue',
    animationMode: 'lite',
    ornamentHiddenSections: ['rsvp', 'rundown'],
  });

  assert.equal(darkCustom.background, '#111827');
  assert.equal(darkCustom.secondary, '#7C2D12');
  assert.equal(darkCustom.isDarkBackground, true);
  assert.equal(darkCustom.text, '#F5F2EA');
  assert.equal(darkCustom.onPrimary, '#131F1A');
  assert.equal(darkCustom.config.ornamentIntensity, 'minimal');
  assert.equal(darkCustom.config.particleType, 'none');
  assert.equal(darkCustom.config.particlesEnabled, false);
  assert.equal(darkCustom.animationMode, 'lite');
  assert.ok(darkCustom.headingFont.includes('Playfair Display'));

  assert.equal(shouldShowSectionOrnaments(true, darkCustom.config, 'hero'), true);
  assert.equal(shouldShowSectionOrnaments(true, darkCustom.config, 'rsvp'), false);
  assert.equal(shouldShowSectionOrnaments(false, darkCustom.config, 'hero'), false);

  const hiddenAll = normalizeThemeConfig({
    ...darkCustom.config,
    particleType: 'golden_sparkles',
    ornamentIntensity: 'hidden',
  });
  assert.equal(shouldShowSectionOrnaments(true, hiddenAll, 'hero'), false);
  assert.equal(hiddenAll.particlesEnabled, false);
});

test('normalizeThemeConfig safely backfills legacy ornament names, intensities, and particle flags', () => {
  const fallback = normalizeThemeConfig(undefined);
  assert.equal(fallback.presetId, 'classic_crimson_pine');
  assert.equal(fallback.customColors.primary, null);
  assert.equal(fallback.customColors.secondary, null);
  assert.equal(fallback.ornamentIntensity, 'festive');
  assert.equal(fallback.particleType, 'snowflakes');
  assert.equal(fallback.animationMode, 'full');
  assert.equal(fallback.typographyPreset, 'classic_editorial');
  assert.deepEqual(fallback.ornamentHiddenSections, []);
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
  assert.ok(THEME_PRESETS.tionghoa_chinoiserie.defaultParticleType === 'lantern_sparkles');
});
