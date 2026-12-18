import type {
  BatchGuestItem,
  CelebrantProfile,
  CompanyLogoDisplayMode,
  DigitalGiftAccount,
  DigitalGiftConfig,
  DresscodeSwatch,
  EventCategory,
  EventConfig,
  GalleryConfig,
  GalleryDisplayMode,
  GalleryPhoto,
  GallerySpeed,
  ImageFitMode,
  LoveStoryItem,
  MusicTrackOption,
  SectionVisibility,
  WeddingProfile,
  WhatsAppForwarderConfig,
} from '../types/event.js';
import { normalizeThemeConfig } from './theme.js';

export const DEFAULT_HERO_IMAGE_URL = '/src/assets/images/christmas_cover_pine_1796978530637.jpg';
export const DEFAULT_GREETING_IMAGE_URL = '/src/assets/images/christmas_greeting_wreath_1796978531339.jpg';
export const DEFAULT_VENUE_IMAGE_URL = '/src/assets/images/christmas_venue_hall_1796978531716.jpg';

export const DEFAULT_IMAGE_POSITION = '50% 50%';
export const DEFAULT_PROFILE_IMAGE_POSITION = '50% 25%';
export const DEFAULT_IMAGE_FIT: ImageFitMode = 'cover';
export const DEFAULT_IMAGE_ZOOM = 100;
export const MIN_IMAGE_ZOOM = 100;
export const MAX_IMAGE_ZOOM = 200;

export const DEFAULT_COMPANY_LOGO_HEIGHT = 40;
export const MIN_COMPANY_LOGO_HEIGHT = 28;
export const MAX_COMPANY_LOGO_HEIGHT = 56;

export const MAX_HERO_NOTICE_LENGTH = 1500;

export const DEFAULT_CHRISTMAS_HERO_NOTICE = [
  '✨ Doorprize Menarik!',
  'Setiap peserta akan mendapatkan nomor doorprize saat hadir di lokasi acara. Jadi, jangan lupa datang dan ambil nomor doorprizemu, ya!',
  '🎁 Tukar Kado',
  '- Setiap peserta yang mengikuti tukar kado wajib membawa kado dengan nilai minimal Rp50.000.',
  '- Kado tidak diperbolehkan berupa makanan atau minuman.',
  '- Kado dibungkus menggunakan kertas kado tanpa mencantumkan nama pengirim.',
  '- Nomor tukar kado akan diberikan oleh panitia saat peserta menyerahkan kado di lokasi acara.',
].join('\n');

export type HeroNoticeBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

export function normalizeHeroNoticeText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, MAX_HERO_NOTICE_LENGTH);
}

const HERO_NOTICE_BULLET_RE = /^[-•*]\s+(.+)$/;

export function parseHeroNoticeBlocks(rawText: string): HeroNoticeBlock[] {
  const normalized = normalizeHeroNoticeText(rawText);
  if (!normalized) return [];

  const rawLines = normalized.split('\n');
  const blocks: HeroNoticeBlock[] = [];
  let currentList: string[] = [];

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({ type: 'list', items: currentList });
      currentList = [];
    }
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line) {
      flushList();
      continue;
    }

    const bulletMatch = line.match(HERO_NOTICE_BULLET_RE);
    if (bulletMatch) {
      currentList.push(bulletMatch[1].trim());
      continue;
    }

    flushList();

    // Treat short title-like lines (e.g. "✨ Doorprize Menarik!", "🎁 Tukar Kado") followed by content as headings
    let nextNonEmpty = '';
    for (let j = i + 1; j < rawLines.length; j++) {
      const candidate = rawLines[j].trim();
      if (candidate) {
        nextNonEmpty = candidate;
        break;
      }
    }

    const isHeading =
      line.length <= 64 &&
      !line.endsWith('.') &&
      nextNonEmpty.length > 0;

    blocks.push({
      type: isHeading ? 'heading' : 'paragraph',
      text: line,
    });
  }

  flushList();
  return blocks;
}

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
  coupleProfile: false,
  greeting: true,
  loveStory: false,
  countdown: true,
  eventDetails: true,
  rundown: true,
  dresscode: true,
  gallery: true,
  importantNotes: true,
  digitalGift: false,
  rsvpForm: true,
  wishesList: true,
  ornaments: true,
};

