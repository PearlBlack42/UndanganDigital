import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createFreshInvitationEvent } from '../data/contentPresets.js';
import type { EventConfig, RsvpEntry, ThemePresetId } from '../types/event.js';
import type {
  CustomerPlanStatus,
  InvitationProject,
  InvitationSummary,
  PlatformProfile,
  SuperAdminOverview,
  UserAccount,
} from '../types/saas.js';
import {
  DEFAULT_IMAGE_FIT,
  DEFAULT_IMAGE_POSITION,
  DEFAULT_IMAGE_ZOOM,
  normalizeCelebrantProfile,
  normalizeCompanyLogoDisplayMode,
  normalizeCompanyLogoHeight,
  normalizeDigitalGift,
  normalizeDresscodeSwatches,
  normalizeEventCategory,
  normalizeEventConfig,
  normalizeGalleryConfig,
  normalizeHeroNoticeText,
  normalizeImageFit,
  normalizeImagePosition,
  normalizeImageZoom,
  normalizeLoveStory,
  normalizeMusicCustomTracks,
  normalizeOptionalImageUrl,
  normalizeSectionVisibility,
  normalizeWeddingProfile,
  normalizeWhatsAppForwarder,
  resolveActiveMusicTrack,
} from '../utils/eventConfig.js';
import { THEME_PRESETS, normalizeThemeConfig } from '../utils/theme.js';
import {
  clearSessionCookie,
  ensureConfiguredSuperAdmin,
  extractSessionToken,
  getMaxInvitationsForPlan,
  hashPassword,
  isValidEmail,
  resolveRoleForEmail,
  setSessionCookie,
  signSessionToken,
  toPublicUser,
  validateInvitationSlug,
  verifyGoogleIdToken,
  verifyPassword,
  verifySessionToken,
} from './auth.js';
import {
  UserAiRateLimiter,
  generateInvitationCopyWithGemini,
  validateAiCopyRequest,
} from './aiCopy.js';
import { createStorageBundle, type StorageBundle } from './storage/cloudAdapters.js';
import { DEFAULT_MIGRATED_SLUG, SYSTEM_OWNER_ID } from './storage/localFileRepository.js';

const MAX_UPLOAD_BODY_BYTES = 16 * 1024 * 1024;

interface AuthedRequest extends Request {
  currentUser?: UserAccount;
}

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

function isSafeHttpUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function escapeCsvCell(value: string | number | boolean): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function readRawBody(req: Request, maxBytes: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;

    req.on('data', (chunk: Buffer) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks));
    });
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function parseMultipartSingleFile(
  rawBody: Buffer,
  contentTypeHeader: string
): { buffer: Buffer; filename: string; mimeType: string } | null {
  const boundaryMatch = contentTypeHeader.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!boundaryMatch) return null;
  const boundary = boundaryMatch[1] || boundaryMatch[2];
  const boundaryBuf = Buffer.from(`--${boundary}`);
  const headerSep = Buffer.from('\r\n\r\n');

  let pos = rawBody.indexOf(boundaryBuf);
  while (pos !== -1) {
    const partStart = pos + boundaryBuf.length;
    if (rawBody.subarray(partStart, partStart + 2).toString('ascii') === '--') {
      break;
    }
    const nextPos = rawBody.indexOf(boundaryBuf, partStart);
    if (nextPos === -1) break;

    const part = rawBody.subarray(partStart, nextPos);
    const sepIdx = part.indexOf(headerSep);
    if (sepIdx !== -1) {
      const headersText = part.subarray(0, sepIdx).toString('utf-8');
      if (/filename="([^"]*)"/i.test(headersText)) {
        const filenameMatch = headersText.match(/filename="([^"]*)"/i);
        const typeMatch = headersText.match(/content-type:\s*([^\r\n;]+)/i);
        let bodySlice = part.subarray(sepIdx + headerSep.length);
        if (
          bodySlice.length >= 2 &&
          bodySlice[bodySlice.length - 2] === 0x0d &&
          bodySlice[bodySlice.length - 1] === 0x0a
        ) {
          bodySlice = bodySlice.subarray(0, bodySlice.length - 2);
        }
        return {
          buffer: bodySlice,
          filename: filenameMatch?.[1] || 'upload',
          mimeType: (typeMatch?.[1] || '').trim().toLowerCase(),
        };
      }
    }
    pos = nextPos;
  }
  return null;
}

function toInvitationSummary(
  inv: InvitationProject,
  usersById?: Map<string, UserAccount>
): InvitationSummary {
  const owner = usersById?.get(inv.ownerId);
  const attendingSeats = inv.rsvps
    .filter((r) => r.status === 'hadir')
    .reduce((sum, r) => sum + Math.max(1, r.guestCount || 1), 0);

  return {
    id: inv.id,
    slug: inv.slug,
    ownerId: inv.ownerId,
    ownerName:
      owner?.name || (inv.ownerId === SYSTEM_OWNER_ID ? 'Platform / Super Admin' : undefined),
    ownerEmail: owner?.email,
    status: inv.status,
    eventTitle: inv.event.eventTitle,
    companyName: inv.event.companyName,
    eventCategory: normalizeEventCategory(inv.event.eventCategory),
    presetId: inv.event.theme.presetId,
    startIso: inv.event.startIso,
    rsvpCount: inv.rsvps.length,
    attendingSeats,
    createdAt: inv.createdAt,
    updatedAt: inv.updatedAt,
  };
}

