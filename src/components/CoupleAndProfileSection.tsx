import { useEffect, useState } from 'react';
import { ExternalLink, Heart, Sparkles, User } from 'lucide-react';
import type { EventConfig, ImageFitMode } from '../types/event';
import { DEFAULT_PROFILE_IMAGE_POSITION, buildImageRenderStyle } from '../utils/eventConfig';
import { getCategoryMeta } from '../utils/eventTemplates';
import { sanitizeExternalUrl } from '../utils/invitation';
import type { ResolvedThemeTokens } from '../utils/theme';
import { getStaggerDelay } from '../utils/motion';
import { DesktopSideOrnaments, SectionOrnamentDivider } from './FestiveOrnaments';
import { MotionReveal } from './MotionReveal';

interface CoupleAndProfileSectionProps {
  event: EventConfig;
  theme: ResolvedThemeTokens;
  showOrnaments: boolean;
}

function AvatarCard({
  photoUrl,
  photoPosition,
  photoFit,
  photoZoom,
  name,
  subtitle,
  parents,
  childOrder,
  instagram,
  roleBadge,
}: {
  photoUrl: string;
  photoPosition?: string;
  photoFit?: ImageFitMode;
  photoZoom?: number;
  name: string;
  subtitle?: string;
  parents?: string;
  childOrder?: string;
  instagram?: string;
  roleBadge?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [photoUrl]);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const igClean = instagram ? instagram.replace(/^@/, '').trim() : '';

  return (
    <div className="theme-surface-card theme-classic-frame flex flex-col items-center border p-6 text-center sm:p-8">
      <div
        className="relative h-32 w-32 overflow-hidden rounded-full border sm:h-36 sm:w-36"
        style={{
          borderColor: 'var(--t-accent)',
          backgroundColor: 'var(--t-surface-alt)',
        }}
      >
        {photoUrl && !imgFailed ? (
          <img
            src={photoUrl}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            style={buildImageRenderStyle(
              photoPosition,
              photoFit,
              photoZoom,
              DEFAULT_PROFILE_IMAGE_POSITION
            )}
            className="h-full w-full"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            {initials ? (
              <span className="font-serif text-3xl font-semibold" style={{ color: 'var(--t-heading)' }}>
                {initials}
              </span>
            ) : (
              <User className="h-10 w-10 opacity-60" style={{ color: 'var(--t-heading)' }} />
            )}
          </div>
        )}
      </div>

      {roleBadge ? (
        <span
          className="mt-4 text-[11px] font-semibold tracking-widest uppercase"
          style={{ color: 'var(--t-accent)' }}
        >
          {roleBadge}
        </span>
      ) : null}

      <h3 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl" style={{ color: 'var(--t-heading)' }}>
        {name}
        {subtitle ? <span className="text-lg font-normal sm:text-xl">, {subtitle}</span> : null}
      </h3>

      {childOrder ? (
        <p className="mt-1 text-xs font-medium" style={{ color: 'var(--t-accent)' }}>
          {childOrder}
        </p>
      ) : null}

      {parents ? (
        <p className="mt-2 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--t-muted)' }}>
          {parents}
        </p>
      ) : null}

      {igClean ? (
        <a
          href={`https://instagram.com/${encodeURIComponent(igClean)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 border px-3 py-1 text-xs font-medium transition-opacity hover:opacity-80"
          style={{
            borderColor: 'var(--t-border)',
            color: 'var(--t-heading)',
          }}
        >
          <span>@{igClean}</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      ) : null}
    </div>
  );
}

export function CoupleAndProfileSection({
  event,
  theme,
  showOrnaments,
}: CoupleAndProfileSectionProps) {
  const category = event.eventCategory || 'corporate_christmas';
  const meta = getCategoryMeta(category);
  const wedding = event.weddingProfile;
  const celebrant = event.celebrantProfile;

  const isWedding = category === 'wedding' && wedding;

  if (!isWedding && !celebrant?.primaryName) {
    return null;
  }

  return (
    <section
      id="profil"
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
          placement="greeting"
        />
      ) : null}

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 md:px-12 lg:py-20">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
            {isWedding ? 'Mempelai Berbahagia' : meta.profileNavLabel}
          </p>
          <h2
            className="mt-2 font-serif text-2xl font-semibold sm:text-3xl md:text-4xl"
            style={{ color: 'var(--t-heading)' }}
          >
            {isWedding ? 'Pasangan Pengantin' : celebrant?.primaryName}
          </h2>
        </div>

        {isWedding ? (
          <div className="mt-8 grid grid-cols-1 items-stretch gap-6 md:grid-cols-11 md:gap-4">
            <MotionReveal
              animationMode={theme.animationMode}
              variant="fadeUp"
              delay={getStaggerDelay(0, theme.animationMode)}
              className="md:col-span-5"
            >
              <AvatarCard
                photoUrl={wedding.bridePhotoUrl}
                photoPosition={wedding.bridePhotoPosition}
                photoFit={wedding.bridePhotoFit}
                photoZoom={wedding.bridePhotoZoom}
                name={wedding.brideName}
                subtitle={wedding.brideTitle}
                parents={wedding.brideParents}
                childOrder={wedding.brideChildOrder}
                instagram={wedding.brideInstagram}
                roleBadge="Mempelai Wanita"
              />
            </MotionReveal>

            <div className="flex items-center justify-center py-2 md:col-span-1">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full border"
                style={{
                  borderColor: 'var(--t-accent)',
                  backgroundColor: 'var(--t-surface)',
                  color: 'var(--t-accent)',
                }}
              >
                <Heart className="h-5 w-5" />
              </div>
            </div>

            <MotionReveal
              animationMode={theme.animationMode}
              variant="fadeUp"
              delay={getStaggerDelay(1, theme.animationMode)}
              className="md:col-span-5"
            >
              <AvatarCard
                photoUrl={wedding.groomPhotoUrl}
                photoPosition={wedding.groomPhotoPosition}
                photoFit={wedding.groomPhotoFit}
                photoZoom={wedding.groomPhotoZoom}
                name={wedding.groomName}
                subtitle={wedding.groomTitle}
                parents={wedding.groomParents}
                childOrder={wedding.groomChildOrder}
                instagram={wedding.groomInstagram}
                roleBadge="Mempelai Pria"
              />
            </MotionReveal>
          </div>
        ) : celebrant ? (
          <MotionReveal animationMode={theme.animationMode} variant="fadeUp" className="mx-auto mt-8 max-w-2xl">
            <AvatarCard
              photoUrl={celebrant.photoUrl}
              photoPosition={celebrant.photoPosition}
              photoFit={celebrant.photoFit}
              photoZoom={celebrant.photoZoom}
              name={celebrant.primaryName}
              parents={celebrant.parentsInfo}
              childOrder={celebrant.subtitleOrAge}
              roleBadge={meta.shortLabel}
            />
            {celebrant.highlightNote || celebrant.onlineMeetingUrl ? (
              <div
                className="theme-surface-card mt-4 border p-5 text-center"
                style={{ borderColor: 'var(--t-border)' }}
              >
                {celebrant.highlightNote ? (
                  <p className="flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--t-text)' }}>
                    <Sparkles className="h-4 w-4 shrink-0" style={{ color: 'var(--t-accent)' }} />
                    <span>{celebrant.highlightNote}</span>
                  </p>
                ) : null}
                {celebrant.onlineMeetingUrl ? (
                  <a
                    href={sanitizeExternalUrl(celebrant.onlineMeetingUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-[42px] items-center gap-2 px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--t-primary)',
                      color: 'var(--t-on-primary)',
                    }}
                  >
                    <span>Gabung Sesi Online</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            ) : null}
          </MotionReveal>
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
