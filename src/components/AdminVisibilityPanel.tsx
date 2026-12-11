import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import type { SectionVisibility } from '../types/event';

interface AdminVisibilityPanelProps {
  visibility: SectionVisibility;
  saving: boolean;
  errorMsg: string | null;
  onToggleSection: (key: keyof SectionVisibility, nextValue: boolean) => void;
  onEnableAll: () => void;
}

interface VisibilityGroup {
  groupTitle: string;
  items: Array<{
    key: keyof SectionVisibility;
    label: string;
    description: string;
  }>;
}

const VISIBILITY_GROUPS: VisibilityGroup[] = [
  {
    groupTitle: 'Gerbang Pembuka & Audio',
    items: [
      {
        key: 'openingGate',
        label: 'Cover / Gerbang Pembuka',
        description:
          'Layar pembuka dengan sapaan nama karyawan personal sebelum masuk ke isi undangan.',
      },
      {
        key: 'music',
        label: 'Musik Latar & Tombol Audio Melayang',
        description:
          'Auto-play musik Natal saat undangan dibuka beserta tombol Play/Pause melayang di pojok layar.',
      },
    ],
  },
  {
    groupTitle: 'Sambutan, Waktu & Galeri',
    items: [
      {
        key: 'greeting',
        label: 'Sambutan & Tema Natal',
        description:
          'Bagian kata sambutan manajemen/panitia beserta tema Natal dan kutipan kebersamaan.',
      },
      {
        key: 'countdown',
        label: 'Hitung Mundur (Countdown Timer)',
        description:
          'Penghitung waktu mundur real-time (Hari, Jam, Menit, Detik) menuju dimulainya acara.',
      },
      {
        key: 'eventDetails',
        label: 'Detail Waktu, Tempat & Google Maps',
        description:
          'Kartu jadwal, lokasi gedung/hall, tombol simpan ke kalender (.ics), dan tautan peta Google Maps.',
      },
      {
        key: 'gallery',
        label: 'Galeri Kilas Balik Natal Tahun Sebelumnya',
        description:
          'Slideshow atau kolase dokumentasi kemeriahan Natal kantor pada tahun-tahun sebelumnya.',
      },
    ],
  },
  {
    groupTitle: 'Susunan Acara & Dress Code',
    items: [
      {
        key: 'rundown',
        label: 'Rundown / Susunan Acara',
        description:
          'Daftar timeline jam dan agenda kegiatan dari registrasi hingga penutupan acara.',
      },
      {
        key: 'dresscode',
        label: 'Dress Code & Palet Warna',
        description:
          'Panduan gaya busana dan lingkaran contoh palet warna pakaian yang disarankan.',
      },
      {
        key: 'importantNotes',
        label: 'Catatan Khusus / Info Doorprize / Tukar Kado',
        description:
          'Informasi penting tambahan seperti ketentuan tukar kado, parkir, atau kupon doorprize.',
      },
    ],
  },
  {
    groupTitle: 'Konfirmasi, Ucapan & Dekorasi',
    items: [
      {
        key: 'rsvpForm',
        label: 'Form Konfirmasi Kehadiran (RSVP)',
        description:
          'Formulir konfirmasi hadir/berhalangan karyawan beserta jumlah tamu dan pesan.',
      },
      {
        key: 'wishesList',
        label: 'Daftar Ucapan & Harapan Rekan Kerja',
        description:
          'Dinding pesan dan doa Natal yang dikirimkan oleh para karyawan lintas divisi.',
      },
      {
        key: 'ornaments',
        label: 'Partikel Jatuh & Ornamen Dekoratif',
        description:
          'Efek salju/daun/kilau berjatuhan serta ilustrasi ornamen Natal di sudut dan sisi halaman.',
      },
    ],
  },
];

export function AdminVisibilityPanel({
  visibility,
  saving,
  errorMsg,
  onToggleSection,
  onEnableAll,
}: AdminVisibilityPanelProps) {
  const totalEnabled = Object.values(visibility).filter(Boolean).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
            Kontrol Modular Undangan
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
            Pengaturan Tampilan Bagian (Section Visibility)
          </h1>
          <p className="mt-1 text-sm text-[#4A554E]">
            Aktifkan atau sembunyikan bagian undangan secara instan. Perubahan langsung tersimpan dan halaman menyesuaikan tanpa celah kosong.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-[#5A665F]">
            {totalEnabled}/12 bagian aktif {saving ? '· Menyimpan...' : ''}
          </span>
          <button
            type="button"
            disabled={saving || totalEnabled === 12}
            onClick={onEnableAll}
            className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#13382C] bg-white px-4 py-2 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5] disabled:opacity-45 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Tampilkan Semua</span>
          </button>
        </div>
      </div>

      {errorMsg ? (
        <p
          role="alert"
          className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-3 text-sm text-[#9B2C2C]"
        >
          {errorMsg}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {VISIBILITY_GROUPS.map((group) => (
          <section key={group.groupTitle} className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
            <h2 className="border-b border-[#EFE9DC] pb-3 font-serif text-xl font-semibold text-[#13382C]">
              {group.groupTitle}
            </h2>

            <div className="mt-4 divide-y divide-[#EFE9DC]">
              {group.items.map((item) => {
                const enabled = visibility[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {enabled ? (
                          <Eye className="h-4 w-4 shrink-0 text-[#13382C]" />
                        ) : (
                          <EyeOff className="h-4 w-4 shrink-0 text-[#6A756E]" />
                        )}
                        <span className="text-sm font-semibold text-[#1D2420]">{item.label}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#5A665F]">
                        {item.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`Tampilkan ${item.label}`}
                      data-testid={`visibility-toggle-${item.key}`}
                      onClick={() => onToggleSection(item.key, !enabled)}
                      className={`relative inline-flex min-h-[44px] min-w-[82px] shrink-0 items-center justify-center border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        enabled
                          ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                          : 'border-[#D4CCB8] bg-[#FAF7F2] text-[#5A665F] hover:bg-[#EFE9DC]'
                      }`}
                    >
                      {enabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