function sanitizeUpdatedEvent(
  body: Partial<EventConfig>,
  current: EventConfig
): { ok: true; event: EventConfig } | { ok: false; error: string } {
  const nextMapsUrl = sanitizeText(body.mapsUrl ?? current.mapsUrl, 400);
  if (!isSafeHttpUrl(nextMapsUrl)) {
    return { ok: false, error: 'Link Google Maps harus diawali http:// atau https://.' };
  }

  const nextStart = sanitizeText(body.startIso ?? current.startIso, 60);
  const nextEnd = sanitizeText(body.endIso ?? current.endIso, 60);
  if (Number.isNaN(new Date(nextStart).getTime()) || Number.isNaN(new Date(nextEnd).getTime())) {
    return { ok: false, error: 'Format tanggal atau jam acara tidak valid.' };
  }

  const nextRundown = Array.isArray(body.rundown)
    ? body.rundown
        .slice(0, 20)
        .map((item, idx) => ({
          id: sanitizeText(item.id, 40) || `rd-${idx + 1}`,
          time: sanitizeText(item.time, 40),
          title: sanitizeText(item.title, 120),
          description: sanitizeText(item.description, 300),
          pic: sanitizeText(item.pic, 80),
        }))
        .filter((item) => item.title.length > 0)
    : current.rundown;

  const nextSwatches = Array.isArray(body.dresscodeSwatches)
    ? normalizeDresscodeSwatches(body.dresscodeSwatches)
    : current.dresscodeSwatches;

  const nextNotes = Array.isArray(body.importantNotes)
    ? body.importantNotes
        .slice(0, 12)
        .map((note) => sanitizeText(note, 280))
        .filter((note) => note.length > 0)
    : current.importantNotes;

  const nextVisibility =
    body.visibility !== undefined
      ? normalizeSectionVisibility({ ...current.visibility, ...body.visibility })
      : normalizeSectionVisibility(current.visibility);

  const nextMusicEnabled =
    typeof body.musicEnabled === 'boolean'
      ? body.musicEnabled
      : body.visibility && typeof body.visibility.music === 'boolean'
        ? body.visibility.music
        : current.musicEnabled;

  const nextMusicCustomTracks =
    body.musicCustomTracks !== undefined
      ? normalizeMusicCustomTracks(body.musicCustomTracks)
      : normalizeMusicCustomTracks(current.musicCustomTracks);

  const nextActiveTrack = resolveActiveMusicTrack(
    typeof body.musicTrackId === 'string' ? body.musicTrackId : current.musicTrackId,
    nextMusicCustomTracks
  );

  const nextGallery =
    body.gallery !== undefined
      ? normalizeGalleryConfig(body.gallery)
      : normalizeGalleryConfig(current.gallery);

  const updated: EventConfig = {
    eventCategory:
      body.eventCategory !== undefined
        ? normalizeEventCategory(body.eventCategory)
        : normalizeEventCategory(current.eventCategory),
    companyName: sanitizeText(body.companyName ?? current.companyName, 120) || current.companyName,
    companyLogoUrl:
      body.companyLogoUrl !== undefined
        ? normalizeOptionalImageUrl(body.companyLogoUrl)
        : normalizeOptionalImageUrl(current.companyLogoUrl),
    companyLogoDisplayMode:
      body.companyLogoDisplayMode !== undefined
        ? normalizeCompanyLogoDisplayMode(body.companyLogoDisplayMode)
        : normalizeCompanyLogoDisplayMode(current.companyLogoDisplayMode),
    companyLogoHeight:
      body.companyLogoHeight !== undefined
        ? normalizeCompanyLogoHeight(body.companyLogoHeight)
        : normalizeCompanyLogoHeight(current.companyLogoHeight),
    heroImageUrl:
      body.heroImageUrl !== undefined
        ? normalizeOptionalImageUrl(body.heroImageUrl)
        : normalizeOptionalImageUrl(current.heroImageUrl),
    heroImagePosition:
      body.heroImagePosition !== undefined
        ? normalizeImagePosition(body.heroImagePosition, DEFAULT_IMAGE_POSITION)
        : normalizeImagePosition(current.heroImagePosition, DEFAULT_IMAGE_POSITION),
    heroImageFit:
      body.heroImageFit !== undefined
        ? normalizeImageFit(body.heroImageFit, DEFAULT_IMAGE_FIT)
        : normalizeImageFit(current.heroImageFit, DEFAULT_IMAGE_FIT),
    heroImageZoom:
      body.heroImageZoom !== undefined
        ? normalizeImageZoom(body.heroImageZoom, DEFAULT_IMAGE_ZOOM)
        : normalizeImageZoom(current.heroImageZoom, DEFAULT_IMAGE_ZOOM),
    greetingImageUrl:
      body.greetingImageUrl !== undefined
        ? normalizeOptionalImageUrl(body.greetingImageUrl)
        : normalizeOptionalImageUrl(current.greetingImageUrl),
    greetingImagePosition:
      body.greetingImagePosition !== undefined
        ? normalizeImagePosition(body.greetingImagePosition, DEFAULT_IMAGE_POSITION)
        : normalizeImagePosition(current.greetingImagePosition, DEFAULT_IMAGE_POSITION),
    greetingImageFit:
      body.greetingImageFit !== undefined
        ? normalizeImageFit(body.greetingImageFit, DEFAULT_IMAGE_FIT)
        : normalizeImageFit(current.greetingImageFit, DEFAULT_IMAGE_FIT),
    greetingImageZoom:
      body.greetingImageZoom !== undefined
        ? normalizeImageZoom(body.greetingImageZoom, DEFAULT_IMAGE_ZOOM)
        : normalizeImageZoom(current.greetingImageZoom, DEFAULT_IMAGE_ZOOM),
    venueImageUrl:
      body.venueImageUrl !== undefined
        ? normalizeOptionalImageUrl(body.venueImageUrl)
        : normalizeOptionalImageUrl(current.venueImageUrl),
    venueImagePosition:
      body.venueImagePosition !== undefined
        ? normalizeImagePosition(body.venueImagePosition, DEFAULT_IMAGE_POSITION)
        : normalizeImagePosition(current.venueImagePosition, DEFAULT_IMAGE_POSITION),
    venueImageFit:
      body.venueImageFit !== undefined
        ? normalizeImageFit(body.venueImageFit, DEFAULT_IMAGE_FIT)
        : normalizeImageFit(current.venueImageFit, DEFAULT_IMAGE_FIT),
    venueImageZoom:
      body.venueImageZoom !== undefined
        ? normalizeImageZoom(body.venueImageZoom, DEFAULT_IMAGE_ZOOM)
        : normalizeImageZoom(current.venueImageZoom, DEFAULT_IMAGE_ZOOM),
    committeeName:
      sanitizeText(body.committeeName ?? current.committeeName, 120) || current.committeeName,
    eventTitle: sanitizeText(body.eventTitle ?? current.eventTitle, 140) || current.eventTitle,
    eventSubtitle:
      sanitizeText(body.eventSubtitle ?? current.eventSubtitle, 240) || current.eventSubtitle,
    showHeroNotice:
      typeof body.showHeroNotice === 'boolean'
        ? body.showHeroNotice
        : Boolean(current.showHeroNotice),
    heroNoticeText:
      body.heroNoticeText !== undefined
        ? normalizeHeroNoticeText(body.heroNoticeText)
        : normalizeHeroNoticeText(current.heroNoticeText),
    christmasTheme:
      sanitizeText(body.christmasTheme ?? current.christmasTheme, 180) || current.christmasTheme,
    themeQuote: sanitizeText(body.themeQuote ?? current.themeQuote, 360) || current.themeQuote,
    quoteSource: sanitizeText(body.quoteSource ?? current.quoteSource, 120) || current.quoteSource,
    greetingHeading:
      sanitizeText(body.greetingHeading ?? current.greetingHeading, 160) || current.greetingHeading,
    greetingBody:
      sanitizeText(body.greetingBody ?? current.greetingBody, 1200) || current.greetingBody,
    greetingSigner:
      sanitizeText(body.greetingSigner ?? current.greetingSigner, 120) || current.greetingSigner,
    greetingRole:
      typeof body.greetingRole === 'string'
        ? sanitizeText(body.greetingRole, 120)
        : current.greetingRole,
    closingText:
      body.closingText !== undefined
        ? sanitizeText(body.closingText, 300) || undefined
        : current.closingText,
    whatsappTemplate:
      body.whatsappTemplate !== undefined
        ? sanitizeText(body.whatsappTemplate, 1200) || undefined
        : current.whatsappTemplate,
    startIso: nextStart,
    endIso: nextEnd,
    timezoneLabel:
      sanitizeText(body.timezoneLabel ?? current.timezoneLabel, 16) || current.timezoneLabel,
    venueName: sanitizeText(body.venueName ?? current.venueName, 140) || current.venueName,
    venueRoom: sanitizeText(body.venueRoom ?? current.venueRoom, 140) || current.venueRoom,
    venueAddress:
      sanitizeText(body.venueAddress ?? current.venueAddress, 240) || current.venueAddress,
    mapsUrl: nextMapsUrl,
    dresscodeTitle:
      sanitizeText(body.dresscodeTitle ?? current.dresscodeTitle, 100) || current.dresscodeTitle,
    dresscodeDescription:
      sanitizeText(body.dresscodeDescription ?? current.dresscodeDescription, 400) ||
      current.dresscodeDescription,
    dresscodeSwatches: nextSwatches,
    importantNotes: nextNotes,
    rundown: nextRundown,
    weddingProfile:
      body.weddingProfile !== undefined
        ? normalizeWeddingProfile(body.weddingProfile)
        : normalizeWeddingProfile(current.weddingProfile),
    loveStory:
      body.loveStory !== undefined
        ? normalizeLoveStory(body.loveStory)
        : normalizeLoveStory(current.loveStory),
    celebrantProfile:
      body.celebrantProfile !== undefined
        ? normalizeCelebrantProfile(body.celebrantProfile)
        : normalizeCelebrantProfile(current.celebrantProfile),
    digitalGift:
      body.digitalGift !== undefined
        ? normalizeDigitalGift(body.digitalGift)
        : normalizeDigitalGift(current.digitalGift),
    whatsappForwarder:
      body.whatsappForwarder !== undefined
        ? normalizeWhatsAppForwarder(body.whatsappForwarder)
        : normalizeWhatsAppForwarder(current.whatsappForwarder),
    theme: normalizeThemeConfig(body.theme ?? current.theme),
    musicEnabled: nextMusicEnabled,
    musicTrackId: nextActiveTrack.id,
    musicCustomTracks: nextMusicCustomTracks,
    gallery: nextGallery,
    visibility: {
      ...nextVisibility,
      music:
        body.visibility && typeof body.visibility.music === 'boolean'
          ? body.visibility.music
          : nextMusicEnabled,
    },
    updatedAt: new Date().toISOString(),
  };

  return { ok: true, event: updated };
}

