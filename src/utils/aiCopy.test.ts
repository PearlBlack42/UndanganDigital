import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { AddressInfo } from 'net';
import test from 'node:test';
import { createFreshInvitationEvent } from '../data/contentPresets';
import {
  generateInvitationCopyWithGemini,
  UserAiRateLimiter,
  validateAiCopyRequest,
} from '../server/aiCopy';
import { createExpressApp } from '../server/app';
import { LocalDiskBlobStorage } from '../server/storage/localBlobStorage';
import { LocalFileDataRepository } from '../server/storage/localFileRepository';
import type { AiCopyGenerateResponse } from '../types/ai';
import {
  applyAiCopyToEventDraft,
  buildFallbackAiCopy,
  sanitizeAiGeneratedCopy,
} from './aiCopy';

test('validateAiCopyRequest validates payloads, normalizes enums, and strips HTML/control chars', () => {
  assert.equal(validateAiCopyRequest(null).ok, false);
  assert.equal(validateAiCopyRequest(['bad']).ok, false);
  assert.equal(validateAiCopyRequest('string-payload').ok, false);

  const valid = validateAiCopyRequest({
    eventCategory: 'wedding',
    themeId: 'jawa_klasik_gebyok',
    tone: 'islami',
    namesOrTitle: '<b>Raka &amp; Dinda</b><script>alert(1)</script>',
    extraNotes: 'Acara <i>intimate</i> di kebun\u0000\u0007',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.input.eventCategory, 'wedding');
    assert.equal(valid.input.themeId, 'jawa_klasik_gebyok');
    assert.equal(valid.input.tone, 'islami');
    assert.ok(!(valid.input.namesOrTitle || '').includes('<script>'));
    assert.ok(!(valid.input.namesOrTitle || '').includes('<b>'));
    assert.ok(!(valid.input.extraNotes || '').includes('<i>'));
    assert.ok(!(valid.input.extraNotes || '').includes('\u0000'));
  }

  // Unknown theme/tone/category safely fall back to defaults
  const unknownFallback = validateAiCopyRequest({
    eventCategory: 'not_a_real_cat',
    themeId: 'nonexistent_theme',
    tone: 'super_weird_tone',
  });
  assert.equal(unknownFallback.ok, true);
  if (unknownFallback.ok) {
    assert.equal(unknownFallback.input.themeId, 'classic_crimson_pine');
    assert.equal(unknownFallback.input.tone, 'formal_santun');
  }
});

test('sanitizeAiGeneratedCopy removes XSS/HTML tags, preserves WA placeholders, and backfills blanks', () => {
  const fallback = buildFallbackAiCopy({
    eventCategory: 'wedding',
    themeId: 'sunda_asri_priangan',
    tone: 'puitis_hangat',
    namesOrTitle: 'Nadia & Fajar',
    extraNotes: '',
  });

  const sanitized = sanitizeAiGeneratedCopy(
    {
      openingGreeting: '<img src=x onerror=alert(1)>Sampurasun & Salam Hangat',
      eventTitle: '  ', // blank -> should backfill from fallback
      eventSubtitle: '<script>evil()</script>Walimatul Ursy Nadia & Fajar',
      invitationLead: '<b>Dengan hormat</b> kami mengundang Bapak/Ibu hadir.',
      quoteOrPrayer: 'Semoga sakinah mawaddah warahmah.',
      quoteSource: 'Doa Keluarga',
      sessionLabels: {
        session1: '<b>Akad Nikah</b>',
        session2: '',
      },
      dressCodeTitle: 'Kebaya & Batik',
      dressCodeNote: 'Nuansa hijau sage & gading.',
      closingText: 'Hatur nuhun atas kehadiran dan doa restunya.',
      whatsappMessageTemplate: 'Halo! Mohon hadir di acara kami ya.',
    },
    fallback
  );

  assert.ok(!sanitized.openingGreeting.includes('<img'));
  assert.ok(sanitized.openingGreeting.includes('Sampurasun'));
  assert.equal(sanitized.eventTitle, fallback.eventTitle);
  assert.ok(!sanitized.eventSubtitle.includes('<script>'));
  assert.ok(!sanitized.invitationLead.includes('<b>'));
  assert.equal(sanitized.sessionLabels.session1, 'Akad Nikah');
  assert.equal(sanitized.sessionLabels.session2, fallback.sessionLabels.session2);
  assert.ok(sanitized.whatsappMessageTemplate.includes('{nama}'));
  assert.ok(sanitized.whatsappMessageTemplate.includes('{link}'));
});

