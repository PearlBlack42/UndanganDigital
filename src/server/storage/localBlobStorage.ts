import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import type { BlobStorageAdapter, SavedBlobResult } from './types.js';

export const MAX_RASTER_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_SVG_IMAGE_BYTES = 1 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

function sanitizeNamespace(ns: string): string {
  const cleaned = ns.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return cleaned || 'shared';
}

export function detectImageFormatFromBuffer(
  buf: Buffer,
  hint = ''
): { ext: string; mimeType: string } | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mimeType: 'image/jpeg' };
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mimeType: 'image/png' };
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mimeType: 'image/webp' };
  }
  if (
    buf.length >= 6 &&
    (buf.subarray(0, 6).toString('ascii') === 'GIF87a' ||
      buf.subarray(0, 6).toString('ascii') === 'GIF89a')
  ) {
    return { ext: 'gif', mimeType: 'image/gif' };
  }

  const lowerHint = hint.toLowerCase();
  if (lowerHint.includes('svg')) {
    return { ext: 'svg', mimeType: 'image/svg+xml' };
  }
  const headText = buf.subarray(0, Math.min(buf.length, 512)).toString('utf-8').trimStart();
  if (headText.startsWith('<svg') || (headText.startsWith('<?xml') && /<svg[\s>]/i.test(headText))) {
    return { ext: 'svg', mimeType: 'image/svg+xml' };
  }

  return null;
}

export function validateImageBuffer(
  buf: Buffer,
  hint = ''
): { ok: true; ext: string; mimeType: string } | { ok: false; error: string } {
  if (!buf || buf.length === 0) {
    return { ok: false, error: 'File gambar kosong atau tidak terkirim.' };
  }

  const detected = detectImageFormatFromBuffer(buf, hint);
  if (!detected) {
    return {
      ok: false,
      error: 'Format gambar tidak didukung. Gunakan file JPG, PNG, WebP, GIF, atau SVG.',
    };
  }

  if (detected.ext === 'svg') {
    if (buf.length > MAX_SVG_IMAGE_BYTES) {
      return { ok: false, error: 'Ukuran file SVG maksimal 1 MB.' };
    }
    const svgText = buf.toString('utf-8');
    if (!/<svg[\s>]/i.test(svgText) || !/<\/svg>/i.test(svgText)) {
      return { ok: false, error: 'File SVG tidak valid.' };
    }
    if (/<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript:|data:text\/html/i.test(svgText)) {
      return {
        ok: false,
        error: 'File SVG ditolak karena mengandung elemen skrip atau atribut tidak aman.',
      };
    }
  } else if (buf.length > MAX_RASTER_IMAGE_BYTES) {
    return { ok: false, error: 'Ukuran gambar maksimal 5 MB.' };
  }

  return { ok: true, ext: detected.ext, mimeType: detected.mimeType };
}

export function decodeImageDataUrl(
  dataUrl: string
): { ok: true; buf: Buffer; hint: string } | { ok: false; error: string } {
  const trimmed = dataUrl.trim();
  const rasterMatch = trimmed.match(
    /^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/i
  );
  if (rasterMatch) {
    return {
      ok: true,
      buf: Buffer.from(rasterMatch[2], 'base64'),
      hint: `image/${rasterMatch[1].toLowerCase()}`,
    };
  }

  const svgBase64Match = trimmed.match(
    /^data:image\/svg\+xml(?:;[^,]*)?;base64,([A-Za-z0-9+/=]+)$/i
  );
  const svgUtf8Match = trimmed.match(
    /^data:image\/svg\+xml(?:;charset=[^,;]+)?,(.*)$/i
  );
  if (svgBase64Match || svgUtf8Match) {
    const buf = svgBase64Match
      ? Buffer.from(svgBase64Match[1], 'base64')
      : Buffer.from(decodeURIComponent(svgUtf8Match![1]), 'utf-8');
    return { ok: true, buf, hint: 'image/svg+xml' };
  }

  return {
    ok: false,
    error: 'Format gambar tidak didukung. Gunakan file JPG, PNG, WebP, GIF, atau SVG.',
  };
}

