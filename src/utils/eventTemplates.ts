import type { EventCategory, EventConfig, SectionVisibility, ThemePresetId } from '../types/event.js';
import { THEME_PRESETS } from './theme.js';

export interface EventCategoryMeta {
  id: EventCategory;
  label: string;
  shortLabel: string;
  description: string;
  defaultThemePreset: ThemePresetId;
  heroBadgeSuffix: string;
  gateBadgeText: string;
  recipientGreetingPrefix: string;
  defaultRecipientFallback: string;
  groupFieldLabel: string;
  groupDefaultOptions: string[];
  themeFieldLabel: string;
  greetingSectionEyebrow: string;
  profileNavLabel: string;
  storyNavLabel: string;
  giftNavLabel: string;
  rsvpTitle: string;
  rsvpWishesLabel: string;
}

export const EVENT_CATEGORY_META: Record<EventCategory, EventCategoryMeta> = {
  corporate_christmas: {
    id: 'corporate_christmas',
    label: 'Perayaan Natal & Acara Kantor',
    shortLabel: 'Natal & Kantor',
    description: 'Undangan Natal perusahaan / gathering kantor lengkap dengan divisi, sambutan panitia, rundown, & doorprize.',
    defaultThemePreset: 'classic_crimson_pine',
    heroBadgeSuffix: 'Undangan Digital',
    gateBadgeText: 'Undangan Resmi Perayaan Natal',
    recipientGreetingPrefix: 'Kepada Yth. Rekan Kerja',
    defaultRecipientFallback: 'Rekan Kerja / Tamu Undangan',
    groupFieldLabel: 'Divisi / Departemen',
    groupDefaultOptions: ['Accounting', 'HR/GA', 'IT/EDP', 'Finance', 'Production', 'Purchasing', 'QA/QC', 'Marketing'],
    themeFieldLabel: 'Tema Tahun Ini',
    greetingSectionEyebrow: 'Sambutan & Tema Natal',
    profileNavLabel: 'Profil',
    storyNavLabel: 'Kisah',
    giftNavLabel: 'Kado',
    rsvpTitle: 'RSVP Karyawan & Harapan Natal',
    rsvpWishesLabel: 'Ucapan & Daftar Rekan Kerja',
  },
  wedding: {
    id: 'wedding',
    label: 'Pernikahan (Wedding)',
    shortLabel: 'Pernikahan',
    description: 'Undangan pernikahan lengkap dengan Profil Kedua Mempelai, Akad/Pemberkatan & Resepsi, Love Story, & Amplop Digital.',
    defaultThemePreset: 'sage_botanical',
    heroBadgeSuffix: 'The Wedding Of',
    gateBadgeText: 'Undangan Pernikahan',
    recipientGreetingPrefix: 'Kepada Yth. Bapak/Ibu/Saudara/i',
    defaultRecipientFallback: 'Tamu Undangan',
    groupFieldLabel: 'Hubungan / Grup Tamu',
    groupDefaultOptions: ['Keluarga Mempelai Pria', 'Keluarga Mempelai Wanita', 'Sahabat & Teman', 'Rekan Kerja', 'Tetangga & Komunitas'],
    themeFieldLabel: 'Tagline Pernikahan',
    greetingSectionEyebrow: 'Doa & Kata Pengantar',
    profileNavLabel: 'Mempelai',
    storyNavLabel: 'Kisah Cinta',
    giftNavLabel: 'Amplop Digital',
    rsvpTitle: 'Konfirmasi Kehadiran & Doa Restu',
    rsvpWishesLabel: 'Doa Restu & Kehadiran Tamu',
  },
  birthday: {
    id: 'birthday',
    label: 'Ulang Tahun (Birthday / Sweet 17 / Kids)',
    shortLabel: 'Ulang Tahun',
    description: 'Undangan pesta ulang tahun ceria lengkap dengan profil yang berulang tahun, tema/dress code, rundown, & galeri foto.',
    defaultThemePreset: 'festive_confetti_balloons',
    heroBadgeSuffix: 'Birthday Invitation',
    gateBadgeText: 'Undangan Pesta Ulang Tahun',
    recipientGreetingPrefix: 'Hai Sahabat Tersayang,',
    defaultRecipientFallback: 'Teman & Keluarga',
    groupFieldLabel: 'Grup / Asal Tamu',
    groupDefaultOptions: ['Keluarga Besar', 'Teman Sekolah / Kuliah', 'Sahabat Dekat', 'Rekan Kantor', 'Tetangga'],
    themeFieldLabel: 'Tema Pesta',
    greetingSectionEyebrow: 'Pesan & Ucapan Tuan Rumah',
    profileNavLabel: 'Yang Berulang Tahun',
    storyNavLabel: 'Momen',
    giftNavLabel: 'Kado Online',
    rsvpTitle: 'RSVP Kehadiran & Ucapan Selamat',
    rsvpWishesLabel: 'Ucapan Selamat & Kehadiran',
  },
  khitanan_syukuran: {
    id: 'khitanan_syukuran',
    label: 'Khitanan / Aqiqah / Syukuran',
    shortLabel: 'Khitanan / Syukuran',
    description: 'Undangan walimatul khitan, aqiqah, atau syukuran keluarga lengkap dengan profil anak, nama orang tua, doa, & kado online.',
    defaultThemePreset: 'emerald_islamic_geometric',
    heroBadgeSuffix: 'Undangan Syukuran',
    gateBadgeText: 'Undangan Walimatul Khitan & Syukuran',
    recipientGreetingPrefix: 'Kepada Yth. Bapak/Ibu/Saudara/i',
    defaultRecipientFallback: 'Bapak/Ibu/Saudara/i',
    groupFieldLabel: 'Hubungan / Asal Tamu',
    groupDefaultOptions: ['Keluarga Besar', 'Tetangga & Jamaah', 'Rekan Kerja Orang Tua', 'Sahabat & Kenalan'],
    themeFieldLabel: 'Doa & Harapan',
    greetingSectionEyebrow: 'Sambutan & Doa Syukuran',
    profileNavLabel: 'Profil Anak',
    storyNavLabel: 'Perjalanan',
    giftNavLabel: 'Tanda Kasih',
    rsvpTitle: 'Konfirmasi Kehadiran & Doa',
    rsvpWishesLabel: 'Ucapan Doa & Kehadiran Tamu',
  },
  general_event: {
    id: 'general_event',
    label: 'Acara Umum / Gathering / Seminar / Reuni',
    shortLabel: 'Acara Umum',
    description: 'Undangan fleksibel untuk seminar, workshop, gathering komunitas, buka bersama, atau reuni alumni.',
    defaultThemePreset: 'midnight_navy_gold',
    heroBadgeSuffix: 'Event Invitation',
    gateBadgeText: 'Undangan Resmi Acara',
    recipientGreetingPrefix: 'Kepada Yth. Peserta / Tamu Undangan',
    defaultRecipientFallback: 'Peserta / Tamu Undangan',
    groupFieldLabel: 'Instansi / Angkatan / Grup',
    groupDefaultOptions: ['Alumni / Anggota', 'Rekan Kerja / Divisi', 'Keluarga', 'Mitra & Tamu VIP', 'Umum'],
    themeFieldLabel: 'Tema Acara',
    greetingSectionEyebrow: 'Sambutan Penyelenggara',
    profileNavLabel: 'Profil / Pembicara',
    storyNavLabel: 'Sorotan',
    giftNavLabel: 'Donasi / Dukungan',
    rsvpTitle: 'Konfirmasi Kehadiran (RSVP)',
    rsvpWishesLabel: 'Daftar Peserta & Pesan',
  },
};

