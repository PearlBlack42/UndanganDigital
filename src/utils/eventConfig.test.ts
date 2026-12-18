import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_CHRISTMAS_HERO_NOTICE,
  DEFAULT_COMPANY_LOGO_HEIGHT,
  DEFAULT_GALLERY_PHOTOS,
  DEFAULT_IMAGE_FIT,
  DEFAULT_IMAGE_POSITION,
  DEFAULT_IMAGE_ZOOM,
  DEFAULT_MUSIC_PRESETS,
  DEFAULT_MUSIC_TRACK_ID,
  DEFAULT_PROFILE_IMAGE_POSITION,
  DEFAULT_SECTION_VISIBILITY,
  buildImageRenderStyle,
  buildEventConfigExportJson,
  computeNextCollageSlots,
  getGalleryIntervalMs,
  isSafeAudioUrl,
  isSafeImageUrl,
  normalizeCompanyLogoDisplayMode,
  normalizeCompanyLogoHeight,
  normalizeDresscodeSwatches,
  normalizeEventCategory,
  normalizeEventConfig,
  normalizeGalleryConfig,
  normalizeHeroNoticeText,
  normalizeImageFit,
  normalizeImagePosition,
  normalizeImageZoom,
  normalizeInvitationEventForSlug,
  normalizeMusicCustomTracks,
  normalizeOptionalImageUrl,
  normalizeSectionVisibility,
  normalizeWhatsAppForwarder,
  parseAndValidateEventConfigImport,
  parseHeroNoticeBlocks,
  parseImagePosition,
  resolveActiveMusicTrack,
} from './eventConfig';
import { createSeedStore } from '../../data/seed';

test('normalizeSectionVisibility backfills defaults and honors explicit boolean toggles', () => {
  const fullDefault = normalizeSectionVisibility(undefined);
  assert.deepEqual(fullDefault, DEFAULT_SECTION_VISIBILITY);

  const partial = normalizeSectionVisibility({
    openingGate: false,
    gallery: false,
    wishesList: false,
  });
  assert.equal(partial.openingGate, false);
  assert.equal(partial.gallery, false);
  assert.equal(partial.wishesList, false);
  assert.equal(partial.dresscode, true);
  assert.equal(partial.ornaments, true);
});

test('normalizeGalleryConfig defaults to empty photos and validates mode, speed, and safe URLs', () => {
  assert.equal(DEFAULT_GALLERY_PHOTOS.length, 0);

  const fallback = normalizeGalleryConfig(undefined);
  assert.equal(fallback.mode, 'slideshow');
  assert.equal(fallback.speed, 'normal');
  assert.deepEqual(fallback.photos, []);

  assert.equal(getGalleryIntervalMs('slow'), 6000);
  assert.equal(getGalleryIntervalMs('normal'), 4000);
  assert.equal(getGalleryIntervalMs('fast'), 2400);

  assert.equal(isSafeImageUrl('/uploads/gal-1.jpg'), true);
  assert.equal(isSafeImageUrl('https://example.com/photo.jpg'), true);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);

  const cleaned = normalizeGalleryConfig({
    mode: 'collage',
    speed: 'fast',
    photos: [
      { id: 'p1', url: 'https://example.com/a.jpg', year: '', caption: '', tag: '' },
      { id: 'bad', url: 'javascript:alert(1)', year: '2025', caption: 'Bad', tag: 'X' },
    ],
  });
  assert.equal(cleaned.mode, 'collage');
  assert.equal(cleaned.speed, 'fast');
  assert.equal(cleaned.photos.length, 1);
  assert.equal(cleaned.photos[0].caption, '');
});

test('computeNextCollageSlots rotates photos across slots without duplicate active cards', () => {
  let slots = [0, 1, 2, 3];
  slots = computeNextCollageSlots(slots, 6, 0, 4);
  assert.deepEqual(slots, [4, 1, 2, 3]);
  assert.equal(new Set(slots).size, 4);

  slots = computeNextCollageSlots(slots, 6, 1, 5);
  assert.deepEqual(slots, [4, 5, 2, 3]);
  assert.equal(new Set(slots).size, 4);
});

test('normalizeDresscodeSwatches sanitizes hex colors and drops blank labels', () => {
  const swatches = normalizeDresscodeSwatches([
    { name: 'Merah Marun', hex: '#b91c1c' },
    { name: 'Hijau Pinus', hex: 'invalid-hex' },
    { name: '   ', hex: '#ffffff' },
  ]);
  assert.deepEqual(swatches, [
    { name: 'Merah Marun', hex: '#B91C1C' },
    { name: 'Hijau Pinus', hex: '#13382C' },
  ]);
});