test('applyAiCopyToEventDraft updates only selected fields and leaves unchecked fields intact', () => {
  const baseEvent = createFreshInvitationEvent('wedding', 'jawa_klasik_gebyok', 'Keluarga Budi');
  baseEvent.eventTitle = 'Judul Manual Customer';
  baseEvent.dresscodeTitle = 'Batik Manual Customer';
  baseEvent.closingText = 'Penutup Manual Customer';

  const generated = buildFallbackAiCopy({
    eventCategory: 'wedding',
    themeId: 'jawa_klasik_gebyok',
    tone: 'puitis_hangat',
    namesOrTitle: 'Sekar & Bagas',
    extraNotes: '',
  });
  generated.eventTitle = 'Pernikahan Sekar & Bagas';
  generated.closingText = 'Penutup Baru AI';
  generated.whatsappMessageTemplate = 'Kepada {nama}, hadiri acara kami: {link}';

  const updated = applyAiCopyToEventDraft(baseEvent, generated, [
    'closing',
    'whatsapp',
  ]);

  assert.equal(updated.eventTitle, 'Judul Manual Customer');
  assert.equal(updated.dresscodeTitle, 'Batik Manual Customer');
  assert.equal(updated.closingText, 'Penutup Baru AI');
  assert.equal(updated.whatsappTemplate, 'Kepada {nama}, hadiri acara kami: {link}');
});

test('generateInvitationCopyWithGemini falls back gracefully when GEMINI_API_KEY is empty or rate-limited', async () => {
  const input = {
    eventCategory: 'khitanan_syukuran' as const,
    themeId: 'moroccan_arabesque' as const,
    tone: 'islami' as const,
    namesOrTitle: 'Ananda Rayyan',
    extraNotes: 'Acara pagi di aula masjid',
  };

  const emptyKeyResult = await generateInvitationCopyWithGemini(input, { apiKey: '' });
  assert.equal(emptyKeyResult.ok, true);
  assert.equal(emptyKeyResult.source, 'preset_fallback');
  assert.ok(emptyKeyResult.notice && emptyKeyResult.notice.includes('GEMINI_API_KEY'));
  assert.ok(emptyKeyResult.copy.openingGreeting.length > 0);
  assert.ok(!emptyKeyResult.copy.invitationLead.toLowerCase().includes('natal'));

  // Mock 429 from Gemini Free Tier
  const rateLimitedResult = await generateInvitationCopyWithGemini(input, {
    apiKey: 'fake-test-key',
    model: 'gemini-2.5-flash',
    fetchImpl: (async () => new Response('Quota exceeded', { status: 429 })) as typeof fetch,
  });
  assert.equal(rateLimitedResult.ok, true);
  assert.equal(rateLimitedResult.source, 'preset_fallback');
  assert.ok(rateLimitedResult.notice && rateLimitedResult.notice.toLowerCase().includes('kuota'));

  // Mock 200 structured JSON from Gemini and verify API key is sent in header (not URL)
  let capturedUrl = '';
  let capturedHeaderKey = '';
  const okResult = await generateInvitationCopyWithGemini(input, {
    apiKey: 'fake-test-key-123',
    model: 'gemini-2.5-flash',
    fetchImpl: (async (url, init) => {
      capturedUrl = String(url);
      const headers = (init?.headers || {}) as Record<string, string>;
      capturedHeaderKey = headers['x-goog-api-key'] || '';
      const payload = {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    openingGreeting: '<b>Assalamu’alaikum Warahmatullahi Wabarakatuh</b>',
                    eventTitle: 'Walimatul Khitan Ananda Rayyan',
                    eventSubtitle: 'Tasyakuran & Doa Bersama',
                    invitationLead: 'Dengan memohon rahmat Allah SWT kami mengundang Bapak/Ibu.',
                    quoteOrPrayer: 'Ya Allah jadikanlah anak kami anak yang sholeh.',
                    quoteSource: 'Doa Orang Tua',
                    sessionLabels: {
                      session1: 'Pembacaan Doa & Tausiyah',
                      session2: 'Ramah Tamah & Santap Siang',
                    },
                    dressCodeTitle: 'Busana Muslim / Koko Putih',
                    dressCodeNote: 'Nuansa putih atau hijau zamrud.',
                    closingText: 'Wassalamu’alaikum Warahmatullahi Wabarakatuh.',
                    whatsappMessageTemplate:
                      'Yth. {nama}, mohon doa restu pada {tanggal} pukul {waktu} di {lokasi}. Detail: {link}',
                  }),
                },
              ],
            },
          },
        ],
      };
      return new Response(JSON.stringify(payload), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch,
  });

  assert.equal(okResult.ok, true);
  assert.equal(okResult.source, 'gemini');
  assert.equal(capturedHeaderKey, 'fake-test-key-123');
  assert.ok(!capturedUrl.includes('fake-test-key-123'));
  assert.equal(okResult.copy.openingGreeting, 'Assalamu’alaikum Warahmatullahi Wabarakatuh');
  assert.equal(okResult.copy.eventTitle, 'Walimatul Khitan Ananda Rayyan');
});

