import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Eye,
  Images,
  LayoutDashboard,
  Menu,
  MessageSquareShare,
  Music,
  Palette,
  Settings2,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { EventCategory, EventConfig, RsvpEntry } from '../types/event';
import type { PlatformProfile, PublicUser } from '../types/saas';
import { EVENT_CATEGORY_LIST, getCategoryMeta } from '../utils/eventTemplates';
import { formatIndonesianDate } from '../utils/invitation';
import { THEME_PRESETS } from '../utils/theme';

interface DashboardHomeProps {
  event: EventConfig;
  rsvps: RsvpEntry[];
  currentUser?: PublicUser | null;
  platformProfile?: PlatformProfile | null;
  defaultSlug?: string;
  onNavigateAdmin: (options?: { tab?: 'recap' | 'theme' | 'media' | 'visibility' | 'links' | 'event'; category?: EventCategory }) => void;
  onNavigateSuperAdmin?: () => void;
  onNavigateAuth?: (mode?: 'login' | 'register') => void;
  onNavigatePreview: (templateCategory?: EventCategory) => void;
  onNavigateGuestInvitation: (slug?: string) => void;
}

const FEATURE_CARDS = [
  {
    icon: Palette,
    title: '27 Tema Budaya, Editorial & Modern',
    description:
      'Koleksi lengkap termasuk 10+ tema Budaya & Etnis (Jawa, Sunda, Bali, Batak, Minang, Bugis, Tionghoa, India, Arabesque, Jepang) lengkap dengan ornamen SVG & font terkurasi.',
  },
  {
    icon: Eye,
    title: 'Kontrol Ornamen & Visibilitas Bagian',
    description:
      'Aktifkan/sembunyikan 15 bagian undangan dan atur kepadatan ornamen (Minimal, Seimbang, Meriah, atau Sembunyikan Per-Section) beserta mode animasi Penuh/Hemat/Mati.',
  },
  {
    icon: Images,
    title: 'Galeri Slideshow & Ekspor JSON',
    description:
      'Slideshow Ken Burns & Kolase dengan Lightbox, tombol aksi cepat tamu (.ics, salin lokasi, Maps, RSVP), serta backup Ekspor/Impor konfigurasi (.json).',
  },
  {
    icon: Music,
    title: 'Musik Latar & Upload Audio',
    description:
      'Auto-play lagu saat undangan dibuka dengan floating audio button yang tetap mudah diakses dan dukungan unggah lagu MP3/WAV.',
  },
  {
    icon: MessageSquareShare,
    title: 'Batch WA Forwarder Per Tamu',
    description:
      'Kirim undangan personal per tamu secara terpisah ke 1 nomor WA sendiri (bubble chat terpisah + impor CSV) agar tinggal di-forward.',
  },
  {
    icon: Users,
    title: 'RSVP Real-Time & Check-in',
    description:
      'Rekap otomatis per divisi atau grup tamu, doa/ucapan, check-in di lokasi acara, dan ekspor laporan ke CSV.',
  },
];

