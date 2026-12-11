import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LogOut,
  Plus,
  Search,
  Share2,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { DEFAULT_DEPARTMENTS } from '../../data/seed';
import type {
  AdminAuthStatus,
  DresscodeSwatch,
  EventConfig,
  GalleryConfig,
  MusicTrackOption,
  RsvpEntry,
  RundownItem,
  SectionVisibility,
  ThemeConfig,
} from '../types/event';
import {
  DEFAULT_SECTION_VISIBILITY,
  DRESSCODE_STYLE_PRESETS,
} from '../utils/eventConfig';
import {
  aggregateDivisionRecap,
  buildPersonalizedInviteUrl,
  buildWhatsAppShareUrl,
  sanitizeExternalUrl,
} from '../utils/invitation';
import { AdminMediaManager } from './AdminMediaManager';
import { AdminVisibilityPanel } from './AdminVisibilityPanel';
import { ThemeCustomizer } from './ThemeCustomizer';

interface AdminPanelProps {
  event: EventConfig;
  rsvps: RsvpEntry[];
  adminToken: string | null;
  onTokenChange: (token: string | null) => void;
  onEventUpdated: (updated: EventConfig) => void;
  onRsvpsChange: (updated: RsvpEntry[]) => void;
  onBackToInvitation: () => void;
}

type AdminTab = 'recap' | 'theme' | 'media' | 'visibility' | 'links' | 'event';

function toLocalDatetimeInputValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  // Format in Asia/Jakarta (+07:00) for consistent Indonesian office scheduling
  const jakartaMs = date.getTime() + 7 * 60 * 60 * 1000;
  const j = new Date(jakartaMs);
  return j.toISOString().slice(0, 16);
}

function fromLocalDatetimeInputValue(localVal: string): string {
  if (!localVal) return new Date().toISOString();
  return `${localVal}:00+07:00`;
}

