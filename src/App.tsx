import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { createSeedStore } from '../data/seed';
import type { EventCategory, EventConfig, RsvpEntry, ThemePresetId } from './types/event';
import type { PublicAuthConfig, PublicUser } from './types/saas';
import { parseRecipientFromSearch } from './utils/invitation';
import { normalizeEventConfig, resolveActiveMusicTrack } from './utils/eventConfig';
import { getTemplatePresetForCategory } from './utils/eventTemplates';
import { resolveEffectiveAnimationMode } from './utils/motion';
import { resolveAppRoute } from './utils/routing';
import {
  THEME_PRESETS,
  normalizeThemeConfig,
  resolveThemeTokens,
  shouldShowSectionOrnaments,
} from './utils/theme';
import { ambientPlayer } from './utils/audio';
import { AuthScreen } from './components/AuthScreen';
import { CustomerWorkspace } from './components/CustomerWorkspace';
import { SuperAdminPanel } from './components/SuperAdminPanel';
import { DashboardHome } from './components/DashboardHome';
import { PreviewControlBar } from './components/PreviewControlBar';
import { OpeningGate } from './components/OpeningGate';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { CoupleAndProfileSection } from './components/CoupleAndProfileSection';
import { GreetingSection } from './components/GreetingSection';
import { LoveStorySection } from './components/LoveStorySection';
import { EventDetailsSection } from './components/EventDetailsSection';
import { PastHighlightsGallery } from './components/PastHighlightsGallery';
import { RundownSection } from './components/RundownSection';
import { DigitalGiftSection } from './components/DigitalGiftSection';
import { RsvpSection } from './components/RsvpSection';
import { Footer } from './components/Footer';
import { ParticleLayer } from './components/FestiveOrnaments';
import { FloatingAudioButton } from './components/FloatingAudioButton';
import { GuestQuickActionBar } from './components/GuestQuickActionBar';

