import { Crosshair, Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { ImageFitMode } from '../types/event';
import {
  DEFAULT_IMAGE_FIT,
  DEFAULT_IMAGE_POSITION,
  DEFAULT_IMAGE_ZOOM,
  MAX_IMAGE_ZOOM,
  MIN_IMAGE_ZOOM,
  buildImageRenderStyle,
  normalizeImageFit,
  normalizeImageZoom,
  parseImagePosition,
} from '../utils/eventConfig';

interface ImagePositionControlProps {
  id: string;
  imageUrl: string;
  alt: string;
  value?: string;
  defaultValue?: string;
  fitValue?: ImageFitMode;
  zoomValue?: number;
  onChange: (nextPos: string) => void;
  onChangeFit?: (nextFit: ImageFitMode) => void;
  onChangeZoom?: (nextZoom: number) => void;
  previewFrameClass?: string;
}

const POSITION_PRESETS: Array<{ label: string; value: string }> = [
  { label: 'Atas / Kepala', value: '50% 15%' },
  { label: 'Tengah', value: '50% 50%' },
  { label: 'Bawah', value: '50% 85%' },
];

/**
 * Interactive focal-point, fit-mode (cover vs contain/Auto Fit), and zoom (100%–200%)
 * editor with live preview so heads/faces and full photos frame cleanly.
 */
export function ImagePositionControl({
  id,
  imageUrl,
  alt,
  value,
  defaultValue = DEFAULT_IMAGE_POSITION,
  fitValue = DEFAULT_IMAGE_FIT,
  zoomValue = DEFAULT_IMAGE_ZOOM,
  onChange,
  onChangeFit,
  onChangeZoom,
  previewFrameClass = 'aspect-[4/3] w-full',
}: ImagePositionControlProps) {
  const { x, y } = parseImagePosition(value, defaultValue);
  const currentPos = `${x}% ${y}%`;
  const resolvedFit = normalizeImageFit(fitValue, DEFAULT_IMAGE_FIT);
  const resolvedZoom = normalizeImageZoom(zoomValue, DEFAULT_IMAGE_ZOOM);
  const renderStyle = buildImageRenderStyle(currentPos, resolvedFit, resolvedZoom, defaultValue);

  const handleAxisChange = (axis: 'x' | 'y', nextVal: number) => {
    const clamped = Math.min(100, Math.max(0, Math.round(nextVal)));
    if (axis === 'x') {
      onChange(`${clamped}% ${y}%`);
    } else {
      onChange(`${x}% ${clamped}%`);
    }
  };

  const handleZoomStep = (delta: number) => {
    if (!onChangeZoom) return;
    onChangeZoom(normalizeImageZoom(resolvedZoom + delta, DEFAULT_IMAGE_ZOOM));
  };

  return (
    <div className="space-y-3 border border-[#E5DEC9] bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#2F3A34] uppercase">
          <Crosshair className="h-3.5 w-3.5 text-[#7E632E]" />
          <span>Atur Fokus, Zoom &amp; Bingkai Foto</span>
        </span>
        <span className="font-mono text-[11px] font-semibold text-[#13382C]">
          {resolvedFit === 'contain' ? 'Auto Fit' : currentPos} · {resolvedZoom}%
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
        {/* Live cropped/fitted preview */}
        <div className="sm:col-span-5">
          <div
            className={`relative overflow-hidden border border-[#D4CCB8] bg-[#FAF7F2] ${previewFrameClass}`}
          >
            <img
              src={imageUrl}
              alt={alt}
              style={renderStyle}
              className="h-full w-full"
            />
            {resolvedFit === 'cover' ? (
              <span
                aria-hidden="true"
                style={{ left: `${x}%`, top: `${y}%` }}
                className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#13382C]/85 shadow-sm"
              />
            ) : null}
          </div>
        </div>

        {/* Fit mode, Focus Presets, X/Y sliders, and Zoom controls */}
        <div className="space-y-2.5 sm:col-span-7">
          {onChangeFit ? (
            <div>
              <span className="mb-1 block text-[11px] font-medium text-[#4A554E]">
                Mode Penyesuaian Bingkai
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  aria-pressed={resolvedFit === 'cover'}
                  onClick={() => onChangeFit('cover')}
                  data-testid={`${id}-fit-cover`}
                  className={`inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-1 border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    resolvedFit === 'cover'
                      ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                      : 'border-[#D4CCB8] bg-[#FAF7F2] text-[#2F3A34] hover:bg-[#EFE9DC]'
                  }`}
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Penuh Bingkai</span>
                </button>
                <button
                  type="button"
                  aria-pressed={resolvedFit === 'contain'}
                  onClick={() => onChangeFit('contain')}
                  data-testid={`${id}-fit-contain`}
                  className={`inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-1 border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    resolvedFit === 'contain'
                      ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                      : 'border-[#D4CCB8] bg-[#FAF7F2] text-[#2F3A34] hover:bg-[#EFE9DC]'
                  }`}
                >
                  <Minimize2 className="h-3 w-3" />
                  <span>Auto Fit (Utuh)</span>
                </button>
              </div>
            </div>
          ) : null}

          {resolvedFit === 'cover' ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {POSITION_PRESETS.map((preset) => {
                  const active = currentPos === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChange(preset.value)}
                      data-testid={`${id}-preset-${preset.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      className={`min-h-[32px] cursor-pointer border px-2 py-1 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[#13382C] bg-[#13382C] text-[#FAF7F2]'
                          : 'border-[#D4CCB8] bg-[#FAF7F2] text-[#2F3A34] hover:bg-[#EFE9DC]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#4A554E]">
                    <label htmlFor={`${id}-pos-x`}>Horizontal (Kiri–Kanan)</label>
                    <span className="font-mono font-semibold text-[#13382C]">{x}%</span>
                  </div>
                  <input
                    id={`${id}-pos-x`}
                    type="range"
                    min={0}
                    max={100}
                    value={x}
                    onChange={(e) => handleAxisChange('x', Number(e.target.value))}
                    className="mt-0.5 w-full accent-[#13382C] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#4A554E]">
                    <label htmlFor={`${id}-pos-y`}>Vertikal (Atas–Bawah)</label>
                    <span className="font-mono font-semibold text-[#13382C]">{y}%</span>
                  </div>
                  <input
                    id={`${id}-pos-y`}
                    type="range"
                    min={0}
                    max={100}
                    value={y}
                    onChange={(e) => handleAxisChange('y', Number(e.target.value))}
                    className="mt-0.5 w-full accent-[#13382C] cursor-pointer"
                  />
                </div>
              </div>
            </>
          ) : (
            <p className="border border-dashed border-[#D4CCB8] bg-[#FAF7F2] px-2.5 py-2 text-[11px] text-[#5A665F]">
              Mode <strong>Auto Fit (Utuh)</strong> menampilkan seluruh foto tanpa terpotong dengan latar lembut serasi tema.
            </p>
          )}

          {onChangeZoom ? (
            <div className="border-t border-[#EFE9DC] pt-2">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#4A554E]">
                <label htmlFor={`${id}-zoom`}>Zoom Foto</label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleZoomStep(-5)}
                    disabled={resolvedZoom <= MIN_IMAGE_ZOOM}
                    aria-label="Perkecil zoom"
                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center border border-[#D4CCB8] bg-[#FAF7F2] text-[#2F3A34] hover:bg-[#EFE9DC] disabled:opacity-40"
                  >
                    <ZoomOut className="h-3 w-3" />
                  </button>
                  <span className="min-w-[40px] text-center font-mono font-semibold text-[#13382C]">
                    {resolvedZoom}%
                  </span>
                  <button
                    type="button"
                    onClick={() => handleZoomStep(5)}
                    disabled={resolvedZoom >= MAX_IMAGE_ZOOM}
                    aria-label="Perbesar zoom"
                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center border border-[#D4CCB8] bg-[#FAF7F2] text-[#2F3A34] hover:bg-[#EFE9DC] disabled:opacity-40"
                  >
                    <ZoomIn className="h-3 w-3" />
                  </button>
                  {resolvedZoom > DEFAULT_IMAGE_ZOOM ? (
                    <button
                      type="button"
                      onClick={() => onChangeZoom(DEFAULT_IMAGE_ZOOM)}
                      title="Reset zoom ke 100%"
                      className="inline-flex h-6 cursor-pointer items-center gap-0.5 border border-[#D4CCB8] bg-white px-1.5 text-[10px] font-semibold text-[#7E632E] hover:bg-[#FAF7F2]"
                    >
                      <RotateCcw className="h-2.5 w-2.5" />
                      <span>100%</span>
                    </button>
                  ) : null}
                </div>
              </div>
              <input
                id={`${id}-zoom`}
                type="range"
                min={MIN_IMAGE_ZOOM}
                max={MAX_IMAGE_ZOOM}
                step={5}
                value={resolvedZoom}
                onChange={(e) => onChangeZoom(Number(e.target.value))}
                className="mt-1 w-full accent-[#13382C] cursor-pointer"
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