export const VALID_EVENT_CATEGORIES: ReadonlyArray<EventCategory> = [
  'corporate_christmas',
  'wedding',
  'birthday',
  'khitanan_syukuran',
  'general_event',
];

export const DEFAULT_WEDDING_PROFILE: WeddingProfile = {
  groomName: 'Aditya Pratama',
  groomTitle: 'S.T.',
  groomParents: 'Putra dari Bpk. Hendro Wijaya & Ibu Ratna Dewi',
  groomChildOrder: 'Putra Pertama',
  groomInstagram: '@adityapratama',
  groomPhotoUrl: '',
  brideName: 'Nadia Kusuma',
  brideTitle: 'S.E.',
  brideParents: 'Putri dari Bpk. Bambang Kusuma & Ibu Sri Rahayu',
  brideChildOrder: 'Putri Kedua',
  brideInstagram: '@nadiakusuma',
  bridePhotoUrl: '',
  ceremonyTitle: 'Akad Nikah / Pemberkatan',
  ceremonyDateIso: '2026-12-18T09:00:00+07:00',
  ceremonyTimeLabel: '09:00 – 10:30 WIB',
  ceremonyVenueName: 'Masjid Agung / Kapel Utama',
  ceremonyVenueAddress: 'Jl. Merdeka Selatan No. 10, Jakarta',
  ceremonyMapsUrl: 'https://maps.google.com/?q=Jakarta',
  receptionTitle: 'Resepsi Pernikahan',
  receptionTimeLabel: '11:30 – 14:30 WIB',
};

export const DEFAULT_CELEBRANT_PROFILE: CelebrantProfile = {
  primaryName: '',
  subtitleOrAge: '',
  parentsInfo: '',
  photoUrl: '',
  highlightNote: '',
  onlineMeetingUrl: '',
};

export const DEFAULT_DIGITAL_GIFT: DigitalGiftConfig = {
  introText:
    'Doa restu dan kehadiran Anda adalah karunia terbaik bagi kami. Namun jika berkehendak mengirimkan tanda kasih, dapat melalui rekening atau alamat berikut:',
  accounts: [],
  physicalGiftRecipient: '',
  physicalGiftAddress: '',
};

export const DEFAULT_WHATSAPP_FORWARDER: WhatsAppForwarderConfig = {
  selfPhone: '',
  baseUrl: '',
  guests: [],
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

export function parseImagePosition(
  raw: unknown,
  fallback = DEFAULT_IMAGE_POSITION
): { x: number; y: number } {
  const parsePair = (str: string): { x: number; y: number } | null => {
    const match = str.trim().match(/^(-?\d{1,3}(?:\.\d+)?)%\s+(-?\d{1,3}(?:\.\d+)?)%$/);
    if (!match) return null;
    const x = Math.min(100, Math.max(0, Math.round(Number(match[1]))));
    const y = Math.min(100, Math.max(0, Math.round(Number(match[2]))));
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x, y };
  };

  if (typeof raw === 'string') {
    const parsed = parsePair(raw);
    if (parsed) return parsed;
  }
  return parsePair(fallback) || { x: 50, y: 50 };
}

export function normalizeImagePosition(
  raw: unknown,
  fallback = DEFAULT_IMAGE_POSITION
): string {
  const { x, y } = parseImagePosition(raw, fallback);
  return `${x}% ${y}%`;
}

export function normalizeImageFit(
  raw: unknown,
  fallback: ImageFitMode = DEFAULT_IMAGE_FIT
): ImageFitMode {
  if (raw === 'contain' || raw === 'cover') {
    return raw;
  }
  return fallback;
}

export function normalizeImageZoom(
  raw: unknown,
  fallback: number = DEFAULT_IMAGE_ZOOM
): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.min(MAX_IMAGE_ZOOM, Math.max(MIN_IMAGE_ZOOM, Math.round(num)));
}

