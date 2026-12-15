import { useState, type FormEvent } from 'react';
import { Check, Loader2, Sparkles, Wand2, X } from 'lucide-react';
import type {
  AiCopyFieldKey,
  AiCopyGenerateResponse,
  AiCopyTone,
  AiGeneratedCopy,
} from '../types/ai';
import type { EventConfig } from '../types/event';
import {
  AI_COPY_FIELD_OPTIONS,
  AI_TONE_OPTIONS,
  ALL_AI_COPY_FIELDS,
} from '../utils/aiCopy';
import { getCategoryMeta } from '../utils/eventTemplates';
import { THEME_PRESETS } from '../utils/theme';

interface AiCopyGeneratorModalProps {
  event: EventConfig;
  adminToken: string | null;
  aiEnabled?: boolean;
  onClose: () => void;
  onApplyCopy: (copy: AiGeneratedCopy, selectedFields: AiCopyFieldKey[]) => void;
}

function defaultToneForEvent(event: EventConfig): AiCopyTone {
  const cat = event.eventCategory || 'corporate_christmas';
  const preset = event.theme.presetId;
  if (preset === 'bali_dewata_prada') return 'hindu_bali';
  if (preset === 'emerald_islamic_geometric' || preset === 'moroccan_arabesque' || cat === 'khitanan_syukuran') {
    return 'islami';
  }
  if (cat === 'corporate_christmas' || preset === 'batak_ulos_gorga') return 'kristiani';
  if (cat === 'birthday' || preset === 'retro_pop_disco' || preset === 'kids_story_safari') {
    return 'ceria_santai';
  }
  if (cat === 'wedding') return 'puitis_hangat';
  return 'formal_santun';
}

function defaultNamesHint(event: EventConfig): string {
  if (event.eventCategory === 'wedding' && event.weddingProfile) {
    const b = event.weddingProfile.brideName?.trim();
    const g = event.weddingProfile.groomName?.trim();
    if (b && g) return `${b} & ${g}`;
  }
  if (event.celebrantProfile?.primaryName?.trim()) {
    return event.celebrantProfile.primaryName.trim();
  }
  return event.eventTitle || '';
}

