import type {
  CelebrantProfile,
  DigitalGiftConfig,
  DresscodeSwatch,
  EventCategory,
  EventConfig,
  LoveStoryItem,
  RundownItem,
  SectionVisibility,
  ThemePresetId,
  WeddingProfile,
} from '../types/event.js';
import {
  DEFAULT_GALLERY_CONFIG,
  DEFAULT_MUSIC_TRACK_ID,
  DEFAULT_SECTION_VISIBILITY,
  normalizeEventConfig,
} from '../utils/eventConfig.js';
import { THEME_PRESETS, normalizeThemeConfig } from '../utils/theme.js';

export type CopywritingTone =
  | 'jawa'
  | 'sunda'
  | 'bali'
  | 'batak'
  | 'minang'
  | 'bugis'
  | 'tionghoa'
  | 'india'
  | 'islami_arabesque'
  | 'jepang'
  | 'modern_editorial'
  | 'ceria_kids'
  | 'seasonal_christmas';

export interface CopywritingPreset {
  tone: CopywritingTone;
  toneLabel: string;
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
  closingText: string;
  ceremonyTitle: string;
  receptionTitle: string;
  dresscodeTitle: string;
  dresscodeDescription: string;
  dresscodeSwatches: DresscodeSwatch[];
  importantNotes: string[];
  rundown: RundownItem[];
  whatsappTemplate: string;
  weddingProfilePatch?: Partial<WeddingProfile>;
  celebrantProfilePatch?: Partial<CelebrantProfile>;
  loveStory?: LoveStoryItem[];
  digitalGift?: DigitalGiftConfig;
  visibilityPatch: Partial<SectionVisibility>;
}

const TONE_MAP: Record<ThemePresetId, CopywritingTone> = {
  jawa_klasik_gebyok: 'jawa',
  sunda_asri_priangan: 'sunda',
  bali_dewata_prada: 'bali',
  batak_ulos_gorga: 'batak',
  minangkabau_songket: 'minang',
  bugis_makassar_lontara: 'bugis',
  tionghoa_chinoiserie: 'tionghoa',
  india_royal_mehndi: 'india',
  moroccan_arabesque: 'islami_arabesque',
  emerald_islamic_geometric: 'islami_arabesque',
  japan_wabi_sabi_sakura: 'jepang',
  classic_crimson_pine: 'seasonal_christmas',
  winter_snow_sage: 'seasonal_christmas',
  warm_ivory_gingerbread: 'seasonal_christmas',
  festive_confetti_balloons: 'ceria_kids',
  pastel_dream: 'ceria_kids',
  retro_pop_disco: 'ceria_kids',
  kids_story_safari: 'ceria_kids',
  midnight_navy_gold: 'modern_editorial',
  sage_botanical: 'modern_editorial',
  royal_nusantara_gold: 'jawa',
  modern_dark_champagne: 'modern_editorial',
  warm_ivory_olive: 'islami_arabesque',
  editorial_vogue_monochrome: 'modern_editorial',
  terracotta_boho: 'modern_editorial',
  midnight_velvet_gold: 'modern_editorial',
  garden_conservatory: 'modern_editorial',
};

export function resolveCopywritingTone(presetId: ThemePresetId): CopywritingTone {
  return TONE_MAP[presetId] || 'modern_editorial';
}

interface CulturalFlavor {
  label: string;
  openingGreeting: string;
  closingBlessing: string;
  weddingCeremonyTitle: string;
  weddingReceptionTitle: string;
  weddingQuote: string;
  weddingQuoteSource: string;
  weddingDresscodeTitle: string;
  weddingDresscodeDesc: string;
  generalGreeting: string;
  khitananGreeting: string;
}

