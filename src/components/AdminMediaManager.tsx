import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Images,
  Link2,
  Music,
  Play,
  Plus,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  GalleryConfig,
  GalleryDisplayMode,
  GalleryPhoto,
  GallerySpeed,
  ImageFitMode,
  MusicTrackOption,
} from '../types/event';
import { ambientPlayer } from '../utils/audio';
import {
  DEFAULT_GREETING_IMAGE_URL,
  DEFAULT_HERO_IMAGE_URL,
  DEFAULT_IMAGE_FIT,
  DEFAULT_IMAGE_POSITION,
  DEFAULT_IMAGE_ZOOM,
  DEFAULT_MUSIC_PRESETS,
  DEFAULT_MUSIC_TRACK_ID,
  DEFAULT_VENUE_IMAGE_URL,
  buildImageRenderStyle,
  isSafeImageUrl,
  normalizeImageFit,
  normalizeImageZoom,
} from '../utils/eventConfig';
import { readFileAsDataUrl, safeParseJson, uploadImageFile } from '../utils/imageUpload';
import { AdminImageInput } from './AdminImageInput';
import { ImagePositionControl } from './ImagePositionControl';

interface AdminMediaManagerProps {
  adminToken: string;
  invitationId?: string;
  heroImageUrl: string;
  heroImagePosition: string;
  heroImageFit: ImageFitMode;
  heroImageZoom: number;
  greetingImageUrl: string;
  greetingImagePosition: string;
  greetingImageFit: ImageFitMode;
  greetingImageZoom: number;
  venueImageUrl: string;
  venueImagePosition: string;
  venueImageFit: ImageFitMode;
  venueImageZoom: number;
  musicEnabled: boolean;
  musicTrackId: string;
  musicCustomTracks: MusicTrackOption[];
  gallery: GalleryConfig;
  saving: boolean;
  errorMsg: string | null;
  onChangeHeroImageUrl: (url: string) => void;
  onChangeHeroImagePosition: (pos: string) => void;
  onChangeHeroImageFit: (fit: ImageFitMode) => void;
  onChangeHeroImageZoom: (zoom: number) => void;
  onChangeGreetingImageUrl: (url: string) => void;
  onChangeGreetingImagePosition: (pos: string) => void;
  onChangeGreetingImageFit: (fit: ImageFitMode) => void;
  onChangeGreetingImageZoom: (zoom: number) => void;
  onChangeVenueImageUrl: (url: string) => void;
  onChangeVenueImagePosition: (pos: string) => void;
  onChangeVenueImageFit: (fit: ImageFitMode) => void;
  onChangeVenueImageZoom: (zoom: number) => void;
  onChangeMusicEnabled: (enabled: boolean) => void;
  onChangeMusicTrackId: (trackId: string) => void;
  onChangeMusicCustomTracks: (tracks: MusicTrackOption[]) => void;
  onChangeGallery: (next: GalleryConfig) => void;
  onSaveMedia: () => void;
  onTokenInvalid: () => void;
}

const MAX_AUDIO_SIZE_BYTES = 15 * 1024 * 1024;

function formatTrackSize(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes)) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isSupportedAudioFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  const allowedExt = /\.(mp3|wav|ogg|m4a)$/i.test(lower);
  const allowedMime =
    /^audio\/(mpeg|mp3|wav|x-wav|wave|ogg|mp4|x-m4a|aac)$/i.test(file.type);
  return allowedExt || allowedMime;
}

function normalizeAudioDataUrl(dataUrl: string, fileName: string): string {
  if (/^data:audio\/[a-z0-9.+-]+;base64,/i.test(dataUrl)) {
    return dataUrl;
  }
  const base64Part = dataUrl.split(',')[1] || '';
  const lower = fileName.toLowerCase();
  let mime = 'audio/mpeg';
  if (lower.endsWith('.wav')) mime = 'audio/wav';
  else if (lower.endsWith('.ogg')) mime = 'audio/ogg';
  else if (lower.endsWith('.m4a')) mime = 'audio/mp4';
  return `data:${mime};base64,${base64Part}`;
}

