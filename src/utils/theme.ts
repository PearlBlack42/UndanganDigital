import type { CSSProperties } from 'react';
import type {
  AnimationMode,
  EventCategory,
  OrnamentIntensity,
  OrnamentSectionKey,
  OrnamentStyle,
  ParticleType,
  ThemeCatalogCategory,
  ThemeConfig,
  ThemePresetId,
  TypographyPresetId,
} from '../types/event';

export interface TypographyPresetDefinition {
  id: TypographyPresetId;
  name: string;
  description: string;
  headingFamily: string;
  bodyFamily: string;
  sampleHeading: string;
}

export const TYPOGRAPHY_PRESETS: Record<TypographyPresetId, TypographyPresetDefinition> = {
  classic_editorial: {
    id: 'classic_editorial',
    name: 'Classic Editorial',
    description: 'Cormorant Garamond elegan berpadu dengan Plus Jakarta Sans yang tajam dan modern.',
    headingFamily: '"Cormorant Garamond", Georgia, serif',
    bodyFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    sampleHeading: 'Cormorant & Jakarta',
  },
  heritage_serif: {
    id: 'heritage_serif',
    name: 'Heritage Serif',
    description: 'Playfair Display klasik berwibawa untuk tema budaya Nusantara, adat, dan formal.',
    headingFamily: '"Playfair Display", Georgia, serif',
    bodyFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    sampleHeading: 'Playfair Heritage',
  },
  royal_editorial: {
    id: 'royal_editorial',
    name: 'Royal Ceremonial',
    description: 'Cinzel berkarakter agung dengan DM Sans yang bersih untuk tema keraton dan istana.',
    headingFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
    bodyFamily: '"DM Sans", system-ui, -apple-system, sans-serif',
    sampleHeading: 'CINZEL ROYAL',
  },
  editorial_vogue: {
    id: 'editorial_vogue',
    name: 'Editorial Vogue',
    description: 'Kontras tinggi Playfair Display dengan DM Sans bergaya majalah mode.',
    headingFamily: '"Playfair Display", Georgia, serif',
    bodyFamily: '"DM Sans", system-ui, -apple-system, sans-serif',
    sampleHeading: 'Vogue Editorial',
  },
  minimal_modern: {
    id: 'minimal_modern',
    name: 'Minimalist Sans',
    description: 'Tipografi sans-serif geometris bersih untuk seminar, corporate, dan monokrom.',
    headingFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    bodyFamily: '"DM Sans", system-ui, -apple-system, sans-serif',
    sampleHeading: 'Modern Geometric',
  },
  playful_rounded: {
    id: 'playful_rounded',
    name: 'Playful Celebration',
    description: 'Fredoka ramah dan ceria untuk pesta ulang tahun, kids party, dan acara santai.',
    headingFamily: '"Fredoka", "Plus Jakarta Sans", system-ui, sans-serif',
    bodyFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    sampleHeading: 'Festive & Ceria',
  },
};

export const TYPOGRAPHY_PRESET_LIST: TypographyPresetDefinition[] = [
  TYPOGRAPHY_PRESETS.classic_editorial,
  TYPOGRAPHY_PRESETS.heritage_serif,
  TYPOGRAPHY_PRESETS.royal_editorial,
  TYPOGRAPHY_PRESETS.editorial_vogue,
  TYPOGRAPHY_PRESETS.minimal_modern,
  TYPOGRAPHY_PRESETS.playful_rounded,
];

export const THEME_CATALOG_CATEGORIES: Array<{
  id: ThemeCatalogCategory;
  label: string;
}> = [
  { id: 'all', label: 'Semua' },
  { id: 'cultural', label: 'Budaya & Etnis' },
  { id: 'modern', label: 'Modern & Minimalis' },
  { id: 'editorial', label: 'Editorial & Mewah' },
  { id: 'celebration', label: 'Ceria & Perayaan' },
  { id: 'seasonal', label: 'Musiman' },
];

export const ANIMATION_MODE_OPTIONS: Array<{
  id: AnimationMode;
  label: string;
  description: string;
}> = [
  {
    id: 'full',
    label: 'Penuh',
    description: 'Semua transisi reveal halus, stagger ringan, partikel, dan micro-interaction aktif (GPU-only).',
  },
  {
    id: 'lite',
    label: 'Hemat',
    description: 'Transisi ringkas tanpa blur kartu dan partikel dibatasi agar sangat mulus di HP lama.',
  },
  {
    id: 'off',
    label: 'Mati',
    description: 'Matikan seluruh animasi dan partikel bergerak; teks langsung tampil instan.',
  },
];

export const ORNAMENT_SECTION_OPTIONS: Array<{
  id: OrnamentSectionKey;
  label: string;
}> = [
  { id: 'openingGate', label: 'Opening Gate' },
  { id: 'hero', label: 'Hero Utama' },
  { id: 'coupleProfile', label: 'Profil / Mempelai' },
  { id: 'greeting', label: 'Sambutan' },
  { id: 'loveStory', label: 'Kisah / Timeline' },
  { id: 'eventDetails', label: 'Detail & Countdown' },
  { id: 'gallery', label: 'Galeri Foto' },
  { id: 'rundown', label: 'Rundown & Dresscode' },
  { id: 'digitalGift', label: 'Amplop Digital' },
  { id: 'rsvp', label: 'RSVP & Ucapan' },
  { id: 'footer', label: 'Footer' },
];

