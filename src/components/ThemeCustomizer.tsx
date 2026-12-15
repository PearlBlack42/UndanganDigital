import { useMemo, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Monitor,
  Palette,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  Type,
  X,
  Zap,
} from 'lucide-react';
import type {
  AnimationMode,
  EventConfig,
  OrnamentIntensity,
  OrnamentSectionKey,
  OrnamentStyle,
  ParticleType,
  ThemeCatalogCategory,
  ThemeConfig,
  ThemePresetId,
  TypographyPresetId,
} from '../types/event';
import { generateCopywritingPreset } from '../data/contentPresets';
import { getCategoryMeta } from '../utils/eventTemplates';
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
  isDarkHex,
  resolveThemeTokens,
  type ThemePresetDefinition,
} from '../utils/theme';
import { CornerOrnaments, SectionOrnamentDivider, TopFairyLightsGarland } from './FestiveOrnaments';

interface ThemeCustomizerProps {
  event: EventConfig;
  draftTheme: ThemeConfig;
  saving: boolean;
  errorMsg: string | null;
  onChangeTheme: (next: ThemeConfig) => void;
  onSaveTheme: () => void;
  onQuickPreviewPreset?: (presetId: ThemePresetId) => void;
  onApplyCopywritingForTheme?: (presetId: ThemePresetId) => void;
}