test('music track normalization and active track resolution handle presets and uploads safely', () => {
  assert.ok(DEFAULT_MUSIC_PRESETS.length >= 3);
  assert.equal(isSafeAudioUrl('/uploads/audio-1.mp3'), true);
  assert.equal(isSafeAudioUrl('javascript:alert(1)'), false);

  const normalized = normalizeMusicCustomTracks([
    { id: 'u1', title: 'O Holy Night Choir', source: 'upload', url: '/uploads/audio-1.mp3' },
    { id: 'bad', title: 'Bad Track', source: 'upload', url: 'javascript:alert(1)' },
  ]);
  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].id, 'u1');

  assert.equal(resolveActiveMusicTrack('u1', normalized).url, '/uploads/audio-1.mp3');
  assert.equal(resolveActiveMusicTrack('missing-id', normalized).id, DEFAULT_MUSIC_TRACK_ID);
});

test('multi-event category and WhatsApp forwarder config normalize safely', () => {
  assert.equal(normalizeEventCategory('wedding'), 'wedding');
  assert.equal(normalizeEventCategory('unknown-type'), 'corporate_christmas');

  const wf = normalizeWhatsAppForwarder({
    selfPhone: '0812-3456-7890',
    baseUrl: 'https://undangan.contoh.id',
    guests: [
      { id: 'g1', name: 'Sinta', categoryOrDept: 'Finance', status: 'sent', sentAt: null },
      { id: 'g2', name: '   ', categoryOrDept: 'HR', status: 'pending', sentAt: null },
    ],
  });
  assert.equal(wf.selfPhone, '6281234567890');
  assert.equal(wf.baseUrl, 'https://undangan.contoh.id/');
  assert.equal(wf.guests.length, 1);
  assert.equal(wf.guests[0].status, 'sent');
});

test('company logo, custom section image URLs, and clean seed store normalize safely', () => {
  assert.equal(normalizeOptionalImageUrl('/uploads/logo.svg'), '/uploads/logo.svg');
  assert.equal(normalizeOptionalImageUrl('javascript:alert(1)'), '');

  assert.equal(normalizeCompanyLogoDisplayMode('logo_and_text'), 'logo_and_text');
  assert.equal(normalizeCompanyLogoDisplayMode('text_only'), 'text_only');
  assert.equal(normalizeCompanyLogoDisplayMode('invalid'), 'logo_only');

  assert.equal(normalizeCompanyLogoHeight(undefined), DEFAULT_COMPANY_LOGO_HEIGHT);
  assert.equal(normalizeCompanyLogoHeight(12), 28);
  assert.equal(normalizeCompanyLogoHeight(80), 56);
  assert.equal(normalizeCompanyLogoHeight(44), 44);

  const seed = createSeedStore();
  assert.equal(seed.rsvps.length, 0);
  assert.equal(seed.event.whatsappForwarder?.guests.length ?? 0, 0);

  const normalized = normalizeEventConfig({
    ...seed.event,
    companyLogoUrl: '/uploads/brand.png',
    companyLogoDisplayMode: 'logo_only',
    companyLogoHeight: 48,
    heroImageUrl: '/uploads/hero.webp',
    greetingImageUrl: 'javascript:alert(1)',
    venueImageUrl: '/uploads/venue.jpg',
  });
  assert.equal(normalized.companyLogoUrl, '/uploads/brand.png');
  assert.equal(normalized.companyLogoDisplayMode, 'logo_only');
  assert.equal(normalized.companyLogoHeight, 48);
  assert.equal(normalized.heroImageUrl, '/uploads/hero.webp');
  assert.equal(normalized.greetingImageUrl, '');
  assert.equal(normalized.venueImageUrl, '/uploads/venue.jpg');
  assert.equal(normalized.heroImagePosition, DEFAULT_IMAGE_POSITION);
  assert.equal(normalized.greetingImagePosition, DEFAULT_IMAGE_POSITION);
  assert.equal(normalized.venueImagePosition, DEFAULT_IMAGE_POSITION);
  assert.equal(normalized.weddingProfile?.bridePhotoPosition, DEFAULT_PROFILE_IMAGE_POSITION);

  assert.equal(normalizeImagePosition('50% 15%'), '50% 15%');
  assert.equal(normalizeImagePosition('120% -5%'), '100% 0%');
  assert.equal(normalizeImagePosition('invalid', '50% 25%'), '50% 25%');
  assert.deepEqual(parseImagePosition('30% 70%'), { x: 30, y: 70 });

  assert.equal(normalized.heroImageFit, DEFAULT_IMAGE_FIT);
  assert.equal(normalized.heroImageZoom, DEFAULT_IMAGE_ZOOM);
  assert.equal(normalizeImageFit('contain'), 'contain');
  assert.equal(normalizeImageFit('other'), 'cover');
  assert.equal(normalizeImageZoom(145), 145);
  assert.equal(normalizeImageZoom(50), 100);
  assert.equal(normalizeImageZoom(250), 200);

  const zoomedStyle = buildImageRenderStyle('50% 15%', 'cover', 140);
  assert.equal(zoomedStyle.objectFit, 'cover');
  assert.equal(zoomedStyle.objectPosition, '50% 15%');
  assert.equal(zoomedStyle.transform, 'scale(1.40)');
  assert.equal(zoomedStyle.transformOrigin, '50% 15%');

  const containStyle = buildImageRenderStyle('50% 15%', 'contain', 100);
  assert.equal(containStyle.objectFit, 'contain');
  assert.equal(containStyle.transform, undefined);
});