const CULTURAL_FLAVORS: Record<CopywritingTone, CulturalFlavor> = {
  jawa: {
    label: 'Jawa Klasik',
    openingGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh · Rahayu,',
    closingBlessing: 'Matur nuwun sanget atas kehadiran dan doa restu Bapak/Ibu/Saudara/i.',
    weddingCeremonyTitle: 'Akad Nikah & Panggih',
    weddingReceptionTitle: 'Resepsi / Pahargyan',
    weddingQuote: 'Mugi-mugi tansah pinaringan berkah, tentrem, lan dados kaluwarga ingkang sakinah, mawaddah, warahmah.',
    weddingQuoteSource: 'Doa Restu Pernikahan Adat Jawa',
    weddingDresscodeTitle: 'Batik Sogan / Kebaya Klasik',
    weddingDresscodeDesc: 'Kenakan batik sogan, kebaya elegan, atau busana formal bernuansa cokelat tanah, krem gading, dan emas antique.',
    generalGreeting: 'Sugeng rawuh dan salam hangat bagi seluruh tamu terhormat,',
    khitananGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh · Sugeng rawuh,',
  },
  sunda: {
    label: 'Sunda Priangan',
    openingGreeting: 'Sampurasun · Assalamu’alaikum Warahmatullahi Wabarakatuh,',
    closingBlessing: 'Hatur nuhun pisan kana kasumpingan sareng pangdu’a ti sadayana.',
    weddingCeremonyTitle: 'Akad Nikah & Sungkeman',
    weddingReceptionTitle: 'Walimatul Ursy / Resepsi',
    weddingQuote: 'Mugia rumah tangga anu dipibanda salawasna runtut raut sauyunan, pinuh ku kanyaah sareng kaberkahan.',
    weddingQuoteSource: 'Doa Adat Sunda Priangan',
    weddingDresscodeTitle: 'Kebaya Priangan & Batik Lembut',
    weddingDresscodeDesc: 'Disarankan busana kebaya atau batik bernuansa hijau daun, gading hangat, dan aksen emas lembut.',
    generalGreeting: 'Sampurasun, salam hangat dari tatar Priangan,',
    khitananGreeting: 'Sampurasun · Assalamu’alaikum Warahmatullahi Wabarakatuh,',
  },
  bali: {
    label: 'Bali Dewata',
    openingGreeting: 'Om Swastyastu,',
    closingBlessing: 'Om Shanti, Shanti, Shanti Om. Matur suksma atas doa restu dan kehadirannya.',
    weddingCeremonyTitle: 'Upacara Pawiwahan (Mekala-kalaan)',
    weddingReceptionTitle: 'Resepsi Pernikahan',
    weddingQuote: 'Ihaiva stam ma vi yaustam, visvam ayur vyasnutam — Semoga selalu bersatu dalam cinta, kebahagiaan, dan keharmonisan abadi.',
    weddingQuoteSource: 'Rg Veda X.85.42',
    weddingDresscodeTitle: 'Payas Madya / Batik Prada Bali',
    weddingDresscodeDesc: 'Kenakan busana adat Bali madya atau formal bernuansa terakota, krem suci, dan aksen prada emas.',
    generalGreeting: 'Om Swastyastu, salam damai sejahtera,',
    khitananGreeting: 'Om Swastyastu · Salam Syukur Keluarga,',
  },
  batak: {
    label: 'Batak Ulos & Gorga',
    openingGreeting: 'Horas! Salam Kasih & Sejahtera,',
    closingBlessing: 'Mauliate godang atas kehadiran, doa, dan berkat bagi keluarga kami. Horas!',
    weddingCeremonyTitle: 'Pemberkatan Nikah (Pamasu-masuon)',
    weddingReceptionTitle: 'Pesta Unjuk & Resepsi Adat',
    weddingQuote: 'Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.',
    weddingQuoteSource: 'Matius 19:6',
    weddingDresscodeTitle: 'Formal Adat & Sentuhan Ulos',
    weddingDresscodeDesc: 'Kenakan busana formal, kebaya, atau jas dengan sentuhan selendang ulos bernuansa merah marun, arang, dan emas.',
    generalGreeting: 'Horas! Salam kebersamaan untuk seluruh keluarga dan sahabat,',
    khitananGreeting: 'Horas! Dengan penuh rasa syukur kami mengundang,',
  },
  minang: {
    label: 'Minangkabau Songket',
    openingGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh,',
    closingBlessing: 'Tarimo kasih banyak atas kehadiran jo doa restu Dunsanak kasadonyo.',
    weddingCeremonyTitle: 'Akad Nikah',
    weddingReceptionTitle: 'Baralek Gadang / Resepsi',
    weddingQuote: 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan pasangan hidup agar kamu merasa tenteram dan penuh kasih sayang.',
    weddingQuoteSource: 'QS. Ar-Rum: 21',
    weddingDresscodeTitle: 'Baju Kurung & Songket Minang',
    weddingDresscodeDesc: 'Busana formal bernuansa merah marun, emas songket, atau gading hangat.',
    generalGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh · Salam hangat Ranah Minang,',
    khitananGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh,',
  },
  bugis: {
    label: 'Bugis-Makassar Lontara',
    openingGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh · Tabe’,',
    closingBlessing: 'Kurru sumange, terima kasih banyak atas kehadiran dan doa restu Bapak/Ibu/Saudara/i.',
    weddingCeremonyTitle: 'Mappacci & Akad Nikah',
    weddingReceptionTitle: 'Resepsi Pernikahan',
    weddingQuote: 'Sipakatau, sipakalebbi, sipakainge — Saling memanusiakan, memuliakan, dan mengingatkan dalam ikatan suci pernikahan.',
    weddingQuoteSource: 'Falsafah Lontara Bugis-Makassar',
    weddingDresscodeTitle: 'Baju Bodo / Jas Tutup & Sutra',
    weddingDresscodeDesc: 'Kenakan busana formal atau sentuhan sutra bernuansa ungu magenta, krem gading, dan emas klasik.',
    generalGreeting: 'Tabe’ · Salam hormat bagi seluruh tamu undangan,',
    khitananGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh · Tabe’,',
  },
  tionghoa: {
    label: 'Tionghoa Oriental',
    openingGreeting: 'Salam Bahagia & Sejahtera,',
    closingBlessing: 'Xièxie atas kehadiran dan doa restu hangat bagi lembaran baru kami.',
    weddingCeremonyTitle: 'Upacara Tea Pai & Pemberkatan',
    weddingReceptionTitle: 'Jamuan Resepsi (Banquet)',
    weddingQuote: 'Dua hati menyatu dalam harmoni bagai benang merah takdir, membawa sukacita, kemakmuran, dan cinta sepanjang masa.',
    weddingQuoteSource: 'Pepatah Kebahagiaan Oriental',
    weddingDresscodeTitle: 'Cheongsam / Oriental Formal',
    weddingDresscodeDesc: 'Kenakan busana formal atau sentuhan cheongsam bernuansa merah vermilion, hijau giok, krem sutra, atau emas.',
    generalGreeting: 'Salam sejahtera dan sukacita bagi seluruh keluarga serta mitra,',
    khitananGreeting: 'Salam hangat penuh rasa syukur,',
  },
  india: {
    label: 'India Royal Mehndi',
    openingGreeting: 'Namaste & Salam Hangat,',
    closingBlessing: 'Dhanyavaad — Terima kasih atas kehadiran dan berkah yang Anda bawa di hari bahagia kami.',
    weddingCeremonyTitle: 'Mehndi, Sangeet & Upacara Sakral',
    weddingReceptionTitle: 'Grand Royal Reception',
    weddingQuote: 'Tujuh langkah bersama mengikat dua jiwa dalam persahabatan, kesetiaan, dan kebahagiaan selamanya.',
    weddingQuoteSource: 'Saptapadi Blessing',
    weddingDresscodeTitle: 'Royal Ethnic / Festive Formal',
    weddingDresscodeDesc: 'Kenakan busana meriah bernuansa crimson, kuning marigold, hijau zamrud, dan aksen emas.',
    generalGreeting: 'Namaste! Selamat datang dalam perayaan penuh warna,',
    khitananGreeting: 'Namaste & salam penuh berkah untuk seluruh keluarga,',
  },
  islami_arabesque: {
    label: 'Timur Tengah / Islami',
    openingGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh,',
    closingBlessing: 'Jazakumullahu khairan katsiran atas doa restu dan kehadiran Bapak/Ibu/Saudara/i.',
    weddingCeremonyTitle: 'Akad Nikah',
    weddingReceptionTitle: 'Walimatul Ursy / Resepsi',
    weddingQuote: 'Barakallahu laka wa baraka ‘alaika wa jama’a bainakuma fi khair — Semoga Allah memberkahi dan menghimpun kalian berdua dalam kebaikan.',
    weddingQuoteSource: 'HR. Abu Dawud & Tirmidzi',
    weddingDresscodeTitle: 'Busana Muslim / Formal Elegan',
    weddingDresscodeDesc: 'Disarankan busana sopan bernuansa hijau zamrud, navy malam, putih bersih, atau aksen emas.',
    generalGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh,',
    khitananGreeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh,',
  },
  jepang: {
    label: 'Jepang Wabi-Sabi',
    openingGreeting: 'Salam Damai & Harmoni,',
    closingBlessing: 'Arigatou gozaimasu — Terima kasih atas kehadiran dan ketulusan doa Anda.',
    weddingCeremonyTitle: 'Upacara Janji Suci',
    weddingReceptionTitle: 'Intimate Reception',
    weddingQuote: 'Ichi-go ichi-e — Setiap pertemuan adalah momen berharga yang hanya terjadi sekali seumur hidup; mari rayakan dengan sepenuh hati.',
    weddingQuoteSource: 'Filosofi Wabi-Sabi Jepang',
    weddingDresscodeTitle: 'Minimalist Earth & Sakura Tone',
    weddingDresscodeDesc: 'Kenakan busana bersih dan nyaman bernuansa hijau matcha, krem washi, blush lembut, atau hitam sumi.',
    generalGreeting: 'Salam damai dan hangat untuk seluruh tamu undangan,',
    khitananGreeting: 'Salam penuh rasa syukur dan keharmonisan,',
  },
  modern_editorial: {
    label: 'Modern & Editorial',
    openingGreeting: 'Kepada Yth. Bapak/Ibu/Saudara/i,',
    closingBlessing: 'Terima kasih atas waktu, doa restu, dan kebersamaan Anda bersama kami.',
    weddingCeremonyTitle: 'Akad Nikah / Pemberkatan',
    weddingReceptionTitle: 'Resepsi Pernikahan',
    weddingQuote: 'Cinta sejati bukan hanya tentang menemukan pasangan yang tepat, melainkan melangkah bersama membangun rumah yang penuh makna.',
    weddingQuoteSource: 'Janji Kebersamaan',
    weddingDresscodeTitle: 'Modern Formal / Earth Elegance',
    weddingDresscodeDesc: 'Kenakan busana formal atau semi-formal rapi yang selaras dengan palet warna undangan.',
    generalGreeting: 'Salam hangat untuk seluruh tamu dan rekan terhormat,',
    khitananGreeting: 'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i,',
  },
  ceria_kids: {
    label: 'Ceria & Perayaan',
    openingGreeting: 'Halo Sahabat & Keluarga Tersayang!',
    closingBlessing: 'Terima kasih sudah datang meramaikan hari spesial ini. Sampai jumpa di pesta!',
    weddingCeremonyTitle: 'Pemberkatan & Janji Suci',
    weddingReceptionTitle: 'Afterparty & Celebration',
    weddingQuote: 'Kebahagiaan bertambah indah ketika dirayakan bersama orang-orang tersayang penuh tawa dan kehangatan.',
    weddingQuoteSource: 'Celebration Note',
    weddingDresscodeTitle: 'Colorful Party Attire',
    weddingDresscodeDesc: 'Kenakan pakaian ceria, nyaman, dan penuh warna sesuai suasana pesta.',
    generalGreeting: 'Hai semuanya! Mari bergabung dalam momen penuh keceriaan,',
    khitananGreeting: 'Halo keluarga dan sahabat tersayang,',
  },
  seasonal_christmas: {
    label: 'Natal & Musiman',
    openingGreeting: 'Shalom & Salam Damai Sejahtera,',
    closingBlessing: 'Tuhan memberkati dan sampai bertemu dalam sukacita kebersamaan.',
    weddingCeremonyTitle: 'Pemberkatan Kudus',
    weddingReceptionTitle: 'Resepsi & Jamuan Kasih',
    weddingQuote: 'Kasih itu sabar, kasih itu murah hati, dan terang kebersamaan adalah hadiah terindah bagi sesama.',
    weddingQuoteSource: 'Refleksi Kasih & Syukur',
    weddingDresscodeTitle: 'Festive Smart Casual',
    weddingDresscodeDesc: 'Kenakan busana rapi bernuansa hijau pinus, putih gading, merah marun, atau emas hangat.',
    generalGreeting: 'Shalom & salam hangat untuk seluruh keluarga besar,',
    khitananGreeting: 'Salam damai sejahtera dan penuh rasa syukur,',
  },
};