export function AdminMediaManager({
  adminToken,
  invitationId,
  heroImageUrl,
  heroImagePosition,
  heroImageFit,
  heroImageZoom,
  greetingImageUrl,
  greetingImagePosition,
  greetingImageFit,
  greetingImageZoom,
  venueImageUrl,
  venueImagePosition,
  venueImageFit,
  venueImageZoom,
  musicEnabled,
  musicTrackId,
  musicCustomTracks,
  gallery,
  saving,
  errorMsg,
  onChangeHeroImageUrl,
  onChangeHeroImagePosition,
  onChangeHeroImageFit,
  onChangeHeroImageZoom,
  onChangeGreetingImageUrl,
  onChangeGreetingImagePosition,
  onChangeGreetingImageFit,
  onChangeGreetingImageZoom,
  onChangeVenueImageUrl,
  onChangeVenueImagePosition,
  onChangeVenueImageFit,
  onChangeVenueImageZoom,
  onChangeMusicEnabled,
  onChangeMusicTrackId,
  onChangeMusicCustomTracks,
  onChangeGallery,
  onSaveMedia,
  onTokenInvalid,
}: AdminMediaManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const [audioUploading, setAudioUploading] = useState(false);
  const [audioUploadError, setAudioUploadError] = useState<string | null>(null);
  const [audioUploadNotice, setAudioUploadNotice] = useState<string | null>(null);
  const [newAudioTitle, setNewAudioTitle] = useState('');
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);

  const [newUrl, setNewUrl] = useState('');
  const [newYear, setNewYear] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    return () => {
      ambientPlayer.stop();
    };
  }, []);

  const handleTogglePreview = async (track: MusicTrackOption) => {
    setAudioUploadError(null);
    if (previewTrackId === track.id) {
      ambientPlayer.stop();
      setPreviewTrackId(null);
      return;
    }
    ambientPlayer.stop();
    const ok = await ambientPlayer.start(track);
    if (ok) {
      setPreviewTrackId(track.id);
    } else {
      setPreviewTrackId(null);
      setAudioUploadError('Browser tidak dapat memutar pratinjau audio untuk lagu ini.');
    }
  };

  const handleAudioFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setAudioUploadError(null);
    setAudioUploadNotice(null);

    if (!isSupportedAudioFile(file)) {
      setAudioUploadError('Format audio tidak didukung. Pilih file .mp3, .wav, .ogg, atau .m4a.');
      return;
    }

    if (file.size > MAX_AUDIO_SIZE_BYTES) {
      setAudioUploadError('Ukuran file audio melebihi batas 15 MB. Kompres atau pilih file lebih kecil.');
      return;
    }

    setAudioUploading(true);
    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      const dataUrl = normalizeAudioDataUrl(rawDataUrl, file.name);

      const audioEndpoint = invitationId
        ? `/api/invitations/${encodeURIComponent(invitationId)}/audio/upload`
        : '/api/audio/upload';
      const audioHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
      if (adminToken && adminToken !== 'cookie-session') {
        audioHeaders.Authorization = `Bearer ${adminToken}`;
      }
      const res = await fetch(audioEndpoint, {
        method: 'POST',
        headers: audioHeaders,
        credentials: 'include',
        body: JSON.stringify({
          name: newAudioTitle.trim() || file.name,
          dataUrl,
        }),
      });

      if (res.status === 401) {
        onTokenInvalid();
        return;
      }

      const data = await safeParseJson<{
        url?: string;
        mimeType?: string;
        sizeBytes?: number;
        error?: string;
      }>(res);
      if (!res.ok || !data.url) {
        setAudioUploadError(data.error || 'Gagal mengunggah file audio ke server.');
        return;
      }

      const cleanFallbackTitle = file.name.replace(/\.[^/.]+$/, '').trim().slice(0, 80);
      const newTrack: MusicTrackOption = {
        id: `track-${Date.now()}`,
        title: newAudioTitle.trim() || cleanFallbackTitle || `Lagu Pilihan ${musicCustomTracks.length + 1}`,
        source: 'upload',
        url: data.url,
        mimeType: data.mimeType,
        sizeBytes: typeof data.sizeBytes === 'number' ? data.sizeBytes : file.size,
        createdAt: new Date().toISOString(),
      };

      onChangeMusicCustomTracks([...musicCustomTracks, newTrack].slice(0, 20));
      onChangeMusicTrackId(newTrack.id);
      setNewAudioTitle('');
      setAudioUploadNotice(
        `Lagu "${newTrack.title}" berhasil diunggah & dipilih. Klik "Simpan Galeri & Musik" untuk menyimpan.`
      );
    } catch {
      setAudioUploadError('Gagal memproses file audio. Pastikan file valid dan tidak rusak.');
    } finally {
      setAudioUploading(false);
    }
  };

  const handleRenameCustomTrack = (trackId: string, nextTitle: string) => {
    onChangeMusicCustomTracks(
      musicCustomTracks.map((t) => (t.id === trackId ? { ...t, title: nextTitle } : t))
    );
  };

  const handleDeleteCustomTrack = (trackId: string) => {
    if (previewTrackId === trackId) {
      ambientPlayer.stop();
      setPreviewTrackId(null);
    }
    const nextTracks = musicCustomTracks.filter((t) => t.id !== trackId);
    onChangeMusicCustomTracks(nextTracks);
    if (musicTrackId === trackId) {
      onChangeMusicTrackId(DEFAULT_MUSIC_TRACK_ID);
    }
  };

  const handleMultiFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []).slice(0, 15);
    e.target.value = '';
    if (selected.length === 0) return;

    setUploadError(null);
    setUploadNotice(null);
    setUploading(true);

    try {
      const uploadedUrls: string[] = [];
      let unauthorized = false;
      for (const file of selected) {
        const result = await uploadImageFile(file, adminToken, invitationId);
        if (result.unauthorized) {
          unauthorized = true;
          break;
        }
        uploadedUrls.push(result.url);
      }

      if (unauthorized) {
        onTokenInvalid();
        return;
      }

      // Never derive caption from uploaded filename; leave metadata empty unless explicitly set
      const createdPhotos: GalleryPhoto[] = uploadedUrls.map((url, idx) => ({
        id: `gal-${Date.now()}-${idx}`,
        url,
        year: newYear.trim(),
        caption: '',
        tag: newTag.trim(),
        objectPosition: DEFAULT_IMAGE_POSITION,
        objectFit: DEFAULT_IMAGE_FIT,
        zoom: DEFAULT_IMAGE_ZOOM,
      }));

      if (createdPhotos.length > 0) {
        onChangeGallery({
          ...gallery,
          photos: [...gallery.photos, ...createdPhotos].slice(0, 40),
        });
        setUploadNotice(
          `${createdPhotos.length} foto berhasil diunggah. Klik "Simpan Foto, Galeri & Musik" untuk menayangkan perubahan.`
        );
      }
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Gagal memproses unggahan foto. Pastikan ukuran dan format gambar valid.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAddByUrl = () => {
    const trimmed = newUrl.trim();
    setUploadError(null);
    setUploadNotice(null);

    if (!isSafeImageUrl(trimmed)) {
      setUploadError('Masukkan URL gambar yang valid (https://, http://, /uploads/, atau data:image).');
      return;
    }

    const nextPhoto: GalleryPhoto = {
      id: `gal-${Date.now()}`,
      url: trimmed,
      year: newYear.trim(),
      caption: newCaption.trim(),
      tag: newTag.trim(),
    };

    onChangeGallery({
      ...gallery,
      photos: [...gallery.photos, nextPhoto].slice(0, 40),
    });

    setNewUrl('');
    setNewCaption('');
    setUploadNotice('Foto dari tautan ditambahkan ke daftar. Jangan lupa simpan perubahan.');
  };

  const updatePhotoField = <K extends keyof GalleryPhoto>(
    idx: number,
    field: K,
    value: GalleryPhoto[K]
  ) => {
    const copy = [...gallery.photos];
    copy[idx] = { ...copy[idx], [field]: value };
    onChangeGallery({ ...gallery, photos: copy });
  };

  const movePhoto = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= gallery.photos.length) return;
    const copy = [...gallery.photos];
    const [picked] = copy.splice(idx, 1);
    copy.splice(target, 0, picked);
    onChangeGallery({ ...gallery, photos: copy });
  };

  const removePhoto = (idx: number) => {
    onChangeGallery({
      ...gallery,
      photos: gallery.photos.filter((_, i) => i !== idx),
    });
  };

  const allTracks: MusicTrackOption[] = [...DEFAULT_MUSIC_PRESETS, ...musicCustomTracks];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
            Visual, Audio &amp; Dokumentasi
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
            Foto Utama, Galeri Kilas Balik &amp; Musik Latar
          </h1>
          <p className="mt-1 text-sm text-[#4A554E]">
            Unggah foto utama halaman undangan (Hero, Sambutan, Lokasi Venue), kelola galeri kilas balik, dan atur musik latar.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            ambientPlayer.stop();
            setPreviewTrackId(null);
            onSaveMedia();
          }}
          disabled={saving}
          className="min-h-[44px] w-full bg-[#13382C] px-6 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60 sm:w-auto cursor-pointer"
        >
          {saving ? 'Menyimpan...' : 'Simpan Foto, Galeri & Musik'}
        </button>
      </div>

      {errorMsg ? (
        <p
          role="alert"
          className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-3 text-sm text-[#9B2C2C]"
        >
          {errorMsg}
        </p>
      ) : null}

      {/* 0. Main Invitation Visual Photos (Hero, Greeting, Venue) */}
      <section className="border border-[#E5DEC9] bg-white p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
            Foto Utama Komponen Undangan
          </h2>
          <p className="mt-1 text-sm text-[#4A554E]">
            Ganti foto bawaan pada bagian Hero, Sambutan, dan Lokasi Venue dengan unggahan dari komputer/HP atau URL gambar. File disimpan langsung ke server lokal agar tetap tajam saat diakses via Cloudflare Tunnel.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <AdminImageInput
            id="media-hero-image"
            label="Foto Utama Hero"
            helperText="Ditampilkan di kartu sebelah kanan Hero & sampul Opening Gate."
            value={heroImageUrl}
            defaultPreviewUrl={DEFAULT_HERO_IMAGE_URL}
            positionValue={heroImagePosition}
            defaultPosition={DEFAULT_IMAGE_POSITION}
            fitValue={heroImageFit}
            zoomValue={heroImageZoom}
            adminToken={adminToken}
            invitationId={invitationId}
            onChange={onChangeHeroImageUrl}
            onChangePosition={onChangeHeroImagePosition}
            onChangeFit={onChangeHeroImageFit}
            onChangeZoom={onChangeHeroImageZoom}
            onTokenInvalid={onTokenInvalid}
          />
          <AdminImageInput
            id="media-greeting-image"
            label="Foto Bagian Sambutan / Refleksi"
            helperText="Ditampilkan di sebelah kiri teks sambutan manajemen/panitia."
            value={greetingImageUrl}
            defaultPreviewUrl={DEFAULT_GREETING_IMAGE_URL}
            positionValue={greetingImagePosition}
            defaultPosition={DEFAULT_IMAGE_POSITION}
            fitValue={greetingImageFit}
            zoomValue={greetingImageZoom}
            adminToken={adminToken}
            invitationId={invitationId}
            onChange={onChangeGreetingImageUrl}
            onChangePosition={onChangeGreetingImagePosition}
            onChangeFit={onChangeGreetingImageFit}
            onChangeZoom={onChangeGreetingImageZoom}
            onTokenInvalid={onTokenInvalid}
          />
          <AdminImageInput
            id="media-venue-image"
            label="Foto Venue / Lokasi Perayaan"
            helperText="Ditampilkan pada kartu informasi waktu & lokasi perayaan."
            value={venueImageUrl}
            defaultPreviewUrl={DEFAULT_VENUE_IMAGE_URL}
            positionValue={venueImagePosition}
            defaultPosition={DEFAULT_IMAGE_POSITION}
            fitValue={venueImageFit}
            zoomValue={venueImageZoom}
            adminToken={adminToken}
            invitationId={invitationId}
            onChange={onChangeVenueImageUrl}
            onChangePosition={onChangeVenueImagePosition}
            onChangeFit={onChangeVenueImageFit}
            onChangeZoom={onChangeVenueImageZoom}
            onTokenInvalid={onTokenInvalid}
          />
        </div>
      </section>

      {/* 1. Music Control, Playlist & Audio Upload */}
      <section className="border border-[#E5DEC9] bg-white p-5 sm:p-6 space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EFE9DC] pb-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#E5DEC9] bg-[#FAF7F2] text-[#13382C]">
              <Music className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#13382C]">
                Musik Latar &amp; Tombol Audio Melayang
              </h2>
              <p className="mt-1 text-sm text-[#4A554E]">
                Saat aktif, lagu terpilih otomatis diputar ketika tamu menekan{' '}
                <strong>Buka Undangan</strong> dan dapat dikontrol via tombol melayang di pojok layar.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={musicEnabled}
            aria-label="Aktifkan Musik Latar"
            onClick={() => onChangeMusicEnabled(!musicEnabled)}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2.5 border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              musicEnabled
                ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                : 'border-[#D4CCB8] bg-[#FAF7F2] text-[#5A665F]'
            }`}
          >
            {musicEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{musicEnabled ? 'Musik Aktif (Auto-Play)' : 'Musik Dimatikan'}</span>
          </button>
        </div>

        {/* Upload Custom Audio Track */}
        <div className="grid grid-cols-1 gap-3 border border-[#E5DEC9] bg-[#FAF7F2] p-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-7">
            <label htmlFor="audio-custom-title" className="block text-xs font-semibold uppercase text-[#4A554E]">
              Judul Lagu Upload (Opsional)
            </label>
            <input
              id="audio-custom-title"
              type="text"
              value={newAudioTitle}
              onChange={(e) => setNewAudioTitle(e.target.value)}
              placeholder="Contoh: We Wish You a Merry Christmas (Akustik)"
              className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-white px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-5">
            <input
              ref={audioInputRef}
              id="audio-file-input"
              type="file"
              accept=".mp3,.wav,.ogg,.m4a,audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/x-m4a"
              onChange={handleAudioFileChange}
              className="sr-only"
            />
            <button
              type="button"
              disabled={audioUploading}
              onClick={() => audioInputRef.current?.click()}
              data-testid="upload-audio-button"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#13382C] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>
                {audioUploading ? 'Mengunggah Audio...' : 'Upload Lagu (.mp3 / .wav / .ogg / .m4a)'}
              </span>
            </button>
          </div>
        </div>

        {audioUploadError ? (
          <p role="alert" className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-2.5 text-xs text-[#9B2C2C]">
            {audioUploadError}
          </p>
        ) : null}

        {audioUploadNotice ? (
          <p role="status" className="border border-[#13382C]/25 bg-[#F3F8F5] px-4 py-2.5 text-xs text-[#13382C]">
            {audioUploadNotice}
          </p>
        ) : null}

        {/* Track Playlist Selector */}
        <div className="space-y-2.5" role="radiogroup" aria-label="Pilih lagu latar undangan">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wider text-[#2F3A34] uppercase">
              Daftar Pilihan Lagu ({allTracks.length})
            </span>
            <span className="text-xs text-[#6A756E]">Maks. 15 MB per file audio</span>
          </div>

          {allTracks.map((track) => {
            const isSelected = musicTrackId === track.id;
            const isPreviewing = previewTrackId === track.id;
            const sizeLabel = formatTrackSize(track.sizeBytes);

            return (
              <div
                key={track.id}
                data-testid={`music-track-${track.id}`}
                className={`flex flex-col justify-between gap-3 border p-3.5 transition-colors sm:flex-row sm:items-center ${
                  isSelected
                    ? 'border-[#13382C] bg-[#F3F8F5]'
                    : 'border-[#E5DEC9] bg-[#FAF7F2]'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  {track.source === 'upload' ? (
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                      <label htmlFor={`track-title-${track.id}`} className="sr-only">
                        Nama lagu {track.title}
                      </label>
                      <input
                        id={`track-title-${track.id}`}
                        type="text"
                        value={track.title}
                        onChange={(e) => handleRenameCustomTrack(track.id, e.target.value)}
                        className="min-h-[38px] w-full max-w-md border border-[#D4CCB8] bg-white px-2.5 text-sm font-medium text-[#1D2420]"
                      />
                    </div>
                  ) : (
                    <p className="text-sm font-semibold text-[#1D2420]">{track.title}</p>
                  )}
                  <p className="text-xs text-[#5A665F]">
                    {track.source === 'preset' ? 'Lagu Bawaan Undangan' : 'Lagu Upload Panitia'}
                    {sizeLabel ? ` · ${sizeLabel}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleTogglePreview(track)}
                    aria-label={isPreviewing ? `Hentikan preview ${track.title}` : `Preview putar ${track.title}`}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isPreviewing
                        ? 'border-[#7E632E] bg-[#7E632E] text-[#FAF7F2]'
                        : 'border-[#D4CCB8] bg-white text-[#2F3A34] hover:bg-[#EFE9DC]'
                    }`}
                  >
                    {isPreviewing ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{isPreviewing ? 'Stop' : 'Preview'}</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onChangeMusicTrackId(track.id)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                        : 'border-[#13382C]/35 bg-white text-[#13382C] hover:bg-[#F3F8F5]'
                    }`}
                  >
                    {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
                    <span>{isSelected ? 'Dipilih' : 'Pilih Lagu'}</span>
                  </button>

                  {track.source === 'upload' ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomTrack(track.id)}
                      aria-label={`Hapus lagu ${track.title}`}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-[#D4CCB8] bg-white text-[#9B2C2C] hover:bg-[#FDF2F2] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Gallery Display Mode & Speed */}
      <section className="border border-[#E5DEC9] bg-white p-5 sm:p-6 space-y-6">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
            Mode Tampilan Galeri Kilas Balik
          </h2>
          <p className="mt-1 text-sm text-[#4A554E]">
            Pilih cara foto kenangan Natal tahun-tahun sebelumnya ditampilkan kepada karyawan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {(
            [
              {
                id: 'slideshow',
                title: 'Slideshow Overlay Halus',
                desc: 'Satu frame utama sinematik dengan transisi fade lembut, efek pan/zoom halus, dan navigasi manual.',
              },
              {
                id: 'collage',
                title: 'Kolase Dinamis Bergantian',
                desc: 'Menampilkan 3 kotak foto di HP (4 di desktop) yang berganti satu per satu secara bergiliran.',
              },
            ] as Array<{ id: GalleryDisplayMode; title: string; desc: string }>
          ).map((option) => {
            const active = gallery.mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeGallery({ ...gallery, mode: option.id })}
                className={`min-h-[44px] border p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#13382C] bg-[#F3F8F5]'
                    : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#13382C]">{option.title}</span>
                  <span className="text-[11px] font-semibold tracking-wider uppercase text-[#7E632E]">
                    {active ? 'Terpilih' : 'Pilih'}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A554E]">{option.desc}</p>
              </button>
            );
          })}
        </div>

        <div>
          <span className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase">
            Kecepatan Pergantian Foto
          </span>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:max-w-md">
            {(
              [
                { id: 'slow', label: 'Pelan (6 dtk)' },
                { id: 'normal', label: 'Normal (4 dtk)' },
                { id: 'fast', label: 'Cepat (2,4 dtk)' },
              ] as Array<{ id: GallerySpeed; label: string }>
            ).map((sp) => (
              <button
                key={sp.id}
                type="button"
                aria-pressed={gallery.speed === sp.id}
                onClick={() => onChangeGallery({ ...gallery, speed: sp.id })}
                className={`min-h-[44px] border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  gallery.speed === sp.id
                    ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                    : 'border-[#D4CCB8] bg-[#FAF7F2] text-[#2F3A34] hover:bg-white'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Multi-Photo Upload & Add URL */}
      <section className="border border-[#E5DEC9] bg-white p-5 sm:p-6 space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#13382C] sm:text-2xl">
              Unggah &amp; Kelola Foto ({gallery.photos.length} Foto)
            </h2>
            <p className="mt-1 text-sm text-[#4A554E]">
              Pilih beberapa file sekaligus dari komputer/HP atau tempelkan URL foto. Tahun, Tag, dan Caption bersifat opsional dan tidak akan menampilkan nama file asli.
            </p>
          </div>
        </div>

        {/* Optional Metadata defaults for batch */}
        <div className="grid grid-cols-1 gap-3 border border-[#E5DEC9] bg-[#FAF7F2] p-4 sm:grid-cols-3">
          <div>
            <label htmlFor="gal-default-year" className="block text-xs font-semibold uppercase text-[#4A554E]">
              Tahun (Opsional)
            </label>
            <input
              id="gal-default-year"
              type="text"
              value={newYear}
              onChange={(e) => setNewYear(e.target.value)}
              placeholder="Kosongkan jika tidak perlu"
              className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-white px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="gal-default-tag" className="block text-xs font-semibold uppercase text-[#4A554E]">
              Tag Divisi / Acara (Opsional)
            </label>
            <input
              id="gal-default-tag"
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Kosongkan jika tidak perlu"
              className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-white px-3 text-sm"
            />
          </div>
          <div className="flex items-end">
            <input
              ref={fileInputRef}
              id="gal-multi-file-input"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif,.svg,image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              multiple
              onChange={handleMultiFileChange}
              className="sr-only"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#13382C] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'Mengunggah Foto...' : 'Pilih Banyak Foto (Multi-Upload)'}</span>
            </button>
          </div>
        </div>

        {/* Add via URL */}
        <div className="grid grid-cols-1 gap-3 border border-dashed border-[#D4CCB8] p-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <label htmlFor="gal-url-input" className="block text-xs font-semibold uppercase text-[#4A554E]">
              Tambah Foto via URL
            </label>
            <div className="relative mt-1">
              <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6A756E]" />
              <input
                id="gal-url-input"
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://.../foto-natal.jpg"
                className="min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] pr-3 pl-9 text-sm focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div className="sm:col-span-5">
            <label htmlFor="gal-url-caption" className="block text-xs font-semibold uppercase text-[#4A554E]">
              Caption / Judul Momen (Opsional)
            </label>
            <input
              id="gal-url-caption"
              type="text"
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              placeholder="Kosongkan jika ingin foto tampil bersih"
              className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={handleAddByUrl}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 border border-[#13382C] bg-white px-3 py-2 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah</span>
            </button>
          </div>
        </div>

        {uploadError ? (
          <p role="alert" className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-2.5 text-xs text-[#9B2C2C]">
            {uploadError}
          </p>
        ) : null}

        {uploadNotice ? (
          <p role="status" className="border border-[#13382C]/25 bg-[#F3F8F5] px-4 py-2.5 text-xs text-[#13382C]">
            {uploadNotice}
          </p>
        ) : null}

        {/* Photo List */}
        {gallery.photos.length === 0 ? (
          <div className="border border-dashed border-[#D4CCB8] bg-[#FAF7F2] p-8 text-center">
            <Images className="mx-auto h-7 w-7 text-[#6A756E]" />
            <p className="mt-2 text-sm text-[#5A665F]">
              Galeri kilas balik masih kosong. Unggah foto atau tambahkan via URL di atas untuk menampilkan bagian galeri di undangan.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {gallery.photos.map((photo, idx) => (
              <div
                key={photo.id}
                className="space-y-4 border border-[#E5DEC9] bg-[#FAF7F2] p-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-3">
                    <div className="aspect-[4/3] w-full overflow-hidden border border-[#D4CCB8] bg-white">
                      <img
                        src={photo.url}
                        alt={photo.caption || `Foto galeri ${idx + 1}`}
                        style={buildImageRenderStyle(
                          photo.objectPosition,
                          photo.objectFit,
                          photo.zoom,
                          DEFAULT_IMAGE_POSITION
                        )}
                        className="h-full w-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:col-span-7 sm:grid-cols-6">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase text-[#5A665F]">
                        Tahun (Opsional)
                      </label>
                      <input
                        type="text"
                        value={photo.year}
                        onChange={(e) => updatePhotoField(idx, 'year', e.target.value)}
                        placeholder="Misal: 2025"
                        className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-white px-2.5 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="block text-[11px] font-semibold uppercase text-[#5A665F]">
                        Tag Divisi / Acara (Opsional)
                      </label>
                      <input
                        type="text"
                        value={photo.tag}
                        onChange={(e) => updatePhotoField(idx, 'tag', e.target.value)}
                        placeholder="Kosongkan jika tidak perlu"
                        className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-white px-2.5 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] font-semibold uppercase text-[#5A665F]">
                        Caption / Judul Momen (Opsional)
                      </label>
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) => updatePhotoField(idx, 'caption', e.target.value)}
                        placeholder="Kosongkan jika tidak ingin menampilkan teks di foto"
                        className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-white px-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 sm:col-span-2">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => movePhoto(idx, -1)}
                      aria-label={`Geser naik foto galeri ${idx + 1}`}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-[#D4CCB8] bg-white text-[#2F3A34] hover:bg-[#EFE9DC] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === gallery.photos.length - 1}
                      onClick={() => movePhoto(idx, 1)}
                      aria-label={`Geser turun foto galeri ${idx + 1}`}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-[#D4CCB8] bg-white text-[#2F3A34] hover:bg-[#EFE9DC] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      aria-label={`Hapus foto galeri ${idx + 1}`}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-[#D4CCB8] bg-white text-[#9B2C2C] hover:bg-[#FDF2F2] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <ImagePositionControl
                  id={`gal-pos-${photo.id}`}
                  imageUrl={photo.url}
                  alt={photo.caption || `Foto galeri ${idx + 1}`}
                  value={photo.objectPosition}
                  defaultValue={DEFAULT_IMAGE_POSITION}
                  fitValue={normalizeImageFit(photo.objectFit, DEFAULT_IMAGE_FIT)}
                  zoomValue={normalizeImageZoom(photo.zoom, DEFAULT_IMAGE_ZOOM)}
                  onChange={(pos) => updatePhotoField(idx, 'objectPosition', pos)}
                  onChangeFit={(fit) => updatePhotoField(idx, 'objectFit', fit)}
                  onChangeZoom={(zoom) => updatePhotoField(idx, 'zoom', zoom)}
                  previewFrameClass="aspect-[16/9] w-full"
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