function buildRsvpEntry(body: Record<string, unknown>): { ok: true; entry: RsvpEntry } | { ok: false; error: string } {
  const name = sanitizeText(body.name, 100);
  const department = sanitizeText(body.department, 60);
  const status =
    body.status === 'tidak_hadir' ? 'tidak_hadir' : body.status === 'hadir' ? 'hadir' : null;
  const rawGuestCount = Number(body.guestCount);
  const message = sanitizeText(body.message, 500);

  if (name.length < 2) {
    return { ok: false, error: 'Nama lengkap wajib diisi (minimal 2 karakter).' };
  }
  if (department.length < 2) {
    return { ok: false, error: 'Divisi/Grup tamu wajib dipilih atau diisi.' };
  }
  if (!status) {
    return { ok: false, error: 'Status kehadiran tidak valid.' };
  }

  const guestCount =
    status === 'hadir'
      ? Number.isInteger(rawGuestCount) && rawGuestCount >= 1 && rawGuestCount <= 5
        ? rawGuestCount
        : 1
      : 0;

  return {
    ok: true,
    entry: {
      id: `rsvp-${crypto.randomUUID().slice(0, 8)}`,
      name,
      department,
      status,
      guestCount,
      message,
      checkedIn: false,
      checkedInAt: null,
      createdAt: new Date().toISOString(),
    },
  };
}

