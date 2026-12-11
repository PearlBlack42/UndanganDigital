import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { createSeedStore } from '../data/seed';
import type { EventConfig, RsvpEntry } from './types/event';
import { parseRecipientFromSearch } from './utils/invitation';
import { normalizeEventConfig, resolveActiveMusicTrack } from './utils/eventConfig';
import { resolveThemeTokens } from './utils/theme';
import { ambientPlayer } from './utils/audio';
import { OpeningGate } from './components/OpeningGate';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { GreetingSection } from './components/GreetingSection';
import { EventDetailsSection } from './components/EventDetailsSection';
import { PastHighlightsGallery } from './components/PastHighlightsGallery';
import { RundownSection } from './components/RundownSection';
import { RsvpSection } from './components/RsvpSection';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { ParticleLayer } from './components/FestiveOrnaments';
import { FloatingAudioButton } from './components/FloatingAudioButton';

export default function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [recipient, setRecipient] = useState(() =>
    parseRecipientFromSearch(typeof window !== 'undefined' ? window.location.search : '')
  );

  const [gateDismissed, setGateDismissed] = useState(() => recipient.autostart);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const [event, setEvent] = useState<EventConfig>(() => createSeedStore().event);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>(() => createSeedStore().rsvps);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Admin auth token held strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const themeTokens = useMemo(() => resolveThemeTokens(event.theme), [event.theme]);

  const visibility = event.visibility;
  const musicFeatureEnabled = event.musicEnabled && visibility.music;
  const gateOpen = visibility.openingGate && !gateDismissed;
  const activeMusicTrack = useMemo(
    () => resolveActiveMusicTrack(event.musicTrackId, event.musicCustomTracks),
    [event.musicTrackId, event.musicCustomTracks]
  );

  useEffect(() => {
    if (!musicFeatureEnabled && isAudioPlaying) {
      ambientPlayer.stop();
      setIsAudioPlaying(false);
    }
  }, [musicFeatureEnabled, isAudioPlaying]);

  useEffect(() => {
    if (isAudioPlaying && ambientPlayer.getCurrentTrackId() !== activeMusicTrack.id) {
      void ambientPlayer.switchTrack(activeMusicTrack).then((playing) => {
        setIsAudioPlaying(playing);
      });
    }
  }, [activeMusicTrack, isAudioPlaying]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
      setRecipient(parseRecipientFromSearch(window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      ambientPlayer.stop();
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetch('/api/event'), fetch('/api/rsvps')])
      .then(async ([evRes, rsvpRes]) => {
        if (!evRes.ok || !rsvpRes.ok) {
          throw new Error('Gagal memuat data acara.');
        }
        const [evData, rsvpData] = await Promise.all([evRes.json(), rsvpRes.json()]);
        if (active) {
          setEvent(normalizeEventConfig(evData as EventConfig));
          setRsvps(rsvpData as RsvpEntry[]);
          setLoadError(null);
        }
      })
      .catch(() => {
        if (active) {
          setLoadError('Koneksi ke server terganggu; menampilkan data acara default.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const navigate = (nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleToggleAudio = async () => {
    if (!musicFeatureEnabled) return;
    if (isAudioPlaying) {
      ambientPlayer.stop();
      setIsAudioPlaying(false);
    } else {
      const started = await ambientPlayer.start(activeMusicTrack);
      setIsAudioPlaying(started);
    }
  };

  const handleOpenInvitation = async (withMusic: boolean) => {
    setGateDismissed(true);
    if (withMusic && musicFeatureEnabled && !isAudioPlaying) {
      const started = await ambientPlayer.start(activeMusicTrack);
      setIsAudioPlaying(started);
    }
  };

  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <div className="w-full overflow-x-hidden">
        <AdminPanel
          event={event}
          rsvps={rsvps}
          adminToken={adminToken}
          onTokenChange={setAdminToken}
          onEventUpdated={(updated) => setEvent(normalizeEventConfig(updated))}
          onRsvpsChange={(updated) => setRsvps(updated)}
          onBackToInvitation={() => {
            setGateDismissed(true);
            navigate('/');
          }}
        />
      </div>
    );
  }

  const showGallerySection = visibility.gallery && event.gallery.photos.length > 0;
  const showRundownSection =
    visibility.rundown || visibility.dresscode || visibility.importantNotes;
  const showDetailsSection = visibility.countdown || visibility.eventDetails;
  const showRsvpSection = visibility.rsvpForm || visibility.wishesList;

  return (
    <div
      style={{
        ...themeTokens.cssVars,
        backgroundColor: themeTokens.background,
        color: themeTokens.text,
      }}
      data-theme-preset={themeTokens.config.presetId}
      data-card-style={themeTokens.preset.cardStyle}
      className="relative min-h-screen w-full overflow-x-hidden"
    >
      {visibility.ornaments ? (
        <ParticleLayer
          enabled={themeTokens.config.particlesEnabled}
          particleType={themeTokens.config.particleType}
          intensity={themeTokens.config.ornamentIntensity}
          isDarkBackground={themeTokens.isDarkBackground}
        />
      ) : null}

      <AnimatePresence>
        {gateOpen ? (
          <OpeningGate
            key="opening-gate"
            event={event}
            recipient={recipient}
            theme={themeTokens}
            musicEnabled={musicFeatureEnabled}
            showOrnaments={visibility.ornaments}
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={() => {
              void handleToggleAudio();
            }}
            onOpen={(withMusic) => {
              void handleOpenInvitation(withMusic);
            }}
          />
        ) : null}
      </AnimatePresence>

      <TopNav
        companyName={event.companyName}
        visibility={visibility}
        hasGalleryPhotos={event.gallery.photos.length > 0}
        onNavigateAdmin={() => {
          ambientPlayer.stop();
          setIsAudioPlaying(false);
          navigate('/admin');
        }}
      />

      {loadError ? (
        <div
          role="status"
          className="border-b px-4 py-2 text-center text-xs"
          style={{
            borderColor: 'var(--t-border)',
            backgroundColor: 'var(--t-surface-alt)',
            color: 'var(--t-accent)',
          }}
        >
          {loadError}
        </div>
      ) : null}

      <main aria-busy={loading}>
        <HeroSection
          event={event}
          recipient={recipient}
          theme={themeTokens}
          musicEnabled={musicFeatureEnabled}
          showOrnaments={visibility.ornaments}
          showEventSummary={visibility.eventDetails}
          showRsvpCta={showRsvpSection}
          isAudioPlaying={isAudioPlaying}
          onToggleAudio={() => {
            void handleToggleAudio();
          }}
        />

        {visibility.greeting ? (
          <GreetingSection
            event={event}
            theme={themeTokens}
            showOrnaments={visibility.ornaments}
          />
        ) : null}

        {showDetailsSection ? (
          <EventDetailsSection
            event={event}
            theme={themeTokens}
            showCountdown={visibility.countdown}
            showDetails={visibility.eventDetails}
            showOrnaments={visibility.ornaments}
          />
        ) : null}

        {showGallerySection ? (
          <PastHighlightsGallery
            gallery={event.gallery}
            theme={themeTokens}
            showOrnaments={visibility.ornaments}
          />
        ) : null}

        {showRundownSection ? (
          <RundownSection
            event={event}
            theme={themeTokens}
            showRundown={visibility.rundown}
            showDresscode={visibility.dresscode}
            showNotes={visibility.importantNotes}
            showOrnaments={visibility.ornaments}
          />
        ) : null}

        {showRsvpSection ? (
          <RsvpSection
            rsvps={rsvps}
            recipient={recipient}
            theme={themeTokens}
            showForm={visibility.rsvpForm}
            showWishes={visibility.wishesList}
            showOrnaments={visibility.ornaments}
            onRsvpCreated={(entry) => setRsvps((prev) => [entry, ...prev])}
          />
        ) : null}
      </main>

      <Footer
        event={event}
        theme={themeTokens}
        visibility={visibility}
        hasGalleryPhotos={event.gallery.photos.length > 0}
        showOrnaments={visibility.ornaments}
        onNavigateAdmin={() => {
          ambientPlayer.stop();
          setIsAudioPlaying(false);
          navigate('/admin');
        }}
      />

      {musicFeatureEnabled && !gateOpen ? (
        <FloatingAudioButton
          isPlaying={isAudioPlaying}
          theme={themeTokens}
          onToggle={() => {
            void handleToggleAudio();
          }}
        />
      ) : null}
    </div>
  );
}
