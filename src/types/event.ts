export type RsvpStatus = 'hadir' | 'tidak_hadir';

export type EventCategory =
  | 'corporate_christmas'
  | 'wedding'
  | 'birthday'
  | 'khitanan_syukuran'
  | 'general_event';

export type ThemeCatalogCategory =
  | 'all'
  | 'cultural'
  | 'modern'
  | 'editorial'
  | 'celebration'
  | 'seasonal';

export type ThemePresetId =
  | 'classic_crimson_pine'
  | 'midnight_navy_gold'
  | 'winter_snow_sage'
  | 'warm_ivory_gingerbread'
  | 'sage_botanical'
  | 'royal_nusantara_gold'
  | 'modern_dark_champagne'
  | 'festive_confetti_balloons'
  | 'pastel_dream'
  | 'emerald_islamic_geometric'
  | 'warm_ivory_olive'
  | 'jawa_klasik_gebyok'
  | 'sunda_asri_priangan'
  | 'bali_dewata_prada'
  | 'batak_ulos_gorga'
  | 'minangkabau_songket'
  | 'bugis_makassar_lontara'
  | 'tionghoa_chinoiserie'
  | 'india_royal_mehndi'
  | 'moroccan_arabesque'
  | 'japan_wabi_sabi_sakura'
  | 'editorial_vogue_monochrome'
  | 'terracotta_boho'
  | 'midnight_velvet_gold'
  | 'garden_conservatory'
  | 'retro_pop_disco'
  | 'kids_story_safari';

export type OrnamentStyle =
  | 'pine_berry'
  | 'reindeer_pine'
  | 'fairy_lights'
  | 'complete'
  | 'botanical_eucalyptus'
  | 'royal_gold_filigree'
  | 'festive_balloons'
  | 'islamic_geometric'
  | 'jawa_batik_gebyok'
  | 'sunda_priangan'
  | 'bali_ukiran_poleng'
  | 'batak_ulos_gorga'
  | 'minang_rumah_gadang'
  | 'bugis_lontara'
  | 'oriental_chinoiserie'
  | 'indian_paisley_lotus'
  | 'moroccan_arabesque'
  | 'japan_sakura_washi'
  | 'editorial_monochrome'
  | 'boho_pampas_arch'
  | 'retro_disco_starburst'
  | 'kids_safari_story'
  | 'none';

export type ParticleType =
  | 'snowflakes'
  | 'holly_pine'
  | 'golden_sparkles'
  | 'rose_petals'
  | 'confetti'
  | 'sakura_petals'
  | 'marigold_petals'
  | 'lantern_sparkles'
  | 'none';

export type OrnamentIntensity = 'hidden' | 'minimal' | 'festive' | 'super_festive';

export type OrnamentSectionKey =
  | 'openingGate'
  | 'hero'
  | 'coupleProfile'
  | 'greeting'
  | 'loveStory'
  | 'eventDetails'
  | 'gallery'
  | 'rundown'
  | 'digitalGift'
  | 'rsvp'
  | 'footer';

export type TypographyPresetId =
  | 'classic_editorial'
  | 'heritage_serif'
  | 'royal_editorial'
  | 'editorial_vogue'
  | 'minimal_modern'
  | 'playful_rounded';

export type AnimationMode = 'full' | 'lite' | 'off';

export interface ThemeConfig {
  presetId: ThemePresetId;
  customColors: {
    primary: string | null;
    secondary?: string | null;
    background: string | null;
    accent: string | null;
  };
  ornamentStyle: OrnamentStyle;
  ornamentIntensity: OrnamentIntensity;
  particleType: ParticleType;
  particlesEnabled: boolean;
  typographyPreset?: TypographyPresetId;
  animationMode?: AnimationMode;
  ornamentHiddenSections?: OrnamentSectionKey[];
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
  objectPosition?: string;
  objectFit?: ImageFitMode;
  zoom?: number;
}

export interface GalleryConfig {
  mode: GalleryDisplayMode;
  speed: GallerySpeed;
  photos: GalleryPhoto[];
}