export function buildImageRenderStyle(
  position?: unknown,
  fit?: unknown,
  zoom?: unknown,
  fallbackPosition = DEFAULT_IMAGE_POSITION
): {
  objectFit: ImageFitMode;
  objectPosition: string;
  transform?: string;
  transformOrigin: string;
} {
  const resolvedFit = normalizeImageFit(fit, DEFAULT_IMAGE_FIT);
  const resolvedPos = normalizeImagePosition(position, fallbackPosition);
  const resolvedZoom = normalizeImageZoom(zoom, DEFAULT_IMAGE_ZOOM);
  const origin = resolvedFit === 'cover' ? resolvedPos : '50% 50%';

  return {
    objectFit: resolvedFit,
    objectPosition: resolvedFit === 'cover' ? resolvedPos : '50% 50%',
    transform: resolvedZoom > 100 ? `scale(${(resolvedZoom / 100).toFixed(2)})` : undefined,
    transformOrigin: origin,
  };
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
    objectPosition: normalizeImagePosition(candidate.objectPosition, DEFAULT_IMAGE_POSITION),
    objectFit: normalizeImageFit(candidate.objectFit, DEFAULT_IMAGE_FIT),
    zoom: normalizeImageZoom(candidate.zoom, DEFAULT_IMAGE_ZOOM),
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
    coupleProfile:
      typeof raw.coupleProfile === 'boolean' ? raw.coupleProfile : DEFAULT_SECTION_VISIBILITY.coupleProfile,
    greeting: typeof raw.greeting === 'boolean' ? raw.greeting : DEFAULT_SECTION_VISIBILITY.greeting,
    loveStory: typeof raw.loveStory === 'boolean' ? raw.loveStory : DEFAULT_SECTION_VISIBILITY.loveStory,
    countdown: typeof raw.countdown === 'boolean' ? raw.countdown : DEFAULT_SECTION_VISIBILITY.countdown,
    eventDetails: typeof raw.eventDetails === 'boolean' ? raw.eventDetails : DEFAULT_SECTION_VISIBILITY.eventDetails,
    rundown: typeof raw.rundown === 'boolean' ? raw.rundown : DEFAULT_SECTION_VISIBILITY.rundown,
    dresscode: typeof raw.dresscode === 'boolean' ? raw.dresscode : DEFAULT_SECTION_VISIBILITY.dresscode,
    gallery: typeof raw.gallery === 'boolean' ? raw.gallery : DEFAULT_SECTION_VISIBILITY.gallery,
    importantNotes: typeof raw.importantNotes === 'boolean' ? raw.importantNotes : DEFAULT_SECTION_VISIBILITY.importantNotes,
    digitalGift: typeof raw.digitalGift === 'boolean' ? raw.digitalGift : DEFAULT_SECTION_VISIBILITY.digitalGift,
    rsvpForm: typeof raw.rsvpForm === 'boolean' ? raw.rsvpForm : DEFAULT_SECTION_VISIBILITY.rsvpForm,
    wishesList: typeof raw.wishesList === 'boolean' ? raw.wishesList : DEFAULT_SECTION_VISIBILITY.wishesList,
    ornaments: typeof raw.ornaments === 'boolean' ? raw.ornaments : DEFAULT_SECTION_VISIBILITY.ornaments,
  };
}

export function normalizeEventCategory(input: unknown): EventCategory {
  if (typeof input === 'string' && VALID_EVENT_CATEGORIES.includes(input as EventCategory)) {
    return input as EventCategory;
  }
  return 'corporate_christmas';
}

function cleanStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function cleanHttpUrl(val: unknown, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim().slice(0, 400);
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
}