export const EVENT_CATEGORY_LIST: EventCategoryMeta[] = [
  EVENT_CATEGORY_META.corporate_christmas,
  EVENT_CATEGORY_META.wedding,
  EVENT_CATEGORY_META.birthday,
  EVENT_CATEGORY_META.khitanan_syukuran,
  EVENT_CATEGORY_META.general_event,
];

export function getCategoryMeta(category?: EventCategory): EventCategoryMeta {
  if (category && category in EVENT_CATEGORY_META) {
    return EVENT_CATEGORY_META[category];
  }
  return EVENT_CATEGORY_META.corporate_christmas;
}

export function getTemplatePresetForCategory(
  category: EventCategory,
  current: EventConfig
): Partial<EventConfig> {
  const meta = getCategoryMeta(category);
  const preset = THEME_PRESETS[meta.defaultThemePreset];
  const baseVisibility: SectionVisibility = {
    ...current.visibility,
    openingGate: true,
    greeting: true,
    countdown: true,
    eventDetails: true,
    rundown: true,
    dresscode: true,
    importantNotes: true,
    rsvpForm: true,
    wishesList: true,
    ornaments: true,
  };

  const nextTheme = {
    ...current.theme,
    presetId: preset.id,
    customColors: { primary: null, background: null, accent: null },
    ornamentStyle: preset.defaultOrnament,
    particleType: preset.defaultParticleType,
    particlesEnabled: preset.defaultParticles,
  };

  if (category === 'wedding') {
    return {
      eventCategory: 'wedding',
      companyName: 'Aditya & Nadia',
      committeeName: 'Keluarga Besar Mempelai',
      eventTitle: 'The Wedding of Aditya & Nadia',
      eventSubtitle: 'Merangkai Janji Suci dalam Kebersamaan dan Doa Restu Keluarga serta Sahabat',
      showHeroNotice: false,
      heroNoticeText: '',
      christmasTheme: 'Two Hearts, One Lifetime Journey',
      themeQuote: 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan hidup agar kamu merasa tenteram di sisinya.',
      quoteSource: 'QS. Ar-Rum : 21',
      greetingHeading: 'Bismillahirrahmanirrahim, Assalamu’alaikum Warahmatullahi Wabarakatuh',
      greetingBody:
        'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara akad nikah serta resepsi pernikahan putra-putri kami.',
      greetingSigner: 'Keluarga Besar Kedua Mempelai',
      greetingRole: '',
      venueName: 'Pendopo Agung Kemang',
      venueRoom: 'Garden Hall & Pavilion',
      venueAddress: 'Jl. Kemang Raya No. 88, Jakarta Selatan',
      dresscodeTitle: 'Sage, Ivory & Earth Tone',
      dresscodeDescription: 'Busana batik formal atau kebaya/jas bernuansa sage, krem gading, atau cokelat hangat.',
      dresscodeSwatches: [
        { name: 'Sage Soft', hex: '#3B5949' },
        { name: 'Warm Ivory', hex: '#F6F1E7' },
        { name: 'Champagne Gold', hex: '#B59862' },
      ],
      importantNotes: [
        'Mohon hadir 15 menit sebelum prosesi akad/pemberkatan dimulai.',
        'Kehadiran dan doa restu Anda merupakan kehormatan terbesar bagi keluarga kami.',
      ],
      rundown: [
        { id: 'w-1', time: '09:00 – 10:30', title: 'Akad Nikah / Pemberkatan', description: 'Prosesi sakral pengucapan ikrar janji suci pernikahan.', pic: 'Keluarga Inti' },
        { id: 'w-2', time: '11:30 – 14:30', title: 'Resepsi & Ramah Tamah', description: 'Sesi foto bersama, santap siang, dan ramah tamah tamu undangan.', pic: 'WO Tim' },
      ],
      weddingProfile: {
        groomName: 'Aditya Pratama',
        groomTitle: 'S.T.',
        groomParents: 'Putra pertama dari Bpk. Hendro Wijaya & Ibu Ratna Dewi',
        groomChildOrder: 'Putra Pertama',
        groomInstagram: '@adityapratama',
        groomPhotoUrl: '',
        brideName: 'Nadia Kusuma',
        brideTitle: 'S.E.',
        brideParents: 'Putri kedua dari Bpk. Bambang Kusuma & Ibu Sri Rahayu',
        brideChildOrder: 'Putri Kedua',
        brideInstagram: '@nadiakusuma',
        bridePhotoUrl: '',
        ceremonyTitle: 'Akad Nikah',
        ceremonyDateIso: current.startIso,
        ceremonyTimeLabel: '09:00 – 10:30 WIB',
        ceremonyVenueName: 'Masjid Al-Ikhlas Kemang',
        ceremonyVenueAddress: 'Jl. Kemang Selatan No. 12, Jakarta Selatan',
        ceremonyMapsUrl: current.mapsUrl,
        receptionTitle: 'Resepsi Pernikahan',
        receptionTimeLabel: '11:30 – 14:30 WIB',
      },
      loveStory: [
        {
          id: 'ls-1',
          dateLabel: 'Mei 2022',
          title: 'Pertemuan Pertama',
          description: 'Berawal dari kolaborasi proyek lintas tim yang mempertemukan kami di Jakarta.',
        },
        {
          id: 'ls-2',
          dateLabel: 'Desember 2024',
          title: 'Lamaran Keluarga',
          description: 'Dengan restu kedua orang tua, kami melangkah menuju ikatan yang lebih serius.',
        },
        {
          id: 'ls-3',
          dateLabel: 'Desember 2026',
          title: 'Menuju Pelaminan',
          description: 'Memulai lembaran baru sebagai keluarga kecil yang penuh syukur dan kasih.',
        },
      ],
      digitalGift: {
        introText:
          'Doa restu Anda merupakan karunia terindah. Bagi yang berkehendak memberikan tanda kasih, dapat melalui rekening atau alamat berikut:',
        accounts: [
          {
            id: 'dg-1',
            bankOrWallet: 'Bank BCA',
            accountNumber: '1234567890',
            accountHolder: 'a.n. Aditya Pratama',
          },
          {
            id: 'dg-2',
            bankOrWallet: 'Bank Mandiri',
            accountNumber: '0987654321012',
            accountHolder: 'a.n. Nadia Kusuma',
          },
        ],
        physicalGiftRecipient: 'Nadia Kusuma / Aditya Pratama',
        physicalGiftAddress: 'Jl. Kemang Raya No. 88, Jakarta Selatan 12730',
      },
      theme: nextTheme,
      visibility: {
        ...baseVisibility,
        coupleProfile: true,
        loveStory: true,
        digitalGift: true,
      },
    };
  }

  if (category === 'birthday') {
    return {
      eventCategory: 'birthday',
      companyName: 'Alya’s 17th Birthday',
      committeeName: 'Keluarga & Sahabat Alya',
      eventTitle: 'Alya’s Sweet Seventeen Celebration',
      eventSubtitle: 'Malam penuh tawa, musik, dan kenangan indah merayakan usia ke-17!',
      showHeroNotice: false,
      heroNoticeText: '',
      christmasTheme: 'Sparkle & Shine at Seventeen',
      themeQuote: 'Usia boleh bertambah, tapi kehangatan sahabat sejati akan selalu membuat setiap momen terasa istimewa.',
      quoteSource: 'Alya Putri',
      greetingHeading: 'Yuk Rayakan Hari Spesial Bersama!',
      greetingBody:
        'Halo teman-teman dan keluarga tercinta! Kehadiran kalian di acara ulang tahun ke-17 ini akan jadi kado terbaik untuk memulai babak baru yang penuh semangat dan impian.',
      greetingSigner: 'Alya Putri & Keluarga',
      greetingRole: '',
      venueName: 'The Garden Bistro',
      venueRoom: 'Private Rooftop Lounge',
      venueAddress: 'Jl. Senopati No. 45, Jakarta Selatan',
      dresscodeTitle: 'Bright Coral, Navy & Gold Touch',
      dresscodeDescription: 'Smart casual ceria dengan sentuhan warna biru dongker, merah koral, atau aksen emas.',
      dresscodeSwatches: [
        { name: 'Royal Blue', hex: '#1E3A8A' },
        { name: 'Festive Coral', hex: '#E11D48' },
        { name: 'Warm Cream', hex: '#FFFBF5' },
      ],
      importantNotes: [
        'Siapkan gaya terbaikmu untuk sesi photobooth bersama!',
        'Mohon konfirmasi kehadiran agar panitia bisa menyiapkan kursi dan hidangan spesial.',
      ],
      rundown: [
        { id: 'b-1', time: '18:30 – 19:00', title: 'Registrasi & Photobooth', description: 'Sambutan hangat dan foto bersama di area photobooth.', pic: 'Panitia' },
        { id: 'b-2', time: '19:00 – 20:00', title: 'Tiup Lilin & Makan Malam', description: 'Doa syukur, tiup lilin kue ulang tahun, dan dinner.', pic: 'MC' },
        { id: 'b-3', time: '20:00 – 21:30', title: 'Games, Acoustic & Doorprize', description: 'Fun games berhadiah dan sesi musik akustik bersama.', pic: 'Tim Acara' },
      ],
      celebrantProfile: {
        primaryName: 'Alya Putri Maharani',
        subtitleOrAge: 'Merayakan Ulang Tahun ke-17',
        parentsInfo: 'Putri dari Bpk. Rudi Hartono & Ibu Maya Lestari',
        photoUrl: '',
        highlightNote: 'Tema Pesta: Sparkle & Shine — Dress Code Smart Casual Ceria!',
        onlineMeetingUrl: '',
      },
      theme: nextTheme,
      visibility: {
        ...baseVisibility,
        coupleProfile: true,
        loveStory: false,
        digitalGift: false,
      },
    };
  }

  if (category === 'khitanan_syukuran') {
    return {
      eventCategory: 'khitanan_syukuran',
      companyName: 'Walimatul Khitan Rafi',
      committeeName: 'Keluarga Bpk. Ahmad Fauzi',
      eventTitle: 'Tasyakuran Walimatul Khitan',
      eventSubtitle: 'Memohon doa agar ananda menjadi anak sholeh, berbakti kepada orang tua, dan bermanfaat bagi sesama',
      showHeroNotice: false,
      heroNoticeText: '',
      christmasTheme: 'Langkah Awal Menuju Kedewasaan',
      themeQuote: 'Ya Allah, jadikanlah anak kami anak yang sholeh, sehat jasmani rohani, cerdas, dan selalu dalam lindungan-Mu.',
      quoteSource: 'Doa Orang Tua',
      greetingHeading: 'Assalamu’alaikum Warahmatullahi Wabarakatuh',
      greetingBody:
        'Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara syukuran khitanan putra kami tercinta serta turut memanjatkan doa terbaik untuknya.',
      greetingSigner: 'Bpk. Ahmad Fauzi & Ibu Siti Aminah',
      greetingRole: 'Orang Tua Ananda Muhammad Rafi',
      venueName: 'Kediaman Keluarga / Aula Al-Barokah',
      venueRoom: 'Aula Utama Lt. 1',
      venueAddress: 'Jl. Cempaka Putih Tengah No. 24, Jakarta Pusat',
      dresscodeTitle: 'Rapi & Sopan (Nuansa Zamrud / Putih)',
      dresscodeDescription: 'Busana muslim/batik rapi dan nyaman dengan sentuhan warna hijau zamrud, putih, atau krem.',
      dresscodeSwatches: [
        { name: 'Emerald Green', hex: '#0F4C3A' },
        { name: 'Pure White', hex: '#FFFFFF' },
        { name: 'Warm Gold', hex: '#C49635' },
      ],
      importantNotes: [
        'Kehadiran dan doa tulus Bapak/Ibu sangat berarti bagi ananda.',
        'Tersedia area parkir luas di samping gedung aula.',
      ],
      rundown: [
        { id: 'k-1', time: '10:00 – 10:45', title: 'Pembukaan & Pembacaan Doa', description: 'Sambutan keluarga dan doa bersama untuk ananda.', pic: 'Ust. H. Rahman' },
        { id: 'k-2', time: '10:45 – 13:00', title: 'Ramah Tamah & Santap Siang', description: 'Silaturahmi dan santap siang bersama tamu undangan.', pic: 'Keluarga' },
      ],
      celebrantProfile: {
        primaryName: 'Muhammad Rafi Pratama',
        subtitleOrAge: 'Walimatul Khitan · Putra Pertama',
        parentsInfo: 'Putra tercinta dari Bpk. Ahmad Fauzi & Ibu Siti Aminah',
        photoUrl: '',
        highlightNote: 'Mohon doa restu agar Ananda tumbuh menjadi generasi berakhlak mulia.',
        onlineMeetingUrl: '',
      },
      digitalGift: {
        introText:
          'Kehadiran dan doa Anda adalah kebahagiaan bagi keluarga kami. Bagi yang berhalangan hadir dan ingin mengirimkan tanda kasih, dapat melalui rekening berikut:',
        accounts: [
          {
            id: 'dg-k1',
            bankOrWallet: 'Bank BSI',
            accountNumber: '7123456789',
            accountHolder: 'a.n. Ahmad Fauzi',
          },
        ],
        physicalGiftRecipient: 'Keluarga Bpk. Ahmad Fauzi',
        physicalGiftAddress: 'Jl. Cempaka Putih Tengah No. 24, Jakarta Pusat',
      },
      theme: nextTheme,
      visibility: {
        ...baseVisibility,
        coupleProfile: true,
        loveStory: false,
        digitalGift: true,
      },
    };
  }

  if (category === 'general_event') {
    return {
      eventCategory: 'general_event',
      companyName: 'Komunitas Teknologi Nusantara',
      committeeName: 'Panitia Penyelenggara',
      eventTitle: 'Annual Gathering & Tech Summit 2026',
      eventSubtitle: 'Kolaborasi Lintas Komunitas, Berbagi Wawasan, dan Memperkuat Jejaring',
      showHeroNotice: false,
      heroNoticeText: '',
      christmasTheme: 'Connect, Learn, and Grow Together',
      themeQuote: 'Pertemuan hebat dimulai dari ide sederhana yang dibagikan dengan penuh antusias.',
      quoteSource: 'Panitia Tech Summit 2026',
      greetingHeading: 'Selamat Datang Para Peserta & Rekan Komunitas',
      greetingBody:
        'Kami mengundang Anda untuk bergabung dalam sesi diskusi inspiratif, networking lintas bidang, dan makan malam bersama dalam rangkaian Annual Gathering 2026.',
      greetingSigner: 'Tim Panitia Penyelenggara',
      greetingRole: '',
      venueName: 'Balai Kartini Expo Hall',
      venueRoom: 'Ruang Mawar Lt. 2',
      venueAddress: 'Jl. Gatot Subroto Kav. 37, Jakarta Selatan',
      dresscodeTitle: 'Business Smart Casual',
      dresscodeDescription: 'Pakaian rapi dan nyaman (kemeja, blazer kasual, atau seragam komunitas).',
      dresscodeSwatches: [
        { name: 'Midnight Navy', hex: '#0B1629' },
        { name: 'Champagne Gold', hex: '#DEC07C' },
      ],
      importantNotes: [
        'Tunjukkan konfirmasi RSVP saat registrasi ulang di meja depan.',
        'Peserta yang mengikuti sesi hybrid dapat mengakses tautan meeting pada detail acara.',
      ],
      rundown: [
        { id: 'g-1', time: '13:00 – 13:30', title: 'Registrasi & Coffee Break', description: 'Check-in peserta dan networking ringan.', pic: 'Tim Registrasi' },
        { id: 'g-2', time: '13:30 – 15:30', title: 'Keynote & Diskusi Panel', description: 'Pemaparan materi utama dan sesi tanya jawab interaktif.', pic: 'Pembicara Tamu' },
        { id: 'g-3', time: '15:30 – 17:00', title: 'Networking & Penutupan', description: 'Foto bersama dan ramah tamah.', pic: 'Panitia' },
      ],
      celebrantProfile: {
        primaryName: 'Dr. Bagas Setiawan & Tim Narasumber',
        subtitleOrAge: 'Keynote Speaker & Host Acara',
        parentsInfo: 'Diselenggarakan oleh Komunitas Teknologi Nusantara',
        photoUrl: '',
        highlightNote: 'Tersedia sertifikat partisipasi dan sesi networking terbuka untuk seluruh peserta.',
        onlineMeetingUrl: 'https://meet.google.com/',
      },
      theme: nextTheme,
      visibility: {
        ...baseVisibility,
        coupleProfile: true,
        loveStory: false,
        digitalGift: false,
      },
    };
  }

  // Default: corporate_christmas
  return {
    eventCategory: 'corporate_christmas',
    companyName: 'PT Nusantara Karya Bersama',
    committeeName: 'Panitia Natal 2026',
    eventTitle: 'Christmas Celebration & Year-End Gathering',
    eventSubtitle: 'Merayakan Kasih, Rasa Syukur, dan Kebersamaan Keluarga Besar Perusahaan',
    christmasTheme: 'Light of Togetherness, Strength for Tomorrow',
    themeQuote:
      'Terang yang kita bagikan dalam kerja sama sehari-hari adalah hadiah terindah bagi sesama di sepanjang tahun.',
    quoteSource: 'Refleksi Natal Perusahaan 2026',
    greetingHeading: 'Salam Damai Sejahtera untuk Seluruh Rekan Kerja,',
    greetingBody:
      'Menutup tahun 2026 yang penuh karya dan kolaborasi, manajemen bersama Panitia Natal mengundang seluruh karyawan lintas divisi untuk berkumpul dalam suasana hangat dan penuh syukur.',
    greetingSigner: 'Tim Panitia Natal 2026',
    greetingRole: '',
    theme: nextTheme,
    visibility: {
      ...baseVisibility,
      coupleProfile: false,
      loveStory: false,
      digitalGift: false,
    },
  };
}
