import { useRef, useState, type ChangeEvent } from 'react';
import { Image as ImageIcon, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { ImageFitMode } from '../types/event';
import {
  DEFAULT_IMAGE_FIT,
  DEFAULT_IMAGE_POSITION,
  DEFAULT_IMAGE_ZOOM,
  buildImageRenderStyle,
  isSafeImageUrl,
  normalizeImageFit,
  normalizeImagePosition,
  normalizeImageZoom,
} from '../utils/eventConfig';
import { uploadImageFile } from '../utils/imageUpload';
import { ImagePositionControl } from './ImagePositionControl';

interface AdminImageInputProps {
  id: string;
  label: string;
  helperText?: string;
  value: string;
  defaultPreviewUrl?: string;
  positionValue?: string;
  defaultPosition?: string;
  fitValue?: ImageFitMode;
  zoomValue?: number;
  positionPreviewClass?: string;
  adminToken: string;
  invitationId?: string;
  onChange: (nextUrl: string) => void;
  onChangePosition?: (nextPosition: string) => void;
  onChangeFit?: (nextFit: ImageFitMode) => void;
  onChangeZoom?: (nextZoom: number) => void;
  onTokenInvalid: () => void;
  previewFit?: 'cover' | 'contain';
  previewHeightClass?: string;
  resetLabel?: string;
  uploadButtonLabel?: string;
  placeholder?: string;
}

/**
 * Reusable image input supporting local file upload to /api/upload/image,
 * manual URL input, live preview, focal-point/fit/zoom positioning, and reset/clear action.
 */
export function AdminImageInput({
  id,
  label,
  helperText,
  value,
  defaultPreviewUrl,
  positionValue,
  defaultPosition = DEFAULT_IMAGE_POSITION,
  fitValue = DEFAULT_IMAGE_FIT,
  zoomValue = DEFAULT_IMAGE_ZOOM,
  positionPreviewClass = 'aspect-[4/3] w-full',
  adminToken,
  invitationId,
  onChange,
  onChangePosition,
  onChangeFit,
  onChangeZoom,
  onTokenInvalid,
  previewFit = 'cover',
  previewHeightClass = 'h-32',
  resetLabel,
  uploadButtonLabel = 'Upload Gambar',
  placeholder = 'https://... atau /uploads/...',
}: AdminImageInputProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const trimmedValue = value.trim();
  const activePreviewUrl = isSafeImageUrl(trimmedValue)
    ? trimmedValue
    : defaultPreviewUrl || '';
  const isUsingCustom = Boolean(trimmedValue);
  const resolvedPosition = normalizeImagePosition(positionValue, defaultPosition);
  const resolvedFit = normalizeImageFit(fitValue, DEFAULT_IMAGE_FIT);
  const resolvedZoom = normalizeImageZoom(zoomValue, DEFAULT_IMAGE_ZOOM);
  const previewStyle = buildImageRenderStyle(resolvedPosition, resolvedFit, resolvedZoom, defaultPosition);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setUploadNotice(null);
    setUploading(true);
    try {
      const result = await uploadImageFile(file, adminToken, invitationId);
      if (result.unauthorized) {
        onTokenInvalid();
        return;
      }
      onChange(result.url);
      setUploadNotice('Gambar berhasil diunggah ke server lokal.');
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Gagal mengunggah gambar ke server.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setUploadError(null);
    setUploadNotice(null);
    onChange('');
  };

  const effectiveResetLabel =
    resetLabel || (defaultPreviewUrl ? 'Reset Default' : 'Hapus');

  return (
    <div className="space-y-2.5 border border-[#E5DEC9] bg-[#FAF7F2] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
        >
          {label}
        </label>
        <span className="text-[11px] font-medium text-[#5A665F]">
          {isUsingCustom
            ? 'Gambar Kustom'
            : defaultPreviewUrl
              ? 'Bawaan Default'
              : 'Belum Ada Gambar'}
        </span>
      </div>

      {helperText ? (
        <p className="text-[11px] leading-relaxed text-[#5A665F]">{helperText}</p>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
        <div className="sm:col-span-4">
          <div
            className={`relative flex w-full items-center justify-center overflow-hidden border border-[#D4CCB8] bg-white ${previewHeightClass}`}
          >
            {activePreviewUrl ? (
              <img
                src={activePreviewUrl}
                alt={label}
                style={previewFit === 'cover' ? previewStyle : undefined}
                className={
                  previewFit === 'contain'
                    ? 'max-h-full max-w-full object-contain p-2'
                    : 'h-full w-full'
                }
              />
            ) : (
              <div className="flex flex-col items-center gap-1 p-2 text-center text-[#6A756E]">
                <ImageIcon className="h-5 w-5 opacity-60" />
                <span className="text-[11px]">Belum ada</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2 sm:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              id={`${id}-file`}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif,.svg,image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              onChange={handleFileChange}
              className="sr-only"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              data-testid={`${id}-upload-btn`}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 bg-[#13382C] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Mengunggah...' : uploadButtonLabel}</span>
            </button>

            {isUsingCustom ? (
              <button
                type="button"
                onClick={handleReset}
                data-testid={`${id}-reset-btn`}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#D4CCB8] bg-white px-3 py-1.5 text-xs font-medium text-[#9B2C2C] hover:bg-[#FDF2F2]"
              >
                {defaultPreviewUrl ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>{effectiveResetLabel}</span>
              </button>
            ) : null}
          </div>

          <div>
            <input
              id={id}
              type="text"
              value={value}
              onChange={(e) => {
                setUploadError(null);
                setUploadNotice(null);
                onChange(e.target.value);
              }}
              placeholder={placeholder}
              className="min-h-[38px] w-full border border-[#D4CCB8] bg-white px-2.5 text-xs text-[#1D2420] focus:border-[#13382C] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {uploadError ? (
        <p role="alert" className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-3 py-2 text-xs text-[#9B2C2C]">
          {uploadError}
        </p>
      ) : null}

      {uploadNotice ? (
        <p role="status" className="border border-[#13382C]/25 bg-[#F3F8F5] px-3 py-2 text-xs text-[#13382C]">
          {uploadNotice}
        </p>
      ) : null}

      {previewFit === 'cover' && onChangePosition && activePreviewUrl ? (
        <ImagePositionControl
          id={id}
          imageUrl={activePreviewUrl}
          alt={label}
          value={resolvedPosition}
          defaultValue={defaultPosition}
          fitValue={resolvedFit}
          zoomValue={resolvedZoom}
          onChange={onChangePosition}
          onChangeFit={onChangeFit}
          onChangeZoom={onChangeZoom}
          previewFrameClass={positionPreviewClass}
        />
      ) : null}
    </div>
  );
}
