import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Grid2x2,
  Images,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { GalleryConfig, GalleryDisplayMode, GalleryPhoto } from '../types/event';
import type { ResolvedThemeTokens } from '../utils/theme';
import {
  DEFAULT_IMAGE_POSITION,
  buildImageRenderStyle,
  computeNextCollageSlots,
  getGalleryIntervalMs,
  normalizeImageFit,
  normalizeImageZoom,
} from '../utils/eventConfig';
import { DesktopSideOrnaments } from './FestiveOrnaments';

interface PastHighlightsGalleryProps {
  gallery: GalleryConfig;
  theme: ResolvedThemeTokens;
  showOrnaments: boolean;
}

export function PastHighlightsGallery({
  gallery,
  theme,
  showOrnaments,
}: PastHighlightsGalleryProps) {
  const photos = gallery.photos;
  const [viewMode, setViewMode] = useState<GalleryDisplayMode>(gallery.mode);
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  // Sync viewMode if admin changes default gallery mode
  useEffect(() => {
    setViewMode(gallery.mode);
  }, [gallery.mode]);

  // Keep slideIndex in bounds when photos change
  useEffect(() => {
    if (photos.length === 0) {
      setSlideIndex(0);
      setLightboxIndex(null);
    } else if (slideIndex >= photos.length) {
      setSlideIndex(0);
    }
  }, [photos.length, slideIndex]);

  const intervalMs = getGalleryIntervalMs(gallery.speed);

  // Slideshow auto-advance
  useEffect(() => {
    if (viewMode !== 'slideshow' || isPaused || photos.length <= 1 || lightboxIndex !== null) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % photos.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [viewMode, isPaused, photos.length, intervalMs, lightboxIndex]);

  // Dynamic Collage 4-slot assignment (rotates one slot at a time when photos > 4, or > 3 on mobile)
  const slotCount = Math.min(4, Math.max(1, photos.length));
  const [collageSlots, setCollageSlots] = useState<number[]>(() =>
    Array.from({ length: slotCount }, (_, i) => i % Math.max(1, photos.length))
  );

  useEffect(() => {
    const count = Math.min(4, Math.max(1, photos.length));
    setCollageSlots(Array.from({ length: count }, (_, i) => i % Math.max(1, photos.length)));
  }, [photos.length]);

  useEffect(() => {
    if (viewMode !== 'collage' || isPaused || photos.length <= 3 || lightboxIndex !== null) {
      return;
    }
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      setCollageSlots((prev) => {
        if (prev.length === 0) return prev;
        const slotToUpdate = (step - 1) % prev.length;
        const nextCursor = (slotToUpdate + step + prev.length) % photos.length;
        return computeNextCollageSlots(prev, photos.length, slotToUpdate, nextCursor);
      });
    }, Math.max(1800, Math.round(intervalMs * 0.78)));
    return () => window.clearInterval(timer);
  }, [viewMode, isPaused, photos.length, intervalMs, lightboxIndex]);

  // Keyboard navigation in Lightbox
  useEffect(() => {
    if (lightboxIndex === null || photos.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, photos.length]);

  const activePhoto: GalleryPhoto | undefined = photos[slideIndex] || photos[0];
  const lightboxPhoto: GalleryPhoto | undefined =
    lightboxIndex !== null ? photos[lightboxIndex] : undefined;

  const collageItems = useMemo(
    () =>
      collageSlots
        .map((photoIdx, slotIdx) => ({
          slotIdx,
          photoIdx,
          photo: photos[photoIdx],
        }))
        .filter((entry) => Boolean(entry.photo)),
    [collageSlots, photos]
  );

  if (photos.length === 0) {
    return null;
  }

  const markFailed = (id: string) => {
    setFailedUrls((prev) => ({ ...prev, [id]: true }));
  };

  const renderPhotoFallback = (photo: GalleryPhoto) => (
    <div
      className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
      style={{ backgroundColor: 'var(--t-surface-alt)', color: 'var(--t-heading)' }}
    >
      <Images className="h-8 w-8 opacity-65" />
      <p className="mt-2 font-serif text-lg font-semibold">
        {photo.caption || 'Momen Perayaan Natal'}
      </p>
      {photo.year ? (
        <p className="mt-1 text-xs" style={{ color: 'var(--t-muted)' }}>
          {photo.year}
        </p>
      ) : null}
    </div>
  );

  return (
    <section
      id="kilas-balik"
      data-testid="past-highlights-section"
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
          placement="gallery"
        />
      ) : null}

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 md:px-12 lg:py-20">
        {/* Section Header + Mode Controls */}
        <div
          className="flex flex-col justify-between gap-4 border-b pb-6 sm:pb-8 md:flex-row md:items-end"
          style={{ borderColor: 'var(--t-border)' }}
        >
          <div>
            <p
              className="text-xs font-semibold tracking-widest uppercase"
              style={{ color: 'var(--t-accent)' }}
            >
              Kilas Balik Perayaan
            </p>
            <h2
              className="mt-2 font-serif text-2xl font-semibold sm:text-3xl md:text-4xl"
              style={{ color: 'var(--t-heading)' }}
            >
              Momen Natal Tahun Sebelumnya
            </h2>
            <p className="mt-1.5 max-w-xl text-xs sm:text-sm" style={{ color: 'var(--t-muted)' }}>
              Kenangan hangat kebersamaan lintas divisi dari perayaan Natal kantor tahun-tahun lalu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Segmented Switcher */}
            <div
              role="group"
              aria-label="Mode tampilan galeri"
              className="flex items-center gap-1 border p-1"
              style={{
                borderColor: 'var(--t-border)',
                backgroundColor: 'var(--t-surface-alt)',
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('slideshow')}
                aria-pressed={viewMode === 'slideshow'}
                className="inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={
                  viewMode === 'slideshow'
                    ? { backgroundColor: 'var(--t-primary)', color: 'var(--t-on-primary)' }
                    : { color: 'var(--t-muted)' }
                }
              >
                <Images className="h-3.5 w-3.5" />
                <span>Slideshow</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('collage')}
                aria-pressed={viewMode === 'collage'}
                className="inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={
                  viewMode === 'collage'
                    ? { backgroundColor: 'var(--t-primary)', color: 'var(--t-on-primary)' }
                    : { color: 'var(--t-muted)' }
                }
              >
                <Grid2x2 className="h-3.5 w-3.5" />
                <span>Kolase</span>
              </button>
            </div>

            {photos.length > 1 ? (
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-pressed={isPaused}
                aria-label={isPaused ? 'Putar otomatis galeri' : 'Jeda galeri otomatis'}
                className="theme-surface-card inline-flex min-h-[44px] items-center gap-1.5 border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                style={{ color: 'var(--t-text)' }}
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                <span>{isPaused ? 'Putar' : 'Jeda'}</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* MODE 1: SLIDESHOW OVERLAY HALUS (CROSSFADE + KEN BURNS) */}
        {viewMode === 'slideshow' && activePhoto ? (
          <div className="mt-8" data-testid="gallery-slideshow">
            <div
              className="theme-surface-card theme-classic-frame group relative aspect-[4/3] w-full overflow-hidden border sm:aspect-[16/9] lg:max-h-[540px]"
              style={{
                borderColor: 'var(--t-border)',
                backgroundColor: 'var(--t-surface-alt)',
              }}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={activePhoto.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(slideIndex)}
                    aria-label={
                      activePhoto.caption
                        ? `Perbesar foto ${activePhoto.caption}`
                        : `Perbesar foto galeri ${slideIndex + 1}`
                    }
                    className="relative block h-full w-full cursor-zoom-in text-left"
                  >
                    {!failedUrls[activePhoto.id] ? (
                      <img
                        src={activePhoto.url}
                        alt={
                          activePhoto.caption ||
                          (activePhoto.year
                            ? `Foto perayaan Natal ${activePhoto.year}`
                            : `Foto galeri ${slideIndex + 1}`)
                        }
                        referrerPolicy="no-referrer"
                        onError={() => markFailed(activePhoto.id)}
                        style={buildImageRenderStyle(
                          activePhoto.objectPosition,
                          activePhoto.objectFit,
                          activePhoto.zoom,
                          DEFAULT_IMAGE_POSITION
                        )}
                        className={
                          theme.animationMode === 'full' &&
                          normalizeImageFit(activePhoto.objectFit) === 'cover' &&
                          normalizeImageZoom(activePhoto.zoom) <= 100
                            ? 'gallery-ken-burns h-full w-full'
                            : 'h-full w-full'
                        }
                      />
                    ) : (
                      renderPhotoFallback(activePhoto)
                    )}

                    {activePhoto.year || activePhoto.tag || activePhoto.caption ? (
                      <>
                        {/* Contrast Scrim */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                        />

                        {/* Editorial Unboxed Caption Overlay */}
                        <div className="absolute right-4 bottom-4 left-4 pr-14 text-[#FAF7F2] sm:right-8 sm:bottom-6 sm:left-8 sm:pr-24">
                          {activePhoto.year || activePhoto.tag ? (
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#E5CA8D]">
                              {activePhoto.year ? <span>Natal {activePhoto.year}</span> : null}
                              {activePhoto.year && activePhoto.tag ? (
                                <span aria-hidden="true">·</span>
                              ) : null}
                              {activePhoto.tag ? <span>{activePhoto.tag}</span> : null}
                            </div>
                          ) : null}
                          {activePhoto.caption ? (
                            <p className="mt-1 font-serif text-lg leading-snug font-semibold sm:text-2xl">
                              {activePhoto.caption}
                            </p>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                  </button>
                </motion.div>
              </AnimatePresence>

              {/* Top-right expand lightbox hint */}
              <button
                type="button"
                onClick={() => setLightboxIndex(slideIndex)}
                aria-label="Buka galeri layar penuh"
                className="absolute top-3 right-3 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/25 bg-black/50 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 cursor-pointer sm:top-4 sm:right-4"
              >
                <Expand className="h-4 w-4" />
              </button>

              {/* Manual Prev / Next controls */}
              {photos.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIndex((prev) => (prev - 1 + photos.length) % photos.length)
                    }
                    aria-label="Foto sebelumnya"
                    className="absolute top-1/2 left-3 z-20 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center border border-white/25 bg-black/45 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 cursor-pointer sm:left-4"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIndex((prev) => (prev + 1) % photos.length)}
                    aria-label="Foto berikutnya"
                    className="absolute top-1/2 right-3 z-20 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center border border-white/25 bg-black/45 text-white backdrop-blur-xs transition-opacity hover:bg-black/75 cursor-pointer sm:right-4"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              ) : null}
            </div>

            {/* Bottom Dots & Photo Counter */}
            {photos.length > 1 ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Pilih foto">
                  {photos.map((photo, idx) => {
                    const isCurrent = idx === slideIndex;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={
                          photo.caption
                            ? `Tampilkan foto ${idx + 1}: ${photo.caption}`
                            : `Tampilkan foto ${idx + 1}`
                        }
                        onClick={() => setSlideIndex(idx)}
                        className={`h-2.5 w-6 origin-left transition-transform transition-opacity duration-200 cursor-pointer ${
                          isCurrent ? 'scale-x-100 opacity-100' : 'scale-x-50 opacity-55 hover:opacity-80'
                        }`}
                        style={{
                          backgroundColor: isCurrent ? 'var(--t-primary)' : 'var(--t-border)',
                        }}
                      />
                    );
                  })}
                </div>
                <p className="font-mono text-xs tabular-nums" style={{ color: 'var(--t-muted)' }}>
                  {String(slideIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* MODE 2: KOLASE DINAMIS BERGANTIAN (3 KOTAK DI HP, 4 KOTAK DI DESKTOP) */}
        {viewMode === 'collage' ? (
          <div className="mt-8" data-testid="gallery-collage">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {collageItems.map(({ slotIdx, photoIdx, photo }) => {
                // Mobile shows 3 tidy boxes (slot 0 wide 16:9 + slots 1 & 2 4:3 side-by-side);
                // Desktop shows all 4 boxes cleanly in 4-column grid.
                const slotLayoutClass =
                  slotIdx === 0
                    ? 'col-span-2 aspect-[16/9] md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[340px]'
                    : slotIdx === 3
                      ? 'hidden md:block md:col-span-2 md:aspect-[16/9]'
                      : 'col-span-1 aspect-[4/3] md:aspect-[4/3]';

                return (
                  <div
                    key={`slot-${slotIdx}`}
                    className={`theme-surface-card relative overflow-hidden border ${slotLayoutClass}`}
                    style={{
                      borderColor: 'var(--t-border)',
                      backgroundColor: 'var(--t-surface-alt)',
                    }}
                  >
                    <AnimatePresence initial={false}>
                      <motion.button
                        key={`${slotIdx}-${photo.id}`}
                        type="button"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        onClick={() => setLightboxIndex(photoIdx)}
                        aria-label={
                          photo.caption
                            ? `Lihat foto ${photo.caption}`
                            : `Lihat foto galeri ${photoIdx + 1}`
                        }
                        className="group absolute inset-0 block h-full w-full cursor-zoom-in text-left"
                      >
                        {!failedUrls[photo.id] ? (
                          <img
                            src={photo.url}
                            alt={
                              photo.caption ||
                              (photo.year
                                ? `Foto perayaan Natal ${photo.year}`
                                : `Foto galeri ${photoIdx + 1}`)
                            }
                            referrerPolicy="no-referrer"
                            onError={() => markFailed(photo.id)}
                            style={buildImageRenderStyle(
                              photo.objectPosition,
                              photo.objectFit,
                              photo.zoom,
                              DEFAULT_IMAGE_POSITION
                            )}
                            className="h-full w-full transition-transform duration-700"
                          />
                        ) : (
                          renderPhotoFallback(photo)
                        )}
                        {photo.year || photo.tag || photo.caption ? (
                          <>
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                            />
                            <div className="absolute right-3 bottom-3 left-3 text-[#FAF7F2]">
                              {photo.year || photo.tag ? (
                                <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-medium text-[#E5CA8D]">
                                  {photo.year ? <span>{photo.year}</span> : null}
                                  {photo.year && photo.tag ? <span aria-hidden="true">·</span> : null}
                                  {photo.tag ? <span>{photo.tag}</span> : null}
                                </div>
                              ) : null}
                              {photo.caption ? (
                                <p className="mt-0.5 line-clamp-2 font-serif text-sm leading-snug font-medium sm:text-base">
                                  {photo.caption}
                                </p>
                              ) : null}
                            </div>
                          </>
                        ) : null}
                      </motion.button>
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-xs" style={{ color: 'var(--t-muted)' }}>
              Menampilkan {photos.length} foto kenangan secara bergantian otomatis · Klik foto mana saja untuk ukuran penuh.
            </p>
          </div>
        ) : null}
      </div>

      {/* Full-Size Lightbox Modal */}
      {lightboxPhoto && lightboxIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto ukuran penuh"
          data-testid="gallery-lightbox"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex max-h-full w-full max-w-5xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex w-full items-center justify-between gap-4 text-[#FAF7F2]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5CA8D]">
                  {lightboxPhoto.year ? <span>Natal {lightboxPhoto.year}</span> : null}
                  {lightboxPhoto.year && lightboxPhoto.tag ? <span aria-hidden="true">·</span> : null}
                  {lightboxPhoto.tag ? <span>{lightboxPhoto.tag}</span> : null}
                  {lightboxPhoto.year || lightboxPhoto.tag ? <span aria-hidden="true">·</span> : null}
                  <span className="font-mono tabular-nums">
                    {lightboxIndex + 1} / {photos.length}
                  </span>
                </div>
                {lightboxPhoto.caption ? (
                  <p className="mt-0.5 truncate font-serif text-lg font-medium sm:text-xl">
                    {lightboxPhoto.caption}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Tutup lightbox"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-white/25 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex w-full items-center justify-center overflow-hidden border border-white/15 bg-black/60">
              {!failedUrls[lightboxPhoto.id] ? (
                <img
                  src={lightboxPhoto.url}
                  alt={
                    lightboxPhoto.caption ||
                    (lightboxPhoto.year
                      ? `Foto perayaan Natal ${lightboxPhoto.year}`
                      : `Foto galeri ${lightboxIndex + 1}`)
                  }
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-auto max-w-full object-contain"
                />
              ) : (
                <div className="h-64 w-full">{renderPhotoFallback(lightboxPhoto)}</div>
              )}

              {photos.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev - 1 + photos.length) % photos.length
                      )
                    }
                    aria-label="Foto sebelumnya"
                    className="absolute top-1/2 left-3 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center border border-white/25 bg-black/60 text-white hover:bg-black/85 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % photos.length
                      )
                    }
                    aria-label="Foto berikutnya"
                    className="absolute top-1/2 right-3 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center border border-white/25 bg-black/60 text-white hover:bg-black/85 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