export function AiCopyGeneratorModal({
  event,
  adminToken,
  aiEnabled = false,
  onClose,
  onApplyCopy,
}: AiCopyGeneratorModalProps) {
  const category = event.eventCategory || 'corporate_christmas';
  const categoryMeta = getCategoryMeta(category);
  const themePreset = THEME_PRESETS[event.theme.presetId];

  const [tone, setTone] = useState<AiCopyTone>(() => defaultToneForEvent(event));
  const [namesOrTitle, setNamesOrTitle] = useState(() => defaultNamesHint(event));
  const [extraNotes, setExtraNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiCopyGenerateResponse | null>(null);
  const [selectedFields, setSelectedFields] = useState<AiCopyFieldKey[]>([...ALL_AI_COPY_FIELDS]);

  const allSelected = selectedFields.length === ALL_AI_COPY_FIELDS.length;

  const toggleField = (key: AiCopyFieldKey) => {
    setSelectedFields((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleToggleAll = () => {
    setSelectedFields(allSelected ? [] : [...ALL_AI_COPY_FIELDS]);
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminToken && adminToken !== 'cookie-session') {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      const res = await fetch('/api/ai/generate-copy', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          eventCategory: category,
          themeId: event.theme.presetId,
          tone,
          namesOrTitle: namesOrTitle.trim(),
          extraNotes: extraNotes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menghasilkan teks undangan.');
        return;
      }
      setResult(data as AiCopyGenerateResponse);
    } catch {
      setError('Gagal menghubungi server untuk generate teks AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!result || selectedFields.length === 0) return;
    onApplyCopy(result.copy, selectedFields);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Generate Teks Otomatis dengan AI"
      data-testid="ai-copy-modal"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden border border-[#E5DEC9] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5DEC9] bg-[#FAF7F2] px-5 py-4">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-1 h-5 w-5 shrink-0 text-[#7E632E]" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7E632E]">
                AI Copywriting Generator {aiEnabled ? '· Gemini API Aktif' : '· Mode Smart Fallback'}
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
                Generate Teks Undangan Otomatis
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal AI"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#D4CCB8] bg-white text-[#1D2420] hover:bg-[#EFE9DC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Context summary */}
          <div className="flex flex-wrap items-center gap-2 border border-[#E5DEC9] bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#2F3A34]">
            <span>
              Acara: <strong className="text-[#13382C]">{categoryMeta.shortLabel}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Tema: <strong className="text-[#13382C]">{themePreset?.name || event.theme.presetId}</strong>
            </span>
            {themePreset?.regionOrOrigin ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#7E632E]">{themePreset.regionOrOrigin}</span>
              </>
            ) : null}
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            {/* Gaya Bahasa / Nuansa */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#2F3A34]">
                1. Pilih Gaya Bahasa / Nuansa
              </label>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {AI_TONE_OPTIONS.map((opt) => {
                  const active = tone === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTone(opt.id)}
                      aria-pressed={active}
                      className={`min-h-[42px] cursor-pointer border p-2.5 text-left transition-colors ${
                        active
                          ? 'border-[#13382C] bg-[#F3F8F5]'
                          : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#F3EDE2]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#1D2420]">{opt.label}</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#5A665F]">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nama Utama & Catatan Tambahan */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ai-names-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#2F3A34]"
                >
                  2. Nama Utama / Judul Singkat
                </label>
                <input
                  id="ai-names-input"
                  type="text"
                  maxLength={120}
                  value={namesOrTitle}
                  onChange={(e) => setNamesOrTitle(e.target.value)}
                  placeholder="Contoh: Budi & Ani / Ulang Tahun Ke-5 Kenzo"
                  className="mt-1.5 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ai-notes-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#2F3A34]"
                >
                  3. Catatan Tambahan (Opsional)
                </label>
                <input
                  id="ai-notes-input"
                  type="text"
                  maxLength={400}
                  value={extraNotes}
                  onChange={(e) => setExtraNotes(e.target.value)}
                  placeholder="Contoh: Acara intimate di kebun, mohon hadir tepat waktu"
                  className="mt-1.5 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {error ? (
              <p
                role="alert"
                className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#9B2C2C]"
              >
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-[#5A665F]">
                Hasil teks akan dimasukkan ke form editor dan tetap bebas Anda ubah sebelum disimpan.
              </p>
              <button
                type="submit"
                disabled={loading}
                data-testid="ai-generate-now-btn"
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 bg-[#13382C] px-5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="h-4 w-4" />
                )}
                <span>{loading ? 'Menyusun Teks Undangan...' : 'Generate Teks Sekarang'}</span>
              </button>
            </div>
          </form>

          {/* Generated Result Preview + Selective Field Checkboxes */}
          {result ? (
            <div
              data-testid="ai-copy-result"
              className="space-y-4 border-t border-[#E5DEC9] pt-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      result.source === 'gemini'
                        ? 'bg-[#13382C] text-[#DEC07C]'
                        : 'bg-[#F3EDE2] text-[#7E632E]'
                    }`}
                  >
                    {result.source === 'gemini'
                      ? `Gemini AI (${result.model || 'gemini-2.5-flash'})`
                      : 'Smart Preset Fallback'}
                  </span>
                  <span className="text-xs font-semibold text-[#13382C]">
                    Pratinjau Hasil Teks
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleToggleAll}
                  className="cursor-pointer text-xs font-semibold text-[#13382C] underline underline-offset-4"
                >
                  {allSelected ? 'Kosongkan Pilihan' : 'Pilih Semua Field'}
                </button>
              </div>

              {result.notice ? (
                <p className="border border-[#7E632E]/35 bg-[#FFFDF7] px-3.5 py-2.5 text-xs text-[#5C471E]">
                  {result.notice}
                </p>
              ) : null}

              {/* Preview Box */}
              <div className="space-y-3 border border-[#E5DEC9] bg-[#FAF7F2] p-4 text-xs text-[#2F3A34]">
                <div>
                  <span className="font-semibold uppercase text-[#7E632E]">Judul &amp; Subjudul:</span>
                  <p className="mt-0.5 font-serif text-base font-semibold text-[#13382C]">
                    {result.copy.eventTitle}
                  </p>
                  <p className="text-[#4A554E]">{result.copy.eventSubtitle}</p>
                </div>

                <div className="border-t border-[#E5DEC9] pt-2.5">
                  <span className="font-semibold uppercase text-[#7E632E]">Salam &amp; Sambutan:</span>
                  <p className="mt-0.5 font-semibold text-[#1D2420]">{result.copy.openingGreeting}</p>
                  <p className="mt-1 leading-relaxed">{result.copy.invitationLead}</p>
                </div>

                <div className="border-t border-[#E5DEC9] pt-2.5">
                  <span className="font-semibold uppercase text-[#7E632E]">Kutipan / Doa:</span>
                  <p className="mt-0.5 italic text-[#13382C]">“{result.copy.quoteOrPrayer}”</p>
                  <p className="text-[11px] text-[#5A665F]">— {result.copy.quoteSource}</p>
                </div>

                <div className="grid grid-cols-1 gap-2 border-t border-[#E5DEC9] pt-2.5 sm:grid-cols-2">
                  <div>
                    <span className="font-semibold uppercase text-[#7E632E]">Label Sesi:</span>
                    <p className="mt-0.5">
                      1) {result.copy.sessionLabels.session1} · 2) {result.copy.sessionLabels.session2}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold uppercase text-[#7E632E]">Dress Code:</span>
                    <p className="mt-0.5 font-semibold">{result.copy.dressCodeTitle}</p>
                    <p className="text-[#5A665F]">{result.copy.dressCodeNote}</p>
                  </div>
                </div>

                <div className="border-t border-[#E5DEC9] pt-2.5">
                  <span className="font-semibold uppercase text-[#7E632E]">Teks Penutup:</span>
                  <p className="mt-0.5">{result.copy.closingText}</p>
                </div>

                <div className="border-t border-[#E5DEC9] pt-2.5">
                  <span className="font-semibold uppercase text-[#7E632E]">Template Pesan WhatsApp:</span>
                  <pre className="mt-1 whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-[#4A554E]">
                    {result.copy.whatsappMessageTemplate}
                  </pre>
                </div>
              </div>

              {/* Selective Field Checkboxes */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2F3A34]">
                  Pilih Bagian yang Ingin Diterapkan ke Editor:
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {AI_COPY_FIELD_OPTIONS.map((opt) => {
                    const checked = selectedFields.includes(opt.key);
                    return (
                      <label
                        key={opt.key}
                        className={`flex cursor-pointer items-start gap-2.5 border p-2.5 text-xs ${
                          checked
                            ? 'border-[#13382C] bg-[#F3F8F5]'
                            : 'border-[#E5DEC9] bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleField(opt.key)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[#13382C]"
                        />
                        <span>
                          <strong className="block text-[#1D2420]">{opt.label}</strong>
                          <span className="text-[11px] text-[#5A665F]">{opt.description}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer Actions */}
        {result ? (
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E5DEC9] bg-[#FAF7F2] px-5 py-3.5">
            <span className="text-xs text-[#5A665F]">
              {selectedFields.length} dari {ALL_AI_COPY_FIELDS.length} bagian dipilih
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] cursor-pointer border border-[#D4CCB8] bg-white px-4 py-2 text-xs font-semibold text-[#2F3A34] hover:bg-[#EFE9DC]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={selectedFields.length === 0}
                onClick={handleApply}
                data-testid="ai-apply-fields-btn"
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 bg-[#13382C] px-5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                <span>
                  {allSelected
                    ? 'Terapkan ke Semua Field'
                    : `Terapkan ${selectedFields.length} Bagian Terpilih`}
                </span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