export interface ThemePresetDefinition {
  id: ThemePresetId;
  category: EventCategory | 'all';
  catalogCategory: Exclude<ThemeCatalogCategory, 'all'>;
  regionOrOrigin?: string;
  name: string;
  tagline: string;
  description: string;
  defaultColors: {
    primary: string;
    background: string;
    accent: string;
  };
  gateBackground: string;
  secondaryCrimsonOrWarm: string;
  cardStyle: 'classic' | 'glass' | 'clean' | 'warm';
  defaultOrnament: OrnamentStyle;
  defaultParticleType: ParticleType;
  defaultParticles: boolean;
  defaultTypography: TypographyPresetId;
  ornamentMotifVariant: 'crimson_pine' | 'navy_tree' | 'winter_twig' | 'gingerbread_bells';
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePresetDefinition> = {
  classic_crimson_pine: {
    id: 'classic_crimson_pine',
    category: 'corporate_christmas',
    catalogCategory: 'seasonal',
    name: 'Classic Crimson & Pine',
    tagline: 'Hangat Klasik',
    description:
      'Merah marun tua, hijau pinus gelap, latar krem hangat, dan aksen emas dengan ornamen daun pinus, beri merah, serta bingkai klasik.',
    defaultColors: {
      primary: '#163B2C',
      background: '#FAF5EC',
      accent: '#C4953B',
    },
    gateBackground: '#4D141C',
    secondaryCrimsonOrWarm: '#8C232C',
    cardStyle: 'classic',
    defaultOrnament: 'pine_berry',
    defaultParticleType: 'snowflakes',
    defaultParticles: true,
    defaultTypography: 'classic_editorial',
    ornamentMotifVariant: 'crimson_pine',
  },
  midnight_navy_gold: {
    id: 'midnight_navy_gold',
    category: 'corporate_christmas',
    catalogCategory: 'editorial',
    name: 'Midnight Navy & Gold',
    tagline: 'Elegan Formal Kantor',
    description:
      'Biru dongker malam, aksen emas champagne, kartu glassmorphism lembut, dengan lampu fairy lights hangat, lonceng emas, dan kilau bintang.',
    defaultColors: {
      primary: '#DEC07C',
      background: '#0B1629',
      accent: '#E5CA8D',
    },
    gateBackground: '#070F1E',
    secondaryCrimsonOrWarm: '#1A2D4D',
    cardStyle: 'glass',
    defaultOrnament: 'fairy_lights',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'classic_editorial',
    ornamentMotifVariant: 'navy_tree',
  },
  winter_snow_sage: {
    id: 'winter_snow_sage',
    category: 'corporate_christmas',
    catalogCategory: 'seasonal',
    name: 'Winter Snow & Sage',
    tagline: 'Bersih Modern',
    description:
      'Putih salju bersih, hijau sage lembut, abu-abu hangat, dan aksen emas muda dengan rusa kutub elegan, pohon cemara, dan salju kristal.',
    defaultColors: {
      primary: '#3F5E4F',
      background: '#F7FAF9',
      accent: '#BA9B5E',
    },
    gateBackground: '#354F42',
    secondaryCrimsonOrWarm: '#5C7A6B',
    cardStyle: 'clean',
    defaultOrnament: 'reindeer_pine',
    defaultParticleType: 'snowflakes',
    defaultParticles: true,
    defaultTypography: 'classic_editorial',
    ornamentMotifVariant: 'winter_twig',
  },
  warm_ivory_gingerbread: {
    id: 'warm_ivory_gingerbread',
    category: 'corporate_christmas',
    catalogCategory: 'seasonal',
    name: 'Warm Ivory & Gingerbread',
    tagline: 'Ceria & Akrab',
    description:
      'Latar gading terang, cokelat hangat, merah bata, dan hijau zaitun dengan kombinasi fairy lights, lonceng emas, daun pinus, dan rusa Natal.',
    defaultColors: {
      primary: '#6E3B21',
      background: '#FBF6EE',
      accent: '#B5442E',
    },
    gateBackground: '#592E19',
    secondaryCrimsonOrWarm: '#53683B',
    cardStyle: 'warm',
    defaultOrnament: 'complete',
    defaultParticleType: 'holly_pine',
    defaultParticles: true,
    defaultTypography: 'classic_editorial',
    ornamentMotifVariant: 'gingerbread_bells',
  },
  sage_botanical: {
    id: 'sage_botanical',
    category: 'wedding',
    catalogCategory: 'modern',
    name: 'Sage Botanical',
    tagline: 'Pernikahan Garden',
    description:
      'Hijau sage lembut, putih gading, dan aksen emas halus dengan ornamen daun eucalyptus serta kelopak bunga putih lembut.',
    defaultColors: {
      primary: '#3B5949',
      background: '#F7F9F6',
      accent: '#B59862',
    },
    gateBackground: '#2E4639',
    secondaryCrimsonOrWarm: '#658070',
    cardStyle: 'clean',
    defaultOrnament: 'botanical_eucalyptus',
    defaultParticleType: 'rose_petals',
    defaultParticles: true,
    defaultTypography: 'classic_editorial',
    ornamentMotifVariant: 'winter_twig',
  },
  royal_nusantara_gold: {
    id: 'royal_nusantara_gold',
    category: 'wedding',
    catalogCategory: 'editorial',
    name: 'Royal Nusantara Gold',
    tagline: 'Klasik Elegan',
    description:
      'Marun kerajaan, krem gading hangat, dan emas klasik dengan ornamen ukiran emas serta bingkai elegan.',
    defaultColors: {
      primary: '#682433',
      background: '#FAF5EC',
      accent: '#C4943A',
    },
    gateBackground: '#471622',
    secondaryCrimsonOrWarm: '#8C3B4A',
    cardStyle: 'classic',
    defaultOrnament: 'royal_gold_filigree',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'royal_editorial',
    ornamentMotifVariant: 'crimson_pine',
  },
  modern_dark_champagne: {
    id: 'modern_dark_champagne',
    category: 'wedding',
    catalogCategory: 'editorial',
    name: 'Modern Dark Champagne',
    tagline: 'Mewah Malam',
    description:
      'Hitam arang elegan, emas champagne, kartu kaca transparan dengan kilau emas dan kelopak bunga lembut.',
    defaultColors: {
      primary: '#E0C27E',
      background: '#11141B',
      accent: '#E8CC8F',
    },
    gateBackground: '#0A0C12',
    secondaryCrimsonOrWarm: '#242A36',
    cardStyle: 'glass',
    defaultOrnament: 'royal_gold_filigree',
    defaultParticleType: 'rose_petals',
    defaultParticles: true,
    defaultTypography: 'editorial_vogue',
    ornamentMotifVariant: 'navy_tree',
  },
  festive_confetti_balloons: {
    id: 'festive_confetti_balloons',
    category: 'birthday',
    catalogCategory: 'celebration',
    name: 'Festive Confetti & Balloons',
    tagline: 'Ceria Ulang Tahun',
    description:
      'Biru cerah, krem hangat, dan aksen koral meriah lengkap dengan balon pesta dan hujan konfeti warna-warni.',
    defaultColors: {
      primary: '#1E3A8A',
      background: '#FFFBF5',
      accent: '#E11D48',
    },
    gateBackground: '#172554',
    secondaryCrimsonOrWarm: '#F59E0B',
    cardStyle: 'warm',
    defaultOrnament: 'festive_balloons',
    defaultParticleType: 'confetti',
    defaultParticles: true,
    defaultTypography: 'playful_rounded',
    ornamentMotifVariant: 'gingerbread_bells',
  },
  pastel_dream: {
    id: 'pastel_dream',
    category: 'birthday',
    catalogCategory: 'celebration',
    name: 'Pastel Dream',
    tagline: 'Manis & Lembut',
    description:
      'Ungu lembut, rose pastel, dan latar krim bersih dengan balon pesta dan konfeti berkilau.',
    defaultColors: {
      primary: '#6D28D9',
      background: '#FDF7FF',
      accent: '#DB2777',
    },
    gateBackground: '#4C1D95',
    secondaryCrimsonOrWarm: '#A855F7',
    cardStyle: 'clean',
    defaultOrnament: 'festive_balloons',
    defaultParticleType: 'confetti',
    defaultParticles: true,
    defaultTypography: 'playful_rounded',
    ornamentMotifVariant: 'winter_twig',
  },
  emerald_islamic_geometric: {
    id: 'emerald_islamic_geometric',
    category: 'khitanan_syukuran',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Islami Klasik',
    name: 'Emerald Islamic Geometric',
    tagline: 'Khitanan & Syukuran',
    description:
      'Hijau zamrud teduh, putih bersih, dan aksen emas dengan pola geometris Islami serta lentera emas lembut.',
    defaultColors: {
      primary: '#0F4C3A',
      background: '#F5F9F6',
      accent: '#C49635',
    },
    gateBackground: '#093427',
    secondaryCrimsonOrWarm: '#1E6B52',
    cardStyle: 'classic',
    defaultOrnament: 'islamic_geometric',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'heritage_serif',
    ornamentMotifVariant: 'crimson_pine',
  },
  warm_ivory_olive: {
    id: 'warm_ivory_olive',
    category: 'khitanan_syukuran',
    catalogCategory: 'modern',
    name: 'Warm Ivory & Olive',
    tagline: 'Hangat & Bersahaja',
    description:
      'Hijau zaitun, gading hangat, dan aksen perunggu lembut dengan bingkai daun zaitun elegan.',
    defaultColors: {
      primary: '#4B5B37',
      background: '#FAF7F0',
      accent: '#B68642',
    },
    gateBackground: '#394629',
    secondaryCrimsonOrWarm: '#6D7F54',
    cardStyle: 'warm',
    defaultOrnament: 'botanical_eucalyptus',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'classic_editorial',
    ornamentMotifVariant: 'gingerbread_bells',
  },

  /* ==========================================================================
   * 10 NEW CULTURAL / ETHNIC THEMES (NUSANTARA & INTERNATIONAL)
   * ======================================================================== */
  jawa_klasik_gebyok: {
    id: 'jawa_klasik_gebyok',
    category: 'wedding',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Jawa · Nusantara',
    name: 'Jawa Klasik (Gebyok & Batik)',
    tagline: 'Sogan & Emas Antique',
    description:
      'Nuansa cokelat sogan keraton, emas antique, dan krem lontar hangat dengan ornamen ukiran gebyok dan motif batik kawung/parang.',
    defaultColors: {
      primary: '#5A341B',
      background: '#F8F1E3',
      accent: '#B88A36',
    },
    gateBackground: '#3B2010',
    secondaryCrimsonOrWarm: '#7B4B2A',
    cardStyle: 'classic',
    defaultOrnament: 'jawa_batik_gebyok',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'heritage_serif',
    ornamentMotifVariant: 'crimson_pine',
  },
  sunda_asri_priangan: {
    id: 'sunda_asri_priangan',
    category: 'wedding',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Sunda · Jawa Barat',
    name: 'Sunda Asri (Priangan)',
    tagline: 'Hijau Daun & Gading',
    description:
      'Hijau daun pegunungan Priangan, emas lembut, dan gading hangat berpadu ornamen bambu asri serta kembang melati.',
    defaultColors: {
      primary: '#2A523B',
      background: '#FBF8F0',
      accent: '#C29B47',
    },
    gateBackground: '#1D3B2A',
    secondaryCrimsonOrWarm: '#4B775B',
    cardStyle: 'warm',
    defaultOrnament: 'sunda_priangan',
    defaultParticleType: 'rose_petals',
    defaultParticles: true,
    defaultTypography: 'heritage_serif',
    ornamentMotifVariant: 'winter_twig',
  },
  bali_dewata_prada: {
    id: 'bali_dewata_prada',
    category: 'wedding',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Bali · Nusantara',
    name: 'Bali Dewata (Ukiran & Prada)',
    tagline: 'Terakota & Emas Prada',
    description:
      'Merah bata terakota pura, emas prada berkilau, aksen poleng hitam-putih, dan krem suci dengan ukiran patra Bali.',
    defaultColors: {
      primary: '#9A3424',
      background: '#FAF5EB',
      accent: '#C8942E',
    },
    gateBackground: '#662016',
    secondaryCrimsonOrWarm: '#262322',
    cardStyle: 'classic',
    defaultOrnament: 'bali_ukiran_poleng',
    defaultParticleType: 'marigold_petals',
    defaultParticles: true,
    defaultTypography: 'royal_editorial',
    ornamentMotifVariant: 'crimson_pine',
  },
  batak_ulos_gorga: {
    id: 'batak_ulos_gorga',
    category: 'wedding',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Batak · Sumatera Utara',
    name: 'Batak (Ulos & Gorga)',
    tagline: 'Merah Tenun & Arang',
    description:
      'Perpaduan berwibawa merah tenun ulos, hitam arang gorga, dan garis emas tradisional khas adat Batak.',
    defaultColors: {
      primary: '#8F1D21',
      background: '#FAF6F2',
      accent: '#C7922B',
    },
    gateBackground: '#1D1716',
    secondaryCrimsonOrWarm: '#1E1B1A',
    cardStyle: 'classic',
    defaultOrnament: 'batak_ulos_gorga',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'royal_editorial',
    ornamentMotifVariant: 'crimson_pine',
  },
  minangkabau_songket: {
    id: 'minangkabau_songket',
    category: 'wedding',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Minangkabau · Sumatera Barat',
    name: 'Minangkabau (Gadang & Songket)',
    tagline: 'Marun & Emas Songket',
    description:
      'Merah marun burgundy elegan, benang emas songket, dan gading hangat berhias siluet atap gonjong Rumah Gadang.',
    defaultColors: {
      primary: '#6F1627',
      background: '#FBF6EC',
      accent: '#CA982F',
    },
    gateBackground: '#480D18',
    secondaryCrimsonOrWarm: '#982B3D',
    cardStyle: 'classic',
    defaultOrnament: 'minang_rumah_gadang',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'royal_editorial',
    ornamentMotifVariant: 'crimson_pine',
  },
  bugis_makassar_lontara: {
    id: 'bugis_makassar_lontara',
    category: 'wedding',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Bugis-Makassar · Sulawesi Selatan',
    name: 'Bugis-Makassar (Lontara & Baju Bodo)',
    tagline: 'Magenta & Emas Klasik',
    description:
      'Terinspirasi sutra Baju Bodo warna ungu-magenta keemasan dan aksen geometris tenun Lontara di atas krem bersih.',
    defaultColors: {
      primary: '#7A1F5C',
      background: '#FCF7FA',
      accent: '#C8962E',
    },
    gateBackground: '#4A1038',
    secondaryCrimsonOrWarm: '#A62C6B',
    cardStyle: 'classic',
    defaultOrnament: 'bugis_lontara',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'heritage_serif',
    ornamentMotifVariant: 'crimson_pine',
  },
  tionghoa_chinoiserie: {
    id: 'tionghoa_chinoiserie',
    category: 'general_event',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Tionghoa · Oriental',
    name: 'Tionghoa (Oriental Chinoiserie)',
    tagline: 'Vermilion, Giok & Emas',
    description:
      'Merah vermilion pembawa sukacita, sentuhan hijau giok, emas klasik, dan krem sutra dengan motif awan Xiangyun serta lentera.',
    defaultColors: {
      primary: '#9E1B1B',
      background: '#FCF6EB',
      accent: '#C9972C',
    },
    gateBackground: '#6D1010',
    secondaryCrimsonOrWarm: '#1D5B4B',
    cardStyle: 'classic',
    defaultOrnament: 'oriental_chinoiserie',
    defaultParticleType: 'lantern_sparkles',
    defaultParticles: true,
    defaultTypography: 'heritage_serif',
    ornamentMotifVariant: 'crimson_pine',
  },
  india_royal_mehndi: {
    id: 'india_royal_mehndi',
    category: 'wedding',
    catalogCategory: 'cultural',
    regionOrOrigin: 'India · Asia Selatan',
    name: 'India (Royal Mehndi & Paisley)',
    tagline: 'Crimson, Marigold & Zamrud',
    description:
      'Merah crimson meriah, kuning marigold, hijau zamrud, dan emas dengan ornamen ukiran paisley serta kelopak bunga teratai.',
    defaultColors: {
      primary: '#8C1C3A',
      background: '#FDF6E9',
      accent: '#D48B1B',
    },
    gateBackground: '#561024',
    secondaryCrimsonOrWarm: '#115E48',
    cardStyle: 'warm',
    defaultOrnament: 'indian_paisley_lotus',
    defaultParticleType: 'marigold_petals',
    defaultParticles: true,
    defaultTypography: 'royal_editorial',
    ornamentMotifVariant: 'crimson_pine',
  },
  moroccan_arabesque: {
    id: 'moroccan_arabesque',
    category: 'khitanan_syukuran',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Timur Tengah · Maroko',
    name: 'Timur Tengah (Moroccan Arabesque)',
    tagline: 'Navy Malam, Zamrud & Emas',
    description:
      'Biru malam dan hijau zamrud berpadu emas arabesque dengan lengkung kubah Maroko, bintang 8-sisi, dan lentera hangat.',
    defaultColors: {
      primary: '#DEC074',
      background: '#0E1A2B',
      accent: '#E2BE68',
    },
    gateBackground: '#08111E',
    secondaryCrimsonOrWarm: '#0D4A3E',
    cardStyle: 'glass',
    defaultOrnament: 'moroccan_arabesque',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'royal_editorial',
    ornamentMotifVariant: 'navy_tree',
  },
  japan_wabi_sabi_sakura: {
    id: 'japan_wabi_sabi_sakura',
    category: 'general_event',
    catalogCategory: 'cultural',
    regionOrOrigin: 'Jepang · Wabi-Sabi',
    name: 'Jepang (Wabi-Sabi & Sakura)',
    tagline: 'Matcha, Sumi Ink & Sakura',
    description:
      'Ketenangan hijau matcha dan tinta sumi di atas kertas washi krem dengan aksen sakura blush lembut serta motif ombak Seigaiha.',
    defaultColors: {
      primary: '#3B4D3B',
      background: '#FAF5F3',
      accent: '#C97B8A',
    },
    gateBackground: '#2A352A',
    secondaryCrimsonOrWarm: '#262A27',
    cardStyle: 'clean',
    defaultOrnament: 'japan_sakura_washi',
    defaultParticleType: 'sakura_petals',
    defaultParticles: true,
    defaultTypography: 'classic_editorial',
    ornamentMotifVariant: 'winter_twig',
  },

  /* ==========================================================================
   * 6 NEW MODERN, EDITORIAL & CELEBRATION THEMES
   * ======================================================================== */
  editorial_vogue_monochrome: {
    id: 'editorial_vogue_monochrome',
    category: 'general_event',
    catalogCategory: 'editorial',
    name: 'Editorial Vogue Monokrom',
    tagline: 'Monokrom Tajam & Bersih',
    description:
      'Estetika majalah editorial hitam-putih high-contrast dengan garis bingkai arsitektural tipis dan tipografi penuh karakter.',
    defaultColors: {
      primary: '#171717',
      background: '#FAFAFA',
      accent: '#6E6A63',
    },
    gateBackground: '#111111',
    secondaryCrimsonOrWarm: '#3A3A3A',
    cardStyle: 'clean',
    defaultOrnament: 'editorial_monochrome',
    defaultParticleType: 'none',
    defaultParticles: false,
    defaultTypography: 'editorial_vogue',
    ornamentMotifVariant: 'winter_twig',
  },
  terracotta_boho: {
    id: 'terracotta_boho',
    category: 'wedding',
    catalogCategory: 'modern',
    name: 'Terracotta Boho',
    tagline: 'Hangat & Artistik',
    description:
      'Merah bata terakota, krem pasir hangat, dan cokelat kayu berhias lengkung boho modern dan siluet daun pampas.',
    defaultColors: {
      primary: '#A44A32',
      background: '#FBF4EC',
      accent: '#C68B59',
    },
    gateBackground: '#6B2F1F',
    secondaryCrimsonOrWarm: '#6B705C',
    cardStyle: 'warm',
    defaultOrnament: 'boho_pampas_arch',
    defaultParticleType: 'rose_petals',
    defaultParticles: true,
    defaultTypography: 'classic_editorial',
    ornamentMotifVariant: 'gingerbread_bells',
  },
  midnight_velvet_gold: {
    id: 'midnight_velvet_gold',
    category: 'wedding',
    catalogCategory: 'editorial',
    name: 'Midnight Velvet Gold',
    tagline: 'Gala Mewah Malam',
    description:
      'Ungu beludru malam pekat berpadu emas antik mewah dan kartu kaca transparan untuk resepsi malam dan gala dinner.',
    defaultColors: {
      primary: '#E4C57A',
      background: '#120F1C',
      accent: '#D4AF37',
    },
    gateBackground: '#0A0812',
    secondaryCrimsonOrWarm: '#2A1F3D',
    cardStyle: 'glass',
    defaultOrnament: 'royal_gold_filigree',
    defaultParticleType: 'golden_sparkles',
    defaultParticles: true,
    defaultTypography: 'royal_editorial',
    ornamentMotifVariant: 'navy_tree',
  },
  garden_conservatory: {
    id: 'garden_conservatory',
    category: 'wedding',
    catalogCategory: 'modern',
    name: 'Garden Conservatory',
    tagline: 'Botanical Segar',
    description:
      'Hijau rimbun rumah kaca, putih bunga bersih, dan emas lembut dengan ornamen daun eucalyptus yang segar dan lapang.',
    defaultColors: {
      primary: '#2D5340',
      background: '#F6F9F4',
      accent: '#B89352',
    },
    gateBackground: '#1E3A2C',
    secondaryCrimsonOrWarm: '#5D816B',
    cardStyle: 'clean',
    defaultOrnament: 'botanical_eucalyptus',
    defaultParticleType: 'rose_petals',
    defaultParticles: true,
    defaultTypography: 'classic_editorial',
    ornamentMotifVariant: 'winter_twig',
  },
  retro_pop_disco: {
    id: 'retro_pop_disco',
    category: 'birthday',
    catalogCategory: 'celebration',
    name: 'Retro Pop / Disco Party',
    tagline: 'Sweet 17 & Afterparty',
    description:
      'Latar ungu malam disko dengan neon pink, biru elektrik, bola disko, dan hujan konfeti untuk pesta malam yang seru.',
    defaultColors: {
      primary: '#F472B6',
      background: '#160D2B',
      accent: '#38BDF8',
    },
    gateBackground: '#0E0720',
    secondaryCrimsonOrWarm: '#7E22CE',
    cardStyle: 'glass',
    defaultOrnament: 'retro_disco_starburst',
    defaultParticleType: 'confetti',
    defaultParticles: true,
    defaultTypography: 'playful_rounded',
    ornamentMotifVariant: 'navy_tree',
  },
  kids_story_safari: {
    id: 'kids_story_safari',
    category: 'birthday',
    catalogCategory: 'celebration',
    name: 'Kids Story / Safari',
    tagline: 'Ceria Ulang Tahun Anak',
    description:
      'Hijau hutan ceria, oranye matahari hangat, dan latar krem buku cerita lengkap dengan daun tropis dan bintang ceria.',
    defaultColors: {
      primary: '#2F6B3F',
      background: '#FFFBF0',
      accent: '#E07A22',
    },
    gateBackground: '#244F2F',
    secondaryCrimsonOrWarm: '#D9A726',
    cardStyle: 'warm',
    defaultOrnament: 'kids_safari_story',
    defaultParticleType: 'confetti',
    defaultParticles: true,
    defaultTypography: 'playful_rounded',
    ornamentMotifVariant: 'gingerbread_bells',
  },
};

export const THEME_PRESET_LIST: ThemePresetDefinition[] = [
  // Cultural & Ethnic (11 including emerald_islamic_geometric)
  THEME_PRESETS.jawa_klasik_gebyok,
  THEME_PRESETS.sunda_asri_priangan,
  THEME_PRESETS.bali_dewata_prada,
  THEME_PRESETS.batak_ulos_gorga,
  THEME_PRESETS.minangkabau_songket,
  THEME_PRESETS.bugis_makassar_lontara,
  THEME_PRESETS.tionghoa_chinoiserie,
  THEME_PRESETS.india_royal_mehndi,
  THEME_PRESETS.moroccan_arabesque,
  THEME_PRESETS.japan_wabi_sabi_sakura,
  THEME_PRESETS.emerald_islamic_geometric,
  // Seasonal
  THEME_PRESETS.classic_crimson_pine,
  THEME_PRESETS.winter_snow_sage,
  THEME_PRESETS.warm_ivory_gingerbread,
  // Editorial & Luxury
  THEME_PRESETS.midnight_navy_gold,
  THEME_PRESETS.royal_nusantara_gold,
  THEME_PRESETS.modern_dark_champagne,
  THEME_PRESETS.editorial_vogue_monochrome,
  THEME_PRESETS.midnight_velvet_gold,
  // Modern & Minimalist
  THEME_PRESETS.sage_botanical,
  THEME_PRESETS.warm_ivory_olive,
  THEME_PRESETS.terracotta_boho,
  THEME_PRESETS.garden_conservatory,
  // Celebration
  THEME_PRESETS.festive_confetti_balloons,
  THEME_PRESETS.pastel_dream,
  THEME_PRESETS.retro_pop_disco,
  THEME_PRESETS.kids_story_safari,
];

export const ORNAMENT_OPTIONS: Array<{
  id: OrnamentStyle;
  label: string;
  description: string;
}> = [
  {
    id: 'pine_berry',
    label: 'Daun Pinus & Beri',
    description: 'Rangkaian ranting cemara hijau berlapis, daun holly, buah beri merah mengilap, dan pita Natal.',
  },
  {
    id: 'reindeer_pine',
    label: 'Rusa Natal & Pohon Cemara',
    description: 'Ilustrasi vektor rusa kutub bertanduk bercabang dengan siluet pohon cemara dan bintang kecil.',
  },
  {
    id: 'fairy_lights',
    label: 'Fairy Lights & Lonceng Emas',
    description: 'Untaian lampu gantung hangat berkilau lembut bersama lonceng Natal emas dan bola hias.',
  },
  {
    id: 'complete',
    label: 'Kombinasi Natal Lengkap',
    description: 'Paduan menyeluruh fairy lights, lonceng emas, ranting pinus beri merah, dan siluet rusa kutub.',
  },
  {
    id: 'botanical_eucalyptus',
    label: 'Botanical Eucalyptus & Bunga',
    description: 'Rangkaian daun eucalyptus sage & kelopak bunga putih lembut untuk pernikahan atau syukuran.',
  },
  {
    id: 'royal_gold_filigree',
    label: 'Royal Gold Filigree',
    description: 'Ukiran sudut emas klasik dan motif kelopak simetris untuk nuansa resepsi formal dan mewah.',
  },
  {
    id: 'festive_balloons',
    label: 'Balon & Pita Pesta',
    description: 'Ilustrasi balon warna-warni, pita perayaan, dan bintang ceria untuk acara ulang tahun.',
  },
  {
    id: 'islamic_geometric',
    label: 'Geometris Islami & Lentera',
    description: 'Ornamen pola bintang geometris Islami dan lentera emas hangat untuk khitanan, aqiqah, dan syukuran.',
  },
  {
    id: 'jawa_batik_gebyok',
    label: 'Gebyok Jawa & Batik Kawung',
    description: 'Ukiran kayu gebyok antik dengan motif batik kawung sogan dan emas keraton Jawa.',
  },
  {
    id: 'sunda_priangan',
    label: 'Priangan Sunda & Melati',
    description: 'Rangkaian daun hijau Priangan, ruas bambu asri, dan kembang melati gading khas Sunda.',
  },
  {
    id: 'bali_ukiran_poleng',
    label: 'Ukiran Bali, Poleng & Prada',
    description: 'Motif patra ukiran Bali dengan aksen kotak poleng suci dan bunga teratai prada emas.',
  },
  {
    id: 'batak_ulos_gorga',
    label: 'Ulos & Gorga Batak',
    description: 'Lengkungan spiral gorga merah-hitam-emas berpadu lis tenun ulos tradisional.',
  },
  {
    id: 'minang_rumah_gadang',
    label: 'Rumah Gadang & Songket Minang',
    description: 'Siluet atap gonjong melengkung dan segitiga pucuk rebung tenun songket Minangkabau.',
  },
  {
    id: 'bugis_lontara',
    label: 'Tenun Lontara Bugis-Makassar',
    description: 'Kisi belah ketupat sutra Baju Bodo dan roset emas khas tradisi Bugis-Makassar.',
  },
  {
    id: 'oriental_chinoiserie',
    label: 'Awan Xiangyun & Lentera Oriental',
    description: 'Bingkai sudut kisi oriental, motif awan keberuntungan Xiangyun, dan lentera merah emas.',
  },
  {
    id: 'indian_paisley_lotus',
    label: 'Royal Mehndi Paisley & Teratai',
    description: 'Ukiran paisley India, kelopak bunga teratai, dan ronce bunga marigold emas.',
  },
  {
    id: 'moroccan_arabesque',
    label: 'Kubah Maroko & Arabesque',
    description: 'Lengkung gerbang Arabesque, bintang geometris 8-sisi, dan lentera gantung Timur Tengah.',
  },
  {
    id: 'japan_sakura_washi',
    label: 'Ranting Sakura & Ombak Seigaiha',
    description: 'Bunga sakura blush mekar lembut dengan pola ombak Seigaiha halus ala kertas washi Jepang.',
  },
  {
    id: 'editorial_monochrome',
    label: 'Garis Editorial Monokrom',
    description: 'Garis bingkai arsitektural ganda yang tipis dan simetris untuk tampilan high-fashion.',
  },
  {
    id: 'boho_pampas_arch',
    label: 'Lengkung Terakota & Pampas Boho',
    description: 'Siluet lengkung modern terakota bersama helai rumput pampas dan sinar matahari hangat.',
  },
  {
    id: 'retro_disco_starburst',
    label: 'Bola Disko & Starburst Retro',
    description: 'Bola disko faset berkilau, bintang starburst retro, dan aksen neon pesta malam.',
  },
  {
    id: 'kids_safari_story',
    label: 'Daun Safari & Bintang Ceria',
    description: 'Daun tropis ceria, matahari hangat, dan bintang buku cerita untuk pesta anak.',
  },
  {
    id: 'none',
    label: 'Minimalis (Tanpa Ornamen)',
    description: 'Tampilan bersih tipografis tanpa ornamen dekorasi sudut atau pembatas tambahan.',
  },
];

export const PARTICLE_OPTIONS: Array<{
  id: ParticleType;
  label: string;
  description: string;
}> = [
  {
    id: 'snowflakes',
    label: 'Salju Putih (Snowflakes)',
    description: 'Kepingan salju kristal 6-sisi berwarna putih bersih hingga biru es lembut yang melayang alami.',
  },
  {
    id: 'holly_pine',
    label: 'Daun & Beri Natal',
    description: 'Kelopak daun pinus/holly hijau segar dan buah beri merah yang melayang perlahan.',
  },
  {
    id: 'golden_sparkles',
    label: 'Kilau Bintang Emas',
    description: 'Bintang 4-sisi & 5-sisi berwarna emas hangat yang jatuh dengan efek berkelip lembut.',
  },
  {
    id: 'rose_petals',
    label: 'Kelopak Bunga Lembut',
    description: 'Kelopak bunga putih gading & blush romantis yang melayang perlahan untuk suasana pernikahan.',
  },
  {
    id: 'sakura_petals',
    label: 'Kelopak Sakura Jepang',
    description: 'Kelopak bunga sakura merah muda pucat yang melayang lembut ala musim semi Jepang.',
  },
  {
    id: 'marigold_petals',
    label: 'Kelopak Marigold & Melati',
    description: 'Kelopak bunga marigold kuning keemasan dan melati krem hangat untuk nuansa budaya Nusantara & India.',
  },
  {
    id: 'lantern_sparkles',
    label: 'Cahaya Lampion & Bintang',
    description: 'Kilau lentera merah-emas hangat dan percikan bintang keberuntungan oriental.',
  },
  {
    id: 'confetti',
    label: 'Konfeti Warna-Warni',
    description: 'Potongan konfeti ceria aneka warna dan bintang pesta untuk perayaan ulang tahun atau gathering.',
  },
  {
    id: 'none',
    label: 'Matikan Partikel',
    description: 'Tanpa partikel jatuh untuk tampilan ekstra tenang dan ringan di semua perangkat.',
  },
];

export const ORNAMENT_INTENSITY_OPTIONS: Array<{
  id: OrnamentIntensity;
  label: string;
  description: string;
}> = [
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Ornamen sudut lembut dan rapi tanpa dekorasi tambahan di sisi luar desktop.',
  },
  {
    id: 'festive',
    label: 'Seimbang / Default',
    description: 'Proporsi ornamen seimbang di sudut, pembatas section, dan sisi luar layar lebar.',
  },
  {
    id: 'super_festive',
    label: 'Meriah',
    description: 'Skala maksimal di desktop, dekorasi sisi kiri-kanan penuh, dan kepadatan partikel lebih kaya.',
  },
  {
    id: 'hidden',
    label: 'Sembunyikan Ornamen',
    description: 'Menonaktifkan seluruh ornamen sudut, sisi, pembatas, dan partikel agar fokus penuh pada teks.',
  },
];

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  presetId: 'classic_crimson_pine',
  customColors: {
    primary: null,
    secondary: null,
    background: null,
    accent: null,
  },
  ornamentStyle: 'pine_berry',
  ornamentIntensity: 'festive',
  particleType: 'snowflakes',
  particlesEnabled: true,
  typographyPreset: 'classic_editorial',
  animationMode: 'full',
  ornamentHiddenSections: [],
};