test('UserAiRateLimiter enforces cooldown and per-minute quota', () => {
  const limiter = new UserAiRateLimiter();
  const t0 = 1_700_000_000_000;

  // First request allowed
  assert.equal(limiter.check('u1', t0).allowed, true);
  // Immediate retry within 3s blocked by cooldown
  const cooldownBlocked = limiter.check('u1', t0 + 1000);
  assert.equal(cooldownBlocked.allowed, false);
  assert.ok(cooldownBlocked.retryAfterSeconds >= 1);

  // Remaining 5 requests spaced 5s apart allowed (total 6 in 60s)
  for (let i = 1; i <= 5; i++) {
    assert.equal(limiter.check('u1', t0 + i * 5000).allowed, true);
  }
  // 7th request within 60s blocked
  const quotaBlocked = limiter.check('u1', t0 + 30_000);
  assert.equal(quotaBlocked.allowed, false);
  assert.equal(quotaBlocked.remaining, 0);

  // After 61s window expires, allowed again
  assert.equal(limiter.check('u1', t0 + 61_000).allowed, true);
});

test('POST /api/ai/generate-copy requires auth, blocks suspended users, and returns fallback cleanly', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ud-ai-test-'));
  const prevSuperAdmin = process.env.SUPER_ADMIN_EMAIL;
  const prevGeminiKey = process.env.GEMINI_API_KEY;
  process.env.SUPER_ADMIN_EMAIL = 'owner@ai.test';
  process.env.GEMINI_API_KEY = '';

  const repository = new LocalFileDataRepository(tmpDir);
  const blobStorage = new LocalDiskBlobStorage(path.join(tmpDir, 'uploads'));
  const app = createExpressApp({ repository, blobStorage });
  const server = app.listen(0);
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Unauthenticated request -> 401
    const unauth = await fetch(`${baseUrl}/api/ai/generate-copy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventCategory: 'wedding', themeId: 'jawa_klasik_gebyok', tone: 'formal_santun' }),
    });
    assert.equal(unauth.status, 401);

    // 2. Register super admin & customer
    const regOwner = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Owner',
        email: 'owner@ai.test',
        password: 'SuperPassword123!',
      }),
    });
    const owner = (await regOwner.json()) as { token: string };

    const regCust = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sari Customer',
        email: 'sari@customer.test',
        password: 'CustomerPass123!',
      }),
    });
    const cust = (await regCust.json()) as { user: { id: string }; token: string };

    // 3. Active customer succeeds with preset_fallback
    const okRes = await fetch(`${baseUrl}/api/ai/generate-copy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cust.token}`,
      },
      body: JSON.stringify({
        eventCategory: 'wedding',
        themeId: 'bali_dewata_prada',
        tone: 'hindu_bali',
        namesOrTitle: 'Made & Luh',
        extraNotes: 'Acara sore di Ubud',
      }),
    });
    assert.equal(okRes.status, 200);
    const body = (await okRes.json()) as AiCopyGenerateResponse;
    assert.equal(body.ok, true);
    assert.equal(body.source, 'preset_fallback');
    assert.ok(body.copy.openingGreeting.includes('Om Swastyastu'));

    // 4. Immediate spam hits cooldown -> 429
    const spamRes = await fetch(`${baseUrl}/api/ai/generate-copy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cust.token}`,
      },
      body: JSON.stringify({
        eventCategory: 'wedding',
        themeId: 'bali_dewata_prada',
        tone: 'hindu_bali',
      }),
    });
    assert.equal(spamRes.status, 429);

    // 5. Super admin suspends customer -> 403
    const suspendRes = await fetch(`${baseUrl}/api/super-admin/users/${cust.user.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${owner.token}`,
      },
      body: JSON.stringify({ planStatus: 'suspended' }),
    });
    assert.equal(suspendRes.status, 200);

    const blockedRes = await fetch(`${baseUrl}/api/ai/generate-copy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cust.token}`,
      },
      body: JSON.stringify({
        eventCategory: 'wedding',
        themeId: 'bali_dewata_prada',
        tone: 'hindu_bali',
      }),
    });
    assert.equal(blockedRes.status, 403);
  } finally {
    server.close();
    if (prevSuperAdmin === undefined) delete process.env.SUPER_ADMIN_EMAIL;
    else process.env.SUPER_ADMIN_EMAIL = prevSuperAdmin;
    if (prevGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevGeminiKey;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
