import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  MessageSquareShare,
  Play,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import type { BatchGuestItem, EventConfig, WhatsAppForwarderConfig } from '../types/event';
import { getCategoryMeta } from '../utils/eventTemplates';
import {
  buildBatchGuestCsvTemplate,
  buildPersonalizedInviteUrl,
  buildWhatsAppMessage,
  buildWhatsAppShareUrl,
  normalizeWhatsAppPhone,
  parseBatchGuestText,
} from '../utils/invitation';

interface BatchWhatsAppForwarderProps {
  event: EventConfig;
  invitationSlug?: string;
  config: WhatsAppForwarderConfig;
  saving: boolean;
  onSaveConfig: (next: WhatsAppForwarderConfig, notice?: string) => Promise<void> | void;
}

export function BatchWhatsAppForwarder({
  event,
  invitationSlug,
  config,
  saving,
  onSaveConfig,
}: BatchWhatsAppForwarderProps) {
  const meta = getCategoryMeta(event.eventCategory);
  const defaultOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  const [selfPhoneInput, setSelfPhoneInput] = useState(config.selfPhone);
  const [baseUrlInput, setBaseUrlInput] = useState(config.baseUrl);
  const [guests, setGuests] = useState<BatchGuestItem[]>(config.guests);

  useEffect(() => {
    setSelfPhoneInput(config.selfPhone);
    setBaseUrlInput(config.baseUrl);
    setGuests(config.guests);
  }, [config]);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState(meta.groupDefaultOptions[0] || '');
  const [pasteInput, setPasteInput] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'sent'>('all');
  const [expandedPreviewId, setExpandedPreviewId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const effectiveBaseUrl = useMemo(() => {
    const trimmed = baseUrlInput.trim();
    if (!trimmed) return defaultOrigin;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return trimmed.replace(/\/+$/, '');
      }
    } catch {
      // Fallback to window origin
    }
    return defaultOrigin;
  }, [baseUrlInput, defaultOrigin]);

  const normalizedPhone = normalizeWhatsAppPhone(selfPhoneInput);

  const persist = (
    nextGuests: BatchGuestItem[],
    notice?: string,
    nextPhone = selfPhoneInput,
    nextBase = baseUrlInput
  ) => {
    const payload: WhatsAppForwarderConfig = {
      selfPhone: normalizeWhatsAppPhone(nextPhone),
      baseUrl: nextBase.trim(),
      guests: nextGuests,
    };
    setGuests(nextGuests);
    void onSaveConfig(payload, notice);
  };

  const sentCount = useMemo(() => guests.filter((g) => g.status === 'sent').length, [guests]);
  const pendingGuests = useMemo(() => guests.filter((g) => g.status === 'pending'), [guests]);
  const nextPendingGuest = pendingGuests[0] || null;

  const filteredGuests = useMemo(() => {
    return guests
      .map((guest, index) => ({ guest, index }))
      .filter(({ guest }) => (filterStatus === 'all' ? true : guest.status === filterStatus));
  }, [guests, filterStatus]);

  const handleAddSingle = () => {
    setLocalError(null);
    const trimmedName = newName.trim();
    if (!trimmedName) {
      setLocalError('Masukkan nama tamu terlebih dahulu.');
      return;
    }
    const item: BatchGuestItem = {
      id: `bg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmedName.slice(0, 100),
      categoryOrDept: newCategory.trim().slice(0, 80),
      status: 'pending',
      sentAt: null,
    };
    const next = [...guests, item].slice(0, 300);
    setNewName('');
    persist(next, `Tamu "${item.name}" ditambahkan ke antrean.`);
  };

  const appendParsedGuests = (
    parsed: Array<Pick<BatchGuestItem, 'name' | 'categoryOrDept'>>,
    noticeMessage: (addedCount: number) => string
  ) => {
    const remainingSlots = Math.max(0, 300 - guests.length);
    const itemsToAdd = parsed.slice(0, remainingSlots);
    if (itemsToAdd.length === 0) {
      setLocalError('Antrean tamu sudah mencapai batas maksimal 300 tamu.');
      return;
    }

    const newItems: BatchGuestItem[] = itemsToAdd.map((row, idx) => ({
      id: `bg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      name: row.name,
      categoryOrDept: row.categoryOrDept,
      status: 'pending',
      sentAt: null,
    }));
    const next = [...guests, ...newItems];
    const msg = noticeMessage(newItems.length);
    setLocalNotice(msg);
    persist(next, msg);
  };

  const handleImportPaste = () => {
    setLocalError(null);
    setLocalNotice(null);
    const parsed = parseBatchGuestText(pasteInput);
    if (parsed.length === 0) {
      setLocalError('Tidak ada baris tamu yang valid. Gunakan format: Nama, Divisi/Kategori');
      return;
    }
    setPasteInput('');
    appendParsedGuests(parsed, (count) => `${count} tamu berhasil ditambahkan ke antrean.`);
  };

  const handleDownloadCsvTemplate = () => {
    setLocalError(null);
    const csvContent = buildBatchGuestCsvTemplate(event.eventCategory);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template-daftar-tamu.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setLocalNotice('Template CSV (template-daftar-tamu.csv) berhasil diunduh.');
  };

  const handleCsvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLocalError(null);
    setLocalNotice(null);
    try {
      const text = await file.text();
      const parsed = parseBatchGuestText(text);
      if (parsed.length === 0) {
        setLocalError('File CSV kosong atau tidak memiliki kolom Nama yang valid.');
        return;
      }
      appendParsedGuests(
        parsed,
        (count) => `${count} tamu dari "${file.name}" berhasil diimpor ke antrean.`
      );
    } catch {
      setLocalError('Gagal membaca file CSV. Pastikan file berformat .csv atau .txt.');
    }
  };

  const triggerSendGuestToSelfWa = (guest: BatchGuestItem) => {
    setLocalError(null);
    if (!normalizedPhone || normalizedPhone.length < 8) {
      setLocalError(
        'Masukkan Nomor WA Tujuan Sendiri / Koordinator terlebih dahulu (contoh: 628123456789).'
      );
      phoneInputRef.current?.focus();
      return;
    }

    const inviteUrl = buildPersonalizedInviteUrl(
      effectiveBaseUrl,
      guest.name,
      guest.categoryOrDept,
      invitationSlug
    );
    const waUrl = buildWhatsAppShareUrl(
      event,
      guest.name,
      guest.categoryOrDept,
      inviteUrl,
      normalizedPhone
    );

    window.open(waUrl, '_blank', 'noopener,noreferrer');

    const nowIso = new Date().toISOString();
    const next = guests.map((item) =>
      item.id === guest.id ? { ...item, status: 'sent' as const, sentAt: nowIso } : item
    );
    persist(next, `Pesan untuk ${guest.name} dibuka di WA Anda & ditandai Terkirim.`);
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      setLocalError('Clipboard tidak tersedia. Silakan salin teks secara manual.');
    }
  };

  const handleToggleStatus = (guestId: string) => {
    const next = guests.map((item) => {
      if (item.id !== guestId) return item;
      const nextStatus = item.status === 'sent' ? ('pending' as const) : ('sent' as const);
      return {
        ...item,
        status: nextStatus,
        sentAt: nextStatus === 'sent' ? new Date().toISOString() : null,
      };
    });
    persist(next);
  };

  const handleRemoveGuest = (guestId: string) => {
    const next = guests.filter((item) => item.id !== guestId);
    persist(next);
  };

  const handleResetStatuses = () => {
    const next = guests.map((item) => ({ ...item, status: 'pending' as const, sentAt: null }));
    persist(next, 'Semua status pengiriman direset menjadi Belum Dikirim.');
  };

  const handleClearAll = () => {
    persist([], 'Daftar antrean tamu dikosongkan.');
  };

  return (
    <div className="space-y-6 border border-[#E5DEC9] bg-white p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EFE9DC] pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
            Batch WhatsApp Forwarder
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
            Kirim Per Tamu Terpisah ke 1 Nomor WA Sendiri
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#4A554E] sm:text-sm">
            Setiap tamu dibuatkan 1 bubble chat personal tersendiri (tidak digabung) ke nomor WhatsApp Anda/koordinator, sehingga tinggal Anda forward satu per satu ke kontak tamu terkait.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-1.5 font-mono text-xs font-semibold text-[#13382C]">
            {sentCount} / {guests.length} Terkirim
          </span>
          {saving ? (
            <span className="text-xs text-[#6A756E]">Menyimpan...</span>
          ) : null}
        </div>
      </div>

      {/* Step 1: Nomor WA Sendiri & Base URL */}
      <div className="grid gap-4 border border-[#E5DEC9] bg-[#FAF7F2] p-4 sm:grid-cols-12 sm:p-5">
        <div className="sm:col-span-5">
          <label
            htmlFor="wa-self-phone"
            className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
          >
            Nomor WA Tujuan Sendiri / Koordinator
          </label>
          <input
            ref={phoneInputRef}
            id="wa-self-phone"
            type="tel"
            value={selfPhoneInput}
            onChange={(e) => setSelfPhoneInput(e.target.value)}
            onBlur={() => {
              if (normalizedPhone !== config.selfPhone) {
                persist(guests, 'Nomor WA tujuan tersimpan otomatis.');
              }
            }}
            placeholder="Contoh: 6281234567890 atau 0812..."
            className="mt-1.5 min-h-[42px] w-full border border-[#D4CCB8] bg-white px-3 text-sm font-mono focus:border-[#13382C] focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-[#5A665F]">
            {normalizedPhone
              ? `Format aktif: wa.me/${normalizedPhone}`
              : 'Awali 628xxx atau 08xxx (otomatis dikonversi ke 628xxx).'}
          </p>
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor="wa-base-url"
            className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
          >
            Base URL Undangan (Opsional)
          </label>
          <input
            id="wa-base-url"
            type="url"
            value={baseUrlInput}
            onChange={(e) => setBaseUrlInput(e.target.value)}
            onBlur={() => {
              if (baseUrlInput.trim() !== config.baseUrl) {
                persist(guests, 'Base URL undangan tersimpan otomatis.');
              }
            }}
            placeholder={defaultOrigin}
            className="mt-1.5 min-h-[42px] w-full border border-[#D4CCB8] bg-white px-3 text-xs font-mono focus:border-[#13382C] focus:outline-none"
          />
          <p className="mt-1 truncate text-[11px] text-[#5A665F]">
            URL digunakan: {effectiveBaseUrl}
          </p>
        </div>

        <div className="flex items-end sm:col-span-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => persist(guests, 'Pengaturan nomor WA tujuan & domain tersimpan.')}
            className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 border border-[#13382C] bg-white px-3 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Simpan Pengaturan</span>
          </button>
        </div>
      </div>

      {localError ? (
        <p role="alert" className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-2.5 text-xs font-medium text-[#9B2C2C]">
          {localError}
        </p>
      ) : null}
      {localNotice ? (
        <p role="status" className="border border-[#13382C]/25 bg-[#F3F8F5] px-4 py-2.5 text-xs font-medium text-[#13382C]">
          {localNotice}
        </p>
      ) : null}

      {/* Step 2: Tambah Tamu (Manual 1 Baris / Paste Massal / Impor CSV) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 border border-[#E5DEC9] p-4 sm:p-5 lg:col-span-5">
          <h3 className="text-sm font-semibold text-[#13382C]">Tambah Tamu Manual</h3>
          <div className="space-y-3">
            <div>
              <label htmlFor="batch-add-name" className="block text-[11px] font-semibold uppercase text-[#4A554E]">
                Nama Tamu
              </label>
              <input
                id="batch-add-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: Sinta Pratiwi"
                className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm focus:border-[#13382C] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="batch-add-cat" className="block text-[11px] font-semibold uppercase text-[#4A554E]">
                {meta.groupFieldLabel} (Opsional)
              </label>
              <input
                id="batch-add-cat"
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder={`Contoh: ${meta.groupDefaultOptions[0] || 'Keluarga'}`}
                className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm focus:border-[#13382C] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleAddSingle}
              className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 bg-[#13382C] px-4 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah ke Antrean</span>
            </button>
          </div>
        </div>

        <div className="space-y-3 border border-[#E5DEC9] p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#13382C]">Paste Massal atau Impor CSV</h3>
              <p className="text-[11px] text-[#5A665F]">
                1 tamu per baris dengan format <code>Nama, {meta.groupFieldLabel}</code>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadCsvTemplate}
                data-testid="download-csv-template-btn"
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#13382C] hover:bg-[#EFE9DC]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Template CSV</span>
              </button>
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv,.txt,text/csv,text/plain"
                onChange={handleCsvUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                data-testid="import-csv-btn"
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#13382C] bg-white px-3 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Impor CSV</span>
              </button>
            </div>
          </div>

          <label htmlFor="batch-paste-input" className="sr-only">
            Paste daftar tamu
          </label>
          <textarea
            id="batch-paste-input"
            rows={4}
            value={pasteInput}
            onChange={(e) => setPasteInput(e.target.value)}
            placeholder={`Budi Santoso, ${meta.groupDefaultOptions[0] || 'Keluarga'}\nDewi Lestari, ${meta.groupDefaultOptions[1] || 'Sahabat'}`}
            className="w-full border border-[#D4CCB8] bg-[#FAF7F2] p-3 font-mono text-xs text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
          />

          <button
            type="button"
            onClick={handleImportPaste}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 border border-[#13382C] bg-[#FAF7F2] px-4 text-xs font-semibold text-[#13382C] hover:bg-[#EFE9DC]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambahkan Daftar ke Antrean</span>
          </button>
        </div>
      </div>

      {/* Step 3: Tombol Antrean Utama (Kirim Berikutnya) & Kontrol Daftar */}
      <div className="flex flex-col justify-between gap-3 border border-[#13382C]/25 bg-[#F3F8F5] p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-[#13382C]">
            {nextPendingGuest
              ? `Antrean berikutnya: ${nextPendingGuest.name}${nextPendingGuest.categoryOrDept ? ` (${nextPendingGuest.categoryOrDept})` : ''}`
              : guests.length > 0
                ? 'Semua tamu di daftar sudah diproses ke WA Anda!'
                : 'Belum ada tamu di antrean.'}
          </p>
          <p className="mt-0.5 text-[11px] text-[#4A554E]">
            Klik 1x per tamu untuk membuka tab WhatsApp ke nomor Anda tanpa terblokir pop-up browser.
          </p>
        </div>

        <button
          type="button"
          disabled={!nextPendingGuest}
          onClick={() => {
            if (nextPendingGuest) {
              triggerSendGuestToSelfWa(nextPendingGuest);
            }
          }}
          data-testid="batch-next-send-btn"
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 bg-[#13382C] px-5 py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
        >
          <Play className="h-4 w-4" />
          <span>
            {sentCount === 0
              ? 'Mulai Antrean Kirim ke WA Sendiri'
              : `Kirim Berikutnya (${pendingGuests.length} tersisa)`}
          </span>
        </button>
      </div>

      {/* Filter & Bulk Reset */}
      {guests.length > 0 ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 border border-[#E5DEC9] bg-[#FAF7F2] p-1">
              {[
                { key: 'all' as const, label: `Semua (${guests.length})` },
                { key: 'pending' as const, label: `Belum (${pendingGuests.length})` },
                { key: 'sent' as const, label: `Terkirim (${sentCount})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterStatus(tab.key)}
                  className={`min-h-[34px] cursor-pointer px-3 text-xs font-medium ${
                    filterStatus === tab.key
                      ? 'bg-[#13382C] text-[#FAF7F2]'
                      : 'text-[#5A665F] hover:text-[#1D2420]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleResetStatuses}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#D4CCB8] bg-white px-3 text-xs font-medium text-[#2F3A34] hover:bg-[#FAF7F2]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Status</span>
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#9B2C2C]/35 bg-white px-3 text-xs font-medium text-[#9B2C2C] hover:bg-[#FDF2F2]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus Semua</span>
              </button>
            </div>
          </div>

          <div className="max-h-[480px] divide-y divide-[#EFE9DC] overflow-y-auto border border-[#E5DEC9]">
            {filteredGuests.map(({ guest, index }) => {
              const inviteUrl = buildPersonalizedInviteUrl(
                effectiveBaseUrl,
                guest.name,
                guest.categoryOrDept,
                invitationSlug
              );
              const message = buildWhatsAppMessage(event, guest.name, guest.categoryOrDept, inviteUrl);
              const isSent = guest.status === 'sent';
              const isPreviewOpen = expandedPreviewId === guest.id;

              return (
                <div key={guest.id} className="space-y-3 p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="border border-[#D4CCB8] bg-[#FAF7F2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#13382C]">
                          {index + 1}/{guests.length}
                        </span>
                        <span className="truncate text-sm font-semibold text-[#1D2420]">
                          {guest.name}
                        </span>
                        {guest.categoryOrDept ? (
                          <span className="text-xs text-[#5A665F]">· {guest.categoryOrDept}</span>
                        ) : null}
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold ${
                            isSent
                              ? 'bg-[#E6F4EA] text-[#137333]'
                              : 'bg-[#FEF7E0] text-[#8A5A00]'
                          }`}
                        >
                          {isSent ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Terkirim ke WA Sendiri</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3" />
                              <span>Belum Dikirim</span>
                            </>
                          )}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-mono text-[11px] text-[#5A665F]">
                        {inviteUrl}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => triggerSendGuestToSelfWa(guest)}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 bg-[#13382C] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Kirim Per Tamu ke WA Sendiri</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          void handleCopyText(`msg-${guest.id}`, message);
                        }}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 border border-[#D4CCB8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2F3A34] hover:bg-[#FAF7F2]"
                      >
                        {copiedKey === `msg-${guest.id}` ? (
                          <Check className="h-3.5 w-3.5 text-[#13382C]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedKey === `msg-${guest.id}` ? 'Tersalin' : 'Salin Pesan'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPreviewId((prev) => (prev === guest.id ? null : guest.id))
                        }
                        aria-label="Pratinjau pesan WhatsApp"
                        className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center border border-[#D4CCB8] bg-white text-[#2F3A34] hover:bg-[#FAF7F2]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(guest.id)}
                        title={isSent ? 'Tandai belum dikirim' : 'Tandai sudah dikirim'}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 border border-[#D4CCB8] bg-white px-2.5 py-1.5 text-xs text-[#5A665F] hover:bg-[#FAF7F2]"
                      >
                        <MessageSquareShare className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{isSent ? 'Undo' : 'Tandai'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveGuest(guest.id)}
                        aria-label={`Hapus ${guest.name}`}
                        className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center border border-[#D4CCB8] bg-white text-[#9B2C2C] hover:bg-[#FDF2F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {isPreviewOpen ? (
                    <pre className="whitespace-pre-wrap border border-[#E5DEC9] bg-[#FAF7F2] p-3 font-sans text-xs leading-relaxed text-[#2F3A34]">
                      {message}
                    </pre>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