function buildSwatchesFromPreset(presetId: ThemePresetId): DresscodeSwatch[] {
  const preset = THEME_PRESETS[presetId];
  return [
    { name: 'Warna Utama', hex: preset.defaultColors.primary },
    { name: 'Warna Aksen', hex: preset.defaultColors.accent },
    { name: 'Warna Sekunder', hex: preset.secondaryCrimsonOrWarm },
    { name: 'Latar Hangat', hex: preset.defaultColors.background },
  ];
}

export function generateCopywritingPreset(
  category: EventCategory,
  presetId: ThemePresetId
): CopywritingPreset {
  const tone = resolveCopywritingTone(presetId);
  const flavor = CULTURAL_FLAVORS[tone];
  const swatches = buildSwatchesFromPreset(presetId);

  if (category === 'wedding') {
    return {
      tone,
      toneLabel: flavor.label,
      companyName: 'Keluarga Besar Kedua Mempelai',
      committeeName: 'The Wedding Of',
      eventTitle: 'Nadia & Aditya',
      eventSubtitle: `Undangan Pernikahan Bernuansa ${flavor.label} — Merangkai Janji Suci Menuju Lembaran Baru`,
      christmasTheme: `Two Hearts, One Sacred Journey (${flavor.label})`,
      themeQuote: flavor.weddingQuote,
      quoteSource: flavor.weddingQuoteSource,
      greetingHeading: flavor.openingGreeting,
      greetingBody:
        'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud menyelenggarakan upacara pernikahan putra-putri kami. Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.',
      greetingSigner: 'Nadia & Aditya',
      greetingRole: 'Beserta Kedua Keluarga Besar',
      closingText: flavor.closingBlessing,
      ceremonyTitle: flavor.weddingCeremonyTitle,
      receptionTitle: flavor.weddingReceptionTitle,
      dresscodeTitle: flavor.weddingDresscodeTitle,
      dresscodeDescription: flavor.weddingDresscodeDesc,
      dresscodeSwatches: swatches,
      importantNotes: [
        'Mohon konfirmasi kehadiran melalui form RSVP agar kami dapat menyiapkan tempat duduk dan jamuan dengan nyaman.',
        'Acara diselenggarakan tepat waktu sesuai jadwal sesi di atas.',
        'Doa restu Bapak/Ibu/Saudara/i merupakan karunia yang sangat berarti bagi kami.',
      ],
      rundown: [
        {
          id: 'wd-1',
          time: '08:30 – 09:00',
          title: 'Penyambutan Keluarga & Tamu Undangan',
          description: 'Registrasi tamu dan persiapan prosesi inti.',
          pic: 'Wedding Organizer',
        },
        {
          id: 'wd-2',
          time: '09:00 – 10:30',
          title: flavor.weddingCeremonyTitle,
          description: 'Prosesi sakral pengucapan janji suci dan doa restu kedua keluarga.',
          pic: 'Penghulu / Pemuka Agama & Keluarga',
        },
        {
          id: 'wd-3',
          time: '11:30 – 14:30',
          title: flavor.weddingReceptionTitle,
          description: 'Ramah tamah, jamuan makan, musik pengiring, dan sesi foto bersama tamu undangan.',
          pic: 'MC & Tim Resepsi',
        },
      ],
      whatsappTemplate: `${flavor.openingGreeting}\n\nYth. Bapak/Ibu/Saudara/i *{nama}*{grup},\n\nDengan penuh kebahagiaan, kami mengundang Anda untuk menghadiri acara pernikahan:\n*{judul}*\n\nHari/Tanggal: {tanggal}\nWaktu: {waktu}\nLokasi: {lokasi}\n\nBuka undangan digital & konfirmasi kehadiran di sini:\n{link}\n\n${flavor.closingBlessing}`,
      weddingProfilePatch: {
        ceremonyTitle: flavor.weddingCeremonyTitle,
        receptionTitle: flavor.weddingReceptionTitle,
      },
      loveStory: [
        {
          id: 'ls-1',
          dateLabel: '2021',
          title: 'Pertemuan Pertama',
          description: 'Awal perkenalan hangat yang perlahan menumbuhkan rasa saling menghargai.',
        },
        {
          id: 'ls-2',
          dateLabel: '2024',
          title: 'Langkah Serius & Lamaran',
          description: 'Kedua keluarga bertemu untuk merestui niat baik menuju jenjang pernikahan.',
        },
        {
          id: 'ls-3',
          dateLabel: '2026',
          title: 'Menuju Hari Bahagia',
          description: 'Dengan penuh syukur, kami siap mengikat janji suci bersama doa orang-orang tersayang.',
        },
      ],
      digitalGift: {
        introText:
          'Doa restu dan kehadiran Anda adalah hadiah terindah bagi kami. Namun apabila berkehendak mengirimkan tanda kasih, dapat melalui rekening atau alamat berikut:',
        accounts: [
          {
            id: 'dg-1',
            bankOrWallet: 'Bank BCA',
            accountNumber: '1234567890',
            accountHolder: 'a.n. Nadia Kusuma',
          },
          {
            id: 'dg-2',
            bankOrWallet: 'Bank Mandiri',
            accountNumber: '9876543210',
            accountHolder: 'a.n. Aditya Pratama',
          },
        ],
        physicalGiftRecipient: 'Nadia & Aditya',
        physicalGiftAddress: 'Jl. Melati Indah No. 18, Jakarta Selatan',
      },
      visibilityPatch: {
        coupleProfile: true,
        loveStory: true,
        digitalGift: true,
        gallery: true,
        rundown: true,
        dresscode: true,
        importantNotes: true,
        rsvpForm: true,
        wishesList: true,
      },
    };
  }

  if (category === 'birthday') {
    return {
      tone,
      toneLabel: flavor.label,
      companyName: 'Keluarga & Sahabat',
      committeeName: 'Birthday Celebration',
      eventTitle: 'Perayaan Ulang Tahun Ke-17 Rania',
      eventSubtitle: `A Joyful Celebration (${flavor.label}) — Merayakan Usia Baru Penuh Harapan & Tawa`,
      christmasTheme: `Celebrate, Shine & Make Memories (${flavor.label})`,
      themeQuote: 'Setiap tahun yang bertambah adalah anugerah untuk terus bersyukur, berkarya, dan berbagi kebahagiaan bersama orang tersayang.',
      quoteSource: 'Ucapan Syukur Ulang Tahun',
      greetingHeading: flavor.openingGreeting,
      greetingBody:
        'Dengan penuh suka cita, kami mengundang sahabat, kerabat, dan keluarga tersayang untuk hadir merayakan hari ulang tahun spesial ini. Mari nikmati jamuan hangat, games seru, musik, dan momen potong kue bersama!',
      greetingSigner: 'Rania & Keluarga',
      greetingRole: 'Tuan Rumah Acara',
      closingText: flavor.closingBlessing,
      ceremonyTitle: 'Tiup Lilin & Potong Kue',
      receptionTitle: 'Makan Malam & Games Seru',
      dresscodeTitle: tone === 'ceria_kids' ? 'Colorful Party Attire' : flavor.weddingDresscodeTitle,
      dresscodeDescription:
        tone === 'ceria_kids'
          ? 'Kenakan outfit ceria dan nyaman sesuai tema pesta agar foto bersama makin meriah!'
          : flavor.weddingDresscodeDesc,
      dresscodeSwatches: swatches,
      importantNotes: [
        'Harap konfirmasi kehadiran melalui form RSVP agar persiapan konsumsi dan goodie bag sesuai jumlah tamu.',
        'Datang 15 menit lebih awal untuk sesi foto di photobooth area utama.',
        'Kehadiran dan doa terbaik dari teman-teman adalah kado paling berharga.',
      ],
      rundown: [
        {
          id: 'bd-1',
          time: '16:00 – 16:30',
          title: 'Registrasi Tamu & Photobooth',
          description: 'Sambutan hangat, welcome drink, dan sesi foto bersama sahabat.',
          pic: 'MC & Host',
        },
        {
          id: 'bd-2',
          time: '16:30 – 17:30',
          title: 'Doa Syukur, Tiup Lilin & Potong Kue',
          description: 'Ucapan doa dari keluarga dan sahabat, dilanjutkan potong kue ulang tahun.',
          pic: 'Keluarga',
        },
        {
          id: 'bd-3',
          time: '17:30 – 19:00',
          title: 'Games Interaktif, Makan Bersama & Ramah Tamah',
          description: 'Permainan seru berhadiah, hiburan musik, dan makan malam bersama.',
          pic: 'Tim Acara',
        },
      ],
      whatsappTemplate: `${flavor.openingGreeting}\n\nHai *{nama}*{grup}!\n\nYuk datang dan rayakan hari spesial dalam acara:\n*{judul}*\n\nHari/Tanggal: {tanggal}\nWaktu: {waktu}\nLokasi: {lokasi}\n\nCek detail acara & konfirmasi kehadiran di sini:\n{link}\n\n${flavor.closingBlessing}`,
      celebrantProfilePatch: {
        primaryName: 'Rania Putri Maharani',
        subtitleOrAge: 'Merayakan Usia Ke-17',
        parentsInfo: 'Putri dari Bpk. Hendra & Ibu Dewi',
        highlightNote: 'Ada photobooth, games seru, dan kejutan menarik untuk tamu yang hadir!',
      },
      loveStory: [
        {
          id: 'bs-1',
          dateLabel: 'Kenangan',
          title: 'Langkah Tumbuh Penuh Ceria',
          description: 'Terima kasih kepada keluarga dan sahabat yang selalu menemani di setiap fase perjalanan.',
        },
      ],
      digitalGift: {
        introText: 'Kehadiran dan doa terbaikmu sudah lebih dari cukup. Jika ingin mengirimkan kado secara online:',
        accounts: [
          {
            id: 'bg-1',
            bankOrWallet: 'GoPay / OVO / BCA',
            accountNumber: '081234567890',
            accountHolder: 'a.n. Keluarga Rania',
          },
        ],
        physicalGiftRecipient: 'Rania Putri',
        physicalGiftAddress: 'Jl. Kemang Raya No. 25, Jakarta Selatan',
      },
      visibilityPatch: {
        coupleProfile: true,
        loveStory: false,
        digitalGift: true,
        gallery: true,
        rundown: true,
        dresscode: true,
        importantNotes: true,
        rsvpForm: true,
        wishesList: true,
      },
    };
  }

  if (category === 'khitanan_syukuran') {
    return {
      tone,
      toneLabel: flavor.label,
      companyName: 'Keluarga Bpk. Ahmad Fauzi & Ibu Siti Aminah',
      committeeName: 'Walimatul Khitan & Syukuran',
      eventTitle: 'Tasyakuran Khitanan Ananda Rayyan',
      eventSubtitle: `Memohon Doa Restu agar Menjadi Anak yang Sholeh, Berbakti, dan Membawa Keberkahan`,
      christmasTheme: `Doa Syukur & Keberkahan Keluarga (${flavor.label})`,
      themeQuote: 'Ya Allah, karuniakanlah kepada anak kami ilmu yang bermanfaat, akhlak mulia, kesehatan, serta jadikanlah ia penyejuk hati bagi kedua orang tuanya.',
      quoteSource: 'Doa Orang Tua untuk Ananda',
      greetingHeading: flavor.khitananGreeting,
      greetingBody:
        'Dengan memanjatkan puji syukur ke hadirat Tuhan Yang Maha Esa, kami bermaksud menyelenggarakan tasyakuran khitanan putra kami tercinta. Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
      greetingSigner: 'Bpk. Ahmad Fauzi & Ibu Siti Aminah',
      greetingRole: 'Kedua Orang Tua',
      closingText: flavor.closingBlessing,
      ceremonyTitle: 'Pengajian & Doa Bersama',
      receptionTitle: 'Ramah Tamah & Jamuan Syukuran',
      dresscodeTitle: 'Busana Muslim / Sopan & Rapi',
      dresscodeDescription: flavor.weddingDresscodeDesc,
      dresscodeSwatches: swatches,
      importantNotes: [
        'Mohon kesediaan Bapak/Ibu mengisi konfirmasi kehadiran untuk memudahkan persiapan hidangan.',
        'Doa tulus dari Bapak/Ibu/Saudara/i merupakan hadiah terindah bagi Ananda.',
      ],
      rundown: [
        {
          id: 'kh-1',
          time: '09:30 – 10:00',
          title: 'Penyambutan Tamu & Pembukaan',
          description: 'Sambutan keluarga tuan rumah dan pembacaan susunan acara.',
          pic: 'Keluarga',
        },
        {
          id: 'kh-2',
          time: '10:00 – 11:00',
          title: 'Pembacaan Doa Syukur & Tausiyah Singkat',
          description: 'Doa bersama memohon keberkahan dan kesehatan bagi Ananda.',
          pic: 'Ustadz / Tokoh Masyarakat',
        },
        {
          id: 'kh-3',
          time: '11:00 – 13:30',
          title: 'Ramah Tamah & Jamuan Makan Siang',
          description: 'Silaturahmi dan santap siang bersama keluarga besar serta para tamu.',
          pic: 'Keluarga & Panitia',
        },
      ],
      whatsappTemplate: `${flavor.khitananGreeting}\n\nYth. Bapak/Ibu/Saudara/i *{nama}*{grup},\n\nDengan penuh rasa syukur, kami mengundang Anda untuk menghadiri:\n*{judul}*\n\nHari/Tanggal: {tanggal}\nWaktu: {waktu}\nLokasi: {lokasi}\n\nBuka undangan digital & kirimkan doa di sini:\n{link}\n\n${flavor.closingBlessing}`,
      celebrantProfilePatch: {
        primaryName: 'Muhammad Rayyan Al-Fatih',
        subtitleOrAge: 'Putra Pertama',
        parentsInfo: 'Putra dari Bpk. Ahmad Fauzi & Ibu Siti Aminah',
        highlightNote: 'Mohon doa agar Ananda tumbuh menjadi pribadi sholeh, cerdas, dan berbakti.',
      },
      digitalGift: {
        introText: 'Doa dan kehadiran Bapak/Ibu sudah sangat membahagiakan kami. Bagi yang ingin mengirimkan tanda kasih:',
        accounts: [
          {
            id: 'kg-1',
            bankOrWallet: 'Bank BSI / BCA',
            accountNumber: '7123456789',
            accountHolder: 'a.n. Ahmad Fauzi',
          },
        ],
        physicalGiftRecipient: 'Keluarga Ahmad Fauzi',
        physicalGiftAddress: 'Jl. Cempaka Putih No. 12, Jakarta Pusat',
      },
      visibilityPatch: {
        coupleProfile: true,
        loveStory: false,
        digitalGift: true,
        gallery: true,
        rundown: true,
        dresscode: true,
        importantNotes: true,
        rsvpForm: true,
        wishesList: true,
      },
    };
  }

  if (category === 'general_event') {
    return {
      tone,
      toneLabel: flavor.label,
      companyName: 'Komunitas & Penyelenggara Acara',
      committeeName: 'Panitia Penyelenggara',
      eventTitle: 'Annual Gathering & Networking Summit 2026',
      eventSubtitle: `Mempererat Kolaborasi, Berbagi Inspirasi, dan Merayakan Kebersamaan (${flavor.label})`,
      christmasTheme: `Connect, Collaborate & Grow Together`,
      themeQuote: 'Kebersamaan yang tulus dan kolaborasi lintas perspektif melahirkan karya besar yang berdampak bagi semua.',
      quoteSource: 'Pesan Penyelenggara',
      greetingHeading: flavor.generalGreeting,
      greetingBody:
        'Kami mengundang seluruh anggota, mitra, dan tamu kehormatan untuk menghadiri rangkaian acara pertemuan tahunan dan sesi berbagi inspirasi ini. Mari memperluas jejaring dan membangun sinergi positif bersama.',
      greetingSigner: 'Ketua Panitia Penyelenggara',
      greetingRole: 'Panitia Acara 2026',
      closingText: flavor.closingBlessing,
      ceremonyTitle: 'Sesi Utama & Keynote',
      receptionTitle: 'Networking & Jamuan Bersama',
      dresscodeTitle: 'Smart Business Casual',
      dresscodeDescription: flavor.weddingDresscodeDesc,
      dresscodeSwatches: swatches,
      importantNotes: [
        'Registrasi ulang dibuka 30 menit sebelum acara dimulai di meja registrasi lobby.',
        'Mohon lakukan konfirmasi kehadiran (RSVP) demi kelancaran pengaturan kursi & konsumsi.',
      ],
      rundown: [
        {
          id: 'ge-1',
          time: '08:30 – 09:00',
          title: 'Registrasi Peserta & Coffee Break',
          description: 'Check-in peserta dan ramah tamah pagi.',
          pic: 'Sekretariat',
        },
        {
          id: 'ge-2',
          time: '09:00 – 11:30',
          title: 'Sambutan, Sesi Keynote & Diskusi Panel',
          description: 'Pemaparan materi utama dan tanya jawab interaktif.',
          pic: 'Moderator & Pembicara',
        },
        {
          id: 'ge-3',
          time: '11:30 – 13:30',
          title: 'Makan Siang, Networking & Foto Bersama',
          description: 'Sesi kolaborasi antar peserta dan penutupan acara.',
          pic: 'Tim Acara',
        },
      ],
      whatsappTemplate: `${flavor.generalGreeting}\n\nYth. *{nama}*{grup},\n\nKami mengundang Anda untuk hadir pada acara:\n*{judul}*\n\nHari/Tanggal: {tanggal}\nWaktu: {waktu}\nLokasi: {lokasi}\n\nLihat jadwal lengkap & konfirmasi kehadiran di sini:\n{link}\n\n${flavor.closingBlessing}`,
      celebrantProfilePatch: {
        primaryName: 'Tim Pembicara & Penyelenggara',
        subtitleOrAge: 'Keynote & Forum Diskusi',
        parentsInfo: 'Terbuka untuk seluruh peserta terundang',
        highlightNote: 'Tersedia sesi tanya jawab interaktif dan e-sertifikat kehadiran.',
      },
      visibilityPatch: {
        coupleProfile: false,
        loveStory: false,
        digitalGift: false,
        gallery: true,
        rundown: true,
        dresscode: true,
        importantNotes: true,
        rsvpForm: true,
        wishesList: true,
      },
    };
  }

  // corporate_christmas
  return {
    tone,
    toneLabel: flavor.label,
    companyName: 'PT Nusantara Karya Bersama',
    committeeName: 'Panitia Natal 2026',
    eventTitle: 'Christmas Celebration & Year-End Gathering',
    eventSubtitle: 'Merayakan Kasih, Rasa Syukur, dan Kebersamaan Keluarga Besar Perusahaan',
    christmasTheme: 'Light of Togetherness, Strength for Tomorrow',
    themeQuote:
      'Terang yang kita bagikan dalam kerja sama sehari-hari adalah hadiah terindah bagi sesama di sepanjang tahun.',
    quoteSource: 'Refleksi Natal Perusahaan 2026',
    greetingHeading: flavor.openingGreeting,
    greetingBody:
      'Menutup tahun dengan penuh syukur atas karya dan kolaborasi kita bersama, manajemen bersama Panitia Natal mengundang seluruh keluarga besar perusahaan untuk berkumpul dalam suasana hangat penuh sukacita.',
    greetingSigner: 'Tim Panitia Natal 2026',
    greetingRole: 'Keluarga Besar Perusahaan',
    closingText: flavor.closingBlessing,
    ceremonyTitle: 'Ibadah Syukur & Doa Natal',
    receptionTitle: 'Perayaan, Jamuan & Doorprize',
    dresscodeTitle: 'Festive Smart Casual',
    dresscodeDescription: flavor.weddingDresscodeDesc,
    dresscodeSwatches: swatches,
    importantNotes: [
      'Registrasi ulang & pengambilan kupon doorprize dibuka 30 menit sebelum acara dimulai.',
      'Peserta tukar kado membawa bingkisan dibungkus rapi tanpa nama.',
      'Mohon mengisi form RSVP agar panitia menyiapkan konsumsi dengan tepat.',
    ],
    rundown: [
      {
        id: 'xc-1',
        time: '17:00 – 17:30',
        title: 'Registrasi Ulang & Welcome Drinks',
        description: 'Pengisian daftar hadir, foto bersama di area foyer, dan pengambilan kupon doorprize.',
        pic: 'Tim Sekretariat',
      },
      {
        id: 'xc-2',
        time: '17:30 – 18:30',
        title: 'Ibadah Syukur & Renungan Natal',
        description: 'Pujian bersama, renungan singkat Natal, dan penyalaan lilin kebersamaan.',
        pic: 'Tim Kerohanian',
      },
      {
        id: 'xc-3',
        time: '18:30 – 21:00',
        title: 'Makan Malam, Tukar Kado & Doorprize',
        description: 'Jamuan makan malam hangat, hiburan akustik, games, dan pengundian doorprize.',
        pic: 'MC & Panitia',
      },
    ],
    whatsappTemplate: `${flavor.openingGreeting}\n\nYth. *{nama}*{grup},\n\nDengan penuh sukacita kami mengundang Anda menghadiri:\n*{judul}*\n\nHari/Tanggal: {tanggal}\nWaktu: {waktu}\nLokasi: {lokasi}\n\nBuka undangan digital & isi RSVP melalui tautan berikut:\n{link}\n\n${flavor.closingBlessing}`,
    visibilityPatch: {
      coupleProfile: false,
      loveStory: false,
      digitalGift: false,
      gallery: true,
      rundown: true,
      dresscode: true,
      importantNotes: true,
      rsvpForm: true,
      wishesList: true,
    },
  };
}

