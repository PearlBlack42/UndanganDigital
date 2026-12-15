import { useRef, useState, type ChangeEvent } from 'react';
import { Check, Download, FileJson, Upload, X } from 'lucide-react';
import type { EventConfig } from '../types/event';
import {
  buildEventConfigExportJson,
  parseAndValidateEventConfigImport,
  type EventConfigImportResult,
} from '../utils/eventConfig';
import { getCategoryMeta } from '../utils/eventTemplates';
import { buildEventFileSlug } from '../utils/invitation';
import { THEME_PRESETS } from '../utils/theme';

interface EventConfigBackupCardProps {
  event: EventConfig;
  saving: boolean;
  onImportConfirmed: (importedEvent: EventConfig) => Promise<void>;
  onExported?: (filename: string) => void;
}

export function EventConfigBackupCard({
  event,
  saving,
  onImportConfirmed,
  onExported,
}: EventConfigBackupCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<Extract<
    EventConfigImportResult,
    { ok: true }
  > | null>(null);

  const handleExportJson = () => {
    const json = buildEventConfigExportJson(event);
    const filename = `undangan-config-${buildEventFileSlug(event.eventTitle)}.json`;
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onExported?.(filename);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setPendingImport(null);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseAndValidateEventConfigImport(text);
      if (!result.ok) {
        setImportError(result.error);
      } else {
        setPendingImport(result);
      }
    } catch {
      setImportError('Gagal membaca file konfigurasi JSON.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleApplyImport = async () => {
    if (!pendingImport) return;
    await onImportConfirmed(pendingImport.event);
    setPendingImport(null);
  };

  return (
    <div className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5">
          <FileJson className="mt-1 h-5 w-5 shrink-0 text-[#7E632E]" />
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#7E632E] uppercase">
              Backup &amp; Migrasi Konfigurasi
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-semibold text-[#13382C]">
              Ekspor / Impor Konfigurasi Acara (.json)
            </h2>
            <p className="mt-1 text-xs text-[#5A665F]">
              Unduh seluruh pengaturan desain tema, ornamen, teks acara, rundown, dan visibilitas dalam 1 file JSON untuk backup atau pindah perangkat.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            data-testid="export-config-json-btn"
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#13382C] bg-white px-4 py-2 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5] whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Export Konfigurasi (.json)</span>
          </button>

          <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 bg-[#13382C] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] whitespace-nowrap">
            <Upload className="h-4 w-4" />
            <span>Import Konfigurasi (.json)</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                void handleFileChange(e);
              }}
              className="sr-only"
              data-testid="import-config-json-input"
            />
          </label>
        </div>
      </div>

      {importError ? (
        <p
          role="alert"
          className="mt-4 border border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-3 text-xs font-medium text-[#9B2C2C]"
        >
          {importError}
        </p>
      ) : null}

      {pendingImport ? (
        <div
          data-testid="import-config-preview"
          className="mt-4 border border-[#13382C]/35 bg-[#F3F8F5] p-4"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#13382C]">
            Konfirmasi Impor Konfigurasi
          </p>
          <dl className="mt-2 grid grid-cols-1 gap-2 text-xs text-[#2F3A34] sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-[#5A665F]">Judul Acara</dt>
              <dd className="font-semibold">{pendingImport.summary.eventTitle}</dd>
            </div>
            <div>
              <dt className="text-[#5A665F]">Kategori</dt>
              <dd className="font-semibold">
                {getCategoryMeta(pendingImport.summary.eventCategory).shortLabel}
              </dd>
            </div>
            <div>
              <dt className="text-[#5A665F]">Tema Visual</dt>
              <dd className="font-semibold">
                {THEME_PRESETS[pendingImport.event.theme.presetId]?.name ||
                  pendingImport.summary.presetId}
              </dd>
            </div>
            <div>
              <dt className="text-[#5A665F]">Isi Acara</dt>
              <dd className="font-semibold">
                {pendingImport.summary.rundownCount} agenda · {pendingImport.summary.galleryCount} foto
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                void handleApplyImport();
              }}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 bg-[#13382C] px-4 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{saving ? 'Menyimpan...' : 'Terapkan & Simpan Konfigurasi'}</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setPendingImport(null)}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#D4CCB8] bg-white px-4 py-1.5 text-xs font-semibold text-[#2F3A34] hover:bg-[#EFE9DC]"
            >
              <X className="h-3.5 w-3.5" />
              <span>Batal</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
