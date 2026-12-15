import { HeartHandshake } from 'lucide-react';
import type { EventConfig } from '../types/event';
import type { ResolvedThemeTokens } from '../utils/theme';
import { getStaggerDelay } from '../utils/motion';
import { DesktopSideOrnaments } from './FestiveOrnaments';
import { MotionReveal } from './MotionReveal';

interface LoveStorySectionProps {
  event: EventConfig;
  theme: ResolvedThemeTokens;
  showOrnaments: boolean;
}

export function LoveStorySection({ event, theme, showOrnaments }: LoveStorySectionProps) {
  const items = event.loveStory || [];
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      id="kisah"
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

      <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16 md:px-12 lg:py-20">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
            Perjalanan Cerita
          </p>
          <h2
            className="mt-2 font-serif text-2xl font-semibold sm:text-3xl md:text-4xl"
            style={{ color: 'var(--t-heading)' }}
          >
            {event.eventCategory === 'wedding' ? 'Kisah Cinta Kami' : 'Jejak Momen Spesial'}
          </h2>
        </div>

        <ol className="mt-8 space-y-4 sm:mt-10 sm:space-y-6">
          {items.map((item, idx) => (
            <li key={item.id}>
              <MotionReveal
                animationMode={theme.animationMode}
                variant="fadeUp"
                delay={getStaggerDelay(idx, theme.animationMode)}
                className="theme-surface-card relative border p-5 sm:p-6"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold"
                      style={{
                        borderColor: 'var(--t-accent)',
                        color: 'var(--t-accent)',
                      }}
                    >
                      {idx + 1}
                    </span>
                    <h3 className="font-serif text-xl font-semibold sm:text-2xl" style={{ color: 'var(--t-heading)' }}>
                      {item.title}
                    </h3>
                  </div>
                  {item.dateLabel ? (
                    <span
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase"
                      style={{ color: 'var(--t-accent)' }}
                    >
                      <HeartHandshake className="h-3.5 w-3.5" />
                      <span>{item.dateLabel}</span>
                    </span>
                  ) : null}
                </div>
                {item.description ? (
                  <p className="mt-3 text-sm leading-relaxed sm:pl-9" style={{ color: 'var(--t-text)' }}>
                    {item.description}
                  </p>
                ) : null}
              </MotionReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