export function AdminPanel({
  event,
  rsvps,
  adminToken,
  onTokenChange,
  onEventUpdated,
  onRsvpsChange,
  onBackToInvitation,
}: AdminPanelProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('recap');

  // Recap & Check-in filters
  const [checkinSearch, setCheckinSearch] = useState('');
  const [checkinFilter, setCheckinFilter] = useState<'all' | 'hadir' | 'checked_in' | 'not_checked_in'>('all');
  const [busyRsvpId, setBusyRsvpId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Personalized Link Generator
  const [genName, setGenName] = useState('');
  const [genDept, setGenDept] = useState('IT/EDP');
  const [genManualDept, setGenManualDept] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [bulkInput, setBulkInput] = useState('Budi Santoso, Finance\nDewi Lestari, HR/GA\nRizky Pratama, IT/EDP');
  const [copiedBulk, setCopiedBulk] = useState(false);

  // Event editor state
  const [draftEvent, setDraftEvent] = useState<EventConfig>(event);
  const [startLocal, setStartLocal] = useState(() => toLocalDatetimeInputValue(event.startIso));
  const [endLocal, setEndLocal] = useState(() => toLocalDatetimeInputValue(event.endIso));
  const [notesText, setNotesText] = useState(() => event.importantNotes.join('\n'));
  const [savingEvent, setSavingEvent] = useState(false);
  const [saveEventError, setSaveEventError] = useState<string | null>(null);

  useEffect(() => {
    setDraftEvent(event);
    setStartLocal(toLocalDatetimeInputValue(event.startIso));
    setEndLocal(toLocalDatetimeInputValue(event.endIso));
    setNotesText(event.importantNotes.join('\n'));
  }, [event]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: AdminAuthStatus) => {
        if (active) setAuthStatus(data);
      })
      .catch(() => {
        if (active) setAuthStatus({ configured: false, source: 'unclaimed' });
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!authStatus?.configured) {
      if (passcodeInput.trim().length < 6) {
        setAuthError('Passcode panitia minimal 6 karakter.');
        return;
      }
      if (passcodeInput.trim() !== confirmPasscodeInput.trim()) {
        setAuthError('Konfirmasi passcode tidak sama.');
        return;
      }
      setAuthLoading(true);
      try {
        const res = await fetch('/api/admin/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: passcodeInput.trim() }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.error || 'Gagal membuat passcode panitia.');
          return;
        }
        onTokenChange(data.token);
        setAuthStatus({ configured: true, source: 'claimed' });
        setPasscodeInput('');
        setConfirmPasscodeInput('');
      } catch {
        setAuthError('Gagal menghubungi server.');
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!passcodeInput.trim()) {
      setAuthError('Masukkan passcode panitia.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Passcode salah.');
        return;
      }
      onTokenChange(data.token);
      setPasscodeInput('');
    } catch {
      setAuthError('Gagal menghubungi server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const divisionRecap = useMemo(() => aggregateDivisionRecap(rsvps), [rsvps]);

  const totals = useMemo(() => {
    let attendingEmployees = 0;
    let totalGuests = 0;
    let absentEmployees = 0;
    let checkedIn = 0;
    for (const r of rsvps) {
      if (r.status === 'hadir') {
        attendingEmployees += 1;
        totalGuests += Math.max(1, r.guestCount || 1);
      } else {
        absentEmployees += 1;
      }
      if (r.checkedIn) checkedIn += 1;
    }
    return {
      totalResponses: rsvps.length,
      attendingEmployees,
      totalGuests,
      absentEmployees,
      checkedIn,
    };
  }, [rsvps]);

  const filteredCheckinList = useMemo(() => {
    const q = checkinSearch.trim().toLowerCase();
    return rsvps.filter((r) => {
      if (checkinFilter === 'hadir' && r.status !== 'hadir') return false;
      if (checkinFilter === 'checked_in' && !r.checkedIn) return false;
      if (checkinFilter === 'not_checked_in' && (r.checkedIn || r.status !== 'hadir')) return false;
      if (q) {
        const hay = `${r.name} ${r.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rsvps, checkinSearch, checkinFilter]);

  const handleToggleCheckin = async (entry: RsvpEntry) => {
    if (!adminToken) return;
    setBusyRsvpId(entry.id);
    try {
      const res = await fetch(`/api/rsvps/${encodeURIComponent(entry.id)}/checkin`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ checkedIn: !entry.checkedIn }),
      });
      if (res.status === 401) {
        onTokenChange(null);
        return;
      }
      if (res.ok) {
        const updated = (await res.json()) as RsvpEntry;
        onRsvpsChange(rsvps.map((item) => (item.id === updated.id ? updated : item)));
      }
    } finally {
      setBusyRsvpId(null);
    }
  };

  const handleDeleteRsvp = async (entry: RsvpEntry) => {
    if (!adminToken) return;
    setBusyRsvpId(entry.id);
    try {
      const res = await fetch(`/api/rsvps/${encodeURIComponent(entry.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onTokenChange(null);
        return;
      }
      if (res.ok) {
        onRsvpsChange(rsvps.filter((item) => item.id !== entry.id));
        setActionNotice(`Data RSVP atas nama ${entry.name} dihapus.`);
      }
    } finally {
      setBusyRsvpId(null);
    }
  };

  const handleExportCsv = async () => {
    if (!adminToken) return;
    setExporting(true);
    try {
      const res = await fetch('/api/rsvps/export', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onTokenChange(null);
        return;
      }
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rsvp-natal-kantor-2026.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setActionNotice('File CSV rekap kehadiran berhasil diunduh.');
    } finally {
      setExporting(false);
    }
  };

  const handleSaveTheme = async () => {
    if (!adminToken) return;
    setSaveEventError(null);
    setSavingEvent(true);
    try {
      const payload: EventConfig = {
        ...event,
        theme: draftEvent.theme,
      };
      const res = await fetch('/api/event', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        onTokenChange(null);
        return;
      }
      if (!res.ok) {
        setSaveEventError(data.error || 'Gagal menyimpan tema.');
        return;
      }
      onEventUpdated(data as EventConfig);
      setActionNotice('Tema, warna, dan ornamen berhasil disimpan dan diterapkan ke halaman undangan.');
    } catch {
      setSaveEventError('Gagal menyimpan tema karena gangguan koneksi.');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSaveEventError(null);
    setSavingEvent(true);
    try {
      const payload: EventConfig = {
        ...draftEvent,
        startIso: fromLocalDatetimeInputValue(startLocal),
        endIso: fromLocalDatetimeInputValue(endLocal),
        importantNotes: notesText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };
      const res = await fetch('/api/event', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        onTokenChange(null);
        return;
      }
      if (!res.ok) {
        setSaveEventError(data.error || 'Gagal menyimpan perubahan acara.');
        return;
      }
      onEventUpdated(data as EventConfig);
      setActionNotice('Perubahan detail acara berhasil disimpan dan langsung tayang di undangan.');
    } catch {
      setSaveEventError('Gagal menyimpan perubahan karena gangguan koneksi.');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleSaveMedia = async () => {
    if (!adminToken) return;
    setSaveEventError(null);
    setSavingEvent(true);
    try {
      const payload: EventConfig = {
        ...event,
        musicEnabled: draftEvent.musicEnabled,
        musicTrackId: draftEvent.musicTrackId,
        musicCustomTracks: draftEvent.musicCustomTracks,
        gallery: draftEvent.gallery,
        visibility: {
          ...event.visibility,
          music: draftEvent.musicEnabled,
        },
      };
      const res = await fetch('/api/event', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        onTokenChange(null);
        return;
      }
      if (!res.ok) {
        setSaveEventError(data.error || 'Gagal menyimpan pengaturan galeri dan musik.');
        return;
      }
      onEventUpdated(data as EventConfig);
      setActionNotice('Galeri kilas balik dan pengaturan musik latar berhasil disimpan.');
    } catch {
      setSaveEventError('Gagal menyimpan galeri & musik karena gangguan koneksi.');
    } finally {
      setSavingEvent(false);
    }
  };

  const persistVisibilityUpdate = async (
    nextVisibility: SectionVisibility,
    successMessage: string
  ) => {
    if (!adminToken) return;
    setSaveEventError(null);
    setSavingEvent(true);
    setDraftEvent((prev) => ({
      ...prev,
      visibility: nextVisibility,
      musicEnabled: nextVisibility.music,
    }));
    try {
      const payload: EventConfig = {
        ...event,
        visibility: nextVisibility,
        musicEnabled: nextVisibility.music,
      };
      const res = await fetch('/api/event', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        onTokenChange(null);
        return;
      }
      if (!res.ok) {
        setDraftEvent((prev) => ({
          ...prev,
          visibility: event.visibility,
          musicEnabled: event.musicEnabled,
        }));
        setSaveEventError(data.error || 'Gagal menyimpan pengaturan tampilan bagian.');
        return;
      }
      onEventUpdated(data as EventConfig);
      setActionNotice(successMessage);
    } catch {
      setDraftEvent((prev) => ({
        ...prev,
        visibility: event.visibility,
        musicEnabled: event.musicEnabled,
      }));
      setSaveEventError('Gagal menyimpan tampilan bagian karena gangguan koneksi.');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleToggleVisibility = (key: keyof SectionVisibility, nextValue: boolean) => {
    const nextVisibility: SectionVisibility = {
      ...draftEvent.visibility,
      [key]: nextValue,
    };
    void persistVisibilityUpdate(
      nextVisibility,
      `Pengaturan tampilan bagian disimpan (${nextValue ? 'Ditampilkan' : 'Disembunyikan'}).`
    );
  };

  const handleEnableAllVisibility = () => {
    void persistVisibilityUpdate(
      { ...DEFAULT_SECTION_VISIBILITY },
      'Semua 12 bagian undangan berhasil diaktifkan kembali.'
    );
  };

  const updateDresscodeSwatch = (idx: number, field: keyof DresscodeSwatch, val: string) => {
    setDraftEvent((prev) => {
      const copy = [...prev.dresscodeSwatches];
      copy[idx] = { ...copy[idx], [field]: val };
      return { ...prev, dresscodeSwatches: copy };
    });
  };

  const addDresscodeSwatch = () => {
    setDraftEvent((prev) => ({
      ...prev,
      dresscodeSwatches: [
        ...prev.dresscodeSwatches,
        { name: 'Warna Tambahan', hex: '#B91C1C' },
      ].slice(0, 12),
    }));
  };

  const removeDresscodeSwatch = (idx: number) => {
    setDraftEvent((prev) => ({
      ...prev,
      dresscodeSwatches: prev.dresscodeSwatches.filter((_, i) => i !== idx),
    }));
  };

  const updateRundownRow = (idx: number, field: keyof RundownItem, val: string) => {
    setDraftEvent((prev) => {
      const copy = [...prev.rundown];
      copy[idx] = { ...copy[idx], [field]: val };
      return { ...prev, rundown: copy };
    });
  };

  const addRundownRow = () => {
    setDraftEvent((prev) => ({
      ...prev,
      rundown: [
        ...prev.rundown,
        {
          id: `rd-${Date.now()}`,
          time: '21:30 – 22:00',
          title: 'Agenda Tambahan',
          description: 'Deskripsi singkat agenda acara.',
          pic: 'Panitia',
        },
      ],
    }));
  };

  const removeRundownRow = (idx: number) => {
    setDraftEvent((prev) => ({
      ...prev,
      rundown: prev.rundown.filter((_, i) => i !== idx),
    }));
  };

  const resolvedGenDept = genDept === '__manual__' ? genManualDept : genDept;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const generatedInviteUrl = buildPersonalizedInviteUrl(origin, genName, resolvedGenDept);
  const waShareUrl = buildWhatsAppShareUrl(event, genName, resolvedGenDept, generatedInviteUrl);

  const bulkLines = useMemo(() => {
    return bulkInput
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [rawName, ...rest] = line.split(',');
        const personName = (rawName || '').trim();
        const personDept = rest.join(',').trim();
        return {
          name: personName,
          department: personDept,
          url: buildPersonalizedInviteUrl(origin, personName, personDept),
        };
      })
      .filter((row) => row.name.length > 0);
  }, [bulkInput, origin]);

  const handleCopySingleUrl = async () => {
    try {
      await navigator.clipboard.writeText(generatedInviteUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleCopyBulkUrls = async () => {
    const text = bulkLines
      .map((row) => `${row.name}${row.department ? ` (${row.department})` : ''}: ${row.url}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBulk(true);
      window.setTimeout(() => setCopiedBulk(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  // Auth Gate Screen
  if (!adminToken) {
    if (!authStatus) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] px-4 py-10 sm:px-6">
          <div className="mx-auto max-w-md border border-[#E5DEC9] bg-white p-8 text-center text-sm text-[#5A665F]">
            Memeriksa status akses panitia...
          </div>
        </div>
      );
    }
    const isUnclaimed = !authStatus.configured;
    return (
      <div className="min-h-screen bg-[#FAF7F2] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-md">
          <button
            type="button"
            onClick={onBackToInvitation}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#13382C] hover:underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Halaman Undangan</span>
          </button>

          <div className="mt-6 border border-[#E5DEC9] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
              <KeyRound className="h-4 w-4" />
              <span>Akses Panitia Natal</span>
            </div>

            <h1 className="mt-3 font-serif text-3xl font-semibold text-[#13382C]">
              {isUnclaimed ? 'Atur Passcode Panitia' : 'Masuk Panel Panitia'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4A554E]">
              {isUnclaimed
                ? 'Belum ada passcode panitia yang tersimpan. Buat passcode pertama untuk mengamankan pengeditan acara, ekspor CSV, dan check-in pintu masuk.'
                : 'Masukkan passcode panitia untuk mengelola detail acara, rekap kehadiran per divisi, link undangan personal, dan check-in.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
                >
                  {isUnclaimed ? 'Passcode Baru (Min. 6 Karakter)' : 'Passcode Panitia'}
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  autoComplete={isUnclaimed ? 'new-password' : 'current-password'}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Masukkan passcode panitia..."
                  className="mt-1.5 min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
                />
              </div>

              {isUnclaimed ? (
                <div>
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
                  >
                    Ulangi Passcode
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPasscodeInput}
                    onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                    placeholder="Ketik ulang passcode..."
                    className="mt-1.5 min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
                  />
                </div>
              ) : null}

              {authError ? (
                <p
                  role="alert"
                  className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#9B2C2C]"
                >
                  {authError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={authLoading}
                className="min-h-[46px] w-full bg-[#13382C] px-5 py-3 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#1C4D3D] disabled:opacity-60 cursor-pointer"
              >
                {authLoading
                  ? 'Memproses...'
                  : isUnclaimed
                    ? 'Simpan Passcode & Masuk'
                    : 'Masuk ke Panel Panitia'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1D2420]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5DEC9] bg-[#FAF7F2]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackToInvitation}
            className="inline-flex items-center gap-2 font-serif text-xl font-semibold text-[#13382C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Panel Panitia</span>
          </button>

          <nav aria-label="Menu Panitia" className="hidden md:flex items-center gap-4 lg:gap-5 text-xs lg:text-sm font-medium">
            {[
              { id: 'recap', label: 'Rekap & Check-in' },
              { id: 'theme', label: 'Tema & Ornamen' },
              { id: 'media', label: 'Galeri & Musik' },
              { id: 'visibility', label: 'Tampilan Bagian' },
              { id: 'links', label: 'Generator Link' },
              { id: 'event', label: 'Edit Acara' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSaveEventError(null);
                  setActiveTab(tab.id as AdminTab);
                }}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? 'font-semibold text-[#13382C] underline underline-offset-4'
                    : 'text-[#5A665F] hover:text-[#1D2420]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onTokenChange(null)}
              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D4CCB8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2F3A34] hover:bg-[#EFE9DC] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <div className="grid grid-cols-3 border-t border-[#E5DEC9] bg-[#F3EDE2] sm:grid-cols-6 md:hidden">
          {[
            { id: 'recap', label: 'Rekap' },
            { id: 'theme', label: 'Tema' },
            { id: 'media', label: 'Galeri' },
            { id: 'visibility', label: 'Bagian' },
            { id: 'links', label: 'Link WA' },
            { id: 'event', label: 'Acara' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSaveEventError(null);
                setActiveTab(tab.id as AdminTab);
              }}
              className={`min-h-[42px] border-b border-r border-[#E5DEC9]/60 px-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-[#13382C]'
                  : 'text-[#5A665F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {actionNotice ? (
          <div
            role="status"
            className="mb-6 flex items-center justify-between gap-4 border border-[#13382C]/25 bg-[#F3F8F5] px-4 py-3 text-sm text-[#13382C]"
          >
            <span>{actionNotice}</span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        ) : null}

        {/* TAB 1: Rekap Kehadiran & Check-in */}
        {activeTab === 'recap' ? (
          <div className="space-y-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
                  Dasbor Panitia
                </p>
                <h1 className="mt-1 font-serif text-3xl font-semibold text-[#13382C]">
                  Rekap Kehadiran &amp; Check-In Pintu Masuk
                </h1>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={exporting}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#13382C] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>{exporting ? 'Mengunduh...' : 'Export CSV'}</span>
              </button>
            </div>

            {/* Summary Metrics Strip */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: 'Total Responden', value: totals.totalResponses },
                { label: 'Karyawan Hadir', value: totals.attendingEmployees },
                { label: 'Total Kursi (Tamu)', value: totals.totalGuests },
                { label: 'Sudah Check-In', value: totals.checkedIn },
              ].map((stat) => (
                <div key={stat.label} className="border border-[#E5DEC9] bg-white p-5">
                  <p className="text-xs font-medium tracking-wider text-[#6A756E] uppercase">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-mono text-3xl font-medium tabular-nums text-[#13382C]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Division Recap Table */}
            <div className="border border-[#E5DEC9] bg-white">
              <div className="border-b border-[#E5DEC9] px-5 py-4">
                <h2 className="font-serif text-2xl font-semibold text-[#13382C]">
                  Rekap Kehadiran per Divisi
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E5DEC9] bg-[#F3EDE2] text-xs font-semibold tracking-wider text-[#4A554E] uppercase">
                    <tr>
                      <th className="px-5 py-3">Divisi / Departemen</th>
                      <th className="px-5 py-3 text-right">Respon</th>
                      <th className="px-5 py-3 text-right">Hadir</th>
                      <th className="px-5 py-3 text-right">Total Orang</th>
                      <th className="px-5 py-3 text-right">Berhalangan</th>
                      <th className="px-5 py-3 text-right">Check-In</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE9DC] font-mono tabular-nums">
                    {divisionRecap.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-6 text-center font-sans text-[#6A756E]">
                          Belum ada data konfirmasi karyawan.
                        </td>
                      </tr>
                    ) : (
                      divisionRecap.map((row) => (
                        <tr key={row.department} className="hover:bg-[#FAF7F2]">
                          <td className="px-5 py-3.5 font-sans font-semibold text-[#1D2420]">
                            {row.department}
                          </td>
                          <td className="px-5 py-3.5 text-right">{row.totalResponses}</td>
                          <td className="px-5 py-3.5 text-right font-semibold text-[#13382C]">
                            {row.attendingEmployees}
                          </td>
                          <td className="px-5 py-3.5 text-right">{row.totalGuests}</td>
                          <td className="px-5 py-3.5 text-right text-[#9B2C2C]">
                            {row.absentEmployees}
                          </td>
                          <td className="px-5 py-3.5 text-right text-[#7E632E]">
                            {row.checkedInCount}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Door Check-In & Attendee List */}
            <div className="border border-[#E5DEC9] bg-white">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E5DEC9] p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#13382C]">
                    Daftar Peserta &amp; Mode Check-In Pintu Masuk
                  </h2>
                  <p className="text-xs text-[#6A756E]">
                    Cari nama karyawan saat registrasi ulang di lokasi acara untuk menandai kehadiran fisik.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1 border border-[#E5DEC9] bg-[#F3EDE2] p-1">
                  {[
                    { key: 'all', label: 'Semua' },
                    { key: 'hadir', label: 'RSVP Hadir' },
                    { key: 'not_checked_in', label: 'Belum Check-In' },
                    { key: 'checked_in', label: 'Sudah Check-In' },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() =>
                        setCheckinFilter(
                          f.key as 'all' | 'hadir' | 'checked_in' | 'not_checked_in'
                        )
                      }
                      className={`min-h-[34px] px-3 py-1 text-xs font-medium cursor-pointer ${
                        checkinFilter === f.key
                          ? 'bg-white text-[#13382C] shadow-xs'
                          : 'text-[#5A665F]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-b border-[#E5DEC9] bg-[#FAF7F2] px-5 py-3">
                <div className="relative max-w-md">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6A756E]" />
                  <label htmlFor="admin-checkin-search" className="sr-only">
                    Cari peserta untuk check-in
                  </label>
                  <input
                    id="admin-checkin-search"
                    type="search"
                    value={checkinSearch}
                    onChange={(e) => setCheckinSearch(e.target.value)}
                    placeholder="Ketik nama karyawan atau divisi..."
                    className="min-h-[42px] w-full border border-[#D4CCB8] bg-white pr-3 pl-9 text-sm text-[#1D2420] focus:border-[#13382C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="divide-y divide-[#EFE9DC]">
                {filteredCheckinList.length === 0 ? (
                  <p className="p-8 text-center text-sm text-[#6A756E]">
                    Tidak ada peserta yang cocok dengan pencarian.
                  </p>
                ) : (
                  filteredCheckinList.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                          <span className="text-base font-semibold text-[#1D2420]">
                            {entry.name}
                          </span>
                          <span className="text-xs text-[#6A756E]">
                            {entry.department} ·{' '}
                            {entry.status === 'hadir'
                              ? `Hadir (${entry.guestCount} orang)`
                              : 'Berhalangan Hadir'}
                          </span>
                        </div>
                        {entry.message ? (
                          <p className="mt-1 truncate text-xs text-[#5A665F]">“{entry.message}”</p>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={busyRsvpId === entry.id}
                          onClick={() => handleToggleCheckin(entry)}
                          className={`inline-flex min-h-[40px] items-center gap-1.5 border px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            entry.checkedIn
                              ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                              : 'border-[#13382C]/35 bg-white text-[#13382C] hover:bg-[#F3F8F5]'
                          }`}
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>{entry.checkedIn ? 'Sudah Check-In' : 'Tandai Check-In'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyRsvpId === entry.id}
                          onClick={() => handleDeleteRsvp(entry)}
                          aria-label={`Hapus RSVP ${entry.name}`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-[#D4CCB8] bg-white text-[#9B2C2C] hover:bg-[#FDF2F2] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : null}

        {/* TAB 2: Tema, Warna & Ornamen */}
        {activeTab === 'theme' ? (
          <ThemeCustomizer
            event={event}
            draftTheme={draftEvent.theme}
            saving={savingEvent}
            errorMsg={saveEventError}
            onChangeTheme={(nextTheme: ThemeConfig) =>
              setDraftEvent((prev) => ({ ...prev, theme: nextTheme }))
            }
            onSaveTheme={handleSaveTheme}
          />
        ) : null}

        {/* TAB 3: Galeri Kilas Balik & Musik Latar */}
        {activeTab === 'media' ? (
          <AdminMediaManager
            adminToken={adminToken}
            musicEnabled={draftEvent.musicEnabled}
            musicTrackId={draftEvent.musicTrackId}
            musicCustomTracks={draftEvent.musicCustomTracks}
            gallery={draftEvent.gallery}
            saving={savingEvent}
            errorMsg={saveEventError}
            onChangeMusicEnabled={(enabled: boolean) =>
              setDraftEvent((prev) => ({
                ...prev,
                musicEnabled: enabled,
                visibility: { ...prev.visibility, music: enabled },
              }))
            }
            onChangeMusicTrackId={(trackId: string) =>
              setDraftEvent((prev) => ({ ...prev, musicTrackId: trackId }))
            }
            onChangeMusicCustomTracks={(tracks: MusicTrackOption[]) =>
              setDraftEvent((prev) => ({ ...prev, musicCustomTracks: tracks }))
            }
            onChangeGallery={(nextGallery: GalleryConfig) =>
              setDraftEvent((prev) => ({ ...prev, gallery: nextGallery }))
            }
            onSaveMedia={handleSaveMedia}
            onTokenInvalid={() => onTokenChange(null)}
          />
        ) : null}

        {/* TAB 4: Pengaturan Tampilan Bagian (Section Visibility) */}
        {activeTab === 'visibility' ? (
          <AdminVisibilityPanel
            visibility={draftEvent.visibility}
            saving={savingEvent}
            errorMsg={saveEventError}
            onToggleSection={handleToggleVisibility}
            onEnableAll={handleEnableAllVisibility}
          />
        ) : null}

        {/* TAB 3: Generator Link Undangan Personal */}
        {activeTab === 'links' ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="border border-[#E5DEC9] bg-white p-6 sm:p-8 lg:col-span-6">
              <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
                Generator Tautan Personal
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-[#13382C]">
                Buat Link Undangan WhatsApp
              </h1>
              <p className="mt-2 text-sm text-[#4A554E]">
                Tautan personal menyapa nama &amp; divisi karyawan secara langsung saat undangan dibuka.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="gen-name"
                    className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
                  >
                    Nama Karyawan
                  </label>
                  <input
                    id="gen-name"
                    type="text"
                    value={genName}
                    onChange={(e) => setGenName(e.target.value)}
                    placeholder="Contoh: Sinta Pratiwi"
                    className="mt-1.5 min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#13382C] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="gen-dept"
                    className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
                  >
                    Divisi / Departemen
                  </label>
                  <select
                    id="gen-dept"
                    value={genDept}
                    onChange={(e) => setGenDept(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#13382C] focus:bg-white focus:outline-none"
                  >
                    {DEFAULT_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                    <option value="__manual__">Lainnya (tulis manual)</option>
                  </select>
                  {genDept === '__manual__' ? (
                    <input
                      type="text"
                      value={genManualDept}
                      onChange={(e) => setGenManualDept(e.target.value)}
                      placeholder="Tuliskan nama divisi..."
                      className="mt-2 min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#13382C] focus:bg-white focus:outline-none"
                    />
                  ) : null}
                </div>

                <div className="border border-[#E5DEC9] bg-[#FAF7F2] p-4">
                  <p className="text-xs font-semibold tracking-wider text-[#6A756E] uppercase">
                    Hasil Tautan Undangan
                  </p>
                  <p
                    className="mt-1.5 break-all font-mono text-xs text-[#13382C]"
                    data-testid="generated-invite-url"
                  >
                    {generatedInviteUrl}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySingleUrl}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#13382C] bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#13382C] hover:bg-[#F3F8F5] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedUrl ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span>{copiedUrl ? 'Tersalin' : 'Salin Tautan'}</span>
                  </button>

                  <a
                    href={sanitizeExternalUrl(waShareUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 bg-[#13382C] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] whitespace-nowrap shrink-0"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>Kirim via WhatsApp</span>
                  </a>

                  <a
                    href={generatedInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#D4CCB8] bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#2F3A34] hover:bg-[#EFE9DC] whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Pratinjau</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Bulk Generator */}
            <div className="border border-[#E5DEC9] bg-white p-6 sm:p-8 lg:col-span-6">
              <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
                Pembuatan Massal
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#13382C]">
                Daftar Link per Divisi (Batch)
              </h2>
              <p className="mt-1 text-sm text-[#4A554E]">
                Masukkan satu karyawan per baris dengan format: <code>Nama, Divisi</code>.
              </p>

              <label htmlFor="bulk-input" className="sr-only">
                Daftar Nama dan Divisi
              </label>
              <textarea
                id="bulk-input"
                rows={5}
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                className="mt-4 w-full border border-[#D4CCB8] bg-[#FAF7F2] p-3 font-mono text-xs text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
              />

              <div className="mt-4 flex items-center justify-between gap-4">
                <span className="text-xs text-[#6A756E]">{bulkLines.length} tautan siap dibagikan</span>
                <button
                  type="button"
                  onClick={handleCopyBulkUrls}
                  className="inline-flex min-h-[40px] items-center gap-2 border border-[#13382C] px-4 py-1.5 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5] cursor-pointer"
                >
                  {copiedBulk ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedBulk ? 'Semua Tersalin' : 'Salin Semua Tautan'}</span>
                </button>
              </div>

              <div className="mt-4 max-h-56 divide-y divide-[#EFE9DC] overflow-y-auto border border-[#E5DEC9]">
                {bulkLines.map((row, idx) => (
                  <div key={`${row.name}-${idx}`} className="p-3 text-xs">
                    <p className="font-semibold text-[#1D2420]">
                      {row.name} {row.department ? `— ${row.department}` : ''}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[#5A665F]">{row.url}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* TAB 3: Edit Detail Acara & Rundown */}
        {activeTab === 'event' ? (
          <form onSubmit={handleSaveEvent} className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
                  Pengaturan Konten Undangan
                </p>
                <h1 className="mt-1 font-serif text-3xl font-semibold text-[#13382C]">
                  Ubah Detail Acara, Rundown &amp; Dresscode
                </h1>
              </div>
              <button
                type="submit"
                disabled={savingEvent}
                className="min-h-[44px] bg-[#13382C] px-6 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60 cursor-pointer"
              >
                {savingEvent ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>

            {saveEventError ? (
              <p
                role="alert"
                className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-3 text-sm text-[#9B2C2C]"
              >
                {saveEventError}
              </p>
            ) : null}

            <div className="grid gap-8 lg:grid-cols-2">
              {/* Identitas & Sambutan */}
              <div className="space-y-4 border border-[#E5DEC9] bg-white p-6">
                <h2 className="font-serif text-2xl font-semibold text-[#13382C]">
                  Identitas &amp; Sambutan
                </h2>

                <div>
                  <label htmlFor="ev-company" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Nama Perusahaan
                  </label>
                  <input
                    id="ev-company"
                    type="text"
                    value={draftEvent.companyName}
                    onChange={(e) => setDraftEvent({ ...draftEvent, companyName: e.target.value })}
                    className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ev-title" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Judul Acara
                  </label>
                  <input
                    id="ev-title"
                    type="text"
                    value={draftEvent.eventTitle}
                    onChange={(e) => setDraftEvent({ ...draftEvent, eventTitle: e.target.value })}
                    className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ev-theme" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Tema Natal
                  </label>
                  <input
                    id="ev-theme"
                    type="text"
                    value={draftEvent.christmasTheme}
                    onChange={(e) => setDraftEvent({ ...draftEvent, christmasTheme: e.target.value })}
                    className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ev-greeting-head" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Judul Sambutan
                  </label>
                  <input
                    id="ev-greeting-head"
                    type="text"
                    value={draftEvent.greetingHeading}
                    onChange={(e) => setDraftEvent({ ...draftEvent, greetingHeading: e.target.value })}
                    className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ev-greeting-body" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Isi Sambutan Manajemen / Panitia
                  </label>
                  <textarea
                    id="ev-greeting-body"
                    rows={4}
                    value={draftEvent.greetingBody}
                    onChange={(e) => setDraftEvent({ ...draftEvent, greetingBody: e.target.value })}
                    className="mt-1 w-full border border-[#D4CCB8] bg-[#FAF7F2] p-3 text-sm"
                  />
                </div>
              </div>

              {/* Jadwal, Lokasi & Dresscode */}
              <div className="space-y-4 border border-[#E5DEC9] bg-white p-6">
                <h2 className="font-serif text-2xl font-semibold text-[#13382C]">
                  Waktu, Lokasi &amp; Dresscode
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ev-start" className="block text-xs font-semibold uppercase text-[#4A554E]">
                      Jam Mulai (WIB)
                    </label>
                    <input
                      id="ev-start"
                      type="datetime-local"
                      value={startLocal}
                      onChange={(e) => setStartLocal(e.target.value)}
                      className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="ev-end" className="block text-xs font-semibold uppercase text-[#4A554E]">
                      Jam Selesai (WIB)
                    </label>
                    <input
                      id="ev-end"
                      type="datetime-local"
                      value={endLocal}
                      onChange={(e) => setEndLocal(e.target.value)}
                      className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ev-venue" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Nama Gedung / Venue
                  </label>
                  <input
                    id="ev-venue"
                    type="text"
                    value={draftEvent.venueName}
                    onChange={(e) => setDraftEvent({ ...draftEvent, venueName: e.target.value })}
                    className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ev-room" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Ruangan / Hall
                  </label>
                  <input
                    id="ev-room"
                    type="text"
                    value={draftEvent.venueRoom}
                    onChange={(e) => setDraftEvent({ ...draftEvent, venueRoom: e.target.value })}
                    className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ev-address" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Alamat Lengkap
                  </label>
                  <input
                    id="ev-address"
                    type="text"
                    value={draftEvent.venueAddress}
                    onChange={(e) => setDraftEvent({ ...draftEvent, venueAddress: e.target.value })}
                    className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ev-maps" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Link Google Maps
                  </label>
                  <input
                    id="ev-maps"
                    type="url"
                    value={draftEvent.mapsUrl}
                    onChange={(e) => setDraftEvent({ ...draftEvent, mapsUrl: e.target.value })}
                    className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>

                <div className="border-t border-[#EFE9DC] pt-4 space-y-3">
                  <label htmlFor="ev-dresscode" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Jenis / Gaya Dress Code
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {DRESSCODE_STYLE_PRESETS.map((preset) => {
                      const active = draftEvent.dresscodeTitle === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setDraftEvent({ ...draftEvent, dresscodeTitle: preset })}
                          className={`min-h-[36px] border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                              : 'border-[#D4CCB8] bg-[#FAF7F2] text-[#2F3A34] hover:bg-white'
                          }`}
                        >
                          {preset}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    id="ev-dresscode"
                    type="text"
                    value={draftEvent.dresscodeTitle}
                    onChange={(e) => setDraftEvent({ ...draftEvent, dresscodeTitle: e.target.value })}
                    placeholder="Atau tulis gaya dress code khusus..."
                    className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>

                <div className="space-y-3 border border-[#E5DEC9] bg-[#FAF7F2] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase text-[#4A554E]">
                      Daftar Palet Warna Dress Code ({draftEvent.dresscodeSwatches.length})
                    </span>
                    <button
                      type="button"
                      onClick={addDresscodeSwatch}
                      disabled={draftEvent.dresscodeSwatches.length >= 12}
                      className="inline-flex min-h-[36px] items-center gap-1 border border-[#13382C] bg-white px-2.5 py-1 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5] disabled:opacity-45 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah Warna</span>
                    </button>
                  </div>

                  {draftEvent.dresscodeSwatches.length === 0 ? (
                    <p className="text-xs text-[#6A756E]">
                      Belum ada warna dipilih. Klik &ldquo;Tambah Warna&rdquo; untuk menampilkan contoh lingkaran warna.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {draftEvent.dresscodeSwatches.map((swatch, idx) => (
                        <div
                          key={`${idx}-${swatch.hex}`}
                          className="flex flex-wrap items-center gap-2 border border-[#E5DEC9] bg-white p-2.5 sm:flex-nowrap"
                        >
                          <label className="sr-only" htmlFor={`swatch-color-${idx}`}>
                            Pilih warna dresscode {idx + 1}
                          </label>
                          <input
                            id={`swatch-color-${idx}`}
                            type="color"
                            value={swatch.hex}
                            onChange={(e) =>
                              updateDresscodeSwatch(idx, 'hex', e.target.value.toUpperCase())
                            }
                            className="h-10 w-12 shrink-0 cursor-pointer border border-[#D4CCB8] bg-white p-0.5"
                          />
                          <span className="w-16 shrink-0 font-mono text-xs text-[#5A665F]">
                            {swatch.hex.toUpperCase()}
                          </span>
                          <label className="sr-only" htmlFor={`swatch-name-${idx}`}>
                            Nama warna dresscode {idx + 1}
                          </label>
                          <input
                            id={`swatch-name-${idx}`}
                            type="text"
                            value={swatch.name}
                            onChange={(e) => updateDresscodeSwatch(idx, 'name', e.target.value)}
                            placeholder="Nama warna (misal: Merah Marun)"
                            className="min-h-[40px] min-w-0 flex-1 border border-[#D4CCB8] bg-[#FAF7F2] px-2.5 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => removeDresscodeSwatch(idx)}
                            aria-label={`Hapus warna ${swatch.name || idx + 1}`}
                            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center border border-[#D4CCB8] bg-white text-[#9B2C2C] hover:bg-[#FDF2F2] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="ev-dressdesc" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Catatan Tambahan Dress Code
                  </label>
                  <textarea
                    id="ev-dressdesc"
                    rows={2}
                    value={draftEvent.dresscodeDescription}
                    onChange={(e) =>
                      setDraftEvent({ ...draftEvent, dresscodeDescription: e.target.value })
                    }
                    className="mt-1 w-full border border-[#D4CCB8] bg-[#FAF7F2] p-3 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ev-notes" className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Catatan Penting (1 poin per baris)
                  </label>
                  <textarea
                    id="ev-notes"
                    rows={4}
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    className="mt-1 w-full border border-[#D4CCB8] bg-[#FAF7F2] p-3 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Rundown Editor */}
            <div className="border border-[#E5DEC9] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-serif text-2xl font-semibold text-[#13382C]">
                  Editor Susunan Acara (Rundown)
                </h2>
                <button
                  type="button"
                  onClick={addRundownRow}
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#13382C] px-4 py-1.5 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Sesi</span>
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {draftEvent.rundown.map((item, idx) => (
                  <div
                    key={item.id}
                    className="grid gap-3 border border-[#E5DEC9] bg-[#FAF7F2] p-4 sm:grid-cols-12 sm:items-start"
                  >
                    <div className="sm:col-span-3">
                      <label className="block text-xs font-medium text-[#5A665F]">Jam</label>
                      <input
                        type="text"
                        value={item.time}
                        onChange={(e) => updateRundownRow(idx, 'time', e.target.value)}
                        className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-white px-2.5 font-mono text-xs"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="block text-xs font-medium text-[#5A665F]">Nama Sesi</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => updateRundownRow(idx, 'title', e.target.value)}
                        className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-white px-2.5 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="block text-xs font-medium text-[#5A665F]">Keterangan</label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateRundownRow(idx, 'description', e.target.value)}
                        className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-white px-2.5 text-sm"
                      />
                    </div>
                    <div className="flex items-end justify-end sm:col-span-1 sm:pt-5">
                      <button
                        type="button"
                        onClick={() => removeRundownRow(idx)}
                        aria-label={`Hapus sesi ${item.title}`}
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-[#D4CCB8] bg-white text-[#9B2C2C] hover:bg-[#FDF2F2] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </form>
        ) : null}
      </main>
    </div>
  );
}
