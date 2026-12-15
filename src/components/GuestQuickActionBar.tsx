import { useState } from 'react';
import { CalendarPlus, Check, Copy, Gift, MapPin, MessageSquareHeart } from 'lucide-react';
import type { EventConfig } from '../types/event';
import type { ResolvedThemeTokens } from '../utils/theme';
import { buildEventFileSlug, buildIcsContent, sanitizeExternalUrl } from '../utils/invitation';

interface GuestQuickActionBarProps {
  event: EventConfig;
  theme: ResolvedThemeTokens;
  showDetails: boolean;
  showRsvp: boolean;
  showDigitalGift: boolean;
}

export function GuestQuickActionBar({
  event,
  theme,
  showDetails,
  showRsvp,
  showDigitalGift,
}: GuestQuickActionBarProps) {
  const [copiedLocation, setCopiedLocation] = useState(false);

  const safeMapsUrl = sanitizeExternalUrl(event.mapsUrl);
  const hasMaps = showDetails && safeMapsUrl !== '#';
  const hasActions = showDetails || showRsvp || showDigitalGift;
  if (!hasActions) return null;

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

  const handleCopyLocation = async () => {
    const fullAddress = [event.venueName, event.venueRoom, event.venueAddress]
      .filter(Boolean)
      .join(', ');
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopiedLocation(true);
      window.setTimeout(() => setCopiedLocation(false), 2000);
    } catch {
      // Clipboard blocked in unsupported context
    }
  };

  const itemClass =
    'motion-btn inline-flex min-h-[42px] flex-1 sm:flex-initial items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer';

  return (
    <nav
      aria-label="Aksi Cepat Undangan"
      data-testid="guest-quick-action-bar"
      className="fixed bottom-3 left-1/2 z-40 flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 overflow-x-auto border p-1 shadow-lg backdrop-blur-md sm:bottom-5 sm:gap-1.5 sm:px-2"
      style={{
        backgroundColor: theme.isDarkBackground
          ? 'rgba(12, 18, 28, 0.92)'
          : 'rgba(255, 255, 255, 0.94)',
        borderColor: theme.border,
        color: theme.text,
      }}
    >
      {showDetails ? (
        <>
          <button
            type="button"
            onClick={handleDownloadIcs}
            title="Simpan ke Kalender (.ics)"
            className={itemClass}
            style={{ color: theme.headingColor }}
          >
            <CalendarPlus className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
            <span>Kalender</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void handleCopyLocation();
            }}
            title="Salin Alamat Lokasi"
            className={itemClass}
            style={{ color: theme.headingColor }}
          >
            {copiedLocation ? (
              <Check className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
            )}
            <span>{copiedLocation ? 'Tersalin' : 'Salin Lokasi'}</span>
          </button>

          {hasMaps ? (
            <a
              href={safeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Buka Google Maps"
              className={itemClass}
              style={{ color: theme.headingColor }}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
              <span>Maps</span>
            </a>
          ) : null}
        </>
      ) : null}

      {showDigitalGift ? (
        <a
          href="#kado"
          title="Amplop Digital / Kado"
          className={itemClass}
          style={{ color: theme.headingColor }}
        >
          <Gift className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} />
          <span>Kado</span>
        </a>
      ) : null}

      {showRsvp ? (
        <a
          href="#rsvp"
          title="Kirim Ucapan & RSVP"
          className={itemClass}
          style={{
            backgroundColor: theme.primary,
            color: theme.onPrimary,
          }}
        >
          <MessageSquareHeart className="h-3.5 w-3.5 shrink-0" />
          <span>RSVP</span>
        </a>
      ) : null}
    </nav>
  );
}
