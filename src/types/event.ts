export type RsvpStatus = 'hadir' | 'tidak_hadir';

export type ThemePresetId =
  | 'classic_crimson_pine'
  | 'midnight_navy_gold'
  | 'winter_snow_sage'
  | 'warm_ivory_gingerbread';

export type OrnamentStyle =
  | 'pine_berry'
  | 'reindeer_pine'
  | 'fairy_lights'
  | 'complete'
  | 'none';

export type ParticleType = 'snowflakes' | 'holly_pine' | 'golden_sparkles' | 'none';

export type OrnamentIntensity = 'minimal' | 'festive' | 'super_festive';

export interface ThemeConfig {
  presetId: ThemePresetId;
  customColors: {
    primary: string | null;
    background: string | null;
    accent: string | null;
  };
  ornamentStyle: OrnamentStyle;
  ornamentIntensity: OrnamentIntensity;
  particleType: ParticleType;
  particlesEnabled: boolean;
}

export interface RundownItem {
  id: string;
  time: string;
  title: string;
  description: string;
  pic?: string;
}

export interface DresscodeSwatch {
  name: string;
  hex: string;
}

export type GalleryDisplayMode = 'slideshow' | 'collage';

export type GallerySpeed = 'slow' | 'normal' | 'fast';

export interface GalleryPhoto {
  id: string;
  url: string;
  year: string;
  caption: string;
  tag: string;
}

export interface GalleryConfig {
  mode: GalleryDisplayMode;
  speed: GallerySpeed;
  photos: GalleryPhoto[];
}

export interface SectionVisibility {
  openingGate: boolean;
  music: boolean;
  greeting: boolean;
  countdown: boolean;
  eventDetails: boolean;
  rundown: boolean;
  dresscode: boolean;
  gallery: boolean;
  importantNotes: boolean;
  rsvpForm: boolean;
  wishesList: boolean;
  ornaments: boolean;
}

export type MusicTrackSource = 'preset' | 'upload';

export interface MusicTrackOption {
  id: string;
  title: string;
  source: MusicTrackSource;
  url?: string;
  mimeType?: string;
  sizeBytes?: number;
  createdAt?: string;
}

export interface EventConfig {
  companyName: string;
  committeeName: string;
  eventTitle: string;
  eventSubtitle: string;
  christmasTheme: string;
  themeQuote: string;
  quoteSource: string;
  greetingHeading: string;
  greetingBody: string;
  greetingSigner: string;
  greetingRole: string;
  startIso: string;
  endIso: string;
  timezoneLabel: string;
  venueName: string;
  venueRoom: string;
  venueAddress: string;
  mapsUrl: string;
  dresscodeTitle: string;
  dresscodeDescription: string;
  dresscodeSwatches: DresscodeSwatch[];
  importantNotes: string[];
  rundown: RundownItem[];
  theme: ThemeConfig;
  musicEnabled: boolean;
  musicTrackId: string;
  musicCustomTracks: MusicTrackOption[];
  gallery: GalleryConfig;
  visibility: SectionVisibility;
  updatedAt: string;
}

export interface RsvpEntry {
  id: string;
  name: string;
  department: string;
  status: RsvpStatus;
  guestCount: number;
  message: string;
  checkedIn: boolean;
  checkedInAt: string | null;
  createdAt: string;
}

export interface StoreData {
  event: EventConfig;
  rsvps: RsvpEntry[];
  adminAuth: {
    salt: string;
    hash: string;
    claimedAt: string;
  } | null;
}

export interface AdminAuthStatus {
  configured: boolean;
  source: 'env' | 'claimed' | 'unclaimed';
}

export interface DivisionRecap {
  department: string;
  totalResponses: number;
  attendingEmployees: number;
  totalGuests: number;
  absentEmployees: number;
  checkedInCount: number;
}