export function ThemeCustomizer({
  event,
  draftTheme,
  saving,
  errorMsg,
  onChangeTheme,
  onSaveTheme,
  onQuickPreviewPreset,
  onApplyCopywritingForTheme,
}: ThemeCustomizerProps) {
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [catalogCategory, setCatalogCategory] = useState<ThemeCatalogCategory>('all');
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickPreviewPresetId, setQuickPreviewPresetId] = useState<ThemePresetId | null>(null);
  const [quickPreviewDevice, setQuickPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [ornamentSearch, setOrnamentSearch] = useState('');
  const [pendingCopyPresetId, setPendingCopyPresetId] = useState<ThemePresetId | null>(null);

  const resolved = resolveThemeTokens(draftTheme);
  const currentPreset = THEME_PRESETS[draftTheme.presetId];
  const category = event.eventCategory || 'corporate_christmas';
  const categoryMeta = getCategoryMeta(category);

  const categoryCounts = useMemo(() => {
    const counts: Record<ThemeCatalogCategory, number> = {
      all: THEME_PRESET_LIST.length,
      cultural: 0,
      modern: 0,
      editorial: 0,
      celebration: 0,
      seasonal: 0,
    };
    for (const p of THEME_PRESET_LIST) {
      counts[p.catalogCategory] += 1;
    }
    return counts;
  }, []);

  const displayedPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return THEME_PRESET_LIST.filter((p) => {
      if (catalogCategory !== 'all' && p.catalogCategory !== catalogCategory) {
        return false;
      }
      if (onlyRecommended) {
        const matchesCat =
          p.category === category ||
          (category === 'general_event' &&
            (p.catalogCategory === 'cultural' || p.catalogCategory === 'editorial'));
        if (!matchesCat) return false;
      }
      if (q) {
        const hay = `${p.name} ${p.tagline} ${p.regionOrOrigin || ''} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const aMatch = a.category === category ? 0 : 1;
      const bMatch = b.category === category ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [catalogCategory, onlyRecommended, searchQuery, category]);

  const displayedOrnaments = useMemo(() => {
    const q = ornamentSearch.trim().toLowerCase();
    if (!q) return ORNAMENT_OPTIONS;
    return ORNAMENT_OPTIONS.filter((opt) =>
      `${opt.label} ${opt.description}`.toLowerCase().includes(q)
    );
  }, [ornamentSearch]);

  const handleSelectPreset = (presetId: ThemePresetId) => {
    const preset = THEME_PRESETS[presetId];
    const changed = presetId !== draftTheme.presetId;
    onChangeTheme({
      ...draftTheme,
      presetId,
      customColors: {
        primary: null,
        secondary: null,
        background: null,
        accent: null,
      },
      ornamentStyle: preset.defaultOrnament,
      ornamentIntensity:
        draftTheme.ornamentIntensity === 'hidden'
          ? 'festive'
          : draftTheme.ornamentIntensity || 'festive',
      particleType: preset.defaultParticleType,
      particlesEnabled: preset.defaultParticles,
      typographyPreset: preset.defaultTypography,
    });
    if (changed && onApplyCopywritingForTheme) {
      setPendingCopyPresetId(presetId);
    }
  };

  const handleResetColors = () => {
    onChangeTheme({
      ...draftTheme,
      customColors: {
        primary: null,
        secondary: null,
        background: null,
        accent: null,
      },
    });
  };

  const toggleHiddenSection = (section: OrnamentSectionKey) => {
    const current = draftTheme.ornamentHiddenSections || [];
    const exists = current.includes(section);
    const next = exists ? current.filter((s) => s !== section) : [...current, section];
    onChangeTheme({
      ...draftTheme,
      ornamentHiddenSections: next,
    });
  };

  const hasCustomColor = Boolean(
    draftTheme.customColors.primary ||
      draftTheme.customColors.secondary ||
      draftTheme.customColors.background ||
      draftTheme.customColors.accent
  );

  const quickPreviewPreset: ThemePresetDefinition | null = quickPreviewPresetId
    ? THEME_PRESETS[quickPreviewPresetId]
    : null;
  const quickPreviewTokens = quickPreviewPreset
    ? resolveThemeTokens({
        presetId: quickPreviewPreset.id,
        customColors: { primary: null, secondary: null, background: null, accent: null },
        ornamentStyle: quickPreviewPreset.defaultOrnament,
        ornamentIntensity: 'festive',
        particleType: quickPreviewPreset.defaultParticleType,
        particlesEnabled: quickPreviewPreset.defaultParticles,
        typographyPreset: quickPreviewPreset.defaultTypography,
        animationMode: draftTheme.animationMode || 'full',
      })
    : null;

  const hiddenSections = resolved.config.ornamentHiddenSections || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
            Studio Tema &amp; Identitas Visual
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
            Katalog Tema ({THEME_PRESET_LIST.length} Pilihan), Budaya, Ornamen &amp; Animasi
          </h1>
          <p className="mt-1 text-sm text-[#4A554E]">
            Pilih tema Nusantara, internasional, editorial, atau modern untuk {categoryMeta.shortLabel}; sesuaikan warna, tipografi, ornamen per-section, serta mode animasi.
          </p>
        </div>

        <button
          type="button"
          onClick={onSaveTheme}
          disabled={saving}
          className="min-h-[44px] w-full bg-[#13382C] px-6 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60 sm:w-auto cursor-pointer"
        >
          {saving ? 'Menyimpan Tema...' : 'Simpan Tema & Terapkan'}
        </button>
      </div>

      {errorMsg ? (
        <p
          role="alert"
          className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-3 text-sm text-[#9B2C2C]"
        >
          {errorMsg}
        </p>
      ) : null}

      {pendingCopyPresetId && onApplyCopywritingForTheme ? (
        <div
          role="region"
          aria-label="Konfirmasi pembaruan kata-kata tema"
          data-testid="copywriting-refresh-banner"
          className="flex flex-col justify-between gap-3 border border-[#7E632E]/45 bg-[#FFFDF7] p-4 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7E632E]">
              Perbarui Kata-Kata Undangan Sesuai Tema Baru?
            </p>
            <p className="mt-1 text-xs text-[#2F3A34]">
              Tema <strong>{THEME_PRESETS[pendingCopyPresetId].name}</strong> memiliki nuansa{' '}
              <strong>{generateCopywritingPreset(category, pendingCopyPresetId).toneLabel}</strong>{' '}
              (salam pembuka, kutipan/doa, label sesi, &amp; pesan WA). Editan teks manual Anda tidak akan ditimpa tanpa persetujuan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onApplyCopywritingForTheme(pendingCopyPresetId);
                setPendingCopyPresetId(null);
              }}
              className="min-h-[38px] cursor-pointer bg-[#13382C] px-3.5 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D]"
            >
              Perbarui Kata-Kata Sesuai Tema Baru
            </button>
            <button
              type="button"
              onClick={() => setPendingCopyPresetId(null)}
              className="min-h-[38px] cursor-pointer border border-[#D4CCB8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#2F3A34] hover:bg-[#EFE9DC]"
            >
              Pertahankan Teks Saya
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Katalog Preset Tema Terstruktur */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
                1. Katalog Tema ({displayedPresets.length} Ditampilkan)
              </h2>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#2F3A34]">
                <input
                  type="checkbox"
                  checked={onlyRecommended}
                  onChange={(e) => setOnlyRecommended(e.target.checked)}
                  className="h-4 w-4 accent-[#13382C]"
                />
                <span>Cocok untuk {categoryMeta.shortLabel}</span>
              </label>
            </div>

            {/* Category Filter Pills */}
            <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Filter kategori tema">
              {THEME_CATALOG_CATEGORIES.map((cat) => {
                const active = catalogCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCatalogCategory(cat.id)}
                    className={`min-h-[36px] cursor-pointer border px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                        : 'border-[#E5DEC9] bg-[#FAF7F2] text-[#4A554E] hover:bg-[#EFE9DC]'
                    }`}
                  >
                    {cat.label} ({categoryCounts[cat.id]})
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6A756E]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari tema (mis. Jawa, Bali, Sakura, Monokrom, Boho)..."
                aria-label="Cari preset tema"
                className="min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] pr-3 pl-9 text-xs text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Theme Cards Grid */}
            {displayedPresets.length === 0 ? (
              <p className="mt-4 border border-[#E5DEC9] bg-[#FAF7F2] p-4 text-center text-xs text-[#5A665F]">
                Tidak ada tema yang cocok dengan filter saat ini.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {displayedPresets.map((preset) => {
                  const isSelected = draftTheme.presetId === preset.id;
                  const isRecommended = preset.category === category;
                  return (
                    <div
                      key={preset.id}
                      data-testid={`theme-card-${preset.id}`}
                      className={`flex flex-col justify-between border p-4 transition-colors ${
                        isSelected
                          ? 'border-[#13382C] bg-[#F3F8F5]'
                          : 'border-[#E5DEC9] bg-[#FAF7F2]'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-1.5">
                          <span className="text-sm font-semibold text-[#1D2420]">
                            {preset.name}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7E632E]">
                            {isRecommended ? '★ ' : ''}
                            {preset.regionOrOrigin || preset.tagline}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5A665F]">
                          {preset.description}
                        </p>
                      </div>

                      <div className="mt-3 space-y-2.5 border-t border-[#E5DEC9]/80 pt-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            aria-hidden="true"
                            title="Primary"
                            className="h-4 w-4 border border-black/15"
                            style={{ backgroundColor: preset.defaultColors.primary }}
                          />
                          <span
                            aria-hidden="true"
                            title="Secondary"
                            className="h-4 w-4 border border-black/15"
                            style={{ backgroundColor: preset.secondaryCrimsonOrWarm }}
                          />
                          <span
                            aria-hidden="true"
                            title="Background"
                            className="h-4 w-4 border border-black/15"
                            style={{ backgroundColor: preset.defaultColors.background }}
                          />
                          <span
                            aria-hidden="true"
                            title="Accent"
                            className="h-4 w-4 border border-black/15"
                            style={{ backgroundColor: preset.defaultColors.accent }}
                          />
                          {isSelected ? (
                            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[#13382C]">
                              <Check className="h-3.5 w-3.5" />
                              <span>Aktif</span>
                            </span>
                          ) : null}
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSelectPreset(preset.id)}
                            aria-pressed={isSelected}
                            className={`min-h-[36px] flex-1 cursor-pointer px-2.5 py-1 text-xs font-semibold transition-colors ${
                              isSelected
                                ? 'bg-[#13382C] text-[#FAF7F2]'
                                : 'border border-[#13382C] bg-white text-[#13382C] hover:bg-[#F3F8F5]'
                            }`}
                          >
                            {isSelected ? 'Tema Aktif' : 'Terapkan Tema'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuickPreviewPresetId(preset.id)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 border border-[#D4CCB8] bg-white px-2.5 py-1 text-xs font-medium text-[#2F3A34] hover:bg-[#EFE9DC]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Preview Cepat</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Kustomisasi Warna (Primary, Secondary, Background, Accent) */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <Palette className="mt-1 h-4 w-4 shrink-0 text-[#7E632E]" />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
                    2. Kustomisasi Warna (Override)
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5A665F]">
                    Sesuaikan aksen warna utama, sekunder, latar, dan emas agar selaras dengan identitas acara.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetColors}
                disabled={!hasCustomColor}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D4CCB8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#1D2420] hover:bg-[#EFE9DC] disabled:opacity-45 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Warna Tema</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  key: 'primary' as const,
                  id: 'color-primary',
                  label: 'Warna Utama (Primary)',
                  value: resolved.primary,
                  defaultHex: currentPreset.defaultColors.primary,
                },
                {
                  key: 'secondary' as const,
                  id: 'color-secondary',
                  label: 'Warna Sekunder',
                  value: resolved.secondary,
                  defaultHex: currentPreset.secondaryCrimsonOrWarm,
                },
                {
                  key: 'background' as const,
                  id: 'color-background',
                  label: 'Warna Latar (Background)',
                  value: resolved.background,
                  defaultHex: currentPreset.defaultColors.background,
                },
                {
                  key: 'accent' as const,
                  id: 'color-accent',
                  label: 'Warna Aksen (Accent)',
                  value: resolved.accent,
                  defaultHex: currentPreset.defaultColors.accent,
                },
              ].map((item) => (
                <div key={item.key} className="border border-[#E5DEC9] bg-[#FAF7F2] p-3.5">
                  <label
                    htmlFor={item.id}
                    className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
                  >
                    {item.label}
                  </label>
                  <div className="mt-2.5 flex items-center gap-3">
                    <input
                      id={item.id}
                      type="color"
                      value={item.value}
                      onChange={(e) =>
                        onChangeTheme({
                          ...draftTheme,
                          customColors: {
                            ...draftTheme.customColors,
                            [item.key]: e.target.value,
                          },
                        })
                      }
                      className="h-10 w-12 cursor-pointer border border-[#D4CCB8] bg-white p-0.5"
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold uppercase text-[#1D2420]">
                        {item.value}
                      </p>
                      <p className="font-mono text-[11px] text-[#6A756E]">
                        Default: {item.defaultHex}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Preset Tipografi Aman */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <div className="flex items-start gap-2.5">
              <Type className="mt-1 h-4 w-4 shrink-0 text-[#7E632E]" />
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
                  3. Gaya Tipografi (Heading &amp; Body)
                </h2>
                <p className="mt-1 text-xs text-[#5A665F]">
                  Pasangan font terkurasi agar undangan selalu tajam, proporsional, dan mudah dibaca di semua ukuran layar.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {TYPOGRAPHY_PRESET_LIST.map((tp) => {
                const active = (resolved.config.typographyPreset || currentPreset.defaultTypography) === tp.id;
                return (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() =>
                      onChangeTheme({
                        ...draftTheme,
                        typographyPreset: tp.id as TypographyPresetId,
                      })
                    }
                    aria-pressed={active}
                    className={`min-h-[44px] border p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#13382C] bg-[#F3F8F5]'
                        : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#7E632E]">
                        {tp.name}
                      </span>
                      {active ? (
                        <span className="text-[11px] font-semibold text-[#13382C]">Aktif</span>
                      ) : null}
                    </div>
                    <p
                      className="mt-1 text-lg font-semibold text-[#1D2420]"
                      style={{ fontFamily: tp.headingFamily }}
                    >
                      {tp.sampleHeading}
                    </p>
                    <p
                      className="mt-0.5 text-xs text-[#5A665F]"
                      style={{ fontFamily: tp.bodyFamily }}
                    >
                      {tp.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Tema Ornamen Dekorasi */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
                  4. Motif Ornamen SVG ({ORNAMENT_OPTIONS.length} Gaya)
                </h2>
                <p className="mt-1 text-xs text-[#5A665F]">
                  Pilih motif bingkai sudut, pembatas section, dan dekorasi footer khas budaya atau perayaan.
                </p>
              </div>
            </div>

            <div className="relative mt-3">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6A756E]" />
              <input
                type="search"
                value={ornamentSearch}
                onChange={(e) => setOrnamentSearch(e.target.value)}
                placeholder="Cari ornamen (mis. Batik, Bali, Sakura, Arabesque, Balon)..."
                aria-label="Cari motif ornamen"
                className="min-h-[38px] w-full border border-[#D4CCB8] bg-[#FAF7F2] pr-3 pl-9 text-xs text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-3 grid max-h-72 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {displayedOrnaments.map((opt) => {
                const active = resolved.config.ornamentStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeTheme({ ...draftTheme, ornamentStyle: opt.id as OrnamentStyle })
                    }
                    aria-pressed={active}
                    className={`min-h-[44px] border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#13382C] bg-[#F3F8F5]'
                        : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#1D2420]">{opt.label}</p>
                      {active ? (
                        <span className="text-[11px] font-semibold text-[#13382C]">Aktif</span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#5A665F]">{opt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Kepadatan Ornamen & Kontrol Per-Section */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
              5. Kepadatan &amp; Visibilitas Ornamen
            </h2>
            <p className="mt-1 text-xs text-[#5A665F]">
              Atur kepadatan ornamen secara menyeluruh atau sembunyikan ornamen di section tertentu agar teks undangan tetap bersih.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ORNAMENT_INTENSITY_OPTIONS.map((opt) => {
                const active = resolved.config.ornamentIntensity === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeTheme({
                        ...draftTheme,
                        ornamentIntensity: opt.id as OrnamentIntensity,
                      })
                    }
                    aria-pressed={active}
                    className={`min-h-[44px] border p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#13382C] bg-[#F3F8F5]'
                        : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1D2420]">{opt.label}</p>
                      {active ? (
                        <span className="text-[11px] font-semibold text-[#13382C]">Aktif</span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5A665F]">{opt.description}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-[#EFE9DC] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2F3A34]">
                  Tampilkan / Sembunyikan Ornamen Per-Section
                </p>
                {hiddenSections.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onChangeTheme({ ...draftTheme, ornamentHiddenSections: [] })}
                    className="cursor-pointer text-xs font-semibold text-[#13382C] underline underline-offset-4"
                  >
                    Tampilkan di Semua Section
                  </button>
                ) : null}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {ORNAMENT_SECTION_OPTIONS.map((sec) => {
                  const isHidden = hiddenSections.includes(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => toggleHiddenSection(sec.id)}
                      aria-pressed={!isHidden}
                      className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-xs font-medium transition-colors ${
                        isHidden
                          ? 'border-[#D4CCB8] bg-[#FAF7F2] text-[#6A756E] line-through'
                          : 'border-[#13382C]/40 bg-[#F3F8F5] text-[#13382C]'
                      }`}
                    >
                      {isHidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      <span>{sec.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 6. Partikel Jatuh & Mode Animasi */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-[#7E632E]" />
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
                  6. Partikel Latar ({PARTICLE_OPTIONS.length} Opsi)
                </h2>
                <p className="mt-1 text-xs text-[#5A665F]">
                  Pilih efek partikel ringan atau matikan untuk tampilan ekstra tenang.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PARTICLE_OPTIONS.map((opt) => {
                const active = resolved.config.particleType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeTheme({
                        ...draftTheme,
                        particleType: opt.id as ParticleType,
                        particlesEnabled: opt.id !== 'none',
                      })
                    }
                    aria-pressed={active}
                    className={`min-h-[44px] border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#13382C] bg-[#F3F8F5]'
                        : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1D2420]">{opt.label}</span>
                      {active ? (
                        <span className="text-[11px] font-semibold text-[#13382C]">Aktif</span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#5A665F]">{opt.description}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 border-t border-[#EFE9DC] pt-5">
              <div className="flex items-start gap-2">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#7E632E]" />
                <div>
                  <h3 className="text-sm font-semibold text-[#13382C]">
                    7. Mode Animasi (GPU-Accelerated)
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5A665F]">
                    Seluruh transisi hanya menggunakan <code>transform</code> &amp; <code>opacity</code> serta otomatis menghormati preferensi <code>prefers-reduced-motion</code> perangkat tamu.
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {ANIMATION_MODE_OPTIONS.map((opt) => {
                  const active = resolved.animationMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChangeTheme({
                          ...draftTheme,
                          animationMode: opt.id as AnimationMode,
                        })
                      }
                      aria-pressed={active}
                      className={`min-h-[44px] border p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#13382C] bg-[#F3F8F5]'
                          : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#F3EDE2]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1D2420]">{opt.label}</span>
                        {active ? (
                          <span className="text-[11px] font-semibold text-[#13382C]">Aktif</span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#5A665F]">{opt.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Theme Previewer */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 border border-[#E5DEC9] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DEC9] pb-3.5">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#7E632E] uppercase">
                  Live Preview
                </p>
                <p className="text-sm font-semibold text-[#1D2420]">{resolved.preset.name}</p>
              </div>

              <div className="flex items-center gap-1 border border-[#E5DEC9] bg-[#F3EDE2] p-1">
                <button
                  type="button"
                  onClick={() => setPreviewViewport('desktop')}
                  aria-pressed={previewViewport === 'desktop'}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    previewViewport === 'desktop'
                      ? 'bg-white text-[#13382C] shadow-xs'
                      : 'text-[#5A665F]'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewViewport('mobile')}
                  aria-pressed={previewViewport === 'mobile'}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    previewViewport === 'mobile'
                      ? 'bg-white text-[#13382C] shadow-xs'
                      : 'text-[#5A665F]'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>HP 390px</span>
                </button>
              </div>
            </div>

            {/* Simulated Preview Frame */}
            <div className="mt-4 flex justify-center overflow-x-auto bg-[#F3EDE2] p-3">
              <div
                data-testid="theme-live-preview"
                data-card-style={resolved.preset.cardStyle}
                data-animation-mode={resolved.animationMode}
                className="invitation-root relative w-full overflow-hidden border transition-all duration-200"
                style={{
                  ...resolved.cssVars,
                  maxWidth: previewViewport === 'mobile' ? '320px' : '100%',
                  backgroundColor: resolved.background,
                  color: resolved.text,
                  borderColor: resolved.border,
                }}
              >
                <TopFairyLightsGarland
                  ornamentStyle={resolved.config.ornamentStyle}
                  intensity={resolved.config.ornamentIntensity}
                  compact
                />
                <CornerOrnaments
                  ornamentStyle={resolved.config.ornamentStyle}
                  intensity={resolved.config.ornamentIntensity}
                  isDarkBackground={resolved.isDarkBackground}
                  compact
                />

                {/* Preview Mini Gate Header */}
                <div
                  className="relative border-b px-4 pt-7 pb-4"
                  style={{
                    backgroundColor: resolved.gateBackground,
                    color: resolved.gateText,
                    borderColor: 'rgba(255,255,255,0.14)',
                  }}
                >
                  <CornerOrnaments
                    ornamentStyle={resolved.config.ornamentStyle}
                    intensity={resolved.config.ornamentIntensity}
                    isDarkBackground={isDarkHex(resolved.gateBackground)}
                    compact
                  />
                  <p className="relative text-[10px] tracking-widest uppercase" style={{ color: resolved.accent }}>
                    {event.companyName}
                  </p>
                  <p className="relative mt-1 font-serif text-xl leading-tight font-semibold">
                    {event.eventTitle}
                  </p>
                  <p className="relative mt-1 text-[11px]" style={{ color: resolved.gateMuted }}>
                    Kepada: Sinta Pratiwi — Tamu Undangan
                  </p>
                </div>

                {/* Preview Mini Countdown & Card */}
                <div className="relative space-y-4 p-4">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { v: '07', l: 'Hari' },
                      { v: '01', l: 'Jam' },
                      { v: '42', l: 'Menit' },
                      { v: '18', l: 'Detik' },
                    ].map((c) => (
                      <div
                        key={c.l}
                        className="theme-surface-card border py-2 text-center"
                        style={{
                          backgroundColor: resolved.surface,
                          borderColor: resolved.border,
                        }}
                      >
                        <span
                          className="block font-mono text-sm font-semibold tabular-nums"
                          style={{ color: resolved.headingColor }}
                        >
                          {c.v}
                        </span>
                        <span className="block text-[9px] uppercase" style={{ color: resolved.textMuted }}>
                          {c.l}
                        </span>
                      </div>
                    ))}
                  </div>

                  <SectionOrnamentDivider
                    ornamentStyle={resolved.config.ornamentStyle}
                    accentColor={resolved.accent}
                    intensity={resolved.config.ornamentIntensity}
                    isDarkBackground={resolved.isDarkBackground}
                  />

                  <div
                    className="theme-surface-card theme-classic-frame border p-3.5"
                    style={{
                      backgroundColor: resolved.surface,
                      borderColor: resolved.border,
                    }}
                  >
                    <p className="text-[10px] font-semibold uppercase" style={{ color: resolved.accent }}>
                      Lokasi Acara
                    </p>
                    <p className="mt-0.5 font-serif text-base font-semibold" style={{ color: resolved.headingColor }}>
                      {event.venueName}
                    </p>
                    <p className="mt-1 text-[11px]" style={{ color: resolved.textMuted }}>
                      {event.dresscodeTitle}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <span
                        className="inline-block px-3 py-1.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: resolved.primary,
                          color: resolved.onPrimary,
                        }}
                      >
                        Konfirmasi RSVP
                      </span>
                      <span
                        className="inline-block border px-3 py-1.5 text-[11px] font-medium"
                        style={{
                          borderColor: resolved.border,
                          color: resolved.text,
                        }}
                      >
                        Google Maps
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Preview Modal */}
      {quickPreviewPreset && quickPreviewTokens ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview Cepat ${quickPreviewPreset.name}`}
          data-testid="theme-quick-preview-modal"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-3 sm:p-6"
          onClick={() => setQuickPreviewPresetId(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden border border-[#E5DEC9] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DEC9] bg-[#FAF7F2] px-4 py-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7E632E]">
                  Preview Cepat Tema
                </p>
                <h3 className="font-serif text-lg font-semibold text-[#13382C]">
                  {quickPreviewPreset.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center border border-[#E5DEC9] bg-white p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setQuickPreviewDevice('desktop')}
                    className={`cursor-pointer px-2.5 py-1 font-medium ${
                      quickPreviewDevice === 'desktop' ? 'bg-[#13382C] text-white' : 'text-[#5A665F]'
                    }`}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickPreviewDevice('mobile')}
                    className={`cursor-pointer px-2.5 py-1 font-medium ${
                      quickPreviewDevice === 'mobile' ? 'bg-[#13382C] text-white' : 'text-[#5A665F]'
                    }`}
                  >
                    HP 390px
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setQuickPreviewPresetId(null)}
                  aria-label="Tutup preview cepat"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#D4CCB8] bg-white text-[#1D2420] hover:bg-[#EFE9DC]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto bg-[#E8E1D3] p-4 sm:p-6">
              <div
                className="invitation-root relative mx-auto overflow-hidden border shadow-xl"
                data-card-style={quickPreviewTokens.preset.cardStyle}
                style={{
                  ...quickPreviewTokens.cssVars,
                  maxWidth: quickPreviewDevice === 'mobile' ? '390px' : '100%',
                  backgroundColor: quickPreviewTokens.background,
                  color: quickPreviewTokens.text,
                  borderColor: quickPreviewTokens.border,
                }}
              >
                <TopFairyLightsGarland
                  ornamentStyle={quickPreviewTokens.config.ornamentStyle}
                  intensity="festive"
                  compact={quickPreviewDevice === 'mobile'}
                />
                <CornerOrnaments
                  ornamentStyle={quickPreviewTokens.config.ornamentStyle}
                  intensity="festive"
                  isDarkBackground={quickPreviewTokens.isDarkBackground}
                  compact={quickPreviewDevice === 'mobile'}
                />

                <div
                  className="relative px-6 pt-10 pb-8 text-center"
                  style={{
                    backgroundColor: quickPreviewTokens.gateBackground,
                    color: quickPreviewTokens.gateText,
                  }}
                >
                  <CornerOrnaments
                    ornamentStyle={quickPreviewTokens.config.ornamentStyle}
                    intensity="festive"
                    isDarkBackground={isDarkHex(quickPreviewTokens.gateBackground)}
                    compact
                  />
                  <p className="relative text-xs tracking-widest uppercase" style={{ color: quickPreviewTokens.accent }}>
                    {event.companyName}
                  </p>
                  <h4 className="relative mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                    {event.eventTitle}
                  </h4>
                  <p className="relative mt-2 text-xs" style={{ color: quickPreviewTokens.gateMuted }}>
                    {quickPreviewPreset.description}
                  </p>
                </div>

                <div className="relative space-y-5 p-6">
                  <SectionOrnamentDivider
                    ornamentStyle={quickPreviewTokens.config.ornamentStyle}
                    accentColor={quickPreviewTokens.accent}
                    intensity="festive"
                    isDarkBackground={quickPreviewTokens.isDarkBackground}
                  />

                  <div
                    className="theme-surface-card theme-classic-frame border p-5"
                    style={{
                      backgroundColor: quickPreviewTokens.surface,
                      borderColor: quickPreviewTokens.border,
                    }}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: quickPreviewTokens.accent }}>
                      Contoh Kartu Undangan
                    </p>
                    <h5 className="mt-1 font-serif text-xl font-semibold" style={{ color: quickPreviewTokens.headingColor }}>
                      {event.venueName}
                    </h5>
                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: quickPreviewTokens.textMuted }}>
                      {event.venueAddress}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <span
                        className="px-4 py-2 text-xs font-semibold"
                        style={{
                          backgroundColor: quickPreviewTokens.primary,
                          color: quickPreviewTokens.onPrimary,
                        }}
                      >
                        Buka Undangan
                      </span>
                      <span
                        className="border px-4 py-2 text-xs font-semibold"
                        style={{
                          borderColor: quickPreviewTokens.secondary,
                          color: quickPreviewTokens.headingColor,
                        }}
                      >
                        Simpan Kalender
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E5DEC9] bg-[#FAF7F2] px-4 py-3">
              {onQuickPreviewPreset ? (
                <button
                  type="button"
                  onClick={() => {
                    const id = quickPreviewPreset.id;
                    setQuickPreviewPresetId(null);
                    onQuickPreviewPreset(id);
                  }}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-[#13382C] bg-white px-4 py-2 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Buka Preview Halaman Penuh</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  handleSelectPreset(quickPreviewPreset.id);
                  setQuickPreviewPresetId(null);
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 bg-[#13382C] px-5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Terapkan Tema Ini</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
