import { useMemo, useState, type FormEvent } from 'react';
import { Sparkles, X } from 'lucide-react';
import { generateCopywritingPreset } from '../data/contentPresets';
import type { AiCopyGenerateResponse, AiCopyTone } from '../types/ai';
import type { EventCategory, ThemePresetId } from '../types/event';
import type { InvitationProject } from '../types/saas';
import {
  AI_TONE_OPTIONS,
  ALL_AI_COPY_FIELDS,
  applyAiCopyToEventDraft,
} from '../utils/aiCopy';
import { EVENT_CATEGORY_LIST } from '../utils/eventTemplates';
import { THEME_PRESETS, THEME_PRESET_LIST } from '../utils/theme';

interface CreateInvitationModalProps {
  authToken: string | null;
  aiEnabled?: boolean;
  defaultOrganizerName: string;
  onClose: () => void;
  onCreated: (project: InvitationProject) => void;
}

function slugifyInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+/, '')
    .slice(0, 60);
}

export function CreateInvitationModal({
  authToken,
  aiEnabled = false,
  defaultOrganizerName,
  onClose,
  onCreated,
}: CreateInvitationModalProps) {
  const [eventCategory, setEventCategory] = useState<EventCategory>('wedding');
  const [presetId, setPresetId] = useState<ThemePresetId>('jawa_klasik_gebyok');
  const [slug, setSlug] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [companyName, setCompanyName] = useState(defaultOrganizerName);
  const [useAiInitialCopy, setUseAiInitialCopy] = useState(aiEnabled);
  const [aiTone, setAiTone] = useState<AiCopyTone>('formal_santun');
  const [aiExtraNotes, setAiExtraNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewCopy = useMemo(
    () => generateCopywritingPreset(eventCategory, presetId),
    [eventCategory, presetId]
  );

  const sortedThemes = useMemo(() => {
    return [...THEME_PRESET_LIST].sort((a, b) => {
      const aMatch = a.category === eventCategory ? 0 : 1;
      const bMatch = b.category === eventCategory ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [eventCategory]);

  const handleCategoryChange = (nextCategory: EventCategory) => {
    setEventCategory(nextCategory);
    const defaultPreset: ThemePresetId =
      nextCategory === 'wedding'
        ? 'jawa_klasik_gebyok'
        : nextCategory === 'birthday'
          ? 'festive_confetti_balloons'
          : nextCategory === 'khitanan_syukuran'
            ? 'emerald_islamic_geometric'
            : nextCategory === 'general_event'
              ? 'editorial_vogue_monochrome'
              : 'classic_crimson_pine';
    setPresetId(defaultPreset);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanSlug = slugifyInput(slug).replace(/-+$/, '');
    if (cleanSlug.length < 3) {
      setError('Slug URL unik minimal 3 karakter (contoh: pernikahan-budi-ani).');
      return;
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const res = await fetch('/api/invitations', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          slug: cleanSlug,
          eventCategory,
          presetId,
          eventTitle: eventTitle.trim() || previewCopy.eventTitle,
          companyName: companyName.trim() || previewCopy.companyName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal membuat undangan baru.');
        return;
      }

      let finalProject = data.invitation as InvitationProject;

      // Optional AI initial copy generation when enabled & checked
      if (aiEnabled && useAiInitialCopy) {
        try {
          const aiRes = await fetch('/api/ai/generate-copy', {
            method: 'POST',
            headers,
            credentials: 'include',
            body: JSON.stringify({
              eventCategory,
              themeId: presetId,
              tone: aiTone,
              namesOrTitle: eventTitle.trim() || previewCopy.eventTitle,
              extraNotes: aiExtraNotes.trim(),
            }),
          });
          if (aiRes.ok) {
            const aiData = (await aiRes.json()) as AiCopyGenerateResponse;
            if (aiData.ok && aiData.copy) {
              const enrichedEvent = applyAiCopyToEventDraft(
                finalProject.event,
                aiData.copy,
                ALL_AI_COPY_FIELDS
              );
              const saveRes = await fetch(`/api/invitations/${encodeURIComponent(finalProject.id)}`, {
                method: 'PUT',
                headers,
                credentials: 'include',
                body: JSON.stringify(enrichedEvent),
              });
              if (saveRes.ok) {
                const saveData = await saveRes.json();
                finalProject = (saveData.invitation as InvitationProject) || {
                  ...finalProject,
                  event: enrichedEvent,
                };
              }
            }
          }
        } catch {
          // Keep preset copy if AI call times out
        }
      }

      onCreated(finalProject);
    } catch {
      setError('Gagal menghubungi server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buat Undangan Baru"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/65 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden border border-[#E5DEC9] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5DEC9] bg-[#FAF7F2] px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7E632E]">
              Proyek Undangan Terisolasi
            </p>
            <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
              Buat Undangan Digital Baru
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#D4CCB8] bg-white text-[#1D2420] hover:bg-[#EFE9DC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* 1. Slug Unik */}
          <div>
            <label
              htmlFor="new-inv-slug"
              className="block text-xs font-semibold uppercase tracking-wider text-[#2F3A34]"
            >
              Slug Tautan Unik (/u/:slug)
            </label>
            <div className="mt-1.5 flex items-center border border-[#D4CCB8] bg-[#FAF7F2] focus-within:border-[#13382C] focus-within:bg-white">
              <span className="border-r border-[#D4CCB8] px-3 py-2.5 font-mono text-xs text-[#5A665F]">
                /u/
              </span>
              <input
                id="new-inv-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugifyInput(e.target.value))}
                placeholder="pernikahan-budi-ani"
                className="min-h-[42px] w-full bg-transparent px-3 font-mono text-sm text-[#1D2420] focus:outline-none"
              />
            </div>
            <p className="mt-1 text-[11px] text-[#5A665F]">
              Hanya huruf kecil, angka, dan tanda hubung (-). Data tamu, foto, dan RSVP akan 100% terisolasi pada alamat ini.
            </p>
          </div>

          {/* 2. Jenis Acara */}
          <div>
            <label
              htmlFor="new-inv-category"
              className="block text-xs font-semibold uppercase tracking-wider text-[#2F3A34]"
            >
              Jenis Acara
            </label>
            <select
              id="new-inv-category"
              value={eventCategory}
              onChange={(e) => handleCategoryChange(e.target.value as EventCategory)}
              className="mt-1.5 min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
            >
              {EVENT_CATEGORY_LIST.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Tema Visual & Budaya */}
          <div>
            <label
              htmlFor="new-inv-theme"
              className="block text-xs font-semibold uppercase tracking-wider text-[#2F3A34]"
            >
              Tema Visual &amp; Budaya ({THEME_PRESET_LIST.length} Pilihan)
            </label>
            <select
              id="new-inv-theme"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value as ThemePresetId)}
              className="mt-1.5 min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
            >
              {sortedThemes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} {t.regionOrOrigin ? `(${t.regionOrOrigin})` : `— ${t.tagline}`}
                </option>
              ))}
            </select>
            <div className="mt-2 flex items-center gap-2 text-[11px] text-[#5A665F]">
              <span
                className="h-3.5 w-3.5 border border-black/15"
                style={{ backgroundColor: THEME_PRESETS[presetId].defaultColors.primary }}
              />
              <span
                className="h-3.5 w-3.5 border border-black/15"
                style={{ backgroundColor: THEME_PRESETS[presetId].defaultColors.background }}
              />
              <span
                className="h-3.5 w-3.5 border border-black/15"
                style={{ backgroundColor: THEME_PRESETS[presetId].defaultColors.accent }}
              />
              <span>{THEME_PRESETS[presetId].description}</span>
            </div>
          </div>

          {/* 4. Judul & Penyelenggara Opsional */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-inv-title"
                className="block text-xs font-semibold uppercase tracking-wider text-[#2F3A34]"
              >
                Judul Acara (Opsional)
              </label>
              <input
                id="new-inv-title"
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder={previewCopy.eventTitle}
                className="mt-1.5 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm text-[#1D2420]"
              />
            </div>
            <div>
              <label
                htmlFor="new-inv-org"
                className="block text-xs font-semibold uppercase tracking-wider text-[#2F3A34]"
              >
                Nama Keluarga / Penyelenggara
              </label>
              <input
                id="new-inv-org"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder={previewCopy.companyName}
                className="mt-1.5 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm text-[#1D2420]"
              />
            </div>
          </div>

          {/* Optional AI Initial Copywriting Checkbox (when GEMINI_API_KEY active) */}
          {aiEnabled ? (
            <div className="space-y-3 border border-[#7E632E]/40 bg-[#FFFDF7] p-4">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs font-semibold text-[#13382C]">
                <input
                  type="checkbox"
                  checked={useAiInitialCopy}
                  onChange={(e) => setUseAiInitialCopy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#13382C]"
                />
                <span>
                  Isi teks awal otomatis dengan AI (Gemini)
                  <span className="mt-0.5 block font-normal text-[#5A665F]">
                    Menyusun salam pembuka, sambutan, doa/kutipan, dan pesan WA sesuai tema &amp; catatan Anda.
                  </span>
                </span>
              </label>

              {useAiInitialCopy ? (
                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#4A554E]">
                      Gaya Bahasa AI
                    </label>
                    <select
                      value={aiTone}
                      onChange={(e) => setAiTone(e.target.value as AiCopyTone)}
                      className="mt-1 min-h-[38px] w-full border border-[#D4CCB8] bg-white px-2.5 text-xs"
                    >
                      {AI_TONE_OPTIONS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#4A554E]">
                      Catatan Singkat (Opsional)
                    </label>
                    <input
                      type="text"
                      maxLength={300}
                      value={aiExtraNotes}
                      onChange={(e) => setAiExtraNotes(e.target.value)}
                      placeholder="Mis: Intimate di kebun, hadir tepat waktu"
                      className="mt-1 min-h-[38px] w-full border border-[#D4CCB8] bg-white px-2.5 text-xs"
                    />
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Auto-generated copywriting preview */}
          <div className="border border-[#13382C]/25 bg-[#F3F8F5] p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#13382C]">
              <Sparkles className="h-3.5 w-3.5 text-[#7E632E]" />
              <span>Auto-Generate Kata-Kata ({previewCopy.toneLabel})</span>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-[#1D2420]">
              Salam: {previewCopy.greetingHeading}
            </p>
            <p className="mt-1 text-xs text-[#4A554E]">
              Sesi: {previewCopy.ceremonyTitle} &amp; {previewCopy.receptionTitle}
            </p>
            <p className="mt-1 text-[11px] italic text-[#5A665F]">
              “{previewCopy.themeQuote}” — {previewCopy.quoteSource}
            </p>
          </div>

          {error ? (
            <p role="alert" className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#9B2C2C]">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#E5DEC9] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] cursor-pointer border border-[#D4CCB8] bg-white px-4 py-2 text-xs font-semibold text-[#2F3A34] hover:bg-[#EFE9DC]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              data-testid="create-invitation-submit"
              className="min-h-[42px] cursor-pointer bg-[#13382C] px-5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60"
            >
              {submitting ? 'Membuat Undangan...' : 'Buat Undangan & Isi Kata-Kata Otomatis'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
