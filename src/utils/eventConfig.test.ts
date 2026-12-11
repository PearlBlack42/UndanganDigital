import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_GALLERY_PHOTOS,
  DEFAULT_MUSIC_PRESETS,
  DEFAULT_MUSIC_TRACK_ID,
  DEFAULT_SECTION_VISIBILITY,
  computeNextCollageSlots,
  getGalleryIntervalMs,
  isSafeAudioUrl,
  isSafeImageUrl,
  normalizeDresscodeSwatches,
  normalizeGalleryConfig,
  normalizeMusicCustomTracks,
  normalizeSectionVisibility,
  resolveActiveMusicTrack,
} from './eventConfig';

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
