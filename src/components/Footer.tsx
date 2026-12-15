import type { EventConfig, SectionVisibility } from '../types/event';
import { getCategoryMeta } from '../utils/eventTemplates';
import { isDarkHex, type ResolvedThemeTokens } from '../utils/theme';
import { CompanyBrand } from './CompanyBrand';
import { FooterOrnament } from './FestiveOrnaments';

interface FooterProps {
  event: EventConfig;
  theme: ResolvedThemeTokens;
  visibility: SectionVisibility;
  hasProfile?: boolean;
  hasStory?: boolean;
  hasGalleryPhotos: boolean;
  hasDigitalGift?: boolean;
  showOrnaments: boolean;
  onNavigateAdmin: () => void;
}

export function Footer({
  event,
  theme,
  visibility,
  hasProfile = false,
  hasStory = false,
  hasGalleryPhotos,
  hasDigitalGift = false,
  showOrnaments,
  onNavigateAdmin,
}: FooterProps) {
  const meta = getCategoryMeta(event.eventCategory);
  const showProfile = visibility.coupleProfile && hasProfile;
  const showStory = visibility.loveStory && hasStory;
  const showDetails = visibility.countdown || visibility.eventDetails;
  const showGallery = visibility.gallery && hasGalleryPhotos;
  const showRundown = visibility.rundown || visibility.dresscode || visibility.importantNotes;
  const showGift = visibility.digitalGift && hasDigitalGift;
  const showRsvp = visibility.rsvpForm || visibility.wishesList;

  return (
    <footer
      className="relative overflow-hidden border-t pb-24 sm:pb-20"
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
        <div className="min-w-0">
          <CompanyBrand
            companyName={event.companyName}
            companyLogoUrl={event.companyLogoUrl}
            displayMode={event.companyLogoDisplayMode}
            logoHeight={event.companyLogoHeight}
            variant="footer"
            textClassName="font-serif text-2xl font-semibold"
          />
          <p className="mt-1.5 text-xs" style={{ color: theme.gateMuted }}>
            {event.committeeName} · {event.eventTitle}
          </p>
          {event.closingText ? (
            <p className="mt-2 max-w-md text-xs italic" style={{ color: theme.gateMuted }}>
              {event.closingText}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs" style={{ color: theme.gateMuted }}>
          {showProfile ? (
            <a href="#profil" className="hover:underline underline-offset-4">
              {meta.profileNavLabel}
            </a>
          ) : null}
          {visibility.greeting ? (
            <a href="#sambutan" className="hover:underline underline-offset-4">
              Sambutan
            </a>
          ) : null}
          {showStory ? (
            <a href="#kisah" className="hover:underline underline-offset-4">
              {meta.storyNavLabel}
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
          {showGift ? (
            <a href="#kado" className="hover:underline underline-offset-4">
              {meta.giftNavLabel}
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