export function DashboardHome({
  event,
  rsvps,
  currentUser = null,
  platformProfile = null,
  defaultSlug = 'christmas-2026',
  onNavigateAdmin,
  onNavigateSuperAdmin,
  onNavigateAuth,
  onNavigatePreview,
  onNavigateGuestInvitation,
}: DashboardHomeProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const platformName = platformProfile?.platformName || 'UndanganDigital';
  const activeCategoryMeta = getCategoryMeta(event.eventCategory);
  const attendingSeats = rsvps
    .filter((r) => r.status === 'hadir')
    .reduce((sum, r) => sum + Math.max(1, r.guestCount || 1), 0);
  const enabledSectionsCount = Object.values(event.visibility).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1D2420] overflow-x-clip">
      {/* Sticky Top Platform Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-[#E5DEC9] bg-[#FAF7F2]/92 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-6 lg:px-8">
          <a
            href="#beranda"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex min-w-0 items-center gap-2 font-serif text-base font-semibold tracking-tight text-[#13382C] sm:text-xl"
          >
            <LayoutDashboard className="h-4 w-4 shrink-0 text-[#7E632E]" />
            <span className="truncate">{platformName}</span>
          </a>

          <nav aria-label="Navigasi Platform" className="hidden items-center gap-6 text-sm font-medium text-[#5A665F] md:flex">
            <a href="#beranda" className="hover:text-[#13382C] hover:underline underline-offset-4 whitespace-nowrap">
              Beranda
            </a>
            <a href="#acara-aktif" className="hover:text-[#13382C] hover:underline underline-offset-4 whitespace-nowrap">
              Acara Aktif
            </a>
            <a href="#kategori-acara" className="hover:text-[#13382C] hover:underline underline-offset-4 whitespace-nowrap">
              Jenis Acara
            </a>
            <a href="#fitur-unggulan" className="hover:text-[#13382C] hover:underline underline-offset-4 whitespace-nowrap">
              Fitur
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {currentUser?.role === 'super_admin' && onNavigateSuperAdmin ? (
              <button
                type="button"
                onClick={onNavigateSuperAdmin}
                className="hidden sm:inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#7E632E] bg-[#FFFDF7] px-3 py-1.5 text-xs font-semibold text-[#7E632E] hover:bg-[#FAF3E0] whitespace-nowrap"
              >
                <span>Super Admin</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => onNavigatePreview()}
              className="hidden sm:inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#13382C] bg-white px-3 py-1.5 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5] whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              onClick={() => (currentUser ? onNavigateAdmin() : onNavigateAuth ? onNavigateAuth('login') : onNavigateAdmin())}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 bg-[#13382C] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] whitespace-nowrap sm:px-4"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>{currentUser ? 'Dashboard Saya' : 'Masuk / Daftar'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center border border-[#D4CCB8] bg-white text-[#13382C] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <nav
            aria-label="Navigasi Platform Mobile"
            className="border-t border-[#E5DEC9] bg-[#FAF7F2] px-4 py-2 md:hidden"
          >
            <ul className="flex flex-col divide-y divide-[#EFE9DC] text-sm font-medium text-[#13382C]">
              <li>
                <a href="#beranda" onClick={() => setMobileMenuOpen(false)} className="flex min-h-[42px] items-center">
                  Beranda
                </a>
              </li>
              <li>
                <a href="#acara-aktif" onClick={() => setMobileMenuOpen(false)} className="flex min-h-[42px] items-center">
                  Acara Aktif
                </a>
              </li>
              <li>
                <a href="#kategori-acara" onClick={() => setMobileMenuOpen(false)} className="flex min-h-[42px] items-center">
                  Jenis Acara
                </a>
              </li>
              <li>
                <a href="#fitur-unggulan" onClick={() => setMobileMenuOpen(false)} className="flex min-h-[42px] items-center">
                  Fitur Unggulan
                </a>
              </li>
              <li className="py-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigatePreview();
                  }}
                  className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 border border-[#13382C] bg-white text-xs font-semibold text-[#13382C]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Lihat Preview Undangan Jadi</span>
                </button>
              </li>
            </ul>
          </nav>
        ) : null}
      </header>

      <main>
        {/* 1. Hero Company Profile / Platform Showcase */}
        <section id="beranda" className="scroll-mt-20 border-b border-[#E5DEC9] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-1 text-[11px] font-semibold tracking-widest text-[#7E632E] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Platform Undangan Digital Multi-Event</span>
                </span>

                <h1 className="mt-4 font-serif text-3xl leading-[1.12] font-semibold tracking-tight text-[#13382C] sm:text-4xl md:text-5xl">
                  Satu Platform Elegan untuk Segala Jenis Undangan Acara
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#4A554E] sm:text-base">
                  Kelola undangan Perayaan Natal &amp; Kantor, Pernikahan, Ulang Tahun, Khitanan, hingga Seminar dalam satu ruang kerja terpusat—lengkap dengan tema ornamen SVG, kontrol visibilitas bagian, dan Batch WhatsApp Forwarder per tamu.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={() => onNavigateAdmin()}
                    data-testid="dashboard-open-admin"
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 bg-[#13382C] px-6 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D]"
                  >
                    <Settings2 className="h-4 w-4" />
                    <span>Buka Admin Panel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigatePreview()}
                    data-testid="dashboard-open-preview"
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 border border-[#13382C] bg-white px-5 py-3 text-sm font-semibold text-[#13382C] hover:bg-[#F3F8F5]"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Lihat Preview Undangan Jadi</span>
                  </button>

                  <a
                    href="#kategori-acara"
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 border border-[#D4CCB8] bg-[#FAF7F2] px-5 py-3 text-sm font-medium text-[#2F3A34] hover:bg-[#EFE9DC]"
                  >
                    <span>Pilih Jenis Acara</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Right Quick Overview Card */}
              <div className="lg:col-span-5">
                <div className="border border-[#E5DEC9] bg-[#FAF7F2] p-6 sm:p-7">
                  <p className="text-[11px] font-semibold tracking-widest text-[#7E632E] uppercase">
                    Alur Kerja 3 Halaman Terpisah
                  </p>
                  <ol className="mt-4 space-y-4">
                    <li className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#13382C] font-mono text-xs font-semibold text-[#FAF7F2]">
                        1
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#13382C]">Dashboard Beranda</p>
                        <p className="text-xs text-[#5A665F]">
                          Pilih kategori undangan, pantau status acara aktif, dan akses cepat ke editor atau preview.
                        </p>
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#13382C] font-mono text-xs font-semibold text-[#FAF7F2]">
                        2
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#13382C]">Admin Panel (/admin)</p>
                        <p className="text-xs text-[#5A665F]">
                          Edit konten, ganti tema &amp; ornamen, atur section ON/OFF, dan jalankan Batch WA Forwarder.
                        </p>
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#13382C] font-mono text-xs font-semibold text-[#FAF7F2]">
                        3
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#13382C]">Preview &amp; Mode Tamu</p>
                        <p className="text-xs text-[#5A665F]">
                          Tinjau tampilan Desktop/HP di <code>/preview</code>, sementara link tamu (<code>?to=...</code> atau <code>/undangan</code>) langsung membuka undangan penuh.
                        </p>
                      </div>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Status Ringkas Acara Aktif Saat Ini */}
        <section id="acara-aktif" className="scroll-mt-20 border-b border-[#E5DEC9] bg-[#FAF7F2]">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <div className="border border-[#E5DEC9] bg-white p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-[#F3F8F5] px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-[#13382C] uppercase">
                      Acara Aktif Saat Ini
                    </span>
                    <span className="border border-[#E5DEC9] bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-medium text-[#7E632E]">
                      {activeCategoryMeta.label}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
                    {event.eventTitle}
                  </h2>

                  <p className="text-sm text-[#4A554E]">
                    {event.companyName} · <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {formatIndonesianDate(event.startIso)}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[#5A665F]">
                    <span>
                      <strong className="font-semibold text-[#13382C]">{rsvps.length}</strong> RSVP masuk ({attendingSeats} kursi hadir)
                    </span>
                    <span>·</span>
                    <span>
                      <strong className="font-semibold text-[#13382C]">{enabledSectionsCount}</strong> bagian undangan aktif
                    </span>
                    <span>·</span>
                    <span>
                      Tema: <strong className="font-semibold text-[#13382C]">{THEME_PRESETS[event.theme.presetId]?.name}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigatePreview()}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 bg-[#13382C] px-4 py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D]"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Preview Undangan Jadi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateGuestInvitation(defaultSlug)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border border-[#13382C] bg-white px-4 py-2.5 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5]"
                  >
                    <span>Buka /u/{defaultSlug}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateAdmin({ tab: 'links' })}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border border-[#D4CCB8] bg-[#FAF7F2] px-4 py-2.5 text-xs font-semibold text-[#2F3A34] hover:bg-[#EFE9DC]"
                  >
                    <MessageSquareShare className="h-4 w-4" />
                    <span>Batch WA Tamu</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Kartu Kategori Undangan (5 Jenis Acara) */}
        <section id="kategori-acara" className="scroll-mt-20 border-b border-[#E5DEC9] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
                Pilih Jenis Undangan
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
                Template &amp; Struktur Khusus Setiap Acara
              </h2>
              <p className="mt-2 text-sm text-[#4A554E]">
                Klik <strong>Preview Contoh</strong> untuk melihat langsung pratinjau layout tiap kategori tanpa mengubah data aktif, atau pilih <strong>Kelola di Admin</strong> untuk mulai mengedit.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {EVENT_CATEGORY_LIST.map((cat) => {
                const preset = THEME_PRESETS[cat.defaultThemePreset];
                const isCurrent = (event.eventCategory || 'corporate_christmas') === cat.id;

                return (
                  <div
                    key={cat.id}
                    className={`flex flex-col justify-between border p-5 sm:p-6 ${
                      isCurrent ? 'border-[#13382C] bg-[#F3F8F5]/60' : 'border-[#E5DEC9] bg-[#FAF7F2]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#7E632E]">
                          {cat.shortLabel}
                        </span>
                        {isCurrent ? (
                          <span className="bg-[#13382C] px-2 py-0.5 text-[10px] font-semibold text-[#FAF7F2] uppercase">
                            Aktif
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-2 font-serif text-xl font-semibold text-[#13382C]">
                        {cat.label}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-[#4A554E]">
                        {cat.description}
                      </p>

                      {preset ? (
                        <div className="mt-4 flex items-center gap-2 text-[11px] text-[#5A665F]">
                          <span className="h-3.5 w-3.5 border border-black/15" style={{ backgroundColor: preset.defaultColors.primary }} />
                          <span className="h-3.5 w-3.5 border border-black/15" style={{ backgroundColor: preset.defaultColors.background }} />
                          <span className="h-3.5 w-3.5 border border-black/15" style={{ backgroundColor: preset.defaultColors.accent }} />
                          <span>Tema: {preset.name}</span>
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-[#E5DEC9] pt-4">
                      <button
                        type="button"
                        onClick={() => onNavigatePreview(cat.id)}
                        className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 border border-[#13382C] bg-white px-3 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5] whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Preview Contoh</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateAdmin({ tab: 'event', category: cat.id })}
                        className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 bg-[#13382C] px-3 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] whitespace-nowrap"
                      >
                        <span>Kelola di Admin</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Ringkasan Fitur Unggulan */}
        <section id="fitur-unggulan" className="scroll-mt-20 border-b border-[#E5DEC9] bg-[#FAF7F2]">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
                Fitur Lengkap Siap Pakai
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
                Dirancang untuk Kemudahan Panitia &amp; Kenyamanan Tamu
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURE_CARDS.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
                    <div className="inline-flex h-10 w-10 items-center justify-center border border-[#E5DEC9] bg-[#FAF7F2] text-[#13382C]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-semibold text-[#13382C]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#4A554E] sm:text-sm">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#13382C] text-[#FAF7F2]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-serif text-xl font-semibold">UndanganDigital Platform</p>
            <p className="mt-1 text-xs text-[#FAF7F2]/75">
              Multi-Event Digital Invitation · Company Profile, Admin Workspace &amp; Live Guest Preview
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => onNavigatePreview()}
              className="cursor-pointer underline-offset-4 hover:underline"
            >
              Preview Undangan
            </button>
            <button
              type="button"
              onClick={() => onNavigateGuestInvitation(defaultSlug)}
              className="cursor-pointer underline-offset-4 hover:underline"
            >
              Mode Tamu (/u/{defaultSlug})
            </button>
            <button
              type="button"
              onClick={() => onNavigateAdmin()}
              className="cursor-pointer font-semibold text-[#DEC07C] underline-offset-4 hover:underline"
            >
              Panel Admin (/admin)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
