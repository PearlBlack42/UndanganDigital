import { VolumeX } from 'lucide-react';
import type { ResolvedThemeTokens } from '../utils/theme';

interface FloatingAudioButtonProps {
  isPlaying: boolean;
  theme: ResolvedThemeTokens;
  hasQuickActionBar?: boolean;
  onToggle: () => void;
}

export function FloatingAudioButton({
  isPlaying,
  theme,
  hasQuickActionBar = false,
  onToggle,
}: FloatingAudioButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      data-testid="floating-audio-button"
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Matikan musik latar' : 'Putar musik latar'}
      className={`motion-btn fixed right-3 z-50 inline-flex min-h-[44px] min-w-[44px] items-center gap-2.5 border px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-md cursor-pointer sm:right-6 ${
        hasQuickActionBar ? 'bottom-[70px] sm:bottom-6' : 'bottom-4 sm:bottom-6'
      }`}
      style={{
        backgroundColor: isPlaying ? theme.primary : theme.surface,
        color: isPlaying ? theme.onPrimary : theme.text,
        borderColor: isPlaying ? theme.accent : theme.border,
      }}
    >
      {isPlaying ? (
        <span aria-hidden="true" className="relative flex h-4 w-4 items-end justify-center gap-[2.5px]">
          <span
            className="audio-eq-bar h-3.5 w-[2.5px] rounded-xs"
            style={{ backgroundColor: theme.onPrimary, animationDelay: '0ms' }}
          />
          <span
            className="audio-eq-bar h-4 w-[2.5px] rounded-xs"
            style={{ backgroundColor: theme.onPrimary, animationDelay: '220ms' }}
          />
          <span
            className="audio-eq-bar h-2.5 w-[2.5px] rounded-xs"
            style={{ backgroundColor: theme.onPrimary, animationDelay: '420ms' }}
          />
        </span>
      ) : (
        <VolumeX className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
      )}
      <span className="whitespace-nowrap">
        {isPlaying ? 'Musik Aktif' : 'Putar Musik'}
      </span>
    </button>
  );
}