export function applyCopywritingToEvent(
  baseEvent: EventConfig,
  category: EventCategory,
  presetId: ThemePresetId,
  options?: { applyThemeDefaults?: boolean; overwriteIdentity?: boolean }
): EventConfig {
  const copy = generateCopywritingPreset(category, presetId);
  const preset = THEME_PRESETS[presetId];

  const nextTheme = options?.applyThemeDefaults
    ? normalizeThemeConfig({
        ...baseEvent.theme,
        presetId,
        customColors: { primary: null, secondary: null, background: null, accent: null },
        ornamentStyle: preset.defaultOrnament,
        particleType: preset.defaultParticleType,
        particlesEnabled: preset.defaultParticles,
        typographyPreset: preset.defaultTypography,
      })
    : normalizeThemeConfig({ ...baseEvent.theme, presetId });

  return normalizeEventConfig({
    ...baseEvent,
    eventCategory: category,
    companyName: options?.overwriteIdentity ? copy.companyName : baseEvent.companyName || copy.companyName,
    committeeName: copy.committeeName,
    eventTitle: copy.eventTitle,
    eventSubtitle: copy.eventSubtitle,
    christmasTheme: copy.christmasTheme,
    themeQuote: copy.themeQuote,
    quoteSource: copy.quoteSource,
    greetingHeading: copy.greetingHeading,
    greetingBody: copy.greetingBody,
    greetingSigner: copy.greetingSigner,
    greetingRole: copy.greetingRole,
    closingText: copy.closingText,
    whatsappTemplate: copy.whatsappTemplate,
    dresscodeTitle: copy.dresscodeTitle,
    dresscodeDescription: copy.dresscodeDescription,
    dresscodeSwatches: copy.dresscodeSwatches,
    importantNotes: copy.importantNotes,
    rundown: copy.rundown,
    weddingProfile: copy.weddingProfilePatch
      ? {
          ...(baseEvent.weddingProfile || ({} as WeddingProfile)),
          ...copy.weddingProfilePatch,
        }
      : baseEvent.weddingProfile,
    celebrantProfile: copy.celebrantProfilePatch
      ? {
          ...(baseEvent.celebrantProfile || ({} as CelebrantProfile)),
          ...copy.celebrantProfilePatch,
        }
      : baseEvent.celebrantProfile,
    loveStory: copy.loveStory ?? baseEvent.loveStory,
    digitalGift: copy.digitalGift ?? baseEvent.digitalGift,
    theme: nextTheme,
    visibility: {
      ...DEFAULT_SECTION_VISIBILITY,
      ...baseEvent.visibility,
      ...copy.visibilityPatch,
    },
    updatedAt: new Date().toISOString(),
  });
}