export function isValidHexColor(hex: unknown): hex is string {
  return typeof hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(hex.trim());
}

function parseHexRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16) || 0,
    g: parseInt(clean.slice(2, 4), 16) || 0,
    b: parseInt(clean.slice(4, 6), 16) || 0,
  };
}

function toHex({ r, g, b }: { r: number; g: number; b: number }): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return toHex({
    r: a.r * (1 - w) + b.r * w,
    g: a.g * (1 - w) + b.g * w,
    b: a.b * (1 - w) + b.b * w,
  });
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = parseHexRgb(hex);
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function isDarkHex(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.34;
}

const VALID_ORNAMENT_STYLES: ReadonlyArray<OrnamentStyle> = [
  'pine_berry',
  'reindeer_pine',
  'fairy_lights',
  'complete',
  'botanical_eucalyptus',
  'royal_gold_filigree',
  'festive_balloons',
  'islamic_geometric',
  'jawa_batik_gebyok',
  'sunda_priangan',
  'bali_ukiran_poleng',
  'batak_ulos_gorga',
  'minang_rumah_gadang',
  'bugis_lontara',
  'oriental_chinoiserie',
  'indian_paisley_lotus',
  'moroccan_arabesque',
  'japan_sakura_washi',
  'editorial_monochrome',
  'boho_pampas_arch',
  'retro_disco_starburst',
  'kids_safari_story',
  'none',
];