export function decodeAudioDataUrl(
  dataUrl: string
): { ok: true; buf: Buffer; ext: string; mimeType: string } | { ok: false; error: string } {
  const trimmed = dataUrl.trim();
  const match = trimmed.match(
    /^data:audio\/(mpeg|mp3|wav|x-wav|wave|ogg|mp4|x-m4a|aac)(?:;[^,]*)?;base64,([A-Za-z0-9+/=]+)$/i
  );
  if (!match) {
    return {
      ok: false,
      error: 'Format audio tidak didukung. Gunakan file MP3, WAV, OGG, atau M4A.',
    };
  }

  const mimeSubtype = match[1].toLowerCase();
  let ext = 'mp3';
  if (mimeSubtype === 'wav' || mimeSubtype === 'x-wav' || mimeSubtype === 'wave') {
    ext = 'wav';
  } else if (mimeSubtype === 'ogg') {
    ext = 'ogg';
  } else if (mimeSubtype === 'mp4' || mimeSubtype === 'x-m4a' || mimeSubtype === 'aac') {
    ext = 'm4a';
  }

  const buf = Buffer.from(match[2], 'base64');
  if (buf.length === 0 || buf.length > MAX_AUDIO_BYTES) {
    return { ok: false, error: 'Ukuran file audio melebihi batas maksimal 15 MB.' };
  }

  return { ok: true, buf, ext, mimeType: `audio/${mimeSubtype}` };
}

export class LocalDiskBlobStorage implements BlobStorageAdapter {
  readonly driverName = 'local-disk';
  readonly uploadsDir: string;

  constructor(uploadsDir?: string) {
    const defaultUploads = process.env.VERCEL
      ? path.join(os.tmpdir(), 'undangan-digital-uploads')
      : path.resolve(process.cwd(), 'data', 'uploads');
    this.uploadsDir = uploadsDir || defaultUploads;
  }

  private ensureNamespaceDir(namespace: string): { safeNs: string; targetDir: string } {
    const safeNs = sanitizeNamespace(namespace);
    const targetDir = path.resolve(this.uploadsDir, safeNs);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    return { safeNs, targetDir };
  }

  async saveImageBuffer(
    buf: Buffer,
    hint: string,
    namespace: string,
    prefix = 'img'
  ): Promise<SavedBlobResult> {
    const check = validateImageBuffer(buf, hint);
    if (!check.ok) {
      return check;
    }
    const { safeNs, targetDir } = this.ensureNamespaceDir(namespace);
    const filename = `${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${check.ext}`;
    fs.writeFileSync(path.resolve(targetDir, filename), buf);

    return {
      ok: true,
      url: `/uploads/${safeNs}/${filename}`,
      sizeBytes: buf.length,
      mimeType: check.mimeType,
    };
  }

  async saveImageDataUrl(
    dataUrl: string,
    namespace: string,
    prefix = 'img'
  ): Promise<SavedBlobResult> {
    const decoded = decodeImageDataUrl(dataUrl);
    if (!decoded.ok) {
      return decoded;
    }
    return this.saveImageBuffer(decoded.buf, decoded.hint, namespace, prefix);
  }

  async saveAudioDataUrl(dataUrl: string, namespace: string): Promise<SavedBlobResult> {
    const decoded = decodeAudioDataUrl(dataUrl);
    if (!decoded.ok) {
      return decoded;
    }
    const { safeNs, targetDir } = this.ensureNamespaceDir(namespace);
    const filename = `audio-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${decoded.ext}`;
    fs.writeFileSync(path.resolve(targetDir, filename), decoded.buf);

    return {
      ok: true,
      url: `/uploads/${safeNs}/${filename}`,
      sizeBytes: decoded.buf.length,
      mimeType: decoded.mimeType,
    };
  }
}
