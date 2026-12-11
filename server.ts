import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { createSeedStore } from './data/seed';
import {
  normalizeDresscodeSwatches,
  normalizeEventConfig,
  normalizeGalleryConfig,
  normalizeMusicCustomTracks,
  normalizeSectionVisibility,
  resolveActiveMusicTrack,
} from './src/utils/eventConfig';
import { normalizeThemeConfig } from './src/utils/theme';
import type { EventConfig, RsvpEntry, StoreData } from './src/types/event';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function ensureStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createSeedStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreData;
    if (!parsed.event || !Array.isArray(parsed.rsvps)) {
      throw new Error('Invalid store schema');
    }
    parsed.event = normalizeEventConfig(parsed.event);
    return parsed;
  } catch {
    const seed = createSeedStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `store.${process.pid}.tmp.json`);
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf-8').digest();
}

function hashPasscode(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscode(passcode: string, store: StoreData): boolean {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode.length > 0) {
    return crypto.timingSafeEqual(sha256Digest(passcode), sha256Digest(envPasscode));
  }
  if (!store.adminAuth) {
    return false;
  }
  const candidate = crypto.scryptSync(passcode, store.adminAuth.salt, 64);
  const expected = Buffer.from(store.adminAuth.hash, 'hex');
  if (candidate.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(candidate, expected);
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + TOKEN_TTL_MS }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match || !verifyAdminToken(match[1])) {
    res.status(401).json({ error: 'Sesi panitia tidak valid atau sudah kedaluwarsa. Silakan login kembali.' });
    return;
  }
  next();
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