export function normalizeWeddingProfile(input: unknown): WeddingProfile {
  const raw = input && typeof input === 'object' ? (input as Partial<WeddingProfile>) : {};
  return {
    groomName: cleanStr(raw.groomName, 100) || DEFAULT_WEDDING_PROFILE.groomName,
    groomTitle: cleanStr(raw.groomTitle, 40),
    groomParents: cleanStr(raw.groomParents, 180) || DEFAULT_WEDDING_PROFILE.groomParents,
    groomChildOrder: cleanStr(raw.groomChildOrder, 60),
    groomInstagram: cleanStr(raw.groomInstagram, 60),
    groomPhotoUrl: isSafeImageUrl(raw.groomPhotoUrl) ? raw.groomPhotoUrl.trim() : '',
    groomPhotoPosition: normalizeImagePosition(raw.groomPhotoPosition, DEFAULT_PROFILE_IMAGE_POSITION),
    groomPhotoFit: normalizeImageFit(raw.groomPhotoFit, DEFAULT_IMAGE_FIT),
    groomPhotoZoom: normalizeImageZoom(raw.groomPhotoZoom, DEFAULT_IMAGE_ZOOM),
    brideName: cleanStr(raw.brideName, 100) || DEFAULT_WEDDING_PROFILE.brideName,
    brideTitle: cleanStr(raw.brideTitle, 40),
    brideParents: cleanStr(raw.brideParents, 180) || DEFAULT_WEDDING_PROFILE.brideParents,
    brideChildOrder: cleanStr(raw.brideChildOrder, 60),
    brideInstagram: cleanStr(raw.brideInstagram, 60),
    bridePhotoUrl: isSafeImageUrl(raw.bridePhotoUrl) ? raw.bridePhotoUrl.trim() : '',
    bridePhotoPosition: normalizeImagePosition(raw.bridePhotoPosition, DEFAULT_PROFILE_IMAGE_POSITION),
    bridePhotoFit: normalizeImageFit(raw.bridePhotoFit, DEFAULT_IMAGE_FIT),
    bridePhotoZoom: normalizeImageZoom(raw.bridePhotoZoom, DEFAULT_IMAGE_ZOOM),
    ceremonyTitle: cleanStr(raw.ceremonyTitle, 80) || DEFAULT_WEDDING_PROFILE.ceremonyTitle,
    ceremonyDateIso: cleanStr(raw.ceremonyDateIso, 60) || DEFAULT_WEDDING_PROFILE.ceremonyDateIso,
    ceremonyTimeLabel: cleanStr(raw.ceremonyTimeLabel, 80) || DEFAULT_WEDDING_PROFILE.ceremonyTimeLabel,
    ceremonyVenueName: cleanStr(raw.ceremonyVenueName, 140) || DEFAULT_WEDDING_PROFILE.ceremonyVenueName,
    ceremonyVenueAddress: cleanStr(raw.ceremonyVenueAddress, 240) || DEFAULT_WEDDING_PROFILE.ceremonyVenueAddress,
    ceremonyMapsUrl: cleanHttpUrl(raw.ceremonyMapsUrl, DEFAULT_WEDDING_PROFILE.ceremonyMapsUrl),
    receptionTitle: cleanStr(raw.receptionTitle, 80) || DEFAULT_WEDDING_PROFILE.receptionTitle,
    receptionTimeLabel: cleanStr(raw.receptionTimeLabel, 80) || DEFAULT_WEDDING_PROFILE.receptionTimeLabel,
  };
}

export function normalizeLoveStory(input: unknown): LoveStoryItem[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, 15)
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const raw = item as Partial<LoveStoryItem>;
      const title = cleanStr(raw.title, 100);
      if (!title) return null;
      return {
        id: cleanStr(raw.id, 40) || `story-${idx + 1}`,
        dateLabel: cleanStr(raw.dateLabel, 40),
        title,
        description: cleanStr(raw.description, 400),
      };
    })
    .filter((item): item is LoveStoryItem => item !== null);
}

export function normalizeCelebrantProfile(input: unknown): CelebrantProfile {
  const raw = input && typeof input === 'object' ? (input as Partial<CelebrantProfile>) : {};
  return {
    primaryName: cleanStr(raw.primaryName, 120),
    subtitleOrAge: cleanStr(raw.subtitleOrAge, 120),
    parentsInfo: cleanStr(raw.parentsInfo, 180),
    photoUrl: isSafeImageUrl(raw.photoUrl) ? raw.photoUrl.trim() : '',
    photoPosition: normalizeImagePosition(raw.photoPosition, DEFAULT_PROFILE_IMAGE_POSITION),
    photoFit: normalizeImageFit(raw.photoFit, DEFAULT_IMAGE_FIT),
    photoZoom: normalizeImageZoom(raw.photoZoom, DEFAULT_IMAGE_ZOOM),
    highlightNote: cleanStr(raw.highlightNote, 400),
    onlineMeetingUrl: cleanHttpUrl(raw.onlineMeetingUrl, ''),
  };
}

