import { useEffect, useState } from 'react';
import { CalendarPlus, Check, Copy, Download, ExternalLink, MapPin } from 'lucide-react';
import type { EventConfig } from '../types/event';
import {
  DEFAULT_IMAGE_POSITION,
  DEFAULT_VENUE_IMAGE_URL,
  buildImageRenderStyle,
} from '../utils/eventConfig';
import type { ResolvedThemeTokens } from '../utils/theme';
import { getStaggerDelay } from '../utils/motion';
import {
  buildEventFileSlug,
  buildGoogleCalendarUrl,
  buildIcsContent,
  calculateCountdown,
  formatIndonesianDate,
  formatTimeRange,
  padTwo,
  sanitizeExternalUrl,
} from '../utils/invitation';
import { DesktopSideOrnaments, SectionOrnamentDivider } from './FestiveOrnaments';
import { MotionReveal } from './MotionReveal';

interface EventDetailsSectionProps {
  event: EventConfig;
  theme: ResolvedThemeTokens;
  showCountdown: boolean;
  showDetails: boolean;
  showOrnaments: boolean;
}

export function EventDetailsSection({
  event,
  theme,
  showCountdown,
  showDetails,
  showOrnaments,
}: EventDetailsSectionProps) {
  const [countdown, setCountdown] = useState(() => calculateCountdown(event.startIso));
  const [venueImgFailed, setVenueImgFailed] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const venueImageSrc = event.venueImageUrl?.trim() || DEFAULT_VENUE_IMAGE_URL;
  const venueImageStyle = buildImageRenderStyle(
    event.venueImagePosition,
    event.venueImageFit,
    event.venueImageZoom,
    DEFAULT_IMAGE_POSITION
  );

  useEffect(() => {
    setVenueImgFailed(false);
  }, [venueImageSrc]);

  useEffect(() => {
    if (!showCountdown) return;
    setCountdown(calculateCountdown(event.startIso));
    const timer = window.setInterval(() => {
      setCountdown(calculateCountdown(event.startIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [event.startIso, showCountdown]);

  if (!showCountdown && !showDetails) {
    return null;
  }

  const handleDownloadIcs = () => {
    const ics = buildIcsContent(event);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${buildEventFileSlug(event.eventTitle)}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyAddress = async () => {
    const fullAddress = [event.venueName, event.venueRoom, event.venueAddress]
      .filter(Boolean)
      .join(', ');
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      // Clipboard blocked in unsupported context
    }
  };

  const safeMapsUrl = sanitizeExternalUrl(event.mapsUrl);
  const gcalUrl = buildGoogleCalendarUrl(event);
  const isWedding = event.eventCategory === 'wedding' && Boolean(event.weddingProfile);
  const wedding = event.weddingProfile;
  const onlineUrl = event.celebrantProfile?.onlineMeetingUrl
    ? sanitizeExternalUrl(event.celebrantProfile.onlineMeetingUrl)
    : '#';

  return (
    <section
      id="detail"
      className="relative scroll-mt-20 overflow-hidden border-b"
      style={{
        backgroundColor: 'var(--t-bg)',
        borderColor: 'var(--t-border)',
      }}
    >
      {showOrnaments ? (
        <DesktopSideOrnaments
          ornamentStyle={theme.config.ornamentStyle}
          intensity={theme.config.ornamentIntensity}
          isDarkBackground={theme.isDarkBackground}
          placement="details"
        />
      ) : null}
      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 md:px-12 lg:py-20">
        <div
          className="flex flex-col justify-between gap-3 border-b pb-6 sm:pb-8 md:flex-row md:items-end"
          style={{ borderColor: 'var(--t-border)' }}
        >
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
              {showCountdown && showDetails
                ? 'Detail Acara & Hitung Mundur'
                : showCountdown
                  ? 'Hitung Mundur Perayaan'
                  : 'Detail Acara'}
            </p>
            <h2
              className="mt-2 font-serif text-2xl font-semibold sm:text-3xl md:text-4xl"
              style={{ color: 'var(--t-heading)' }}
            >
              {showDetails ? 'Waktu & Lokasi Perayaan' : 'Menuju Hari Perayaan'}
            </h2>
          </div>
          {showCountdown ? (
            <p className="text-xs sm:text-sm" style={{ color: 'var(--t-muted)' }}>
              {countdown.isPast
                ? 'Hari acara telah tiba. Selamat merayakan!'
                : 'Menghitung hari menuju momen kebersamaan kita'}
            </p>
          ) : null}
        </div>

        {/* Real-time Countdown Grid: precise 4 columns even at 360px */}
        {showCountdown ? (
          <div
            className="mt-6 grid grid-cols-4 gap-2 sm:mt-8 sm:gap-4"
            data-testid="countdown-grid"
            aria-live="off"
          >
            {[
              { label: 'Hari', value: padTwo(countdown.days) },
              { label: 'Jam', value: padTwo(countdown.hours) },
              { label: 'Menit', value: padTwo(countdown.minutes) },
              { label: 'Detik', value: padTwo(countdown.seconds) },
            ].map((unit, idx) => (
              <MotionReveal
                key={unit.label}
                animationMode={theme.animationMode}
                variant="fadeUp"
                delay={getStaggerDelay(idx, theme.animationMode)}
                className="theme-surface-card border px-1.5 py-3.5 text-center sm:px-3 sm:py-6"
              >
                <span
                  className="block font-mono text-2xl font-medium tabular-nums sm:text-4xl md:text-5xl"
                  style={{ color: 'var(--t-heading)' }}
                >
                  {unit.value}
                </span>
                <span
                  className="mt-1.5 block text-[10px] font-medium tracking-wider uppercase sm:mt-2 sm:text-xs"
                  style={{ color: 'var(--t-muted)' }}
                >
                  {unit.label}
                </span>
              </MotionReveal>
            ))}
          </div>
        ) : null}

        {/* Venue Showcase + Details */}
        {showDetails ? (
          <MotionReveal animationMode={theme.animationMode} variant="fadeUp" delay={0.05}>
            <div className="theme-surface-card mt-8 grid grid-cols-1 items-stretch gap-0 border sm:mt-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div
              className="h-56 overflow-hidden sm:h-72 lg:h-full lg:min-h-[340px]"
              style={{ backgroundColor: 'var(--t-surface-alt)' }}
            >
              {!venueImgFailed ? (
                <img
                  src={venueImageSrc}
                  alt={`Suasana ruang acara ${event.venueName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setVenueImgFailed(true)}
                  style={venueImageStyle}
                  className="h-full w-full"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6 text-center">
                  <span className="font-serif text-2xl" style={{ color: 'var(--t-heading)' }}>
                    {event.venueName}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--t-accent)' }}>
                Informasi Lengkap
              </p>
              <h3
                className="mt-2 font-serif text-2xl font-semibold sm:text-3xl"
                style={{ color: 'var(--t-text)' }}
              >
                {event.venueName}
              </h3>

              <dl
                className="mt-5 space-y-3.5 border-t pt-4 text-sm sm:mt-6 sm:pt-5"
                style={{ borderColor: 'var(--t-border)' }}
              >
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                  <dt style={{ color: 'var(--t-muted)' }}>Hari / Tanggal</dt>
                  <dd className="font-semibold sm:text-right" style={{ color: 'var(--t-text)' }}>
                    {formatIndonesianDate(event.startIso)}
                  </dd>
                </div>
                <div
                  className="flex flex-col gap-0.5 border-t pt-3 sm:flex-row sm:justify-between sm:gap-4"
                  style={{ borderColor: 'var(--t-border)' }}
                >
                  <dt style={{ color: 'var(--t-muted)' }}>Jam Acara</dt>
                  <dd className="font-mono font-medium tabular-nums sm:text-right" style={{ color: 'var(--t-text)' }}>
                    {formatTimeRange(event.startIso, event.endIso, event.timezoneLabel)}
                  </dd>
                </div>
                <div
                  className="flex flex-col gap-0.5 border-t pt-3 sm:flex-row sm:justify-between sm:gap-4"
                  style={{ borderColor: 'var(--t-border)' }}
                >
                  <dt style={{ color: 'var(--t-muted)' }}>Ruangan / Hall</dt>
                  <dd className="font-medium sm:text-right" style={{ color: 'var(--t-text)' }}>
                    {event.venueRoom}
                  </dd>
                </div>
                <div
                  className="flex flex-col gap-0.5 border-t pt-3 sm:flex-row sm:justify-between sm:gap-4"
                  style={{ borderColor: 'var(--t-border)' }}
                >
                  <dt className="shrink-0" style={{ color: 'var(--t-muted)' }}>
                    Alamat
                  </dt>
                  <dd className="sm:text-right" style={{ color: 'var(--t-text)' }}>
                    {event.venueAddress}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-7 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap">
              <a
                href={safeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="motion-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 sm:w-auto"
                style={{
                  backgroundColor: 'var(--t-primary)',
                  color: 'var(--t-on-primary)',
                }}
              >
                <MapPin className="h-4 w-4" />
                <span>Buka di Google Maps</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  void handleCopyAddress();
                }}
                className="motion-btn theme-surface-card inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 border px-3.5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 sm:w-auto cursor-pointer"
                style={{ color: 'var(--t-text)' }}
              >
                {copiedAddress ? (
                  <Check className="h-4 w-4" style={{ color: 'var(--t-accent)' }} />
                ) : (
                  <Copy className="h-4 w-4" style={{ color: 'var(--t-accent)' }} />
                )}
                <span>{copiedAddress ? 'Alamat Tersalin' : 'Salin Alamat'}</span>
              </button>

              <a
                href={gcalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="motion-btn inline-flex min-h-[44px] w-full items-center justify-center gap-2 border px-3.5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 sm:w-auto"
                style={{
                  borderColor: 'var(--t-border)',
                  backgroundColor: 'var(--t-bg)',
                  color: 'var(--t-text)',
                }}
              >
                <CalendarPlus className="h-4 w-4" style={{ color: 'var(--t-accent)' }} />
                <span>Tambah ke Kalender</span>
              </a>

              <button
                type="button"
                onClick={handleDownloadIcs}
                className="motion-btn theme-surface-card inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 border px-3.5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 sm:w-auto cursor-pointer"
                style={{ color: 'var(--t-muted)' }}
              >
                <Download className="h-4 w-4" />
                <span>Unduh .ics</span>
              </button>

              {onlineUrl !== '#' ? (
                <a
                  href={onlineUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="motion-btn theme-surface-card inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 border px-3.5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 sm:w-auto"
                  style={{ color: 'var(--t-heading)' }}
                >
                  <ExternalLink className="h-4 w-4" style={{ color: 'var(--t-accent)' }} />
                  <span>Tautan Online</span>
                </a>
              ) : null}
            </div>
          </div>
          </div>
          </MotionReveal>
        ) : null}

        {/* Wedding Dual Session Schedule (Akad / Pemberkatan & Resepsi) */}
        {showDetails && isWedding && wedding ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
            <div className="theme-surface-card theme-classic-frame border p-5 sm:p-7">
              <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
                Sesi 01
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-semibold" style={{ color: 'var(--t-heading)' }}>
                {wedding.ceremonyTitle}
              </h3>
              <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--t-text)' }}>
                {formatIndonesianDate(wedding.ceremonyDateIso || event.startIso)}
              </p>
              <p className="mt-1 font-mono text-sm tabular-nums" style={{ color: 'var(--t-muted)' }}>
                {wedding.ceremonyTimeLabel}
              </p>
              <p className="mt-3 text-sm font-medium" style={{ color: 'var(--t-text)' }}>
                {wedding.ceremonyVenueName}
              </p>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--t-muted)' }}>
                {wedding.ceremonyVenueAddress}
              </p>
              {wedding.ceremonyMapsUrl && sanitizeExternalUrl(wedding.ceremonyMapsUrl) !== '#' ? (
                <a
                  href={sanitizeExternalUrl(wedding.ceremonyMapsUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-85"
                  style={{ borderColor: 'var(--t-border)', color: 'var(--t-heading)' }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Lokasi {wedding.ceremonyTitle}</span>
                </a>
              ) : null}
            </div>

            <div className="theme-surface-card theme-classic-frame border p-5 sm:p-7">
              <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
                Sesi 02
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-semibold" style={{ color: 'var(--t-heading)' }}>
                {wedding.receptionTitle}
              </h3>
              <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--t-text)' }}>
                {formatIndonesianDate(event.startIso)}
              </p>
              <p className="mt-1 font-mono text-sm tabular-nums" style={{ color: 'var(--t-muted)' }}>
                {wedding.receptionTimeLabel || formatTimeRange(event.startIso, event.endIso, event.timezoneLabel)}
              </p>
              <p className="mt-3 text-sm font-medium" style={{ color: 'var(--t-text)' }}>
                {event.venueName} {event.venueRoom ? `— ${event.venueRoom}` : ''}
              </p>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--t-muted)' }}>
                {event.venueAddress}
              </p>
              {safeMapsUrl !== '#' ? (
                <a
                  href={safeMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-85"
                  style={{ borderColor: 'var(--t-border)', color: 'var(--t-heading)' }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Lokasi {wedding.receptionTitle}</span>
                </a>
              ) : null}
            </div>
          </div>
        ) : null}

        {showOrnaments ? (
          <div className="mt-8 sm:mt-10">
            <SectionOrnamentDivider
              ornamentStyle={theme.config.ornamentStyle}
              accentColor={theme.accent}
              intensity={theme.config.ornamentIntensity}
              isDarkBackground={theme.isDarkBackground}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
