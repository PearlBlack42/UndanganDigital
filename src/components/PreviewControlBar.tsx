import { ArrowLeft, ExternalLink, LayoutDashboard, Monitor, Settings2, Smartphone, Sparkles } from 'lucide-react';
import type { EventCategory, ThemePresetId } from '../types/event';
import { getCategoryMeta } from '../utils/eventTemplates';
import { THEME_PRESETS } from '../utils/theme';

interface PreviewControlBarProps {
  device: 'desktop' | 'mobile';
  templateCategory: EventCategory | null;
  previewThemePreset?: ThemePresetId | null;
  onChangeDevice: (device: 'desktop' | 'mobile') => void;
  onBackToDashboard: () => void;
  onBackToAdmin: () => void;
  onOpenFullGuestMode: () => void;
  onUseTemplateInAdmin?: (category: EventCategory) => void;
}

export function PreviewControlBar({
  device,
  templateCategory,
  previewThemePreset = null,
  onChangeDevice,
  onBackToDashboard,
  onBackToAdmin,
  onOpenFullGuestMode,
  onUseTemplateInAdmin,
}: PreviewControlBarProps) {
  const templateMeta = templateCategory ? getCategoryMeta(templateCategory) : null;
  const themePresetMeta = previewThemePreset ? THEME_PRESETS[previewThemePreset] : null;

  return (
    <div
      data-testid="preview-control-bar"
      className="sticky top-0 z-[75] w-full border-b border-[#2E4639] bg-[#13382C] text-[#FAF7F2] shadow-md"
    >
      <div className="mx-auto flex min-h-[48px] max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-[#DEC07C] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#131F1A] uppercase">
            {themePresetMeta
              ? `Preview Tema: ${themePresetMeta.name}`
              : templateMeta
                ? `Preview Template: ${templateMeta.shortLabel}`
                : 'Mode Preview Undangan'}
          </span>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-medium hover:bg-white/20 whitespace-nowrap"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={onBackToAdmin}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-medium hover:bg-white/20 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <Settings2 className="h-3.5 w-3.5 hidden sm:inline" />
            <span>Kembali ke Admin</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Ukuran layar preview"
            className="hidden sm:inline-flex items-center border border-white/25 bg-black/20 p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeDevice('desktop')}
              aria-pressed={device === 'desktop'}
              className={`inline-flex min-h-[30px] cursor-pointer items-center gap-1 px-2.5 text-xs font-medium ${
                device === 'desktop' ? 'bg-white text-[#13382C]' : 'text-[#FAF7F2]/80 hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeDevice('mobile')}
              aria-pressed={device === 'mobile'}
              className={`inline-flex min-h-[30px] cursor-pointer items-center gap-1 px-2.5 text-xs font-medium ${
                device === 'mobile' ? 'bg-white text-[#13382C]' : 'text-[#FAF7F2]/80 hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>HP</span>
            </button>
          </div>

          {templateCategory && onUseTemplateInAdmin ? (
            <button
              type="button"
              onClick={() => onUseTemplateInAdmin(templateCategory)}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 bg-[#DEC07C] px-3 py-1 text-xs font-semibold text-[#131F1A] hover:opacity-90 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Gunakan Template di Admin</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenFullGuestMode}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-[#DEC07C] bg-[#DEC07C]/15 px-3 py-1 text-xs font-semibold text-[#DEC07C] hover:bg-[#DEC07C]/25 whitespace-nowrap"
            >
              <span>Buka Mode Tamu Penuh</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
