import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { CompanyLogoDisplayMode, EventCategory, SectionVisibility } from '../types/event';
import { getCategoryMeta } from '../utils/eventTemplates';
import { CompanyBrand } from './CompanyBrand';

interface TopNavProps {
  companyName: string;
  companyLogoUrl?: string;
  companyLogoDisplayMode?: CompanyLogoDisplayMode;
  companyLogoHeight?: number;
  eventCategory?: EventCategory;
  visibility: SectionVisibility;
  hasProfile?: boolean;
  hasStory?: boolean;
  hasGalleryPhotos: boolean;
  hasDigitalGift?: boolean;
  onNavigateAdmin: () => void;
}

export function TopNav({
  companyName,
  companyLogoUrl,
  companyLogoDisplayMode,
  companyLogoHeight,
  eventCategory,
  visibility,
  hasProfile = false,
  hasStory = false,
  hasGalleryPhotos,
  hasDigitalGift = false,
  onNavigateAdmin,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const meta = getCategoryMeta(eventCategory);
  const showProfile = visibility.coupleProfile && hasProfile;
  const showStory = visibility.loveStory && hasStory;
  const showDetails = visibility.countdown || visibility.eventDetails;
  const showGallery = visibility.gallery && hasGalleryPhotos;
  const showRundown = visibility.rundown || visibility.dresscode || visibility.importantNotes;
  const showGift = visibility.digitalGift && hasDigitalGift;
  const showRsvp = visibility.rsvpForm || visibility.wishesList;

  const navItems = [
    showProfile ? { href: '#profil', label: meta.profileNavLabel } : null,
    visibility.greeting ? { href: '#sambutan', label: 'Sambutan' } : null,
    showStory ? { href: '#kisah', label: meta.storyNavLabel } : null,
    showDetails ? { href: '#detail', label: 'Detail Acara' } : null,
    showGallery ? { href: '#kilas-balik', label: 'Kilas Balik' } : null,
    showRundown ? { href: '#rundown', label: 'Rundown' } : null,
    showGift ? { href: '#kado', label: meta.giftNavLabel } : null,
    showRsvp ? { href: '#rsvp', label: 'RSVP' } : null,
  ].filter((item): item is { href: string; label: string } => item !== null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      className="sticky top-0 z-40 w-full border-b shadow-xs backdrop-blur-md"
      style={{
        borderColor: 'var(--t-border)',
        backgroundColor: 'color-mix(in srgb, var(--t-bg) 92%, transparent)',
      }}
    >
      <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-2 px-3 py-1.5 sm:gap-6 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark or company logo */}
        <a
          href="#top"
          onClick={() => setMobileMenuOpen(false)}
          className="flex min-w-0 items-center"
        >
          <CompanyBrand
            companyName={companyName}
            companyLogoUrl={companyLogoUrl}
            displayMode={companyLogoDisplayMode}
            logoHeight={companyLogoHeight}
            variant="navbar"
            textClassName="min-w-0 truncate font-serif text-base font-semibold tracking-tight sm:max-w-xs sm:text-xl"
            textStyle={{ color: 'var(--t-heading)' }}
          />
        </a>

        {/* Zone 2: Dynamic single-line navigation links matching visible sections */}
        {navItems.length > 0 ? (
          <nav
            aria-label="Navigasi Undangan"
            className="hidden items-center gap-6 text-sm font-medium md:flex"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="shrink-0 whitespace-nowrap text-[var(--t-muted)] underline-offset-4 transition-colors hover:text-[var(--t-heading)] hover:underline"
              >
                {item.label}
              </a>
            ))}
          </nav>
        ) : null}

        {/* Zone 3: Primary action + mobile navigation toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateAdmin();
            }}
            className="theme-surface-card min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap border px-2.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-85 sm:px-3.5"
            style={{ color: 'var(--t-heading)' }}
          >
            Panel Panitia
          </button>

          {navItems.length > 0 ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="theme-surface-card inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center border transition-opacity hover:opacity-85 md:hidden"
              style={{ color: 'var(--t-heading)' }}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          ) : null}
        </div>
      </div>

      {/* Mobile dropdown navigation */}
      {mobileMenuOpen && navItems.length > 0 ? (
        <nav
          id="mobile-nav-menu"
          aria-label="Navigasi Undangan Mobile"
          className="border-t px-3 py-2 md:hidden"
          style={{
            borderColor: 'var(--t-border)',
            backgroundColor: 'color-mix(in srgb, var(--t-bg) 96%, transparent)',
          }}
        >
          <ul className="flex flex-col divide-y" style={{ borderColor: 'var(--t-border)' }}>
            {navItems.map((item) => (
              <li key={item.href} style={{ borderColor: 'var(--t-border)' }}>
                <a
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between px-1 text-sm font-medium transition-opacity hover:opacity-80"
                  style={{ color: 'var(--t-heading)' }}
                >
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