export interface WeddingProfile {
  groomName: string;
  groomTitle: string;
  groomParents: string;
  groomChildOrder: string;
  groomInstagram: string;
  groomPhotoUrl: string;
  groomPhotoPosition?: string;
  groomPhotoFit?: ImageFitMode;
  groomPhotoZoom?: number;
  brideName: string;
  brideTitle: string;
  brideParents: string;
  brideChildOrder: string;
  brideInstagram: string;
  bridePhotoUrl: string;
  bridePhotoPosition?: string;
  bridePhotoFit?: ImageFitMode;
  bridePhotoZoom?: number;
  ceremonyTitle: string;
  ceremonyDateIso: string;
  ceremonyTimeLabel: string;
  ceremonyVenueName: string;
  ceremonyVenueAddress: string;
  ceremonyMapsUrl: string;
  receptionTitle: string;
  receptionTimeLabel: string;
}

export interface LoveStoryItem {
  id: string;
  dateLabel: string;
  title: string;
  description: string;
}

export interface CelebrantProfile {
  primaryName: string;
  subtitleOrAge: string;
  parentsInfo: string;
  photoUrl: string;
  photoPosition?: string;
  photoFit?: ImageFitMode;
  photoZoom?: number;
  highlightNote: string;
  onlineMeetingUrl: string;
}

export interface DigitalGiftAccount {
  id: string;
  bankOrWallet: string;
  accountNumber: string;
  accountHolder: string;
  qrImageUrl?: string;
}

export interface DigitalGiftConfig {
  introText: string;
  accounts: DigitalGiftAccount[];
  physicalGiftRecipient: string;
  physicalGiftAddress: string;
}

export type BatchGuestStatus = 'pending' | 'sent';

export interface BatchGuestItem {
  id: string;
  name: string;
  categoryOrDept: string;
  status: BatchGuestStatus;
  sentAt: string | null;
}

export interface WhatsAppForwarderConfig {
  selfPhone: string;
  baseUrl: string;
  guests: BatchGuestItem[];
}

export interface SectionVisibility {
  openingGate: boolean;
  music: boolean;
  coupleProfile: boolean;
  greeting: boolean;
  loveStory: boolean;
  countdown: boolean;
  eventDetails: boolean;
  rundown: boolean;
  dresscode: boolean;
  gallery: boolean;
  importantNotes: boolean;
  digitalGift: boolean;
  rsvpForm: boolean;
  wishesList: boolean;
  ornaments: boolean;
}

export type MusicTrackSource = 'preset' | 'upload';

export type CompanyLogoDisplayMode = 'logo_only' | 'logo_and_text' | 'text_only';

export type ImageFitMode = 'cover' | 'contain';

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
  eventCategory?: EventCategory;
  companyName: string;
  companyLogoUrl?: string;
  companyLogoDisplayMode?: CompanyLogoDisplayMode;
  companyLogoHeight?: number;
  heroImageUrl?: string;
  heroImagePosition?: string;
  heroImageFit?: ImageFitMode;
  heroImageZoom?: number;
  greetingImageUrl?: string;
  greetingImagePosition?: string;
  greetingImageFit?: ImageFitMode;
  greetingImageZoom?: number;
  venueImageUrl?: string;
  venueImagePosition?: string;
  venueImageFit?: ImageFitMode;
  venueImageZoom?: number;
  committeeName: string;
  eventTitle: string;
  eventSubtitle: string;
  showHeroNotice?: boolean;
  heroNoticeText?: string;
  christmasTheme: string;
  themeQuote: string;
  quoteSource: string;
  greetingHeading: string;
  greetingBody: string;
  greetingSigner: string;
  greetingRole: string;
  closingText?: string;
  whatsappTemplate?: string;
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
  weddingProfile?: WeddingProfile;
  loveStory?: LoveStoryItem[];
  celebrantProfile?: CelebrantProfile;
  digitalGift?: DigitalGiftConfig;
  whatsappForwarder?: WhatsAppForwarderConfig;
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