const VALID_PARTICLE_TYPES: ReadonlyArray<ParticleType> = [
  'snowflakes',
  'holly_pine',
  'golden_sparkles',
  'rose_petals',
  'confetti',
  'sakura_petals',
  'marigold_petals',
  'lantern_sparkles',
  'none',
];

const VALID_ORNAMENT_INTENSITIES: ReadonlyArray<OrnamentIntensity> = [
  'hidden',
  'minimal',
  'festive',
  'super_festive',
];

const VALID_ORNAMENT_SECTIONS: ReadonlyArray<OrnamentSectionKey> = [
  'openingGate',
  'hero',
  'coupleProfile',
  'greeting',
  'loveStory',
  'eventDetails',
  'gallery',
  'rundown',
  'digitalGift',
  'rsvp',
  'footer',
];

const VALID_ANIMATION_MODES: ReadonlyArray<AnimationMode> = ['full', 'lite', 'off'];

export function normalizeThemeConfig(
  raw?: (Partial<Omit<ThemeConfig, 'ornamentStyle'>> & { ornamentStyle?: string }) | null
): ThemeConfig {
  const presetId: ThemePresetId =
    raw?.presetId && raw.presetId in THEME_PRESETS ? raw.presetId : 'classic_crimson_pine';
  const preset = THEME_PRESETS[presetId];

  let ornamentStyle: OrnamentStyle = preset.defaultOrnament;
  if (raw?.ornamentStyle) {
    if (raw.ornamentStyle === 'stars_lights') {
      ornamentStyle = 'fairy_lights';
    } else if (raw.ornamentStyle === 'snowflakes') {
      ornamentStyle = 'reindeer_pine';
    } else if (VALID_ORNAMENT_STYLES.includes(raw.ornamentStyle as OrnamentStyle)) {
      ornamentStyle = raw.ornamentStyle as OrnamentStyle;
    }
  }

  let particleType: ParticleType = preset.defaultParticleType;
  if (raw?.particleType && VALID_PARTICLE_TYPES.includes(raw.particleType)) {
    particleType = raw.particleType;
  } else if (raw?.particlesEnabled === false) {
    particleType = 'none';
  }

  const ornamentIntensity: OrnamentIntensity =
    raw?.ornamentIntensity && VALID_ORNAMENT_INTENSITIES.includes(raw.ornamentIntensity)
      ? raw.ornamentIntensity
      : 'festive';

  const typographyPreset: TypographyPresetId =
    raw?.typographyPreset && raw.typographyPreset in TYPOGRAPHY_PRESETS
      ? raw.typographyPreset
      : preset.defaultTypography;

  const animationMode: AnimationMode =
    raw?.animationMode && VALID_ANIMATION_MODES.includes(raw.animationMode)
      ? raw.animationMode
      : 'full';

  const ornamentHiddenSections: OrnamentSectionKey[] = Array.isArray(raw?.ornamentHiddenSections)
    ? Array.from(
        new Set(
          raw.ornamentHiddenSections.filter((s): s is OrnamentSectionKey =>
            VALID_ORNAMENT_SECTIONS.includes(s as OrnamentSectionKey)
          )
        )
      )
    : [];

  const particlesEnabled =
    particleType !== 'none' && ornamentIntensity !== 'hidden' && animationMode !== 'off';

  return {
    presetId,
    customColors: {
      primary: isValidHexColor(raw?.customColors?.primary) ? raw!.customColors!.primary!.trim() : null,
      secondary: isValidHexColor(raw?.customColors?.secondary)
        ? raw!.customColors!.secondary!.trim()
        : null,
      background: isValidHexColor(raw?.customColors?.background)
        ? raw!.customColors!.background!.trim()
        : null,
      accent: isValidHexColor(raw?.customColors?.accent) ? raw!.customColors!.accent!.trim() : null,
    },
    ornamentStyle,
    ornamentIntensity,
    particleType,
    particlesEnabled,
    typographyPreset,
    animationMode,
    ornamentHiddenSections,
  };
}

