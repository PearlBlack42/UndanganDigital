import type {
  DresscodeSwatch,
  EventConfig,
  GalleryConfig,
  GalleryDisplayMode,
  GalleryPhoto,
  GallerySpeed,
  MusicTrackOption,
  SectionVisibility,
} from '../types/event';
import { normalizeThemeConfig } from './theme';

export const DEFAULT_GALLERY_PHOTOS: GalleryPhoto[] = [];

export const DEFAULT_GALLERY_CONFIG: GalleryConfig = {
  mode: 'slideshow',
  speed: 'normal',
  photos: [],
};

export const DEFAULT_MUSIC_TRACK_ID = 'preset-silent-night';

export const DEFAULT_MUSIC_PRESETS: MusicTrackOption[] = [
  {
    id: 'preset-silent-night',
    title: 'Silent Night (Akustik Lembut)',
    source: 'preset',
  },
  {
    id: 'preset-joy-to-the-world',
    title: 'Joy to the World (Hangat & Meriah)',
    source: 'preset',
  },
  {
    id: 'preset-o-holy-night',
    title: 'O Holy Night (Elegan & Syahdu)',
    source: 'preset',
  },
];

export const DEFAULT_SECTION_VISIBILITY: SectionVisibility = {
  openingGate: true,
  music: true,
  greeting: true,
  countdown: true,
  eventDetails: true,
  rundown: true,
  dresscode: true,
  gallery: true,
  importantNotes: true,
  rsvpForm: true,
  wishesList: true,
  ornaments: true,
};

export const DRESSCODE_STYLE_PRESETS: string[] = [
  'Festive Smart Casual',
  'Formal / Semi-Formal',
  'Batik & Nuansa Natal',
  'Kemeja / Kaos Panitia',
];

export const GALLERY_SPEED_MS: Record<GallerySpeed, number> = {
  slow: 6000,
  normal: 4000,
  fast: 2400,
};

export function getGalleryIntervalMs(speed: GallerySpeed | undefined): number {
  if (speed === 'slow' || speed === 'fast' || speed === 'normal') {
    return GALLERY_SPEED_MS[speed];
  }
  return GALLERY_SPEED_MS.normal;
}

export function isSafeImageUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/') || trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) {
    return true;
  }
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeAudioUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) {
    return true;
  }
  if (/^data:audio\/(mpeg|mp3|wav|x-wav|wave|ogg|mp4|x-m4a|aac);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeMusicCustomTracks(input: unknown): MusicTrackOption[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, 20)
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const candidate = item as Partial<MusicTrackOption>;
      if (!isSafeAudioUrl(candidate.url)) return null;
      const cleanId =
        typeof candidate.id === 'string' && candidate.id.trim()
          ? candidate.id.trim().slice(0, 60)
          : `track-${Date.now()}-${idx}`;
      const cleanTitle =
        typeof candidate.title === 'string' && candidate.title.trim()
          ? candidate.title.trim().slice(0, 100)
          : `Lagu Pilihan ${idx + 1}`;
      const normalized: MusicTrackOption = {
        id: cleanId,
        title: cleanTitle,
        source: 'upload',
        url: candidate.url.trim(),
        mimeType:
          typeof candidate.mimeType === 'string' ? candidate.mimeType.trim().slice(0, 40) : undefined,
        sizeBytes:
          typeof candidate.sizeBytes === 'number' && Number.isFinite(candidate.sizeBytes)
            ? candidate.sizeBytes
            : undefined,
        createdAt:
          typeof candidate.createdAt === 'string' ? candidate.createdAt.trim().slice(0, 40) : undefined,
      };
      return normalized;
    })
    .filter((item): item is MusicTrackOption => item !== null);
}

export function resolveActiveMusicTrack(
  trackId: string | undefined,
  customTracks: MusicTrackOption[] | undefined
): MusicTrackOption {
  const safeCustom = Array.isArray(customTracks) ? customTracks : [];
  const allTracks = [...DEFAULT_MUSIC_PRESETS, ...safeCustom];
  const matched = allTracks.find((t) => t.id === trackId);
  return matched || DEFAULT_MUSIC_PRESETS[0];
}

export function normalizeGalleryPhoto(raw: unknown, fallbackIndex = 0): GalleryPhoto | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<GalleryPhoto>;
  if (!isSafeImageUrl(candidate.url)) return null;

  const cleanText = (val: unknown, max: number) =>
    typeof val === 'string' ? val.trim().slice(0, max) : '';

  return {
    id: cleanText(candidate.id, 60) || `gal-${Date.now()}-${fallbackIndex}`,
    url: candidate.url.trim(),
    year: cleanText(candidate.year, 16),
    caption: cleanText(candidate.caption, 160),
    tag: cleanText(candidate.tag, 50),
  };
}