export default function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [search, setSearch] = useState(() =>
    typeof window !== 'undefined' ? window.location.search : ''
  );
  const [recipient, setRecipient] = useState(() =>
    parseRecipientFromSearch(typeof window !== 'undefined' ? window.location.search : '')
  );

  const route = useMemo(() => resolveAppRoute(pathname, search), [pathname, search]);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>(route.previewDevice);

  const [gateDismissed, setGateDismissed] = useState(() => recipient.autostart);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  // Auth & SaaS platform state (token held strictly in memory; primary session uses HttpOnly cookie)
  const [authConfig, setAuthConfig] = useState<PublicAuthConfig | null>(null);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Public invitation state (isolated per /u/:slug or default christmas-2026)
  const [event, setEvent] = useState<EventConfig>(() => createSeedStore().event);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>(() => createSeedStore().rsvps);
  const [resolvedSlug, setResolvedSlug] = useState<string>('christmas-2026');
  const [loading, setLoading] = useState(true);
  const [notFoundSlug, setNotFoundSlug] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Load auth config and current session cookie
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/auth/config').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/auth/me', { credentials: 'include' }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cfg, me]) => {
        if (!active) return;
        if (cfg) setAuthConfig(cfg as PublicAuthConfig);
        if (me?.user) setCurrentUser(me.user as PublicUser);
      })
      .catch(() => {
        // Ignore startup network hiccup
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load public invitation data whenever active slug or public route changes
  const activePublicSlug =
    route.mode === 'invitation' || route.mode === 'preview' ? route.invitationSlug : null;

  useEffect(() => {
    if (route.mode === 'admin' || route.mode === 'super_admin' || route.mode === 'auth') {
      return;
    }

    let active = true;
    setLoading(true);
    setNotFoundSlug(null);

    const eventUrl = activePublicSlug
      ? `/api/u/${encodeURIComponent(activePublicSlug)}`
      : '/api/event';
    const rsvpUrl = activePublicSlug
      ? `/api/u/${encodeURIComponent(activePublicSlug)}/rsvps`
      : '/api/rsvps';

    Promise.all([fetch(eventUrl), fetch(rsvpUrl)])
      .then(async ([evRes, rsvpRes]) => {
        if (evRes.status === 404 && activePublicSlug) {
          if (active) {
            setNotFoundSlug(activePublicSlug);
            setLoadError(null);
          }
          return;
        }
        if (!evRes.ok || !rsvpRes.ok) {
          throw new Error('Gagal memuat data acara.');
        }
        const [evData, rsvpData] = await Promise.all([evRes.json(), rsvpRes.json()]);
        if (active) {
          const parsedEvent = (evData?.event || evData) as EventConfig;
          setEvent(normalizeEventConfig(parsedEvent));
          setRsvps(rsvpData as RsvpEntry[]);
          setResolvedSlug(activePublicSlug || evData?.slug || 'christmas-2026');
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
  }, [activePublicSlug, route.mode]);

  const displayEvent = useMemo(() => {
    let next = event;
    if (route.mode === 'preview' && route.previewTemplateCategory) {
      next = normalizeEventConfig({
        ...next,
        ...getTemplatePresetForCategory(route.previewTemplateCategory, next),
      });
    }
    if (route.mode === 'preview' && route.previewThemePreset) {
      const preset = THEME_PRESETS[route.previewThemePreset];
      next = normalizeEventConfig({
        ...next,
        theme: normalizeThemeConfig({
          ...next.theme,
          presetId: preset.id,
          customColors: { primary: null, secondary: null, background: null, accent: null },
          ornamentStyle: preset.defaultOrnament,
          particleType: preset.defaultParticleType,
          particlesEnabled: preset.defaultParticles,
          typographyPreset: preset.defaultTypography,
        }),
      });
    }
    return next;
  }, [event, route.mode, route.previewTemplateCategory, route.previewThemePreset]);

  const baseThemeTokens = useMemo(() => resolveThemeTokens(displayEvent.theme), [displayEvent.theme]);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const effectiveAnimationMode = resolveEffectiveAnimationMode(
    baseThemeTokens.animationMode,
    prefersReducedMotion
  );
  const themeTokens = useMemo(
    () => ({
      ...baseThemeTokens,
      animationMode: effectiveAnimationMode,
    }),
    [baseThemeTokens, effectiveAnimationMode]
  );

  const visibility = displayEvent.visibility;
  const musicFeatureEnabled = displayEvent.musicEnabled && visibility.music;
  const gateOpen = visibility.openingGate && !gateDismissed;
  const activeMusicTrack = useMemo(
    () => resolveActiveMusicTrack(displayEvent.musicTrackId, displayEvent.musicCustomTracks),
    [displayEvent.musicTrackId, displayEvent.musicCustomTracks]
  );

  useEffect(() => {
    setPreviewDevice(route.previewDevice);
  }, [route.previewDevice]);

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
      setSearch(window.location.search);
      setRecipient(parseRecipientFromSearch(window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      ambientPlayer.stop();
    };
  }, []);

  const navigate = (nextUrl: string) => {
    const parsed = new URL(
      nextUrl,
      typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
    );
    const nextPath = parsed.pathname;
    const nextSearch = parsed.search;
    if (window.location.pathname !== nextPath || window.location.search !== nextSearch) {
      window.history.pushState({}, '', `${nextPath}${nextSearch}`);
      setPathname(nextPath);
      setSearch(nextSearch);
      setRecipient(parseRecipientFromSearch(nextSearch));
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore
    }
    setCurrentUser(null);
    setAuthToken(null);
    navigate('/');
  };

  const navigateToAdmin = (options?: {
    slug?: string;
    tab?: 'recap' | 'theme' | 'media' | 'visibility' | 'links' | 'event';
    category?: EventCategory;
  }) => {
    ambientPlayer.stop();
    setIsAudioPlaying(false);
    const params = new URLSearchParams();
    if (options?.tab) params.set('tab', options.tab);
    if (options?.category) params.set('category', options.category);
    const qs = params.toString();
    const basePath = options?.slug ? `/admin/${encodeURIComponent(options.slug)}` : '/admin';
    navigate(qs ? `${basePath}?${qs}` : basePath);
  };

  const navigateToPreview = (options?: {
    slug?: string;
    template?: EventCategory;
    themePreset?: ThemePresetId;
    device?: 'desktop' | 'mobile';
  }) => {
    ambientPlayer.stop();
    setIsAudioPlaying(false);
    setGateDismissed(false);
    const params = new URLSearchParams();
    if (options?.template) params.set('template', options.template);
    if (options?.themePreset) params.set('theme', options.themePreset);
    if (options?.device === 'mobile') params.set('device', 'mobile');
    const qs = params.toString();
    const basePath = options?.slug ? `/preview/${encodeURIComponent(options.slug)}` : '/preview';
    navigate(qs ? `${basePath}?${qs}` : basePath);
  };

  const navigateToGuestSlug = (slug?: string) => {
    ambientPlayer.stop();
    setIsAudioPlaying(false);
    setGateDismissed(false);
    navigate(slug ? `/u/${encodeURIComponent(slug)}` : '/u/christmas-2026');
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

  /* ==========================================================================
   * ROUTE 1: PLATFORM LANDING / COMPANY PROFILE (/)
   * ======================================================================== */
  if (route.mode === 'dashboard') {
    return (
      <DashboardHome
        event={event}
        rsvps={rsvps}
        currentUser={currentUser}
        platformProfile={authConfig?.platform || null}
        defaultSlug={resolvedSlug}
        onNavigateAdmin={(opts) => navigateToAdmin(opts)}
        onNavigateSuperAdmin={() => navigate('/super-admin')}
        onNavigateAuth={(mode) => navigate(mode === 'register' ? '/register' : '/login')}
        onNavigatePreview={(templateCat) => navigateToPreview({ template: templateCat })}
        onNavigateGuestInvitation={(slug) => navigateToGuestSlug(slug)}
      />
    );
  }

  /* ==========================================================================
   * ROUTE 2: AUTH SCREEN (/login, /register)
   * ======================================================================== */
  if (route.mode === 'auth') {
    if (currentUser) {
      return (
        <CustomerWorkspace
          currentUser={currentUser}
          authToken={authToken}
          aiEnabled={Boolean(authConfig?.aiEnabled)}
          onLogout={() => {
            void handleLogout();
          }}
          onNavigateDashboard={() => navigate('/')}
          onNavigateSuperAdmin={() => navigate('/super-admin')}
          onNavigatePreview={(opts) => navigateToPreview(opts)}
          onNavigateGuestSlug={(slug) => navigateToGuestSlug(slug)}
        />
      );
    }
    return (
      <AuthScreen
        authConfig={authConfig}
        initialMode={route.authMode}
        onAuthenticated={(user, token) => {
          setCurrentUser(user);
          setAuthToken(token || null);
          navigate(user.role === 'super_admin' ? '/super-admin' : '/admin');
        }}
        onBackHome={() => navigate('/')}
      />
    );
  }

  /* ==========================================================================
   * ROUTE 3: SUPER ADMIN CONSOLE (/super-admin)
   * ======================================================================== */
  if (route.mode === 'super_admin') {
    if (!authChecked) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] text-sm text-[#5A665F]">
          Memeriksa sesi Super Admin...
        </div>
      );
    }
    if (!currentUser) {
      return (
        <AuthScreen
          authConfig={authConfig}
          title="Masuk Super Admin Platform"
          subtitle="Kelola seluruh akun customer, status paket (Free/Pro/Suspended), daftar undangan, dan profil platform."
          onAuthenticated={(user, token) => {
            setCurrentUser(user);
            setAuthToken(token || null);
          }}
          onBackHome={() => navigate('/')}
        />
      );
    }
    if (currentUser.role !== 'super_admin') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4">
          <div className="max-w-md border border-[#E5DEC9] bg-white p-8 text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#13382C]">
              Akses Khusus Super Admin
            </h1>
            <p className="mt-2 text-sm text-[#5A665F]">
              Akun Anda ({currentUser.email}) terdaftar sebagai Customer. Gunakan Dashboard Anda untuk mengelola proyek undangan pribadi.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="min-h-[42px] cursor-pointer bg-[#13382C] px-5 py-2 text-xs font-semibold text-[#FAF7F2]"
              >
                Buka Dashboard Saya
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[42px] cursor-pointer border border-[#D4CCB8] bg-white px-4 py-2 text-xs font-semibold text-[#2F3A34]"
              >
                Beranda
              </button>
            </div>
          </div>
        </div>
      );
    }
    return (
      <SuperAdminPanel
        currentUser={currentUser}
        authToken={authToken}
        onNavigateDashboard={() => navigate('/')}
        onNavigateCustomerWorkspace={(slug) => navigateToAdmin({ slug })}
        onNavigateGuestSlug={(slug) => navigateToGuestSlug(slug)}
        onLogout={() => {
          void handleLogout();
        }}
      />
    );
  }

  /* ==========================================================================
   * ROUTE 4: CUSTOMER MULTI-INVITATION WORKSPACE (/dashboard, /admin, /admin/:slug)
   * ======================================================================== */
  if (route.mode === 'admin') {
    if (!authChecked) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] text-sm text-[#5A665F]">
          Memeriksa sesi login...
        </div>
      );
    }
    if (!currentUser) {
      return (
        <AuthScreen
          authConfig={authConfig}
          onAuthenticated={(user, token) => {
            setCurrentUser(user);
            setAuthToken(token || null);
          }}
          onBackHome={() => navigate('/')}
        />
      );
    }
    return (
      <CustomerWorkspace
        currentUser={currentUser}
        authToken={authToken}
        aiEnabled={Boolean(authConfig?.aiEnabled)}
        initialSlug={route.invitationSlug}
        initialTab={route.adminInitialTab}
        initialCategory={route.adminInitialCategory}
        onLogout={() => {
          void handleLogout();
        }}
        onNavigateDashboard={() => navigate('/')}
        onNavigateSuperAdmin={() => navigate('/super-admin')}
        onNavigatePreview={(opts) => navigateToPreview(opts)}
        onNavigateGuestSlug={(slug) => navigateToGuestSlug(slug)}
      />
    );
  }

  /* ==========================================================================
   * ROUTE 5 & 6: PUBLIC GUEST INVITATION (/u/:slug, /undangan) & PREVIEW
   * ======================================================================== */
  if (notFoundSlug) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 text-[#1D2420]">
        <div className="max-w-md border border-[#E5DEC9] bg-white p-8 text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#7E632E]">
            404 · /u/{notFoundSlug}
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-[#13382C]">
            Undangan Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-[#5A665F]">
            Tautan undangan <code>/u/{notFoundSlug}</code> tidak tersedia atau sudah dihapus oleh pemilik acara.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 min-h-[42px] cursor-pointer bg-[#13382C] px-5 py-2 text-xs font-semibold text-[#FAF7F2]"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const showProfileSection =
    visibility.coupleProfile &&
    (displayEvent.eventCategory === 'wedding' || Boolean(displayEvent.celebrantProfile?.primaryName));
  const showStorySection = visibility.loveStory && (displayEvent.loveStory?.length || 0) > 0;
  const showGallerySection = visibility.gallery && displayEvent.gallery.photos.length > 0;
  const showRundownSection =
    visibility.rundown || visibility.dresscode || visibility.importantNotes;
  const showDetailsSection = visibility.countdown || visibility.eventDetails;
  const showDigitalGiftSection =
    visibility.digitalGift &&
    Boolean(
      (displayEvent.digitalGift?.accounts.length || 0) > 0 ||
        displayEvent.digitalGift?.physicalGiftAddress ||
        displayEvent.digitalGift?.physicalGiftRecipient
    );
  const showRsvpSection = visibility.rsvpForm || visibility.wishesList;

  const isPreviewMode = route.mode === 'preview';
  const isMobilePreviewFrame = isPreviewMode && previewDevice === 'mobile';

  const invitationContent = (
    <div
      style={{
        ...themeTokens.cssVars,
        backgroundColor: themeTokens.background,
        color: themeTokens.text,
      }}
      data-theme-preset={themeTokens.config.presetId}
      data-card-style={themeTokens.preset.cardStyle}
      data-animation-mode={themeTokens.animationMode}
      className={
        isMobilePreviewFrame
          ? 'invitation-root relative mx-auto my-5 h-[780px] w-full max-w-[412px] overflow-y-auto overflow-x-clip border-4 border-[#1D2420] shadow-2xl transform-gpu'
          : 'invitation-root relative min-h-screen w-full overflow-x-clip'
      }
    >
      {visibility.ornaments ? (
        <ParticleLayer
          enabled={themeTokens.config.particlesEnabled}
          particleType={themeTokens.config.particleType}
          intensity={themeTokens.config.ornamentIntensity}
          animationMode={themeTokens.animationMode}
          isDarkBackground={themeTokens.isDarkBackground}
        />
      ) : null}

      <AnimatePresence>
        {gateOpen ? (
          <OpeningGate
            key="opening-gate"
            event={displayEvent}
            recipient={recipient}
            theme={themeTokens}
            musicEnabled={musicFeatureEnabled}
            showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'openingGate')}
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
        companyName={displayEvent.companyName}
        companyLogoUrl={displayEvent.companyLogoUrl}
        companyLogoDisplayMode={displayEvent.companyLogoDisplayMode}
        companyLogoHeight={displayEvent.companyLogoHeight}
        eventCategory={displayEvent.eventCategory}
        visibility={visibility}
        hasProfile={showProfileSection}
        hasStory={showStorySection}
        hasGalleryPhotos={displayEvent.gallery.photos.length > 0}
        hasDigitalGift={showDigitalGiftSection}
        onNavigateAdmin={() => navigateToAdmin({ slug: resolvedSlug })}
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
          event={displayEvent}
          recipient={recipient}
          theme={themeTokens}
          musicEnabled={musicFeatureEnabled}
          showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'hero')}
          showEventSummary={visibility.eventDetails}
          showRsvpCta={showRsvpSection}
          isAudioPlaying={isAudioPlaying}
          onToggleAudio={() => {
            void handleToggleAudio();
          }}
        />

        {showProfileSection ? (
          <CoupleAndProfileSection
            event={displayEvent}
            theme={themeTokens}
            showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'coupleProfile')}
          />
        ) : null}

        {visibility.greeting ? (
          <GreetingSection
            event={displayEvent}
            theme={themeTokens}
            showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'greeting')}
          />
        ) : null}

        {showStorySection ? (
          <LoveStorySection
            event={displayEvent}
            theme={themeTokens}
            showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'loveStory')}
          />
        ) : null}

        {showDetailsSection ? (
          <EventDetailsSection
            event={displayEvent}
            theme={themeTokens}
            showCountdown={visibility.countdown}
            showDetails={visibility.eventDetails}
            showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'eventDetails')}
          />
        ) : null}

        {showGallerySection ? (
          <PastHighlightsGallery
            gallery={displayEvent.gallery}
            theme={themeTokens}
            showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'gallery')}
          />
        ) : null}

        {showRundownSection ? (
          <RundownSection
            event={displayEvent}
            theme={themeTokens}
            showRundown={visibility.rundown}
            showDresscode={visibility.dresscode}
            showNotes={visibility.importantNotes}
            showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'rundown')}
          />
        ) : null}

        {showDigitalGiftSection ? (
          <DigitalGiftSection
            event={displayEvent}
            theme={themeTokens}
            showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'digitalGift')}
          />
        ) : null}

        {showRsvpSection ? (
          <RsvpSection
            rsvps={rsvps}
            recipient={recipient}
            eventCategory={displayEvent.eventCategory}
            invitationSlug={resolvedSlug}
            theme={themeTokens}
            showForm={visibility.rsvpForm}
            showWishes={visibility.wishesList}
            showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'rsvp')}
            onRsvpCreated={(entry) => setRsvps((prev) => [entry, ...prev])}
          />
        ) : null}
      </main>

      <Footer
        event={displayEvent}
        theme={themeTokens}
        visibility={visibility}
        hasProfile={showProfileSection}
        hasStory={showStorySection}
        hasGalleryPhotos={displayEvent.gallery.photos.length > 0}
        hasDigitalGift={showDigitalGiftSection}
        showOrnaments={shouldShowSectionOrnaments(visibility.ornaments, themeTokens.config, 'footer')}
        onNavigateAdmin={() => navigateToAdmin({ slug: resolvedSlug })}
      />

      {!gateOpen ? (
        <GuestQuickActionBar
          event={displayEvent}
          theme={themeTokens}
          showDetails={visibility.eventDetails}
          showRsvp={showRsvpSection}
          showDigitalGift={showDigitalGiftSection}
        />
      ) : null}

      {musicFeatureEnabled && !gateOpen ? (
        <FloatingAudioButton
          isPlaying={isAudioPlaying}
          theme={themeTokens}
          hasQuickActionBar={!gateOpen}
          onToggle={() => {
            void handleToggleAudio();
          }}
        />
      ) : null}
    </div>
  );

  if (isPreviewMode) {
    return (
      <div className="min-h-screen w-full overflow-x-clip bg-[#EAE4D7]">
        <PreviewControlBar
          device={previewDevice}
          templateCategory={route.previewTemplateCategory}
          previewThemePreset={route.previewThemePreset}
          onChangeDevice={setPreviewDevice}
          onBackToDashboard={() => {
            ambientPlayer.stop();
            setIsAudioPlaying(false);
            navigate('/');
          }}
          onBackToAdmin={() => navigateToAdmin({ slug: resolvedSlug })}
          onOpenFullGuestMode={() => navigateToGuestSlug(resolvedSlug)}
          onUseTemplateInAdmin={(cat) => navigateToAdmin({ slug: resolvedSlug, tab: 'event', category: cat })}
        />
        {isMobilePreviewFrame ? (
          <div className="px-3 pb-8">{invitationContent}</div>
        ) : (
          invitationContent
        )}
      </div>
    );
  }

  return invitationContent;
}