export function shouldShowSectionOrnaments(
  globalOrnamentsVisible: boolean,
  theme: ThemeConfig,
  section: OrnamentSectionKey
): boolean {
  if (!globalOrnamentsVisible) return false;
  if (theme.ornamentIntensity === 'hidden' || theme.ornamentStyle === 'none') return false;
  if (Array.isArray(theme.ornamentHiddenSections) && theme.ornamentHiddenSections.includes(section)) {
    return false;
  }
  return true;
}

export interface ResolvedThemeTokens {
  preset: ThemePresetDefinition;
  config: ThemeConfig;
  isDarkBackground: boolean;
  primary: string;
  secondary: string;
  onPrimary: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  onAccent: string;
  gateBackground: string;
  gateSurface: string;
  gateText: string;
  gateMuted: string;
  headingColor: string;
  badgeDanger: string;
  headingFont: string;
  bodyFont: string;
  animationMode: AnimationMode;
  cssVars: CSSProperties;
}

export function resolveThemeTokens(raw?: Partial<ThemeConfig> | null): ResolvedThemeTokens {
  const config = normalizeThemeConfig(raw);
  const preset = THEME_PRESETS[config.presetId];
  const typography =
    TYPOGRAPHY_PRESETS[config.typographyPreset || preset.defaultTypography] ||
    TYPOGRAPHY_PRESETS.classic_editorial;

  const primary = config.customColors.primary || preset.defaultColors.primary;
  const secondary = config.customColors.secondary || preset.secondaryCrimsonOrWarm;
  const background = config.customColors.background || preset.defaultColors.background;
  const accent = config.customColors.accent || preset.defaultColors.accent;

  const isDarkBackground = isDarkHex(background);
  const isDarkPrimary = isDarkHex(primary);
  const isDarkAccent = isDarkHex(accent);

  const text = isDarkBackground ? '#F5F2EA' : '#1D2420';
  const textMuted = isDarkBackground ? '#B7C2D1' : '#56625B';

  const surface = isDarkBackground
    ? preset.cardStyle === 'glass'
      ? 'rgba(255, 255, 255, 0.06)'
      : mixHex(background, '#FFFFFF', 0.07)
    : '#FFFFFF';

  const surfaceAlt = isDarkBackground
    ? mixHex(background, '#FFFFFF', 0.04)
    : mixHex(background, '#D9CEB8', 0.28);

  const border = isDarkBackground
    ? 'rgba(229, 202, 141, 0.24)'
    : mixHex(background, '#9E937B', 0.28);

  const onPrimary = isDarkPrimary ? '#FAF7F2' : '#131F1A';
  const onAccent = isDarkAccent ? '#FAF7F2' : '#16201B';

  // Gate uses preset gateBackground unless user customized background/primary explicitly
  const gateBackground = config.customColors.background
    ? isDarkBackground
      ? background
      : isDarkPrimary
        ? primary
        : preset.gateBackground
    : preset.gateBackground;

  const gateDark = isDarkHex(gateBackground);
  const gateText = gateDark ? '#FAF7F2' : '#1D2420';
  const gateMuted = gateDark ? 'rgba(250, 247, 242, 0.78)' : '#56625B';
  const gateSurface = gateDark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(255, 255, 255, 0.72)';

  const headingColor = isDarkBackground
    ? isDarkPrimary
      ? '#F5F2EA'
      : primary
    : isDarkPrimary
      ? primary
      : '#1D2420';

  const badgeDanger = isDarkBackground ? '#F29494' : '#9B2C2C';
  const animationMode = config.animationMode || 'full';

  const cssVars = {
    '--t-primary': primary,
    '--t-on-primary': onPrimary,
    '--t-bg': background,
    '--t-surface': surface,
    '--t-surface-alt': surfaceAlt,
    '--t-text': text,
    '--t-muted': textMuted,
    '--t-border': border,
    '--t-accent': accent,
    '--t-on-accent': onAccent,
    '--t-gate-bg': gateBackground,
    '--t-gate-surface': gateSurface,
    '--t-gate-text': gateText,
    '--t-gate-muted': gateMuted,
    '--t-heading': headingColor,
    '--t-danger': badgeDanger,
    '--t-secondary': secondary,
    '--t-font-heading': typography.headingFamily,
    '--t-font-body': typography.bodyFamily,
  } as CSSProperties;

  return {
    preset,
    config,
    isDarkBackground,
    primary,
    secondary,
    onPrimary,
    background,
    surface,
    surfaceAlt,
    text,
    textMuted,
    border,
    accent,
    onAccent,
    gateBackground,
    gateSurface,
    gateText,
    gateMuted,
    headingColor,
    badgeDanger,
    headingFont: typography.headingFamily,
    bodyFont: typography.bodyFamily,
    animationMode,
    cssVars,
  };
}