export function normalizeGalleryConfig(input: unknown): GalleryConfig {
  if (!input || typeof input !== 'object') {
    return {
      mode: DEFAULT_GALLERY_CONFIG.mode,
      speed: DEFAULT_GALLERY_CONFIG.speed,
      photos: [],
    };
  }
  const raw = input as Partial<GalleryConfig>;
  const mode: GalleryDisplayMode = raw.mode === 'collage' ? 'collage' : 'slideshow';
  const speed: GallerySpeed =
    raw.speed === 'slow' || raw.speed === 'fast' ? raw.speed : 'normal';

  const photos: GalleryPhoto[] = Array.isArray(raw.photos)
    ? raw.photos
        .slice(0, 40)
        .map((item, idx) => normalizeGalleryPhoto(item, idx))
        .filter((item): item is GalleryPhoto => item !== null)
    : [];

  return { mode, speed, photos };
}

export function normalizeSectionVisibility(input: unknown): SectionVisibility {
  const raw = input && typeof input === 'object' ? (input as Partial<SectionVisibility>) : {};
  return {
    openingGate: typeof raw.openingGate === 'boolean' ? raw.openingGate : DEFAULT_SECTION_VISIBILITY.openingGate,
    music: typeof raw.music === 'boolean' ? raw.music : DEFAULT_SECTION_VISIBILITY.music,
    greeting: typeof raw.greeting === 'boolean' ? raw.greeting : DEFAULT_SECTION_VISIBILITY.greeting,
    countdown: typeof raw.countdown === 'boolean' ? raw.countdown : DEFAULT_SECTION_VISIBILITY.countdown,
    eventDetails: typeof raw.eventDetails === 'boolean' ? raw.eventDetails : DEFAULT_SECTION_VISIBILITY.eventDetails,
    rundown: typeof raw.rundown === 'boolean' ? raw.rundown : DEFAULT_SECTION_VISIBILITY.rundown,
    dresscode: typeof raw.dresscode === 'boolean' ? raw.dresscode : DEFAULT_SECTION_VISIBILITY.dresscode,
    gallery: typeof raw.gallery === 'boolean' ? raw.gallery : DEFAULT_SECTION_VISIBILITY.gallery,
    importantNotes: typeof raw.importantNotes === 'boolean' ? raw.importantNotes : DEFAULT_SECTION_VISIBILITY.importantNotes,
    rsvpForm: typeof raw.rsvpForm === 'boolean' ? raw.rsvpForm : DEFAULT_SECTION_VISIBILITY.rsvpForm,
    wishesList: typeof raw.wishesList === 'boolean' ? raw.wishesList : DEFAULT_SECTION_VISIBILITY.wishesList,
    ornaments: typeof raw.ornaments === 'boolean' ? raw.ornaments : DEFAULT_SECTION_VISIBILITY.ornaments,
  };
}

export function normalizeDresscodeSwatches(input: unknown, fallback: DresscodeSwatch[] = []): DresscodeSwatch[] {
  if (!Array.isArray(input)) {
    return fallback.map((sw) => ({ ...sw }));
  }
  return input
    .slice(0, 12)
    .map((sw) => {
      const candidate = sw && typeof sw === 'object' ? (sw as Partial<DresscodeSwatch>) : {};
      const name = typeof candidate.name === 'string' ? candidate.name.trim().slice(0, 40) : '';
      const hex =
        typeof candidate.hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(candidate.hex.trim())
          ? candidate.hex.trim().toUpperCase()
          : '#13382C';
      return { name, hex };
    })
    .filter((sw) => sw.name.length > 0);
}

export function normalizeEventConfig(event: EventConfig): EventConfig {
  const visibility = normalizeSectionVisibility(event.visibility);
  const musicEnabled =
    typeof event.musicEnabled === 'boolean' ? event.musicEnabled : visibility.music;
  const musicCustomTracks = normalizeMusicCustomTracks(event.musicCustomTracks);
  const activeTrack = resolveActiveMusicTrack(event.musicTrackId, musicCustomTracks);

  return {
    ...event,
    theme: normalizeThemeConfig(event.theme),
    musicEnabled,
    musicTrackId: activeTrack.id,
    musicCustomTracks,
    visibility: {
      ...visibility,
      music: typeof event.visibility?.music === 'boolean' ? event.visibility.music : musicEnabled,
    },
    gallery: normalizeGalleryConfig(event.gallery),
    dresscodeSwatches: normalizeDresscodeSwatches(event.dresscodeSwatches),
  };
}

/**
 * Advances one collage slot at a time so all uploaded photos rotate smoothly into view
 * without duplicating another currently visible slot when totalPhotos >= slotCount.
 */
export function computeNextCollageSlots(
  currentIndices: number[],
  totalPhotos: number,
  slotToUpdate: number,
  nextCursor: number
): number[] {
  if (totalPhotos <= 0) return [];
  if (currentIndices.length === 0) return [];

  const next = [...currentIndices];
  if (totalPhotos <= next.length) {
    next[slotToUpdate] = nextCursor % totalPhotos;
    return next;
  }

  const usedByOthers = new Set(
    next.filter((_, idx) => idx !== slotToUpdate)
  );
  let candidate = nextCursor % totalPhotos;
  for (let attempt = 0; attempt < totalPhotos; attempt++) {
    const check = (candidate + attempt) % totalPhotos;
    if (!usedByOthers.has(check) && check !== next[slotToUpdate]) {
      next[slotToUpdate] = check;
      return next;
    }
  }
  next[slotToUpdate] = candidate;
  return next;
}
