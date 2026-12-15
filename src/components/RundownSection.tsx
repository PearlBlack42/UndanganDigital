import type { EventConfig } from '../types/event';
import type { ResolvedThemeTokens } from '../utils/theme';
import { getStaggerDelay } from '../utils/motion';
import { DesktopSideOrnaments } from './FestiveOrnaments';
import { MotionReveal } from './MotionReveal';

interface RundownSectionProps {
  event: EventConfig;
  theme: ResolvedThemeTokens;
  showRundown: boolean;
  showDresscode: boolean;
  showNotes: boolean;
  showOrnaments: boolean;
}

export function RundownSection({
  event,
  theme,
  showRundown,
  showDresscode,
  showNotes,
  showOrnaments,
}: RundownSectionProps) {
  if (!showRundown && !showDresscode && !showNotes) {
    return null;
  }

  const hasRightColumn = showDresscode || showNotes;

  return (
    <section
      id="rundown"
      className="relative scroll-mt-20 overflow-hidden border-b"
      style={{
        backgroundColor: 'var(--t-surface-alt)',
        borderColor: 'var(--t-border)',
      }}
    >
      {showOrnaments ? (
        <DesktopSideOrnaments
          ornamentStyle={theme.config.ornamentStyle}
          intensity={theme.config.ornamentIntensity}
          isDarkBackground={theme.isDarkBackground}
          placement="rundown"
        />
      ) : null}

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 md:px-12 lg:py-20">
        <div
          className={
            showRundown && hasRightColumn
              ? 'grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12'
              : 'grid grid-cols-1 gap-8'
          }
        >
          {/* Left Column: Rundown Acara */}
          {showRundown ? (
            <div className={hasRightColumn ? 'lg:col-span-7' : 'mx-auto w-full max-w-4xl'}>
              <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
                Susunan Acara
              </p>
              <h2
                className="mt-2 font-serif text-2xl font-semibold sm:text-3xl md:text-4xl"
                style={{ color: 'var(--t-heading)' }}
              >
                Rundown Perayaan Natal
              </h2>

              <ol className="mt-6 divide-y border-y sm:mt-8" style={{ borderColor: 'var(--t-border)' }}>
                {event.rundown.map((item, idx) => (
                  <li
                    key={item.id}
                    className="py-4 sm:py-5"
                    style={{ borderColor: 'var(--t-border)' }}
                  >
                    <MotionReveal
                      animationMode={theme.animationMode}
                      variant="fadeUp"
                      delay={getStaggerDelay(idx, theme.animationMode, 0.04, 0.2)}
                      className="grid grid-cols-1 gap-1.5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                    >
                      <div className="sm:col-span-4">
                        <span
                          className="font-mono text-xs font-medium tabular-nums"
                          style={{ color: 'var(--t-accent)' }}
                        >
                          {String(idx + 1).padStart(2, '0')} · {item.time}
                        </span>
                      </div>
                      <div className="sm:col-span-8">
                        <h3 className="text-sm font-semibold sm:text-base" style={{ color: 'var(--t-text)' }}>
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--t-muted)' }}>
                          {item.description}
                        </p>
                        {item.pic ? (
                          <p className="mt-1.5 text-xs" style={{ color: 'var(--t-muted)' }}>
                            Koordinator: {item.pic}
                          </p>
                        ) : null}
                      </div>
                    </MotionReveal>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {/* Right Column / Standalone Grid: Dresscode & Catatan Penting */}
          {hasRightColumn ? (
            <div
              className={
                showRundown
                  ? 'space-y-6 sm:space-y-8 lg:col-span-5'
                  : showDresscode && showNotes
                    ? 'grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8'
                    : 'mx-auto w-full max-w-3xl'
              }
            >
              {showDresscode ? (
                <div
                  data-testid="dresscode-card"
                  className="theme-surface-card theme-classic-frame border p-5 sm:p-8"
                >
                  <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
                    Panduan Busana &amp; Palet Warna
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-semibold" style={{ color: 'var(--t-heading)' }}>
                    {event.dresscodeTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--t-muted)' }}>
                    {event.dresscodeDescription}
                  </p>

                  {event.dresscodeSwatches.length > 0 ? (
                    <div className="mt-5 sm:mt-6">
                      <p
                        className="mb-2.5 text-[11px] font-semibold tracking-wider uppercase"
                        style={{ color: 'var(--t-muted)' }}
                      >
                        Kombinasi Warna yang Dianjurkan
                      </p>
                      <div className="grid grid-cols-2 gap-2.5 sm:gap-3" data-testid="dresscode-swatches">
                        {event.dresscodeSwatches.map((swatch, idx) => (
                          <div
                            key={`${swatch.name}-${swatch.hex}-${idx}`}
                            className="flex items-center gap-3 border px-3 py-2.5"
                            style={{
                              borderColor: 'var(--t-border)',
                              backgroundColor: 'var(--t-bg)',
                            }}
                          >
                            <span
                              aria-hidden="true"
                              className="h-7 w-7 shrink-0 rounded-full border border-black/15 shadow-xs"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <div className="min-w-0">
                              <span className="block truncate text-xs font-semibold" style={{ color: 'var(--t-text)' }}>
                                {swatch.name}
                              </span>
                              <span
                                className="block font-mono text-[10px] uppercase tabular-nums"
                                style={{ color: 'var(--t-muted)' }}
                              >
                                {swatch.hex}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {showNotes ? (
                <div
                  data-testid="important-notes-card"
                  className="border p-5 sm:p-8"
                  style={{
                    borderColor: 'var(--t-border)',
                    backgroundColor: 'var(--t-bg)',
                  }}
                >
                  <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-danger)' }}>
                    Catatan Khusus · Doorprize &amp; Tukar Kado
                  </p>
                  <ul className="mt-4 space-y-3.5 text-sm leading-relaxed" style={{ color: 'var(--t-text)' }}>
                    {event.importantNotes.map((note, idx) => (
                      <li
                        key={`${idx}-${note.slice(0, 12)}`}
                        className="flex gap-3 border-b pb-3 last:border-b-0 last:pb-0"
                        style={{ borderColor: 'var(--t-border)' }}
                      >
                        <span
                          className="pt-0.5 font-mono text-xs font-semibold tabular-nums"
                          style={{ color: 'var(--t-accent)' }}
                        >
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
