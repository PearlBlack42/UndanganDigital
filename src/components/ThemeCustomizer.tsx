import { useState } from 'react';
import { Monitor, RotateCcw, Smartphone, Sparkles } from 'lucide-react';
import type {
  EventConfig,
  OrnamentIntensity,
  OrnamentStyle,
  ParticleType,
  ThemeConfig,
  ThemePresetId,
} from '../types/event';
import {
  ORNAMENT_INTENSITY_OPTIONS,
  ORNAMENT_OPTIONS,
  PARTICLE_OPTIONS,
  THEME_PRESETS,
  THEME_PRESET_LIST,
  isDarkHex,
  resolveThemeTokens,
} from '../utils/theme';
import { CornerOrnaments, TopFairyLightsGarland } from './FestiveOrnaments';

interface ThemeCustomizerProps {
  event: EventConfig;
  draftTheme: ThemeConfig;
  saving: boolean;
  errorMsg: string | null;
  onChangeTheme: (next: ThemeConfig) => void;
  onSaveTheme: () => void;
}

export function ThemeCustomizer({
  event,
  draftTheme,
  saving,
  errorMsg,
  onChangeTheme,
  onSaveTheme,
}: ThemeCustomizerProps) {
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const resolved = resolveThemeTokens(draftTheme);
  const currentPreset = THEME_PRESETS[draftTheme.presetId];

  const handleSelectPreset = (presetId: ThemePresetId) => {
    const preset = THEME_PRESETS[presetId];
    onChangeTheme({
      presetId,
      customColors: {
        primary: null,
        background: null,
        accent: null,
      },
      ornamentStyle: preset.defaultOrnament,
      ornamentIntensity: draftTheme.ornamentIntensity || 'festive',
      particleType: preset.defaultParticleType,
      particlesEnabled: preset.defaultParticleType !== 'none',
    });
  };

  const handleResetColors = () => {
    onChangeTheme({
      ...draftTheme,
      customColors: {
        primary: null,
        background: null,
        accent: null,
      },
    });
  };

  const hasCustomColor = Boolean(
    draftTheme.customColors.primary ||
      draftTheme.customColors.background ||
      draftTheme.customColors.accent
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
            Tampilan &amp; Identitas Visual
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
            Tema Natal, Warna &amp; Ornamen
          </h1>
          <p className="mt-1 text-sm text-[#4A554E]">
            Pilih preset tema kantor, sesuaikan palet warna, atur ornamen, lalu pratinjau di layar desktop maupun HP.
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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. 4 Preset Tema Natal */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
              1. Pilih Preset Tema Natal
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {THEME_PRESET_LIST.map((preset) => {
                const isSelected = draftTheme.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    aria-pressed={isSelected}
                    className={`flex flex-col justify-between border p-4 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#13382C] bg-[#F3F8F5]'
                        : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1D2420]">
                          {preset.name}
                        </span>
                        <span className="text-[11px] font-medium text-[#7E632E]">
                          {preset.tagline}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5A665F]">
                        {preset.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-2 pt-2 border-t border-[#E5DEC9]/70">
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 border border-black/15"
                        style={{ backgroundColor: preset.defaultColors.primary }}
                      />
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 border border-black/15"
                        style={{ backgroundColor: preset.defaultColors.background }}
                      />
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 border border-black/15"
                        style={{ backgroundColor: preset.defaultColors.accent }}
                      />
                      <span className="ml-auto text-[11px] font-semibold text-[#13382C]">
                        {isSelected ? 'Aktif' : 'Pilih'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Custom Color Override */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
                  2. Kustomisasi Warna (Override)
                </h2>
                <p className="mt-0.5 text-xs text-[#5A665F]">
                  Sesuaikan warna agar selaras dengan brand perusahaan Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetColors}
                disabled={!hasCustomColor}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D4CCB8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#1D2420] hover:bg-[#EFE9DC] disabled:opacity-45 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset ke Warna Default Tema</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  key: 'primary' as const,
                  id: 'color-primary',
                  label: 'Primary Color',
                  value: resolved.primary,
                  defaultHex: currentPreset.defaultColors.primary,
                },
                {
                  key: 'background' as const,
                  id: 'color-background',
                  label: 'Background Color',
                  value: resolved.background,
                  defaultHex: currentPreset.defaultColors.background,
                },
                {
                  key: 'accent' as const,
                  id: 'color-accent',
                  label: 'Accent Color',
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

          {/* 3. Tema Ornamen Dekorasi */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
              3. Tema Ornamen Dekorasi
            </h2>
            <p className="mt-1 text-xs text-[#5A665F]">
              Atur rangkaian ornamen SVG sudut kartu, lampu gantung atas, pembatas section, dan footer.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ORNAMENT_OPTIONS.map((opt) => {
                const active = resolved.config.ornamentStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeTheme({ ...draftTheme, ornamentStyle: opt.id as OrnamentStyle })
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
          </div>

          {/* 4. Jenis Partikel Jatuh */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-[#7E632E]" />
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
                  4. Jenis Partikel Jatuh
                </h2>
                <p className="mt-1 text-xs text-[#5A665F]">
                  Warna salju selalu putih kristal alami (independen dari warna aksen tema) atau matikan untuk perangkat HP lama.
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
                    className={`min-h-[44px] border p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#13382C] bg-[#F3F8F5]'
                        : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D2420]">
                        {opt.id === 'snowflakes' ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center bg-[#0F2942]">
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-white" fill="none" strokeWidth="1.8">
                              <path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10" strokeLinecap="round" />
                            </svg>
                          </span>
                        ) : opt.id === 'holly_pine' ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center bg-[#FAF5EC] border border-[#E5DEC9]">
                            <svg viewBox="0 0 24 24" className="h-4 w-4">
                              <path d="M12 4C8 8 6 14 12 20C18 14 16 8 12 4Z" fill="#15803D" />
                              <circle cx="15" cy="14" r="3.2" fill="#DC2626" />
                            </svg>
                          </span>
                        ) : opt.id === 'golden_sparkles' ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center bg-[#0B1629]">
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[#FACC15]">
                              <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7Z" />
                            </svg>
                          </span>
                        ) : (
                          <span className="inline-flex h-5 w-5 items-center justify-center border border-[#D4CCB8] bg-white text-[10px] font-bold text-[#6A756E]">
                            —
                          </span>
                        )}
                        <span>{opt.label}</span>
                      </span>
                      {active ? (
                        <span className="text-[11px] font-semibold text-[#13382C]">Aktif</span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5A665F]">{opt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Tingkat Kemeriahan Ornamen */}
          <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
              5. Tingkat Kemeriahan Ornamen
            </h2>
            <p className="mt-1 text-xs text-[#5A665F]">
              Mengatur skala ukuran ornamen desktop, dekorasi sisi kiri-kanan layar lebar, serta jumlah partikel tanpa membebani layar HP.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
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
                className="relative w-full overflow-hidden border transition-all duration-200"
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
                    Kepada: Sinta Pratiwi — Finance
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
    </div>
  );
}