async function startServer() {
  const app = express();

  // Initialize store & uploads directory on startup
  ensureStore();
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Admin: Multi-file image upload for Past Christmas Gallery (higher limit before global 2mb parser)
  app.post('/api/gallery/upload', express.json({ limit: '16mb' }), requireAdmin, (req, res) => {
    const files = Array.isArray(req.body?.files) ? req.body.files.slice(0, 20) : [];
    if (files.length === 0) {
      res.status(400).json({ error: 'Tidak ada file foto yang dikirim.' });
      return;
    }

    const uploaded: Array<{ url: string; name: string }> = [];
    for (const item of files) {
      const dataUrl = typeof item?.dataUrl === 'string' ? item.dataUrl.trim() : '';
      const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/i);
      if (!match) {
        continue;
      }
      const rawExt = match[1].toLowerCase();
      const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
      const buf = Buffer.from(match[2], 'base64');
      if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
        continue;
      }
      const filename = `gal-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      fs.writeFileSync(path.resolve(UPLOADS_DIR, filename), buf);
      uploaded.push({
        url: `/uploads/${filename}`,
        name: sanitizeText(item?.name, 80),
      });
    }

    if (uploaded.length === 0) {
      res.status(400).json({ error: 'Format gambar tidak valid atau melebihi batas 5MB per foto.' });
      return;
    }

    res.status(201).json({ uploaded });
  });

  // Admin: Audio file upload (.mp3, .wav, .ogg, .m4a up to 15MB)
  app.post('/api/audio/upload', express.json({ limit: '25mb' }), requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const rawName = sanitizeText(req.body?.name, 100);
    const match = dataUrl.match(
      /^data:audio\/(mpeg|mp3|wav|x-wav|wave|ogg|mp4|x-m4a|aac)(?:;[^,]*)?;base64,([A-Za-z0-9+/=]+)$/i
    );
    if (!match) {
      res.status(400).json({
        error: 'Format audio tidak didukung. Gunakan file MP3, WAV, OGG, atau M4A.',
      });
      return;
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
    if (buf.length === 0 || buf.length > 15 * 1024 * 1024) {
      res.status(400).json({ error: 'Ukuran file audio melebihi batas maksimal 15 MB.' });
      return;
    }

    const filename = `audio-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    fs.writeFileSync(path.resolve(UPLOADS_DIR, filename), buf);

    res.status(201).json({
      url: `/uploads/${filename}`,
      sizeBytes: buf.length,
      mimeType: `audio/${mimeSubtype}`,
      name: rawName,
    });
  });

  app.use(express.json({ limit: '2mb' }));

  // Public: Event details
  app.get('/api/event', (_req, res) => {
    const store = ensureStore();
    res.json(store.event);
  });

  // Public: List RSVPs & Wishes
  app.get('/api/rsvps', (_req, res) => {
    const store = ensureStore();
    const sorted = [...store.rsvps].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json(sorted);
  });

  // Public: Submit RSVP
  app.post('/api/rsvps', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = sanitizeText(body.name, 100);
    const department = sanitizeText(body.department, 60);
    const status = body.status === 'tidak_hadir' ? 'tidak_hadir' : body.status === 'hadir' ? 'hadir' : null;
    const rawGuestCount = Number(body.guestCount);
    const message = sanitizeText(body.message, 500);

    if (name.length < 2) {
      res.status(400).json({ error: 'Nama lengkap wajib diisi (minimal 2 karakter).' });
      return;
    }
    if (department.length < 2) {
      res.status(400).json({ error: 'Divisi/Departemen wajib dipilih atau diisi.' });
      return;
    }
    if (!status) {
      res.status(400).json({ error: 'Status kehadiran tidak valid.' });
      return;
    }

    const guestCount =
      status === 'hadir'
        ? Number.isInteger(rawGuestCount) && rawGuestCount >= 1 && rawGuestCount <= 5
          ? rawGuestCount
          : 1
        : 0;

    const store = ensureStore();
    const entry: RsvpEntry = {
      id: `rsvp-${crypto.randomUUID().slice(0, 8)}`,
      name,
      department,
      status,
      guestCount,
      message,
      checkedIn: false,
      checkedInAt: null,
      createdAt: new Date().toISOString(),
    };

    store.rsvps.unshift(entry);
    saveStore(store);
    res.status(201).json(entry);
  });

  // Admin: Auth status
  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.json({ configured: true, source: 'env' });
      return;
    }
    const store = ensureStore();
    if (store.adminAuth) {
      res.json({ configured: true, source: 'claimed' });
      return;
    }
    res.json({ configured: false, source: 'unclaimed' });
  });

  // Admin: First-run passcode claim
  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(409).json({ error: 'Passcode panitia sudah diatur melalui konfigurasi server.' });
      return;
    }
    const store = ensureStore();
    if (store.adminAuth) {
      res.status(409).json({ error: 'Passcode panitia sudah pernah dibuat. Silakan login.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode minimal 6 karakter dan maksimal 128 karakter.' });
      return;
    }

    const { salt, hash } = hashPasscode(passcode);
    store.adminAuth = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    saveStore(store);
    res.status(201).json({ token: signAdminToken() });
  });

  // Admin: Login
  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    const store = ensureStore();
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length === 0 && !store.adminAuth) {
      res.status(409).json({ error: 'Passcode panitia belum diatur. Silakan buat passcode terlebih dahulu.' });
      return;
    }
    if (!passcode || !verifyPasscode(passcode, store)) {
      res.status(401).json({ error: 'Passcode panitia tidak sesuai.' });
      return;
    }
    res.json({ token: signAdminToken() });
  });

  // Admin: Verify active token
  app.get('/api/admin/session', requireAdmin, (_req, res) => {
    res.json({ authenticated: true });
  });

  // Admin: Update Event Config
  app.put('/api/event', requireAdmin, (req, res) => {
    const body = req.body as Partial<EventConfig>;
    const store = ensureStore();
    const current = store.event;

    const nextMapsUrl = sanitizeText(body.mapsUrl ?? current.mapsUrl, 400);
    if (!isSafeHttpUrl(nextMapsUrl)) {
      res.status(400).json({ error: 'Link Google Maps harus diawali http:// atau https://.' });
      return;
    }

    const nextStart = sanitizeText(body.startIso ?? current.startIso, 60);
    const nextEnd = sanitizeText(body.endIso ?? current.endIso, 60);
    if (Number.isNaN(new Date(nextStart).getTime()) || Number.isNaN(new Date(nextEnd).getTime())) {
      res.status(400).json({ error: 'Format tanggal atau jam acara tidak valid.' });
      return;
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
      companyName: sanitizeText(body.companyName ?? current.companyName, 120) || current.companyName,
      committeeName: sanitizeText(body.committeeName ?? current.committeeName, 120) || current.committeeName,
      eventTitle: sanitizeText(body.eventTitle ?? current.eventTitle, 140) || current.eventTitle,
      eventSubtitle: sanitizeText(body.eventSubtitle ?? current.eventSubtitle, 240) || current.eventSubtitle,
      christmasTheme: sanitizeText(body.christmasTheme ?? current.christmasTheme, 180) || current.christmasTheme,
      themeQuote: sanitizeText(body.themeQuote ?? current.themeQuote, 360) || current.themeQuote,
      quoteSource: sanitizeText(body.quoteSource ?? current.quoteSource, 120) || current.quoteSource,
      greetingHeading: sanitizeText(body.greetingHeading ?? current.greetingHeading, 160) || current.greetingHeading,
      greetingBody: sanitizeText(body.greetingBody ?? current.greetingBody, 1200) || current.greetingBody,
      greetingSigner: sanitizeText(body.greetingSigner ?? current.greetingSigner, 120) || current.greetingSigner,
      greetingRole: sanitizeText(body.greetingRole ?? current.greetingRole, 120) || current.greetingRole,
      startIso: nextStart,
      endIso: nextEnd,
      timezoneLabel: sanitizeText(body.timezoneLabel ?? current.timezoneLabel, 16) || current.timezoneLabel,
      venueName: sanitizeText(body.venueName ?? current.venueName, 140) || current.venueName,
      venueRoom: sanitizeText(body.venueRoom ?? current.venueRoom, 140) || current.venueRoom,
      venueAddress: sanitizeText(body.venueAddress ?? current.venueAddress, 240) || current.venueAddress,
      mapsUrl: nextMapsUrl,
      dresscodeTitle: sanitizeText(body.dresscodeTitle ?? current.dresscodeTitle, 100) || current.dresscodeTitle,
      dresscodeDescription:
        sanitizeText(body.dresscodeDescription ?? current.dresscodeDescription, 400) || current.dresscodeDescription,
      dresscodeSwatches: nextSwatches,
      importantNotes: nextNotes,
      rundown: nextRundown,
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

    store.event = updated;
    saveStore(store);
    res.json(updated);
  });

  // Admin: Toggle Check-in status
  app.patch('/api/rsvps/:id/checkin', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const store = ensureStore();
    const target = store.rsvps.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Data RSVP tidak ditemukan.' });
      return;
    }
    const nextCheckedIn =
      typeof req.body?.checkedIn === 'boolean' ? req.body.checkedIn : !target.checkedIn;
    target.checkedIn = nextCheckedIn;
    target.checkedInAt = nextCheckedIn ? new Date().toISOString() : null;
    saveStore(store);
    res.json(target);
  });

  // Admin: Delete RSVP
  app.delete('/api/rsvps/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 64);
    const store = ensureStore();
    const prevLen = store.rsvps.length;
    store.rsvps = store.rsvps.filter((item) => item.id !== id);
    if (store.rsvps.length === prevLen) {
      res.status(404).json({ error: 'Data RSVP tidak ditemukan.' });
      return;
    }
    saveStore(store);
    res.json({ deleted: true, id });
  });

  // Admin: Export CSV
  app.get('/api/rsvps/export', requireAdmin, (_req, res) => {
    const store = ensureStore();
    const header = [
      'ID',
      'Nama Lengkap',
      'Divisi/Departemen',
      'Status Kehadiran',
      'Jumlah Orang',
      'Status Check-In',
      'Waktu Check-In',
      'Pesan/Harapan Natal',
      'Waktu RSVP',
    ];
    const rows = store.rsvps.map((r) => [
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
    res.setHeader('Content-Disposition', 'attachment; filename="rsvp-natal-kantor-2026.csv"');
    res.send('\uFEFF' + csv);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