export function normalizeDigitalGift(input: unknown): DigitalGiftConfig {
  const raw = input && typeof input === 'object' ? (input as Partial<DigitalGiftConfig>) : {};
  const accounts: DigitalGiftAccount[] = Array.isArray(raw.accounts)
    ? raw.accounts
        .slice(0, 10)
        .map((acc, idx) => {
          if (!acc || typeof acc !== 'object') return null;
          const a = acc as Partial<DigitalGiftAccount>;
          const bankOrWallet = cleanStr(a.bankOrWallet, 60);
          const accountNumber = cleanStr(a.accountNumber, 60);
          const accountHolder = cleanStr(a.accountHolder, 100);
          if (!bankOrWallet && !accountNumber) return null;
          const item: DigitalGiftAccount = {
            id: cleanStr(a.id, 40) || `gift-${idx + 1}`,
            bankOrWallet,
            accountNumber,
            accountHolder,
            qrImageUrl: isSafeImageUrl(a.qrImageUrl) ? a.qrImageUrl.trim() : undefined,
          };
          return item;
        })
        .filter((a): a is DigitalGiftAccount => a !== null)
    : [];

  return {
    introText: cleanStr(raw.introText, 400) || DEFAULT_DIGITAL_GIFT.introText,
    accounts,
    physicalGiftRecipient: cleanStr(raw.physicalGiftRecipient, 120),
    physicalGiftAddress: cleanStr(raw.physicalGiftAddress, 300),
  };
}

