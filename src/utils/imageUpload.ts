const MAX_CLIENT_DIMENSION = 1920;
const LOSSY_QUALITY = 0.88;
const MAX_RASTER_RAW_BYTES = 15 * 1024 * 1024;
const MAX_RASTER_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_SVG_BYTES = 1 * 1024 * 1024;

/**
 * Safely parses a Fetch Response body as JSON, throwing a readable error
 * if the server or proxy returned an empty body or non-JSON payload.
 */
export async function safeParseJson<T>(res: Response): Promise<T> {
  const rawText = await res.text();
  const trimmed = rawText.trim();
  if (!trimmed) {
    if (res.status === 404) {
      throw new Error(
        'Endpoint upload tidak ditemukan (HTTP 404). Silakan restart server backend (npm run dev) lalu coba lagi.'
      );
    }
    throw new Error(
      `Respons server kosong (HTTP ${res.status}). Pastikan server backend aktif dan coba lagi.`
    );
  }
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new Error(
      `Server mengembalikan respons non-JSON (HTTP ${res.status}). Pastikan endpoint API tersedia.`
    );
  }
}

/**
 * Reads a File into a base64 Data URL.
 */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Checks whether a selected File is an allowed image format (JPG, PNG, WebP, GIF, SVG).
 */
export function isSupportedImageFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  const allowedExt = /\.(jpe?g|png|webp|gif|svg)$/i.test(lower);
  const allowedMime = /^image\/(jpeg|jpg|png|webp|gif|svg\+xml)$/i.test(file.type);
  return allowedExt || allowedMime;
}

function isSvgFile(file: File): boolean {
  return file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
}

function validateSelectedImage(file: File): void {
  if (!isSupportedImageFile(file)) {
    throw new Error('Format gambar tidak didukung. Pilih file JPG, PNG, WebP, GIF, atau SVG.');
  }
  if (isSvgFile(file)) {
    if (file.size > MAX_SVG_BYTES) {
      throw new Error('Ukuran file SVG maksimal 1 MB.');
    }
    return;
  }
  if (file.size > MAX_RASTER_RAW_BYTES) {
    throw new Error('Ukuran file gambar terlalu besar (maksimal 15 MB).');
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header?.match(/data:([^;]+)/i);
  const mime = mimeMatch?.[1] || 'image/jpeg';
  const binary = atob(base64 || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Prepares an image file for server upload while keeping logos/vectors sharp and transparent.
 */
export async function prepareImageForUpload(file: File): Promise<string> {
  validateSelectedImage(file);
  const rawDataUrl = await readFileAsDataUrl(file);
  if (isSvgFile(file) || file.type === 'image/gif' || file.size <= 1.2 * 1024 * 1024) {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth, naturalHeight } = img;
      if (!naturalWidth || !naturalHeight) {
        resolve(rawDataUrl);
        return;
      }
      const scale = Math.min(1, MAX_CLIENT_DIMENSION / Math.max(naturalWidth, naturalHeight));
      const targetW = Math.max(1, Math.round(naturalWidth * scale));
      const targetH = Math.max(1, Math.round(naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);

      let outputMime = 'image/jpeg';
      if (file.type === 'image/png') {
        outputMime = 'image/png';
      } else if (file.type === 'image/webp') {
        outputMime = 'image/webp';
      }

      const compressed =
        outputMime === 'image/png'
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL(outputMime, LOSSY_QUALITY);
      resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

async function prepareImageBlobForMultipart(file: File): Promise<{ blob: Blob; filename: string }> {
  validateSelectedImage(file);
  if (isSvgFile(file) || file.type === 'image/gif' || file.size <= MAX_RASTER_UPLOAD_BYTES) {
    return { blob: file, filename: file.name };
  }

  const compressedDataUrl = await prepareImageForUpload(file);
  const blob = dataUrlToBlob(compressedDataUrl);
  if (blob.size <= MAX_RASTER_UPLOAD_BYTES) {
    return { blob, filename: file.name };
  }
  return { blob: file, filename: file.name };
}

/**
 * Uploads a single image file via multipart/form-data to POST /api/upload/image
 * and returns its local /uploads/... URL.
 */
export async function uploadImageFile(
  file: File,
  adminToken: string,
  invitationId?: string
): Promise<{ url: string; unauthorized?: boolean }> {
  const { blob, filename } = await prepareImageBlobForMultipart(file);
  const formData = new FormData();
  formData.append('file', blob, filename);

  const endpoint = invitationId
    ? `/api/invitations/${encodeURIComponent(invitationId)}/upload/image`
    : '/api/upload/image';

  const headers: Record<string, string> = {};
  if (adminToken && adminToken !== 'cookie-session') {
    headers.Authorization = `Bearer ${adminToken}`;
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: formData,
  });

  if (res.status === 401) {
    return { url: '', unauthorized: true };
  }

  const data = await safeParseJson<{ ok?: boolean; url?: string; error?: string }>(res);
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Gagal mengunggah gambar ke server.');
  }

  return { url: data.url };
}