export function createExpressApp(storageOverride?: StorageBundle): Express {
  const app = express();
  // Trust Vercel / reverse-proxy X-Forwarded-Proto & X-Forwarded-For headers so req.secure works accurately
  app.set('trust proxy', 1);

  // Express 4 async-rejection safety wrapper: ensures any rejected Promise from async route handlers
  // flows into the JSON error middleware instead of crashing Serverless Functions.
  const wrapAsyncHandler = (arg: unknown): unknown => {
    if (typeof arg !== 'function' || arg.length >= 4) return arg;
    return function asyncSafeWrapper(req: Request, res: Response, next: NextFunction) {
      try {
        const result = (arg as (r: Request, s: Response, n: NextFunction) => unknown)(req, res, next);
        if (result && typeof (result as Promise<unknown>).catch === 'function') {
          (result as Promise<unknown>).catch(next);
        }
      } catch (err) {
        next(err);
      }
    };
  };
  for (const method of ['get', 'post', 'put', 'patch', 'delete'] as const) {
    const orig = app[method].bind(app) as (...args: unknown[]) => unknown;
    (app as unknown as Record<string, (...args: unknown[]) => unknown>)[method] = (...args: unknown[]) => {
      if (method === 'get' && args.length === 1) {
        return orig(...args);
      }
      const [routePath, ...handlers] = args;
      return orig(routePath, ...handlers.map(wrapAsyncHandler));
    };
  }

  const { repository, blobStorage } = storageOverride || createStorageBundle();
  const aiRateLimiter = new UserAiRateLimiter();

  // Idempotent one-time cloud store + Super Admin bootstrap per app instance (safe on Node VPS & Vercel Serverless)
  let bootstrapPromise: Promise<unknown> | null = null;
  const ensureBootstrap = () => {
    if (!bootstrapPromise) {
      bootstrapPromise = (async () => {
        await repository.readStore();
        await ensureConfiguredSuperAdmin(repository);
      })().catch((err) => {
        bootstrapPromise = null;
        console.error('Bootstrap error:', err);
      });
    }
    return bootstrapPromise;
  };
  // Only eager-bootstrap outside Vercel; on Vercel cold starts, run deterministically inside request middleware
  if (!process.env.VERCEL) {
    void ensureBootstrap();
  }

  app.use('/api', (req, res, next) => {
    void ensureBootstrap()
      .then(() => next())
      .catch(next);
  });

  // Health & operational diagnostics endpoint (no secrets exposed)
  app.get('/api/health', async (_req, res) => {
    try {
      const store = await repository.readStore();
      const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
      const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
      res.json({
        ok: true,
        runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-server',
        storageDriver: repository.driverName,
        blobDriver: blobStorage.driverName,
        cloudPersistent:
          repository.driverName === 'supabase-rest' && blobStorage.driverName === 'supabase-storage',
        googleEnabled: googleClientId.length > 0,
        aiEnabled: geminiKey.length > 0 && geminiKey !== 'MY_GEMINI_API_KEY',
        invitationsCount: store.invitations.length,
        hasDefaultChristmas: store.invitations.some((i) => i.slug === DEFAULT_MIGRATED_SLUG),
        timestamp: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({
        ok: false,
        runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-server',
        storageDriver: repository.driverName,
        blobDriver: blobStorage.driverName,
        error: 'Koneksi penyimpanan data belum siap. Periksa konfigurasi environment server.',
      });
    }
  });

  // Static local uploads serving — ONLY mounted when using local disk storage.
  // When BLOB_DRIVER=supabase (Vercel production), zero local filesystem I/O is performed.
  if (blobStorage.driverName === 'local-disk') {
    const uploadsDir =
      'uploadsDir' in blobStorage && typeof (blobStorage as { uploadsDir?: string }).uploadsDir === 'string'
        ? (blobStorage as { uploadsDir: string }).uploadsDir
        : path.resolve(process.env.DATA_DIR || path.resolve(process.cwd(), 'data'), 'uploads');
    const publicUploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
    try {
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
    } catch {
      // Ignore read-only filesystem errors when running outside writable disk
    }
    const staticUploadOptions = {
      setHeaders: (res: Response, filePath: string) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (filePath.toLowerCase().endsWith('.svg')) {
          res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
        }
      },
    };
    app.use('/uploads', express.static(uploadsDir, staticUploadOptions));
    if (fs.existsSync(publicUploadsDir)) {
      app.use('/uploads', express.static(publicUploadsDir, staticUploadOptions));
    }
  }

  // Auth middleware helpers
  const loadCurrentUser = async (req: AuthedRequest): Promise<UserAccount | null> => {
    const token = extractSessionToken(req);
    if (!token) return null;
    const payload = verifySessionToken(token);
    if (!payload) return null;
    const user = await repository.findUserById(payload.uid);
    if (!user) return null;
    req.currentUser = user;
    return user;
  };

  const requireAuth = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const user = await loadCurrentUser(req);
      if (!user) {
        res.status(401).json({
          ok: false,
          error: 'Sesi login tidak valid atau telah berakhir. Silakan login kembali.',
        });
        return;
      }
      next();
    } catch {
      res.status(500).json({ ok: false, error: 'Gagal memverifikasi sesi pengguna.' });
    }
  };

  const requireSuperAdmin = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    await requireAuth(req, res, () => {
      if (req.currentUser?.role !== 'super_admin') {
        res.status(403).json({ ok: false, error: 'Akses ditolak. Khusus Super Admin platform.' });
        return;
      }
      next();
    });
  };

  const canManageInvitation = (user: UserAccount, inv: InvitationProject): boolean => {
    if (user.role === 'super_admin') return true;
    return inv.ownerId === user.id;
  };

  const ensureNotSuspended = (user: UserAccount, res: Response): boolean => {
    if (user.role !== 'super_admin' && user.planStatus === 'suspended') {
      res.status(403).json({
        ok: false,
        error: 'Akun Anda sedang ditangguhkan (suspended). Hubungi pengelola platform.',
      });
      return false;
    }
    return true;
  };

  // Single-image upload handler (per-invitation namespace)
  const handleImageUpload = async (
    req: AuthedRequest,
    res: Response,
    namespace: string
  ): Promise<void> => {
    try {
      const contentType = String(req.headers['content-type'] || '').toLowerCase();

      if (contentType.includes('multipart/form-data')) {
        const rawBody = await readRawBody(req, MAX_UPLOAD_BODY_BYTES);
        const filePart = parseMultipartSingleFile(rawBody, String(req.headers['content-type'] || ''));
        if (!filePart) {
          res.status(400).json({ ok: false, error: 'Tidak ada file gambar pada form upload.' });
          return;
        }
        const saved = await blobStorage.saveImageBuffer(
          filePart.buffer,
          `${filePart.mimeType} ${filePart.filename}`,
          namespace,
          'img'
        );
        if (!saved.ok) {
          res.status(400).json({ ok: false, error: saved.error });
          return;
        }
        res.status(201).json({
          ok: true,
          url: saved.url,
          sizeBytes: saved.sizeBytes,
          mimeType: saved.mimeType,
          name: sanitizeText(filePart.filename, 100),
        });
        return;
      }

      if (contentType.startsWith('image/') || contentType.startsWith('application/octet-stream')) {
        const rawBody = await readRawBody(req, MAX_UPLOAD_BODY_BYTES);
        const headerName = sanitizeText(req.headers['x-file-name'], 100);
        const saved = await blobStorage.saveImageBuffer(
          rawBody,
          `${contentType} ${headerName}`,
          namespace,
          'img'
        );
        if (!saved.ok) {
          res.status(400).json({ ok: false, error: saved.error });
          return;
        }
        res.status(201).json({
          ok: true,
          url: saved.url,
          sizeBytes: saved.sizeBytes,
          mimeType: saved.mimeType,
          name: headerName,
        });
        return;
      }

      const rawBody = await readRawBody(req, MAX_UPLOAD_BODY_BYTES);
      if (rawBody.length === 0) {
        res.status(400).json({ ok: false, error: 'Payload upload gambar kosong.' });
        return;
      }
      let parsedBody: { dataUrl?: unknown; name?: unknown };
      try {
        parsedBody = JSON.parse(rawBody.toString('utf-8')) as { dataUrl?: unknown; name?: unknown };
      } catch {
        res.status(400).json({ ok: false, error: 'Format payload upload gambar tidak valid.' });
        return;
      }
      const dataUrl = typeof parsedBody?.dataUrl === 'string' ? parsedBody.dataUrl : '';
      const name = sanitizeText(parsedBody?.name, 100);
      const saved = await blobStorage.saveImageDataUrl(dataUrl, namespace, 'img');
      if (!saved.ok) {
        res.status(400).json({ ok: false, error: saved.error });
        return;
      }
      res.status(201).json({
        ok: true,
        url: saved.url,
        sizeBytes: saved.sizeBytes,
        mimeType: saved.mimeType,
        name,
      });
    } catch (err) {
      const tooLarge = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE';
      res.status(tooLarge ? 413 : 500).json({
        ok: false,
        error: tooLarge
          ? 'Ukuran request melebihi batas maksimal 16 MB.'
          : 'Gagal memproses upload gambar di server.',
      });
    }
  };

  // Per-invitation image/gallery/audio upload routes (registered before global 2mb JSON parser)
  app.post('/api/invitations/:id/upload/image', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    if (!ensureNotSuspended(user, res)) return;
    const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
    if (!inv) {
      res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
      return;
    }
    if (!canManageInvitation(user, inv)) {
      res.status(403).json({ ok: false, error: 'Anda tidak berhak mengunggah media ke undangan ini.' });
      return;
    }
    await handleImageUpload(req, res, inv.id);
  });

  app.post(['/api/upload/image', '/api/image/upload'], requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    if (!ensureNotSuspended(user, res)) return;
    await handleImageUpload(req, res, user.id);
  });

  app.post(
    ['/api/invitations/:id/gallery/upload', '/api/gallery/upload'],
    express.json({ limit: '25mb' }),
    requireAuth,
    async (req: AuthedRequest, res) => {
      const user = req.currentUser!;
      if (!ensureNotSuspended(user, res)) return;
      let namespace = user.id;
      if (req.params.id) {
        const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
        if (!inv) {
          res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
          return;
        }
        if (!canManageInvitation(user, inv)) {
          res.status(403).json({ ok: false, error: 'Akses upload galeri ditolak.' });
          return;
        }
        namespace = inv.id;
      }

      const files = Array.isArray(req.body?.files) ? req.body.files.slice(0, 20) : [];
      if (files.length === 0) {
        res.status(400).json({ ok: false, error: 'Tidak ada file foto yang dikirim.' });
        return;
      }

      const uploaded: Array<{ url: string; name: string }> = [];
      for (const item of files) {
        const dataUrl = typeof item?.dataUrl === 'string' ? item.dataUrl : '';
        const saved = await blobStorage.saveImageDataUrl(dataUrl, namespace, 'gal');
        if (saved.ok) {
          uploaded.push({
            url: saved.url,
            name: sanitizeText(item?.name, 80),
          });
        }
      }

      if (uploaded.length === 0) {
        res.status(400).json({
          ok: false,
          error: 'Format gambar tidak valid atau melebihi batas 5MB per foto.',
        });
        return;
      }

      res.status(201).json({ ok: true, uploaded });
    }
  );

  app.post(
    ['/api/invitations/:id/audio/upload', '/api/audio/upload'],
    express.json({ limit: '25mb' }),
    requireAuth,
    async (req: AuthedRequest, res) => {
      const user = req.currentUser!;
      if (!ensureNotSuspended(user, res)) return;
      let namespace = user.id;
      if (req.params.id) {
        const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
        if (!inv) {
          res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
          return;
        }
        if (!canManageInvitation(user, inv)) {
          res.status(403).json({ ok: false, error: 'Akses upload audio ditolak.' });
          return;
        }
        namespace = inv.id;
      }

      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
      const rawName = sanitizeText(req.body?.name, 100);
      const saved = await blobStorage.saveAudioDataUrl(dataUrl, namespace);
      if (!saved.ok) {
        res.status(400).json({ ok: false, error: saved.error });
        return;
      }
      res.status(201).json({
        ok: true,
        url: saved.url,
        sizeBytes: saved.sizeBytes,
        mimeType: saved.mimeType,
        name: rawName,
      });
    }
  );

  // Standard 2MB JSON parser for all remaining routes
  app.use(express.json({ limit: '2mb' }));

  /* ==========================================================================
   * AUTH ROUTES (Google Sign-In + Email/Password)
   * ======================================================================== */

  app.get('/api/auth/config', async (_req, res) => {
    const platform = await repository.getPlatformProfile();
    const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
    const geminiModel = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
    res.json({
      googleEnabled: googleClientId.length > 0,
      googleClientId,
      allowPublicSignup: platform.allowPublicSignup,
      aiEnabled: geminiKey.length > 0 && geminiKey !== 'MY_GEMINI_API_KEY',
      aiModel: geminiModel,
      platform,
    });
  });

  app.get('/api/auth/me', async (req: AuthedRequest, res) => {
    const user = await loadCurrentUser(req);
    res.json({ user: user ? toPublicUser(user) : null });
  });

  app.post('/api/auth/register', async (req, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const name = sanitizeText(req.body?.name, 80);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Format alamat email tidak valid.' });
      return;
    }
    if (name.length < 2) {
      res.status(400).json({ ok: false, error: 'Nama lengkap minimal 2 karakter.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Password minimal 8 karakter dan maksimal 128 karakter.' });
      return;
    }

    const platform = await repository.getPlatformProfile();
    const existingUsers = await repository.listUsers();
    const nextRole = resolveRoleForEmail(email, existingUsers);
    if (!platform.allowPublicSignup && nextRole !== 'super_admin') {
      res.status(403).json({
        ok: false,
        error: 'Pendaftaran pengguna baru saat ini sedang ditutup oleh pengelola platform.',
      });
      return;
    }

    const existing = await repository.findUserByEmail(email);
    if (existing) {
      res.status(409).json({ ok: false, error: 'Email tersebut sudah terdaftar. Silakan login.' });
      return;
    }

    const now = new Date().toISOString();
    const { salt, hash } = hashPassword(password);
    const newUser: UserAccount = {
      id: `usr-${crypto.randomUUID().slice(0, 10)}`,
      email,
      name,
      role: nextRole,
      planStatus: nextRole === 'super_admin' ? 'pro' : platform.defaultPlan,
      provider: 'local',
      googleSub: null,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: now,
      lastLoginAt: now,
    };

    await repository.upsertUser(newUser);
    const token = signSessionToken(newUser);
    setSessionCookie(res, token, req);
    res.status(201).json({ ok: true, user: toPublicUser(newUser), token });
  });

  app.post('/api/auth/login', async (req, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ ok: false, error: 'Email dan password wajib diisi.' });
      return;
    }

    const user = await repository.findUserByEmail(email);
    if (!user || !user.passwordSalt || !user.passwordHash) {
      res.status(401).json({ ok: false, error: 'Email atau password tidak sesuai.' });
      return;
    }
    if (!verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ ok: false, error: 'Email atau password tidak sesuai.' });
      return;
    }

    const existingUsers = await repository.listUsers();
    const desiredRole =
      resolveRoleForEmail(user.email, existingUsers) === 'super_admin' ? 'super_admin' : user.role;
    const updated: UserAccount = {
      ...user,
      role: desiredRole,
      lastLoginAt: new Date().toISOString(),
    };
    await repository.upsertUser(updated);

    const token = signSessionToken(updated);
    setSessionCookie(res, token, req);
    res.json({ ok: true, user: toPublicUser(updated), token });
  });

  app.post('/api/auth/google', async (req, res) => {
    const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    if (!googleClientId) {
      res.status(503).json({
        ok: false,
        error: 'Login Google belum diaktifkan di server (GOOGLE_CLIENT_ID belum diatur).',
      });
      return;
    }
    const credential = typeof req.body?.credential === 'string' ? req.body.credential.trim() : '';
    if (!credential) {
      res.status(400).json({ ok: false, error: 'Token kredensial Google tidak ditemukan.' });
      return;
    }

    const profile = await verifyGoogleIdToken(credential, googleClientId);
    if (!profile) {
      res.status(401).json({
        ok: false,
        error: 'Verifikasi token Google gagal atau sudah kedaluwarsa.',
      });
      return;
    }

    const now = new Date().toISOString();
    let user =
      (await repository.findUserByGoogleSub(profile.sub)) ||
      (await repository.findUserByEmail(profile.email));
    const existingUsers = await repository.listUsers();
    const platform = await repository.getPlatformProfile();

    if (!user) {
      const nextRole = resolveRoleForEmail(profile.email, existingUsers);
      if (!platform.allowPublicSignup && nextRole !== 'super_admin') {
        res.status(403).json({
          ok: false,
          error: 'Pendaftaran akun baru saat ini sedang ditutup oleh pengelola platform.',
        });
        return;
      }
      user = {
        id: `usr-${crypto.randomUUID().slice(0, 10)}`,
        email: profile.email,
        name: profile.name,
        avatarUrl: profile.picture,
        role: nextRole,
        planStatus: nextRole === 'super_admin' ? 'pro' : platform.defaultPlan,
        provider: 'google',
        googleSub: profile.sub,
        passwordSalt: null,
        passwordHash: null,
        createdAt: now,
        lastLoginAt: now,
      };
    } else {
      const nextRole =
        resolveRoleForEmail(user.email, existingUsers) === 'super_admin'
          ? 'super_admin'
          : user.role;
      user = {
        ...user,
        role: nextRole,
        name: user.name || profile.name,
        avatarUrl: profile.picture || user.avatarUrl,
        googleSub: profile.sub,
        lastLoginAt: now,
      };
    }

    await repository.upsertUser(user);
    const token = signSessionToken(user);
    setSessionCookie(res, token, req);
    res.json({ ok: true, user: toPublicUser(user), token });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(res, req);
    res.json({ ok: true });
  });

  /* ==========================================================================
   * PUBLIC PLATFORM & MULTI-TENANT GUEST ROUTES (/api/u/:slug)
   * ======================================================================== */

  app.get('/api/platform', async (_req, res) => {
    const store = await repository.readStore();
    const published = store.invitations
      .filter((inv) => inv.status === 'published')
      .slice(0, 6)
      .map((inv) => toInvitationSummary(inv));
    res.json({
      platform: store.platform,
      defaultSlug: store.defaultSlug,
      featuredInvitations: published,
      storageDriver: repository.driverName,
      blobDriver: blobStorage.driverName,
    });
  });

  app.get('/api/u/:slug', async (req, res) => {
    const slug = sanitizeText(req.params.slug, 64).toLowerCase();
    const inv = await repository.findInvitationBySlug(slug);
    if (!inv) {
      res.status(404).json({ ok: false, error: `Undangan "/u/${slug}" tidak ditemukan.` });
      return;
    }
    res.json({
      id: inv.id,
      slug: inv.slug,
      status: inv.status,
      event: inv.event,
    });
  });

  app.get('/api/u/:slug/rsvps', async (req, res) => {
    const slug = sanitizeText(req.params.slug, 64).toLowerCase();
    const inv = await repository.findInvitationBySlug(slug);
    if (!inv) {
      res.status(404).json({ ok: false, error: `Undangan "/u/${slug}" tidak ditemukan.` });
      return;
    }
    const sorted = [...inv.rsvps].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json(sorted);
  });

  app.post('/api/u/:slug/rsvps', async (req, res) => {
    const slug = sanitizeText(req.params.slug, 64).toLowerCase();
    const inv = await repository.findInvitationBySlug(slug);
    if (!inv) {
      res.status(404).json({ ok: false, error: `Undangan "/u/${slug}" tidak ditemukan.` });
      return;
    }
    const built = buildRsvpEntry((req.body || {}) as Record<string, unknown>);
    if (!built.ok) {
      res.status(400).json({ ok: false, error: built.error });
      return;
    }
    inv.rsvps.unshift(built.entry);
    inv.updatedAt = new Date().toISOString();
    await repository.saveInvitation(inv);
    res.status(201).json(built.entry);
  });

  // Compatibility public routes mapped to defaultSlug (christmas-2026)
  app.get('/api/event', async (_req, res) => {
    const store = await repository.readStore();
    const target =
      store.invitations.find((i) => i.slug === store.defaultSlug) || store.invitations[0];
    if (!target) {
      res.status(404).json({ ok: false, error: 'Belum ada undangan aktif.' });
      return;
    }
    res.json(target.event);
  });

  app.get('/api/rsvps', async (_req, res) => {
    const store = await repository.readStore();
    const target =
      store.invitations.find((i) => i.slug === store.defaultSlug) || store.invitations[0];
    const sorted = [...(target?.rsvps || [])].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json(sorted);
  });

  app.post('/api/rsvps', async (req, res) => {
    const store = await repository.readStore();
    const target =
      store.invitations.find((i) => i.slug === store.defaultSlug) || store.invitations[0];
    if (!target) {
      res.status(404).json({ ok: false, error: 'Undangan tidak ditemukan.' });
      return;
    }
    const built = buildRsvpEntry((req.body || {}) as Record<string, unknown>);
    if (!built.ok) {
      res.status(400).json({ ok: false, error: built.error });
      return;
    }
    target.rsvps.unshift(built.entry);
    target.updatedAt = new Date().toISOString();
    await repository.saveInvitation(target);
    res.status(201).json(built.entry);
  });

  /* ==========================================================================
   * CUSTOMER MULTI-TENANT INVITATION MANAGEMENT (/api/invitations)
   * ======================================================================== */

  app.get('/api/invitations', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const allInvitations = await repository.listInvitations();
    const users = await repository.listUsers();
    const usersMap = new Map(users.map((u) => [u.id, u]));

    const scopeAll = req.query.scope === 'all' && user.role === 'super_admin';
    const filtered = scopeAll
      ? allInvitations
      : allInvitations.filter(
          (inv) =>
            inv.ownerId === user.id ||
            (user.role === 'super_admin' && inv.ownerId === SYSTEM_OWNER_ID)
        );

    res.json({
      invitations: filtered.map((inv) => toInvitationSummary(inv, usersMap)),
      maxAllowed: getMaxInvitationsForPlan(user.role, user.planStatus),
    });
  });

  app.post('/api/invitations', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    if (!ensureNotSuspended(user, res)) return;

    const ownCount = (await repository.listInvitations(user.id)).length;
    const maxAllowed = getMaxInvitationsForPlan(user.role, user.planStatus);
    if (ownCount >= maxAllowed) {
      res.status(403).json({
        ok: false,
        error: `Batas paket ${user.planStatus.toUpperCase()} maksimal ${maxAllowed} undangan aktif. Upgrade ke Pro untuk kapasitas lebih besar.`,
      });
      return;
    }

    const slugCheck = validateInvitationSlug(String(req.body?.slug || ''));
    if (!slugCheck.ok) {
      res.status(400).json({ ok: false, error: slugCheck.error });
      return;
    }

    const existingSlug = await repository.findInvitationBySlug(slugCheck.slug);
    if (existingSlug) {
      res.status(409).json({
        ok: false,
        error: `Slug "/u/${slugCheck.slug}" sudah digunakan. Silakan pilih slug lain.`,
      });
      return;
    }

    const category = normalizeEventCategory(req.body?.eventCategory);
    const rawPreset = sanitizeText(req.body?.presetId, 60);
    const presetId: ThemePresetId =
      rawPreset && rawPreset in THEME_PRESETS
        ? (rawPreset as ThemePresetId)
        : category === 'wedding'
          ? 'jawa_klasik_gebyok'
          : category === 'birthday'
            ? 'festive_confetti_balloons'
            : category === 'khitanan_syukuran'
              ? 'emerald_islamic_geometric'
              : category === 'general_event'
                ? 'editorial_vogue_monochrome'
                : 'classic_crimson_pine';

    const customTitle = sanitizeText(req.body?.eventTitle, 140);
    const customOrganizer = sanitizeText(req.body?.companyName, 120) || user.name;
    const freshEvent = createFreshInvitationEvent(category, presetId, customOrganizer, customTitle);
    const now = new Date().toISOString();

    const project: InvitationProject = {
      id: `inv-${crypto.randomUUID().slice(0, 10)}`,
      slug: slugCheck.slug,
      ownerId: user.id,
      status: 'published',
      createdAt: now,
      updatedAt: now,
      event: freshEvent,
      rsvps: [],
    };

    await repository.saveInvitation(project);
    res.status(201).json({
      ok: true,
      invitation: project,
      summary: toInvitationSummary(project),
    });
  });

  app.get('/api/invitations/:id', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
    if (!inv) {
      res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
      return;
    }
    if (!canManageInvitation(user, inv)) {
      res.status(403).json({ ok: false, error: 'Anda tidak memiliki izin mengakses undangan ini.' });
      return;
    }
    const sortedRsvps = [...inv.rsvps].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({
      invitation: {
        ...inv,
        rsvps: sortedRsvps,
      },
    });
  });

  app.put('/api/invitations/:id', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    if (!ensureNotSuspended(user, res)) return;

    const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
    if (!inv) {
      res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
      return;
    }
    if (!canManageInvitation(user, inv)) {
      res.status(403).json({ ok: false, error: 'Anda tidak berhak mengubah undangan ini.' });
      return;
    }

    const body = (req.body || {}) as {
      event?: Partial<EventConfig>;
      slug?: string;
      status?: 'draft' | 'published';
    } & Partial<EventConfig>;

    let nextSlug = inv.slug;
    if (typeof body.slug === 'string' && body.slug.trim() !== inv.slug) {
      const check = validateInvitationSlug(body.slug);
      if (!check.ok) {
        res.status(400).json({ ok: false, error: check.error });
        return;
      }
      const conflict = await repository.findInvitationBySlug(check.slug);
      if (conflict && conflict.id !== inv.id) {
        res.status(409).json({ ok: false, error: `Slug "/u/${check.slug}" sudah dipakai.` });
        return;
      }
      nextSlug = check.slug;
    }

    const eventPatch = body.event && typeof body.event === 'object' ? body.event : body;
    const sanitized = sanitizeUpdatedEvent(eventPatch, inv.event);
    if (!sanitized.ok) {
      res.status(400).json({ ok: false, error: sanitized.error });
      return;
    }

    const nextStatus =
      body.status === 'draft' || body.status === 'published' ? body.status : inv.status;

    const updatedProject: InvitationProject = {
      ...inv,
      slug: nextSlug,
      status: nextStatus,
      event: sanitized.event,
      updatedAt: new Date().toISOString(),
    };

    await repository.saveInvitation(updatedProject);
    res.json({ ok: true, invitation: updatedProject, event: updatedProject.event });
  });

  app.put('/api/invitations/:id/whatsapp-forwarder', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    if (!ensureNotSuspended(user, res)) return;

    const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
    if (!inv) {
      res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
      return;
    }
    if (!canManageInvitation(user, inv)) {
      res.status(403).json({ ok: false, error: 'Akses ditolak.' });
      return;
    }

    const nextForwarder = normalizeWhatsAppForwarder(req.body);
    inv.event = normalizeEventConfig({
      ...inv.event,
      whatsappForwarder: nextForwarder,
      updatedAt: new Date().toISOString(),
    });
    inv.updatedAt = new Date().toISOString();
    await repository.saveInvitation(inv);
    res.json({ ok: true, invitation: inv, event: inv.event });
  });

  app.delete('/api/invitations/:id', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
    if (!inv) {
      res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
      return;
    }
    if (!canManageInvitation(user, inv)) {
      res.status(403).json({ ok: false, error: 'Anda tidak berhak menghapus undangan ini.' });
      return;
    }
    if (inv.slug === DEFAULT_MIGRATED_SLUG && user.role !== 'super_admin') {
      res.status(403).json({ ok: false, error: 'Undangan default sistem tidak dapat dihapus.' });
      return;
    }
    await repository.deleteInvitation(inv.id);
    res.json({ ok: true, deleted: true, id: inv.id });
  });

  // Per-invitation RSVP management
  app.patch('/api/invitations/:id/rsvps/:rsvpId/checkin', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
    if (!inv) {
      res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
      return;
    }
    if (!canManageInvitation(user, inv)) {
      res.status(403).json({ ok: false, error: 'Akses ditolak.' });
      return;
    }
    const rsvpId = sanitizeText(req.params.rsvpId, 64);
    const target = inv.rsvps.find((item) => item.id === rsvpId);
    if (!target) {
      res.status(404).json({ ok: false, error: 'Data RSVP tidak ditemukan.' });
      return;
    }
    const nextCheckedIn =
      typeof req.body?.checkedIn === 'boolean' ? req.body.checkedIn : !target.checkedIn;
    target.checkedIn = nextCheckedIn;
    target.checkedInAt = nextCheckedIn ? new Date().toISOString() : null;
    await repository.saveInvitation(inv);
    res.json(target);
  });

  app.delete('/api/invitations/:id/rsvps', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
    if (!inv) {
      res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
      return;
    }
    if (!canManageInvitation(user, inv)) {
      res.status(403).json({ ok: false, error: 'Akses ditolak.' });
      return;
    }
    const clearedCount = inv.rsvps.length;
    inv.rsvps = [];
    await repository.saveInvitation(inv);
    res.json({ cleared: true, clearedCount });
  });

  app.delete('/api/invitations/:id/rsvps/:rsvpId', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
    if (!inv) {
      res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
      return;
    }
    if (!canManageInvitation(user, inv)) {
      res.status(403).json({ ok: false, error: 'Akses ditolak.' });
      return;
    }
    const rsvpId = sanitizeText(req.params.rsvpId, 64);
    const prevLen = inv.rsvps.length;
    inv.rsvps = inv.rsvps.filter((item) => item.id !== rsvpId);
    if (inv.rsvps.length === prevLen) {
      res.status(404).json({ ok: false, error: 'Data RSVP tidak ditemukan.' });
      return;
    }
    await repository.saveInvitation(inv);
    res.json({ deleted: true, id: rsvpId });
  });

  app.get('/api/invitations/:id/rsvps/export', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const inv = await repository.findInvitationById(sanitizeText(req.params.id, 64));
    if (!inv) {
      res.status(404).json({ ok: false, error: 'Proyek undangan tidak ditemukan.' });
      return;
    }
    if (!canManageInvitation(user, inv)) {
      res.status(403).json({ ok: false, error: 'Akses ditolak.' });
      return;
    }
    const header = [
      'ID',
      'Nama Lengkap',
      'Divisi/Grup',
      'Status Kehadiran',
      'Jumlah Orang',
      'Status Check-In',
      'Waktu Check-In',
      'Pesan/Ucapan',
      'Waktu RSVP',
    ];
    const rows = inv.rsvps.map((r) => [
      escapeCsvCell(r.id),
      escapeCsvCell(r.name),
      escapeCsvCell(r.department),
      escapeCsvCell(r.status === 'hadir' ? 'Hadir' : 'Berhalangan Hadir'),
      escapeCsvCell(r.guestCount),
      escapeCsvCell(r.checkedIn ? 'Sudah Check-In' : 'Belum Check-In'),
      escapeCsvCell(r.checkedInAt || '-'),
      escapeCsvCell(r.message || '-'),
      escapeCsvCell(r.createdAt),
    ]);
    const csv = [header.map(escapeCsvCell).join(','), ...rows.map((row) => row.join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="rsvp-${inv.slug}.csv"`);
    res.send('\uFEFF' + csv);
  });

  /* ==========================================================================
   * AI COPYWRITING GENERATOR (Gemini API Free Tier + Graceful Fallback)
   * ======================================================================== */

  app.post('/api/ai/generate-copy', requireAuth, async (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    if (!ensureNotSuspended(user, res)) return;

    const validated = validateAiCopyRequest(req.body);
    if (!validated.ok) {
      res.status(400).json({ ok: false, error: validated.error });
      return;
    }

    const limit = aiRateLimiter.check(user.id);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      res.status(429).json({
        ok: false,
        error: `Terlalu banyak permintaan AI dalam waktu singkat. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      });
      return;
    }

    const result = await generateInvitationCopyWithGemini(validated.input);
    res.json(result);
  });

  /* ==========================================================================
   * SUPER ADMIN ROUTES (/api/super-admin/*)
   * ======================================================================== */

  app.get('/api/super-admin/overview', requireSuperAdmin, async (_req, res) => {
    const store = await repository.readStore();
    const usersMap = new Map(store.users.map((u) => [u.id, u]));
    const countsByOwner = new Map<string, number>();
    let totalRsvps = 0;

    for (const inv of store.invitations) {
      countsByOwner.set(inv.ownerId, (countsByOwner.get(inv.ownerId) || 0) + 1);
      totalRsvps += inv.rsvps.length;
    }

    const overview: SuperAdminOverview = {
      platform: store.platform,
      stats: {
        totalUsers: store.users.length,
        activeCustomers: store.users.filter((u) => u.role === 'customer' && u.planStatus !== 'suspended').length,
        proCustomers: store.users.filter((u) => u.planStatus === 'pro').length,
        suspendedCustomers: store.users.filter((u) => u.planStatus === 'suspended').length,
        totalInvitations: store.invitations.length,
        totalRsvps,
      },
      users: store.users
        .map((u) => ({
          ...toPublicUser(u),
          invitationCount: countsByOwner.get(u.id) || 0,
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      invitations: store.invitations
        .map((inv) => toInvitationSummary(inv, usersMap))
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    };

    res.json(overview);
  });

  app.patch('/api/super-admin/users/:userId', requireSuperAdmin, async (req: AuthedRequest, res) => {
    const actor = req.currentUser!;
    const targetId = sanitizeText(req.params.userId, 64);
    const target = await repository.findUserById(targetId);
    if (!target) {
      res.status(404).json({ ok: false, error: 'Pengguna tidak ditemukan.' });
      return;
    }

    const nextPlan = req.body?.planStatus as CustomerPlanStatus | undefined;
    const validPlans: CustomerPlanStatus[] = ['free', 'pro', 'suspended'];
    if (nextPlan && !validPlans.includes(nextPlan)) {
      res.status(400).json({ ok: false, error: 'Status paket tidak valid.' });
      return;
    }
    if (target.id === actor.id && nextPlan === 'suspended') {
      res.status(400).json({ ok: false, error: 'Super Admin tidak dapat menangguhkan akunnya sendiri.' });
      return;
    }

    const nextRole =
      req.body?.role === 'super_admin' || req.body?.role === 'customer'
        ? req.body.role
        : target.role;
    if (target.id === actor.id && nextRole !== 'super_admin') {
      res.status(400).json({ ok: false, error: 'Super Admin tidak dapat menurunkan perannya sendiri.' });
      return;
    }

    const updated: UserAccount = {
      ...target,
      planStatus: nextPlan || target.planStatus,
      role: nextRole,
    };
    await repository.upsertUser(updated);
    res.json({ ok: true, user: toPublicUser(updated) });
  });

  app.put('/api/super-admin/platform', requireSuperAdmin, async (req, res) => {
    const current = await repository.getPlatformProfile();
    const body = (req.body || {}) as Partial<PlatformProfile>;
    const updated: PlatformProfile = {
      platformName: sanitizeText(body.platformName ?? current.platformName, 80) || current.platformName,
      platformTagline:
        sanitizeText(body.platformTagline ?? current.platformTagline, 180) || current.platformTagline,
      supportEmail: sanitizeText(body.supportEmail ?? current.supportEmail, 120),
      supportWhatsApp: sanitizeText(body.supportWhatsApp ?? current.supportWhatsApp, 30),
      allowPublicSignup:
        typeof body.allowPublicSignup === 'boolean'
          ? body.allowPublicSignup
          : current.allowPublicSignup,
      defaultPlan: body.defaultPlan === 'pro' ? 'pro' : 'free',
      updatedAt: new Date().toISOString(),
    };
    await repository.updatePlatformProfile(updated);
    res.json({ ok: true, platform: updated });
  });

  // Catch unmatched /api/* routes & errors with strict JSON
  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'Endpoint API tidak ditemukan.' });
  });

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const errObj = err as { type?: string; status?: number; statusCode?: number };
    const status = errObj?.status || errObj?.statusCode || 500;
    const message =
      errObj?.type === 'entity.too.large'
        ? 'Ukuran file/payload melebihi batas yang diizinkan server.'
        : errObj?.type === 'entity.parse.failed'
          ? 'Format JSON request tidak valid.'
          : 'Terjadi kesalahan pada server saat memproses permintaan.';
    res.status(status >= 400 && status < 600 ? status : 500).json({ ok: false, error: message });
  });

  return app;
}
