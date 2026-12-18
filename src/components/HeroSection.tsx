import { useEffect, useState } from 'react';
import { ArrowDown, Volume2, VolumeX } from 'lucide-react';
import type { EventConfig } from '../types/event';
import {
  DEFAULT_HERO_IMAGE_URL,
  DEFAULT_IMAGE_POSITION,
  buildImageRenderStyle,
  parseHeroNoticeBlocks,
} from '../utils/eventConfig';
import { getCategoryMeta } from '../utils/eventTemplates';
import type { RecipientInfo } from '../utils/invitation';
import type { ResolvedThemeTokens } from '../utils/theme';
import { formatIndonesianDate, formatTimeRange } from '../utils/invitation';
import { CornerOrnaments, DesktopSideOrnaments, TopFairyLightsGarland } from './FestiveOrnaments';
import { MotionReveal } from './MotionReveal';

interface HeroSectionProps {
  event: EventConfig;
  recipient: RecipientInfo;
  theme: ResolvedThemeTokens;
  musicEnabled: boolean;
  showOrnaments: boolean;
  showEventSummary: boolean;
  showRsvpCta: boolean;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
}

export function HeroSection({
  event,
  recipient,
  theme,
  musicEnabled,
  showOrnaments,
  showEventSummary,
  showRsvpCta,
  isAudioPlaying,
  onToggleAudio,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const heroImageSrc = event.heroImageUrl?.trim() || DEFAULT_HERO_IMAGE_URL;
  const heroImageStyle = buildImageRenderStyle(
    event.heroImagePosition,
    event.heroImageFit,
    event.heroImageZoom,
    DEFAULT_IMAGE_POSITION
  );
  useEffect(() => {
    setImgFailed(false);
  }, [heroImageSrc]);
  const meta = getCategoryMeta(event.eventCategory);
  const displayRecipientName = recipient.isPersonalized
    ? recipient.name
    : meta.defaultRecipientFallback;
  const heroNoticeBlocks = event.showHeroNotice
    ? parseHeroNoticeBlocks(event.heroNoticeText || '')
    : [];
  const hasHeroNotice = heroNoticeBlocks.length > 0;

  return (
    <section
      id="top"
      className="relative scroll-mt-20 overflow-hidden border-b"
      style={{
        backgroundColor: 'var(--t-bg)',
        borderColor: 'var(--t-border)',
      }}
    >
      {showOrnaments ? (
        <>
          <TopFairyLightsGarland
            ornamentStyle={theme.config.ornamentStyle}
            intensity={theme.config.ornamentIntensity}
          />
          <CornerOrnaments
            ornamentStyle={theme.config.ornamentStyle}
            intensity={theme.config.ornamentIntensity}
            isDarkBackground={theme.isDarkBackground}
          />
          <DesktopSideOrnaments
            ornamentStyle={theme.config.ornamentStyle}
            intensity={theme.config.ornamentIntensity}
            isDarkBackground={theme.isDarkBackground}
            placement="hero"
          />
        </>
      ) : null}

      <div className="relative mx-auto max-w-6xl px-4 pt-11 pb-10 sm:px-6 sm:pt-14 sm:pb-14 md:px-12 md:pt-18 lg:pt-22 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Editorial typography column */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <MotionReveal animationMode={theme.animationMode} variant="fadeUp">
              <div>
                <div
                  className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pr-14 text-[11px] font-semibold tracking-widest uppercase sm:pr-0 sm:text-xs"
                  style={{ color: 'var(--t-accent)' }}
                >
                  <span>{event.committeeName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{meta.heroBadgeSuffix}</span>
                </div>

                <h1
                  className="mt-3 font-serif text-3xl leading-[1.1] font-semibold tracking-tight sm:mt-4 sm:text-4xl md:text-5xl lg:text-6xl"
                  style={{ color: 'var(--t-heading)' }}
                >
                  {event.eventTitle}
                </h1>

                {hasHeroNotice ? (
                  <div
                    data-testid="hero-notice"
                    className="mt-4 max-w-xl border border-l-2 px-4 py-3.5 sm:mt-5 sm:px-5 sm:py-4"
                    style={{
                      backgroundColor: 'var(--t-surface)',
                      borderColor: 'var(--t-border)',
                      borderLeftColor: 'var(--t-accent)',
                    }}
                  >
                    {heroNoticeBlocks.map((block, idx) => {
                      if (block.type === 'heading') {
                        return (
                          <p
                            key={`hn-h-${idx}`}
                            className={`${idx === 0 ? '' : 'mt-3'} text-sm font-semibold tracking-tight sm:text-[15px]`}
                            style={{ color: 'var(--t-heading)' }}
                          >
                            {block.text}
                          </p>
                        );
                      }
                      if (block.type === 'list') {
                        return (
                          <ul
                            key={`hn-l-${idx}`}
                            className={`${idx === 0 ? '' : 'mt-2'} space-y-1.5 text-[13px] leading-relaxed sm:text-sm`}
                            style={{ color: 'var(--t-text)' }}
                          >
                            {block.items.map((item, itemIdx) => (
                              <li key={`hn-li-${idx}-${itemIdx}`} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: 'var(--t-accent)' }}
                                />
                                <span className="min-w-0 break-words">{item}</span>
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      return (
                        <p
                          key={`hn-p-${idx}`}
                          className={`${idx === 0 ? '' : 'mt-1.5'} text-[13px] leading-relaxed sm:text-sm`}
                          style={{ color: 'var(--t-text)' }}
                        >
                          {block.text}
                        </p>
                      );
                    })}
                  </div>
                ) : (
                  <p
                    data-testid="hero-subtitle"
                    className="mt-3 max-w-xl text-sm leading-relaxed sm:mt-4 sm:text-base md:text-lg"
                    style={{ color: 'var(--t-muted)' }}
                  >
                    {event.eventSubtitle}
                  </p>
                )}

                {/* Personal greeting line */}
                <div className="mt-6 border-y py-4 sm:mt-7" style={{ borderColor: 'var(--t-border)' }}>
                  <p className="text-[11px] tracking-wider uppercase sm:text-xs" style={{ color: 'var(--t-muted)' }}>
                    Salam hangat untuk
                  </p>
                  <p
                    className="mt-1 font-serif text-2xl font-semibold sm:text-3xl"
                    style={{ color: 'var(--t-text)' }}
                    data-testid="hero-recipient-name"
                  >
                    {displayRecipientName}
                    {recipient.department ? (
                      <span className="font-sans text-sm font-normal sm:text-base" style={{ color: 'var(--t-muted)' }}>
                        {' '}
                        — {recipient.department}
                      </span>
                    ) : null}
                  </p>
                </div>
              </div>
            </MotionReveal>

            {showRsvpCta || musicEnabled ? (
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                {showRsvpCta ? (
                  <a
                    href="#rsvp"
                    className="motion-btn inline-flex min-h-[46px] w-full items-center justify-center gap-2 px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 sm:w-auto"
                    style={{
                      backgroundColor: 'var(--t-primary)',
                      color: 'var(--t-on-primary)',
                    }}
                  >
                    <span>Konfirmasi Kehadiran</span>
                    <ArrowDown className="h-4 w-4" />
                  </a>
                ) : null}

                {musicEnabled ? (
                  <button
                    type="button"
                    onClick={onToggleAudio}
                    aria-label={isAudioPlaying ? 'Matikan musik latar' : 'Putar musik latar'}
                    className="motion-btn theme-surface-card inline-flex min-h-[46px] w-full items-center justify-center gap-2 border px-4 py-3 text-sm font-medium whitespace-nowrap shrink-0 sm:w-auto cursor-pointer"
                    style={{ color: 'var(--t-text)' }}
                  >
                    {isAudioPlaying ? (
                      <Volume2 className="h-4 w-4" style={{ color: 'var(--t-accent)' }} />
                    ) : (
                      <VolumeX className="h-4 w-4" style={{ color: 'var(--t-muted)' }} />
                    )}
                    <span>{isAudioPlaying ? 'Matikan Musik' : 'Putar Musik'}</span>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Visual centerpiece column */}
          <div className="lg:col-span-5">
            <MotionReveal animationMode={theme.animationMode} variant="scaleSoft" delay={0.08} className="h-full">
              <div
                className="theme-classic-frame relative h-64 overflow-hidden border sm:h-80 lg:h-full lg:min-h-[390px]"
              style={{
                borderColor: 'var(--t-border)',
                backgroundColor: 'var(--t-surface-alt)',
              }}
            >
              {!imgFailed ? (
                <img
                  src={heroImageSrc}
                  alt={event.eventTitle}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  style={heroImageStyle}
                  className="h-full w-full"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <p className="font-serif text-2xl">{event.eventTitle}</p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
              />
              <div className="absolute right-4 bottom-4 left-4 text-[#FAF7F2] sm:right-5 sm:bottom-5 sm:left-5">
                <p className="text-[11px] tracking-wider uppercase sm:text-xs" style={{ color: theme.accent }}>
                  {meta.themeFieldLabel}
                </p>
                <p className="mt-1 font-serif text-lg leading-snug font-medium sm:text-xl">
                  “{event.christmasTheme}”
                </p>
              </div>
              </div>
            </MotionReveal>
          </div>
        </div>

        {/* Full-width summary strip below the 2-column hero */}
        {showEventSummary ? (
          <dl
            className="mt-8 grid grid-cols-1 gap-4 border-t pt-6 sm:mt-10 sm:grid-cols-3 sm:gap-8"
            style={{ borderColor: 'var(--t-border)' }}
          >
            <div>
              <dt className="text-[11px] font-medium tracking-wider uppercase sm:text-xs" style={{ color: 'var(--t-muted)' }}>
                Hari &amp; Tanggal
              </dt>
              <dd className="mt-1 text-sm font-semibold sm:text-base" style={{ color: 'var(--t-text)' }}>
                {formatIndonesianDate(event.startIso)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium tracking-wider uppercase sm:text-xs" style={{ color: 'var(--t-muted)' }}>
                Waktu Acara
              </dt>
              <dd className="mt-1 font-mono text-sm font-medium tabular-nums sm:text-base" style={{ color: 'var(--t-text)' }}>
                {formatTimeRange(event.startIso, event.endIso, event.timezoneLabel)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium tracking-wider uppercase sm:text-xs" style={{ color: 'var(--t-muted)' }}>
                Lokasi Perayaan
              </dt>
              <dd className="mt-1 text-sm font-semibold sm:text-base" style={{ color: 'var(--t-text)' }}>
                {event.venueName}
              </dd>
            </div>
          </dl>
        ) : null}
      </div>
    </section>
  );
}