test('event config JSON export/import round-trips cleanly and rejects invalid or unsafe payloads', () => {
  const { event } = createSeedStore();
  const customEvent = normalizeEventConfig({
    ...event,
    eventTitle: 'Pernikahan Adat Jawa',
    theme: {
      ...event.theme,
      presetId: 'jawa_klasik_gebyok',
      ornamentStyle: 'jawa_batik_gebyok',
      animationMode: 'lite',
    },
  });

  const exportedJson = buildEventConfigExportJson(customEvent);
  const parsed = parseAndValidateEventConfigImport(exportedJson);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.event.eventTitle, 'Pernikahan Adat Jawa');
    assert.equal(parsed.event.theme.presetId, 'jawa_klasik_gebyok');
    assert.equal(parsed.event.theme.animationMode, 'lite');
    assert.equal(parsed.summary.presetId, 'jawa_klasik_gebyok');
  }

  const invalidJson = parseAndValidateEventConfigImport('{not-json');
  assert.equal(invalidJson.ok, false);

  const missingTitle = parseAndValidateEventConfigImport(JSON.stringify({ companyName: 'PT X' }));
  assert.equal(missingTitle.ok, false);

  const unsafePayload = JSON.stringify({
    event: {
      ...customEvent,
      heroImageUrl: 'javascript:alert(1)',
      mapsUrl: 'javascript:alert(2)',
    },
  });
  const sanitizedImport = parseAndValidateEventConfigImport(unsafePayload);
  assert.equal(sanitizedImport.ok, true);
  if (sanitizedImport.ok) {
    assert.equal(sanitizedImport.event.heroImageUrl, '');
    assert.equal(sanitizedImport.event.mapsUrl, 'https://maps.google.com/?q=Jakarta');
    assert.equal(sanitizedImport.event.showHeroNotice, true);
    assert.equal(sanitizedImport.event.heroNoticeText, DEFAULT_CHRISTMAS_HERO_NOTICE);
  }
});

test('hero notice supports default christmas-2026 seed, bullet parsing, and backward-compatible KV fallback', () => {
  const { event } = createSeedStore();
  assert.equal(event.showHeroNotice, true);
  assert.equal(event.heroNoticeText, DEFAULT_CHRISTMAS_HERO_NOTICE);

  // Parse default Christmas Doorprize & Tukar Kado text
  const blocks = parseHeroNoticeBlocks(DEFAULT_CHRISTMAS_HERO_NOTICE);
  assert.equal(blocks.length, 4);
  assert.deepEqual(blocks[0], { type: 'heading', text: '✨ Doorprize Menarik!' });
  assert.deepEqual(blocks[1], {
    type: 'paragraph',
    text: 'Setiap peserta akan mendapatkan nomor doorprize saat hadir di lokasi acara. Jadi, jangan lupa datang dan ambil nomor doorprizemu, ya!',
  });
  assert.deepEqual(blocks[2], { type: 'heading', text: '🎁 Tukar Kado' });
  assert.deepEqual(blocks[3], {
    type: 'list',
    items: [
      'Setiap peserta yang mengikuti tukar kado wajib membawa kado dengan nilai minimal Rp50.000.',
      'Kado tidak diperbolehkan berupa makanan atau minuman.',
      'Kado dibungkus menggunakan kertas kado tanpa mencantumkan nama pengirim.',
      'Nomor tukar kado akan diberikan oleh panitia saat peserta menyerahkan kado di lokasi acara.',
    ],
  });

  // Control characters stripped and CRLF normalized
  assert.equal(normalizeHeroNoticeText('  Baris 1\r\n\u0000- Poin A\r\n  '), 'Baris 1\n- Poin A');

  // Legacy KV record without heroNotice fields: christmas-2026 auto-backfills default notice
  const legacyEvent = { ...event };
  delete legacyEvent.showHeroNotice;
  delete legacyEvent.heroNoticeText;
  const normalizedChristmas = normalizeInvitationEventForSlug('christmas-2026', legacyEvent);
  assert.equal(normalizedChristmas.showHeroNotice, true);
  assert.equal(normalizedChristmas.heroNoticeText, DEFAULT_CHRISTMAS_HERO_NOTICE);

  // Explicit false on christmas-2026 is preserved (not overwritten back to true)
  const disabledChristmas = normalizeInvitationEventForSlug('christmas-2026', {
    ...legacyEvent,
    showHeroNotice: false,
    heroNoticeText: '',
  });
  assert.equal(disabledChristmas.showHeroNotice, false);
  assert.equal(disabledChristmas.heroNoticeText, '');

  // Other tenants without heroNotice fields fall back cleanly to disabled
  const normalizedOther = normalizeInvitationEventForSlug('wedding-budi-ani', legacyEvent);
  assert.equal(normalizedOther.showHeroNotice, false);
  assert.equal(normalizedOther.heroNoticeText, '');
});
