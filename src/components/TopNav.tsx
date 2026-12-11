import type { SectionVisibility } from '../types/event';

interface TopNavProps {
  companyName: string;
  visibility: SectionVisibility;
  hasGalleryPhotos: boolean;
  onNavigateAdmin: () => void;
}

export function TopNav({
  companyName,
  visibility,
  hasGalleryPhotos,
  onNavigateAdmin,
}: TopNavProps) {
  const showDetails = visibility.countdown || visibility.eventDetails;
  const showGallery = visibility.gallery && hasGalleryPhotos;
  const showRundown = visibility.rundown || visibility.dresscode || visibility.importantNotes;
  const showRsvp = visibility.rsvpForm || visibility.wishesList;

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        borderColor: 'var(--t-border)',
        backgroundColor: 'color-mix(in srgb, var(--t-bg) 90%, transparent)',
      }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="max-w-[205px] truncate font-serif text-base font-semibold tracking-tight whitespace-nowrap shrink-0 sm:max-w-xs sm:text-xl"
          style={{ color: 'var(--t-heading)' }}
        >
          {companyName}
        </a>

        {/* Zone 2: Dynamic single-line navigation links matching visible sections */}
        <nav
          aria-label="Navigasi Undangan"
          className="hidden items-center gap-6 text-sm font-medium md:flex"
          style={{ color: 'var(--t-muted)' }}
        >
          {visibility.greeting ? (
            <a
              href="#sambutan"
              className="underline-offset-4 transition-colors hover:underline whitespace-nowrap shrink-0"
            >
              Sambutan
            </a>
          ) : null}
          {showDetails ? (
            <a
              href="#detail"
              className="underline-offset-4 transition-colors hover:underline whitespace-nowrap shrink-0"
            >
              Detail Acara
            </a>
          ) : null}
          {showGallery ? (
            <a
              href="#kilas-balik"
              className="underline-offset-4 transition-colors hover:underline whitespace-nowrap shrink-0"
            >
              Kilas Balik
            </a>
          ) : null}
          {showRundown ? (
            <a
              href="#rundown"
              className="underline-offset-4 transition-colors hover:underline whitespace-nowrap shrink-0"
            >
              Rundown
            </a>
          ) : null}
          {showRsvp ? (
            <a
              href="#rsvp"
              className="underline-offset-4 transition-colors hover:underline whitespace-nowrap shrink-0"
            >
              RSVP
            </a>
          ) : null}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="theme-surface-card min-h-[40px] border px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-85 whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5"
            style={{ color: 'var(--t-heading)' }}
          >
            Panel Panitia
          </button>
        </div>
      </div>
    </header>
  );
}
