import type { StoreData } from '../src/types/event.js';
import { DEFAULT_THEME_CONFIG } from '../src/utils/theme.js';
import {
  DEFAULT_CHRISTMAS_HERO_NOTICE,
  DEFAULT_GALLERY_CONFIG,
  DEFAULT_MUSIC_TRACK_ID,
  DEFAULT_SECTION_VISIBILITY,
} from '../src/utils/eventConfig.js';

export const DEFAULT_DEPARTMENTS: string[] = [
  'Accounting',
  'HR/GA',
  'IT/EDP',
  'Finance',
  'Production',
  'Purchasing',
  'QA/QC',
  'Marketing',
];

export function createSeedStore(): StoreData {
  return {
    event: {
      companyName: 'PT Nusantara Karya Bersama',
      committeeName: 'Panitia Natal 2026',
      eventTitle: 'Christmas Celebration & Year-End Gathering',
      eventSubtitle: 'Merayakan Kasih, Rasa Syukur, dan Kebersamaan Keluarga Besar Perusahaan',
      showHeroNotice: true,
      heroNoticeText: DEFAULT_CHRISTMAS_HERO_NOTICE,
      christmasTheme: 'Light of Togetherness, Strength for Tomorrow',
      themeQuote:
        'Terang yang kita bagikan dalam kerja sama sehari-hari adalah hadiah terindah bagi sesama di sepanjang tahun.',
      quoteSource: 'Refleksi Natal Perusahaan 2026',
      greetingHeading: 'Salam Damai Sejahtera untuk Seluruh Rekan Kerja,',
      greetingBody:
        'Menutup tahun 2026 yang penuh karya dan kolaborasi, manajemen bersama Panitia Natal mengundang seluruh karyawan lintas divisi untuk berkumpul dalam suasana hangat dan penuh syukur. Mari sejenak melepas penat rutinitas, mempererat tali persaudaraan, dan menyongsong tahun baru dengan semangat baru.',
      greetingSigner: 'Tim Panitia Natal 2026',
      greetingRole: '',
      startIso: '2026-12-18T17:30:00+07:00',
      endIso: '2026-12-18T21:30:00+07:00',
      timezoneLabel: 'WIB',
      venueName: 'The Pavilion Ballroom — Graha Nusantara',
      venueRoom: 'Lantai 3, Hall Anggrek & Teras Taman',
      venueAddress: 'Jl. Jend. Sudirman Kav. 52–53, Jakarta Selatan 12190',
      mapsUrl: 'https://maps.google.com/?q=Sudirman+Central+Business+District+Jakarta',
      dresscodeTitle: 'Festive Smart Casual',
      dresscodeDescription:
        'Kenakan busana rapi dan nyaman dengan sentuhan palet warna Natal: Hijau Pinus, Putih Gading, Merah Marun, atau aksen Emas Hangat.',
      dresscodeSwatches: [
        { name: 'Hijau Pinus', hex: '#13382C' },
        { name: 'Putih Gading', hex: '#F6F1E7' },
        { name: 'Merah Marun', hex: '#8B2626' },
        { name: 'Emas Hangat', hex: '#B68938' },
      ],
      importantNotes: [
        'Registrasi ulang & pengambilan kupon doorprize dibuka mulai pukul 17:00 WIB di meja resepsionis lobby.',
        'Mohon membawa tumbler pribadi untuk mendukung program ramah lingkungan perusahaan (tersedia refill station).',
        'Peserta tukar kado dianjurkan membawa bingkisan bernilai Rp50.000–Rp75.000 yang dibungkus rapi tanpa nama.',
        'Tersedia menu makan malam ramah vegetarian & bebas babi bagi seluruh karyawan.',
      ],
      rundown: [
        {
          id: 'rd-1',
          time: '17:00 – 17:30',
          title: 'Registrasi Ulang & Welcome Drinks',
          description: 'Pengisian daftar hadir, foto bersama di area foyer, dan pengambilan nomor kupon doorprize.',
          pic: 'Tim Sekretariat',
        },
        {
          id: 'rd-2',
          time: '17:30 – 18:15',
          title: 'Ibadah Syukur & Doa Pembuka Natal',
          description: 'Pujian bersama, renungan singkat Natal, dan penyalaan lilin kebersamaan lintas divisi.',
          pic: 'Tim Kerohanian',
        },
        {
          id: 'rd-3',
          time: '18:15 – 18:45',
          title: 'Sambutan Manajemen & Kaleidoskop 2026',
          description: 'Ucapan terima kasih Direksi atas pencapaian tim dan pemutaran video kilas balik tahun 2026.',
          pic: 'Manajemen & HR/GA',
        },
        {
          id: 'rd-4',
          time: '18:45 – 19:45',
          title: 'Makan Malam Bersama & Akustik Natal',
          description: 'Jamuan makan malam hangat diiringi penampilan akustik dari rekan-rekan divisi.',
          pic: 'Konsumsi & Acara',
        },
        {
          id: 'rd-5',
          time: '19:45 – 20:45',
          title: 'Tukar Kado, Games Interaktif & Doorprize',
          description: 'Pengundian hadiah utama akhir tahun, sesi tukar kado, dan penghargaan kostum terbaik.',
          pic: 'MC & Panitia',
        },
        {
          id: 'rd-6',
          time: '20:45 – 21:30',
          title: 'Ramah Tamah & Penutup',
          description: 'Sesi foto seluruh keluarga besar perusahaan dan ramah tamah sebelum pulang.',
          pic: 'Seluruh Panitia',
        },
      ],
      theme: DEFAULT_THEME_CONFIG,
      musicEnabled: true,
      musicTrackId: DEFAULT_MUSIC_TRACK_ID,
      musicCustomTracks: [],
      whatsappForwarder: {
        selfPhone: '',
        baseUrl: '',
        guests: [],
      },
      gallery: {
        mode: DEFAULT_GALLERY_CONFIG.mode,
        speed: DEFAULT_GALLERY_CONFIG.speed,
        photos: [],
      },
      visibility: { ...DEFAULT_SECTION_VISIBILITY },
      updatedAt: '2026-12-10T09:00:00.000Z',
    },
    rsvps: [],
    adminAuth: null,
  };
}
