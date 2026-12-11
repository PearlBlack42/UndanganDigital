import type { EventConfig, SectionVisibility } from '../types/event';
import { isDarkHex, type ResolvedThemeTokens } from '../utils/theme';
import { FooterOrnament } from './FestiveOrnaments';

interface FooterProps {
  event: EventConfig;
  theme: ResolvedThemeTokens;
  visibility: SectionVisibility;
  hasGalleryPhotos: boolean;
  showOrnaments: boolean;
  onNavigateAdmin: () => void;
}

export function Footer({
  event,
  theme,
  visibility,
  hasGalleryPhotos,
  showOrnaments,
  onNavigateAdmin,
}: FooterProps) {
  const showDetails = visibility.countdown || visibility.eventDetails;
  const showGallery = visibility.gallery && hasGalleryPhotos;
  const showRundown = visibility.rundown || visibility.dresscode || visibility.importantNotes;
  const showRsvp = visibility.rsvpForm || visibility.wishesList;

  return (
    <footer
      className="relative overflow-hidden border-t pb-16 sm:pb-0"
      style={{
        backgroundColor: theme.gateBackground,
        color: theme.gateText,
        borderColor: 'rgba(255, 255, 255, 0.14)',
      }}
    >
      {showOrnaments ? (
        <FooterOrnament
          ornamentStyle={theme.config.ornamentStyle}
          intensity={theme.config.ornamentIntensity}
          isDarkBackground={isDarkHex(theme.gateBackground)}
        />
      ) : null}
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 md:px-12">
        <div>
          <p className="font-serif text-2xl font-semibold">{event.companyName}</p>
          <p className="mt-1 text-xs" style={{ color: theme.gateMuted }}>
            {event.committeeName} · {event.eventTitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs" style={{ color: theme.gateMuted }}>
          {visibility.greeting ? (
            <a href="#sambutan" className="hover:underline underline-offset-4">
              Sambutan
            </a>
          ) : null}
          {showDetails ? (
            <a href="#detail" className="hover:underline underline-offset-4">
              Detail Acara
            </a>
          ) : null}
          {showGallery ? (
            <a href="#kilas-balik" className="hover:underline underline-offset-4">
              Kilas Balik
            </a>
          ) : null}
          {showRundown ? (
            <a href="#rundown" className="hover:underline underline-offset-4">
              Rundown
            </a>
          ) : null}
          {showRsvp ? (
            <a href="#rsvp" className="hover:underline underline-offset-4">
              RSVP
            </a>
          ) : null}
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="min-h-[36px] font-semibold hover:underline underline-offset-4 cursor-pointer"
            style={{ color: theme.accent }}
          >
            Panel Panitia (/admin)
          </button>
        </div>
      </div>
    </footer>
  );
}
