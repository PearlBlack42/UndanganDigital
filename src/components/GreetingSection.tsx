import { useState } from 'react';
import type { EventConfig } from '../types/event';
import type { ResolvedThemeTokens } from '../utils/theme';
import { DesktopSideOrnaments, SectionOrnamentDivider } from './FestiveOrnaments';

interface GreetingSectionProps {
  event: EventConfig;
  theme: ResolvedThemeTokens;
  showOrnaments: boolean;
}

export function GreetingSection({ event, theme, showOrnaments }: GreetingSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="sambutan"
      className="relative overflow-hidden border-b"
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
          placement="greeting"
        />
      ) : null}
      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 md:px-12 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Wreath Photo */}
          <div className="lg:col-span-5">
            <figure>
              <div
                className="theme-classic-frame aspect-[4/3] overflow-hidden border"
                style={{
                  borderColor: 'var(--t-border)',
                  backgroundColor: 'var(--t-surface)',
                }}
              >
                {!imgFailed ? (
                  <img
                    src="/src/assets/images/christmas_greeting_wreath_1796978531339.jpg"
                    alt="Karangan bunga pinus Natal dengan pita emas hangat"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-6 text-center">
                    <span className="font-serif text-xl" style={{ color: 'var(--t-heading)' }}>
                      {event.christmasTheme}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mt-2.5 text-xs" style={{ color: 'var(--t-muted)' }}>
                {event.christmasTheme} · {event.companyName}
              </figcaption>
            </figure>
          </div>

          {/* Management Greeting & Pull Quote */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
              Sambutan &amp; Tema Natal
            </p>
            <h2
              className="mt-2.5 font-serif text-2xl leading-tight font-semibold sm:text-3xl md:text-4xl"
              style={{ color: 'var(--t-heading)' }}
            >
              {event.greetingHeading}
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-[1.75] sm:mt-5 sm:text-base" style={{ color: 'var(--t-text)' }}>
              {event.greetingBody}
            </p>

            {/* Editorial Pull Quote */}
            <blockquote className="mt-6 border-y py-5 sm:mt-8" style={{ borderColor: 'var(--t-border)' }}>
              <p className="font-serif text-lg leading-relaxed italic sm:text-xl md:text-2xl" style={{ color: 'var(--t-heading)' }}>
                “{event.themeQuote}”
              </p>
              <footer className="mt-2 text-xs font-medium tracking-wider uppercase" style={{ color: 'var(--t-muted)' }}>
                — {event.quoteSource}
              </footer>
            </blockquote>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--t-text)' }}>
                  {event.greetingSigner}
                </p>
                <p className="text-xs" style={{ color: 'var(--t-muted)' }}>
                  {event.greetingRole}
                </p>
              </div>
              {showOrnaments ? (
                <div className="w-32 sm:w-40 lg:w-48">
                  <SectionOrnamentDivider
                    ornamentStyle={theme.config.ornamentStyle}
                    accentColor={theme.accent}
                    intensity={theme.config.ornamentIntensity}
                    isDarkBackground={theme.isDarkBackground}
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