export function normalizeWhatsAppForwarder(input: unknown): WhatsAppForwarderConfig {
  const raw = input && typeof input === 'object' ? (input as Partial<WhatsAppForwarderConfig>) : {};
  const digits = cleanStr(raw.selfPhone, 25).replace(/\D/g, '');
  const selfPhone = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const baseUrl = cleanHttpUrl(raw.baseUrl, '');

  const guests: BatchGuestItem[] = Array.isArray(raw.guests)
    ? raw.guests
        .slice(0, 300)
        .map((item, idx) => {
          if (!item || typeof item !== 'object') return null;
          const g = item as Partial<BatchGuestItem>;
          const name = cleanStr(g.name, 100);
          if (!name) return null;
          return {
            id: cleanStr(g.id, 40) || `guest-${idx + 1}`,
            name,
            categoryOrDept: cleanStr(g.categoryOrDept, 80),
            status: g.status === 'sent' ? 'sent' : 'pending',
            sentAt: typeof g.sentAt === 'string' ? g.sentAt.slice(0, 40) : null,
          };
        })
        .filter((g): g is BatchGuestItem => g !== null)
    : [];

  return {
    selfPhone,
    baseUrl,
    guests,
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

export function normalizeOptionalImageUrl(raw: unknown): string {
  return isSafeImageUrl(raw) ? raw.trim() : '';
}

export function normalizeCompanyLogoDisplayMode(raw: unknown): CompanyLogoDisplayMode {
  if (raw === 'logo_only' || raw === 'logo_and_text' || raw === 'text_only') {
    return raw;
  }
  return 'logo_only';
}

export function normalizeCompanyLogoHeight(raw: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    return DEFAULT_COMPANY_LOGO_HEIGHT;
  }
  return Math.min(MAX_COMPANY_LOGO_HEIGHT, Math.max(MIN_COMPANY_LOGO_HEIGHT, Math.round(num)));
}

export function normalizeEventConfig(event: EventConfig): EventConfig {
  const eventCategory = normalizeEventCategory(event.eventCategory);
  const visibility = normalizeSectionVisibility(event.visibility);
  const musicEnabled =
    typeof event.musicEnabled === 'boolean' ? event.musicEnabled : visibility.music;
  const musicCustomTracks = normalizeMusicCustomTracks(event.musicCustomTracks);
  const activeTrack = resolveActiveMusicTrack(event.musicTrackId, musicCustomTracks);

  return {
    ...event,
    eventCategory,
    showHeroNotice: Boolean(event.showHeroNotice),
    heroNoticeText: normalizeHeroNoticeText(event.heroNoticeText),
    closingText: cleanStr(event.closingText, 300) || undefined,
    whatsappTemplate: cleanStr(event.whatsappTemplate, 1200) || undefined,
    companyLogoUrl: normalizeOptionalImageUrl(event.companyLogoUrl),
    companyLogoDisplayMode: normalizeCompanyLogoDisplayMode(event.companyLogoDisplayMode),
    companyLogoHeight: normalizeCompanyLogoHeight(event.companyLogoHeight),
    heroImageUrl: normalizeOptionalImageUrl(event.heroImageUrl),
    heroImagePosition: normalizeImagePosition(event.heroImagePosition, DEFAULT_IMAGE_POSITION),
    heroImageFit: normalizeImageFit(event.heroImageFit, DEFAULT_IMAGE_FIT),
    heroImageZoom: normalizeImageZoom(event.heroImageZoom, DEFAULT_IMAGE_ZOOM),
    greetingImageUrl: normalizeOptionalImageUrl(event.greetingImageUrl),
    greetingImagePosition: normalizeImagePosition(event.greetingImagePosition, DEFAULT_IMAGE_POSITION),
    greetingImageFit: normalizeImageFit(event.greetingImageFit, DEFAULT_IMAGE_FIT),
    greetingImageZoom: normalizeImageZoom(event.greetingImageZoom, DEFAULT_IMAGE_ZOOM),
    venueImageUrl: normalizeOptionalImageUrl(event.venueImageUrl),
    venueImagePosition: normalizeImagePosition(event.venueImagePosition, DEFAULT_IMAGE_POSITION),
    venueImageFit: normalizeImageFit(event.venueImageFit, DEFAULT_IMAGE_FIT),
    venueImageZoom: normalizeImageZoom(event.venueImageZoom, DEFAULT_IMAGE_ZOOM),
    weddingProfile: normalizeWeddingProfile(event.weddingProfile),
    loveStory: normalizeLoveStory(event.loveStory),
    celebrantProfile: normalizeCelebrantProfile(event.celebrantProfile),
    digitalGift: normalizeDigitalGift(event.digitalGift),
    whatsappForwarder: normalizeWhatsAppForwarder(event.whatsappForwarder),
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
 * Backward-compatible event normalization per invitation slug.
 * Existing `christmas-2026` records in Supabase KV (`saas_kv_store`) or local JSON
 * that predate `showHeroNotice` / `heroNoticeText` automatically receive the default
 * Doorprize & Tukar Kado notice until explicitly changed by an admin.
 * All other tenants/events default to `showHeroNotice: false` cleanly without errors.
 */
export function normalizeInvitationEventForSlug(slug: string, event: EventConfig): EventConfig {
  const raw = event as EventConfig & { showHeroNotice?: unknown; heroNoticeText?: unknown };
  const isDefaultChristmas = slug.trim().toLowerCase() === 'christmas-2026';
  const missingHeroNoticeFields =
    raw.showHeroNotice === undefined && raw.heroNoticeText === undefined;

  if (isDefaultChristmas && missingHeroNoticeFields) {
    return normalizeEventConfig({
      ...event,
      showHeroNotice: true,
      heroNoticeText: DEFAULT_CHRISTMAS_HERO_NOTICE,
    });
  }

  return normalizeEventConfig(event);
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

export const EVENT_CONFIG_BACKUP_SCHEMA_VERSION = 1;
export const MAX_CONFIG_IMPORT_BYTES = 2 * 1024 * 1024;

export interface EventConfigBackupPayload {
  schemaVersion: number;
  app: string;
  exportedAt: string;
  event: EventConfig;
}

export type EventConfigImportResult =
  | {
      ok: true;
      event: EventConfig;
      summary: {
        eventTitle: string;
        companyName: string;
        eventCategory: EventCategory;
        presetId: string;
        rundownCount: number;
        galleryCount: number;
      };
    }
  | { ok: false; error: string };

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function stripUnsafeKeys<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripUnsafeKeys(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (DANGEROUS_KEYS.has(key)) continue;
      out[key] = stripUnsafeKeys(val);
    }
    return out as T;
  }
  return input;
}

export function buildEventConfigExportJson(event: EventConfig): string {
  const normalized = normalizeEventConfig(event);
  const payload: EventConfigBackupPayload = {
    schemaVersion: EVENT_CONFIG_BACKUP_SCHEMA_VERSION,
    app: 'UndanganDigital',
    exportedAt: new Date().toISOString(),
    event: normalized,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndValidateEventConfigImport(rawText: string): EventConfigImportResult {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    return { ok: false, error: 'File JSON kosong atau tidak dapat dibaca.' };
  }
  if (new TextEncoder().encode(rawText).length > MAX_CONFIG_IMPORT_BYTES) {
    return { ok: false, error: 'Ukuran file konfigurasi melebihi batas maksimal 2 MB.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Format JSON tidak valid. Pastikan file merupakan ekspor JSON yang benar.' };
  }

  const sanitized = stripUnsafeKeys(parsed);
  if (!sanitized || typeof sanitized !== 'object' || Array.isArray(sanitized)) {
    return { ok: false, error: 'Struktur konfigurasi JSON tidak dikenali.' };
  }

  const obj = sanitized as Record<string, unknown>;
  const candidate =
    obj.event && typeof obj.event === 'object' && !Array.isArray(obj.event)
      ? (obj.event as Record<string, unknown>)
      : obj;

  const companyName = typeof candidate.companyName === 'string' ? candidate.companyName.trim() : '';
  const eventTitle = typeof candidate.eventTitle === 'string' ? candidate.eventTitle.trim() : '';
  if (!companyName || !eventTitle) {
    return {
      ok: false,
      error: 'Konfigurasi JSON wajib memiliki nama penyelenggara/perusahaan dan judul acara.',
    };
  }

  const startIso = typeof candidate.startIso === 'string' ? candidate.startIso.trim() : '';
  const endIso = typeof candidate.endIso === 'string' ? candidate.endIso.trim() : '';
  if (
    !startIso ||
    !endIso ||
    Number.isNaN(new Date(startIso).getTime()) ||
    Number.isNaN(new Date(endIso).getTime())
  ) {
    return { ok: false, error: 'Tanggal mulai atau selesai acara di file konfigurasi tidak valid.' };
  }

  const rawMapsUrl = typeof candidate.mapsUrl === 'string' ? candidate.mapsUrl.trim() : '';
  const safeMapsUrl = cleanHttpUrl(rawMapsUrl, 'https://maps.google.com/?q=Jakarta');

  const safeImportantNotes = Array.isArray(candidate.importantNotes)
    ? candidate.importantNotes
        .slice(0, 12)
        .map((n) => (typeof n === 'string' ? n.trim().slice(0, 280) : ''))
        .filter(Boolean)
    : [];

  const safeRundown = Array.isArray(candidate.rundown)
    ? candidate.rundown
        .slice(0, 20)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          const title = cleanStr(r.title, 120);
          if (!title) return null;
          return {
            id: cleanStr(r.id, 40) || `rd-${idx + 1}`,
            time: cleanStr(r.time, 40),
            title,
            description: cleanStr(r.description, 300),
            pic: cleanStr(r.pic, 80),
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  const normalized = normalizeEventConfig({
    ...(candidate as unknown as EventConfig),
    companyName: companyName.slice(0, 120),
    committeeName: cleanStr(candidate.committeeName, 120) || 'Panitia Acara',
    eventTitle: eventTitle.slice(0, 140),
    eventSubtitle: cleanStr(candidate.eventSubtitle, 240),
    showHeroNotice: Boolean(candidate.showHeroNotice),
    heroNoticeText: normalizeHeroNoticeText(candidate.heroNoticeText),
    christmasTheme: cleanStr(candidate.christmasTheme, 180) || eventTitle.slice(0, 180),
    themeQuote: cleanStr(candidate.themeQuote, 360),
    quoteSource: cleanStr(candidate.quoteSource, 120),
    greetingHeading: cleanStr(candidate.greetingHeading, 160) || 'Salam Hangat,',
    greetingBody: cleanStr(candidate.greetingBody, 1200) || eventTitle.slice(0, 200),
    greetingSigner: cleanStr(candidate.greetingSigner, 120) || companyName.slice(0, 120),
    greetingRole: cleanStr(candidate.greetingRole, 120),
    startIso,
    endIso,
    timezoneLabel: cleanStr(candidate.timezoneLabel, 16) || 'WIB',
    venueName: cleanStr(candidate.venueName, 140) || 'Lokasi Acara',
    venueRoom: cleanStr(candidate.venueRoom, 140),
    venueAddress: cleanStr(candidate.venueAddress, 240),
    mapsUrl: safeMapsUrl,
    dresscodeTitle: cleanStr(candidate.dresscodeTitle, 100) || 'Smart Casual',
    dresscodeDescription: cleanStr(candidate.dresscodeDescription, 400),
    importantNotes: safeImportantNotes,
    rundown: safeRundown,
    updatedAt: new Date().toISOString(),
  });

  return {
    ok: true,
    event: normalized,
    summary: {
      eventTitle: normalized.eventTitle,
      companyName: normalized.companyName,
      eventCategory: normalizeEventCategory(normalized.eventCategory),
      presetId: normalized.theme.presetId,
      rundownCount: normalized.rundown.length,
      galleryCount: normalized.gallery.photos.length,
    },
  };
}
