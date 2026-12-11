import { useState } from 'react';
import { motion } from 'motion/react';
import { MailOpen, Volume2, VolumeX } from 'lucide-react';
import type { EventConfig } from '../types/event';
import type { RecipientInfo } from '../utils/invitation';
import { isDarkHex, type ResolvedThemeTokens } from '../utils/theme';
import { formatIndonesianDate } from '../utils/invitation';
import { CornerOrnaments, DesktopSideOrnaments, TopFairyLightsGarland } from './FestiveOrnaments';

interface OpeningGateProps {
  event: EventConfig;
  recipient: RecipientInfo;
  theme: ResolvedThemeTokens;
  musicEnabled: boolean;
  showOrnaments: boolean;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
  onOpen: (withMusic: boolean) => void;
}

export function OpeningGate({
  event,
  recipient,
  theme,
  musicEnabled,
  showOrnaments,
  isAudioPlaying,
  onToggleAudio,
  onOpen,
}: OpeningGateProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 overflow-x-hidden overflow-y-auto"
      style={{
        backgroundColor: theme.gateBackground,
        color: theme.gateText,
      }}
      data-testid="opening-gate"
    >
      <div className="relative flex min-h-full w-full flex-col">
        {showOrnaments ? (
          <>
            {/* Top glowing fairy lights & golden bells garland */}
            <TopFairyLightsGarland
              ornamentStyle={theme.config.ornamentStyle}
              intensity={theme.config.ornamentIntensity}
            />

            {/* Proportional multi-color SVG corner ornaments */}
            <CornerOrnaments
              ornamentStyle={theme.config.ornamentStyle}
              intensity={theme.config.ornamentIntensity}
              isDarkBackground={isDarkHex(theme.gateBackground)}
            />

            {/* Desktop outer left/right gutter ornaments */}
            <DesktopSideOrnaments
              ornamentStyle={theme.config.ornamentStyle}
              intensity={theme.config.ornamentIntensity}
              isDarkBackground={isDarkHex(theme.gateBackground)}
              placement="gate"
            />
          </>
        ) : null}

        <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between px-4 pt-9 pb-10 sm:px-8 sm:pt-12 sm:pb-9 md:pt-16 lg:pt-20">
        {/* Top editorial line */}
        <div
          className="flex items-center justify-between gap-3 border-b pb-4"
          style={{ borderColor: 'rgba(255, 255, 255, 0.16)' }}
        >
          <div className="min-w-0">
            <p
              className="truncate text-xs font-semibold tracking-wide sm:text-sm"
              style={{ color: theme.accent }}
            >
              {event.companyName}
            </p>
            <p className="truncate text-[11px] sm:text-xs" style={{ color: theme.gateMuted }}>
              {event.committeeName}
            </p>
          </div>
          {musicEnabled ? (
            <button
              type="button"
              onClick={onToggleAudio}
              aria-label={isAudioPlaying ? 'Matikan musik latar' : 'Putar musik latar'}
              className="inline-flex min-h-[44px] items-center gap-1.5 border px-3 py-2 text-xs font-medium transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                borderColor: 'rgba(255, 255, 255, 0.25)',
                color: theme.gateText,
                backgroundColor: theme.gateSurface,
              }}
            >
              {isAudioPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{isAudioPlaying ? 'Musik Aktif' : 'Musik Mati'}</span>
            </button>
          ) : null}
        </div>

        {/* Center Invitation Content */}
        <div className="my-6 grid grid-cols-1 items-stretch gap-6 sm:my-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-7">
            <div
              className="mb-3 flex items-center gap-2.5 text-[11px] tracking-[0.18em] uppercase sm:text-xs"
              style={{ color: theme.accent }}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current shrink-0">
                <path d="M12 2l2.1 6.7L21 9.3l-5.3 4.3 1.7 6.8L12 16.5l-5.4 3.9 1.7-6.8L3 9.3l6.9-.6L12 2z" />
              </svg>
              <span>Undangan Resmi Perayaan Natal</span>
            </div>

            <h1 className="font-serif text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl md:text-5xl">
              {event.eventTitle}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed sm:mt-4 sm:text-base" style={{ color: theme.gateMuted }}>
              {event.eventSubtitle}
            </p>

            {/* Personalized recipient block */}
            <div
              className="mt-6 border p-4 sm:mt-8 sm:p-6"
              style={{
                borderColor: 'rgba(255, 255, 255, 0.2)',
                backgroundColor: theme.gateSurface,
              }}
            >
              <p className="text-[11px] tracking-widest uppercase sm:text-xs" style={{ color: theme.accent }}>
                Kepada Yth. Rekan Kerja
              </p>
              <p
                className="mt-1.5 font-serif text-2xl font-semibold sm:text-3xl md:text-4xl"
                data-testid="gate-recipient-name"
              >
                {recipient.name}
              </p>
              {recipient.department ? (
                <p className="mt-1 text-xs sm:text-sm" style={{ color: theme.gateMuted }} data-testid="gate-recipient-dept">
                  Divisi / Departemen: {recipient.department}
                </p>
              ) : (
                <p className="mt-1 text-xs sm:text-sm" style={{ color: theme.gateMuted }}>
                  Keluarga Besar {event.companyName}
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={() => onOpen(true)}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 px-7 py-3 text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 sm:w-auto cursor-pointer"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.onAccent,
                }}
              >
                <MailOpen className="h-4 w-4" />
                <span>Buka Undangan</span>
              </button>
              <span className="text-center text-xs sm:text-left" style={{ color: theme.gateMuted }}>
                {formatIndonesianDate(event.startIso)}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              className="relative h-52 overflow-hidden border sm:h-72 lg:h-full lg:min-h-[360px]"
              style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }}
            >
              {!imgFailed ? (
                <img
                  src="/src/assets/images/christmas_cover_pine_1796978530637.jpg"
                  alt="Ornamen bintang kuningan dan ranting pinus Natal di atas meja linen hangat"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <p className="font-serif text-2xl">{event.christmasTheme}</p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
              />
              <div className="absolute right-4 bottom-4 left-4 text-xs text-[#FAF7F2]">
                <p className="font-medium" style={{ color: theme.accent }}>
                  Tema Natal
                </p>
                <p className="mt-0.5 line-clamp-2">{event.christmasTheme}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom line */}
        <div
          className="flex flex-col justify-between gap-2 border-t pt-4 text-xs sm:flex-row sm:items-center"
          style={{ borderColor: 'rgba(255, 255, 255, 0.16)', color: theme.gateMuted }}
        >
          <span>{event.venueName}</span>
          <span>Mohon buka undangan untuk konfirmasi kehadiran (RSVP)</span>
        </div>
      </div>
      </div>
    </motion.div>
  );
}