export function createFreshInvitationEvent(
  category: EventCategory,
  presetId: ThemePresetId,
  organizerName?: string,
  customTitle?: string
): EventConfig {
  const copy = generateCopywritingPreset(category, presetId);
  const preset = THEME_PRESETS[presetId];

  // Default event date: 30 days from now at 10:00-14:00 WIB
  const targetDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const y = targetDate.getUTCFullYear();
  const m = String(targetDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(targetDate.getUTCDate()).padStart(2, '0');
  const startIso = `${y}-${m}-${d}T10:00:00+07:00`;
  const endIso = `${y}-${m}-${d}T14:00:00+07:00`;

  const base: EventConfig = {
    eventCategory: category,
    companyName: organizerName?.trim() || copy.companyName,
    committeeName: copy.committeeName,
    eventTitle: customTitle?.trim() || copy.eventTitle,
    eventSubtitle: copy.eventSubtitle,
    christmasTheme: copy.christmasTheme,
    themeQuote: copy.themeQuote,
    quoteSource: copy.quoteSource,
    greetingHeading: copy.greetingHeading,
    greetingBody: copy.greetingBody,
    greetingSigner: organizerName?.trim() || copy.greetingSigner,
    greetingRole: copy.greetingRole,
    closingText: copy.closingText,
    whatsappTemplate: copy.whatsappTemplate,
    startIso,
    endIso,
    timezoneLabel: 'WIB',
    venueName: category === 'wedding' ? 'Gedung Serbaguna Nusantara' : 'Grand Hall & Ballroom',
    venueRoom: 'Main Hall Lantai 2',
    venueAddress: 'Jl. Merdeka Selatan No. 18, Jakarta Pusat',
    mapsUrl: 'https://maps.google.com/?q=Jakarta+Pusat',
    dresscodeTitle: copy.dresscodeTitle,
    dresscodeDescription: copy.dresscodeDescription,
    dresscodeSwatches: copy.dresscodeSwatches,
    importantNotes: copy.importantNotes,
    rundown: copy.rundown,
    weddingProfile: copy.weddingProfilePatch
      ? {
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
          ceremonyTitle: copy.ceremonyTitle,
          ceremonyDateIso: startIso,
          ceremonyTimeLabel: '09:00 – 10:30 WIB',
          ceremonyVenueName: 'Ruang Prosesi Utama',
          ceremonyVenueAddress: 'Jl. Merdeka Selatan No. 18, Jakarta Pusat',
          ceremonyMapsUrl: 'https://maps.google.com/?q=Jakarta+Pusat',
          receptionTitle: copy.receptionTitle,
          receptionTimeLabel: '11:30 – 14:30 WIB',
          ...copy.weddingProfilePatch,
        }
      : undefined,
    celebrantProfile: copy.celebrantProfilePatch
      ? {
          primaryName: copy.celebrantProfilePatch.primaryName || '',
          subtitleOrAge: copy.celebrantProfilePatch.subtitleOrAge || '',
          parentsInfo: copy.celebrantProfilePatch.parentsInfo || '',
          photoUrl: '',
          highlightNote: copy.celebrantProfilePatch.highlightNote || '',
          onlineMeetingUrl: '',
        }
      : undefined,
    loveStory: copy.loveStory || [],
    digitalGift: copy.digitalGift,
    whatsappForwarder: {
      selfPhone: '',
      baseUrl: '',
      guests: [],
    },
    theme: normalizeThemeConfig({
      presetId,
      customColors: { primary: null, secondary: null, background: null, accent: null },
      ornamentStyle: preset.defaultOrnament,
      ornamentIntensity: 'festive',
      particleType: preset.defaultParticleType,
      particlesEnabled: preset.defaultParticles,
      typographyPreset: preset.defaultTypography,
      animationMode: 'full',
      ornamentHiddenSections: [],
    }),
    musicEnabled: true,
    musicTrackId: DEFAULT_MUSIC_TRACK_ID,
    musicCustomTracks: [],
    gallery: { ...DEFAULT_GALLERY_CONFIG, photos: [] },
    visibility: {
      ...DEFAULT_SECTION_VISIBILITY,
      ...copy.visibilityPatch,
    },
    updatedAt: new Date().toISOString(),
  };

  return normalizeEventConfig(base);
}
