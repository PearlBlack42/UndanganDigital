import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseRecipientFromSearch,
  calculateCountdown,
  buildEventFileSlug,
  buildIcsContent,
  buildGoogleCalendarUrl,
  aggregateDivisionRecap,
  buildBatchGuestCsvTemplate,
  buildPersonalizedInviteUrl,
  buildWhatsAppShareUrl,
  normalizeWhatsAppPhone,
  parseBatchGuestText,
  sanitizeExternalUrl,
} from './invitation';
import { createSeedStore } from '../../data/seed';

test('parseRecipientFromSearch parses ?to and ?dept and provides fallback when empty', () => {
  const personalized = parseRecipientFromSearch('?to=Sinta+Pratiwi&dept=Finance');
  assert.equal(personalized.name, 'Sinta Pratiwi');
  assert.equal(personalized.department, 'Finance');
  assert.equal(personalized.isPersonalized, true);
  assert.equal(personalized.autostart, false);

  const fallback = parseRecipientFromSearch('?autostart=1');
  assert.equal(fallback.name, 'Rekan Kerja / Tamu Undangan');
  assert.equal(fallback.department, null);
  assert.equal(fallback.isPersonalized, false);
  assert.equal(fallback.autostart, true);
});

test('calculateCountdown returns exact breakdown and handles past dates', () => {
  const target = '2026-12-18T10:30:00.000Z';
  const now = new Date('2026-12-16T08:15:30.000Z').getTime();
  const result = calculateCountdown(target, now);
  assert.deepEqual(result, {
    days: 2,
    hours: 2,
    minutes: 14,
    seconds: 30,
    isPast: false,
  });

  const past = calculateCountdown(target, new Date('2026-12-19T00:00:00.000Z').getTime());
  assert.equal(past.isPast, true);
  assert.equal(past.days, 0);
});

test('buildIcsContent and buildGoogleCalendarUrl produce valid calendar artifacts', () => {
  const { event } = createSeedStore();
  const ics = buildIcsContent(event);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('SUMMARY:Christmas Celebration & Year-End Gathering'));
  assert.ok(ics.includes('END:VEVENT'));

  const gcalUrl = buildGoogleCalendarUrl(event);
  assert.ok(gcalUrl.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(gcalUrl.includes('Christmas+Celebration'));
});

test('aggregateDivisionRecap totals attending employees, guests, absences, and check-ins per division', () => {
  const recap = aggregateDivisionRecap([
    {
      id: '1',
      name: 'A',
      department: 'IT/EDP',
      status: 'hadir',
      guestCount: 2,
      message: '',
      checkedIn: true,
      checkedInAt: '2026-12-18T10:00:00Z',
      createdAt: '2026-12-10T00:00:00Z',
    },
    {
      id: '2',
      name: 'B',
      department: 'IT/EDP',
      status: 'tidak_hadir',
      guestCount: 0,
      message: '',
      checkedIn: false,
      checkedInAt: null,
      createdAt: '2026-12-10T00:00:00Z',
    },
    {
      id: '3',
      name: 'C',
      department: 'Finance',
      status: 'hadir',
      guestCount: 1,
      message: '',
      checkedIn: false,
      checkedInAt: null,
      createdAt: '2026-12-10T00:00:00Z',
    },
  ]);

  assert.equal(recap.length, 2);
  assert.equal(recap[0].department, 'Finance');
  assert.equal(recap[0].totalGuests, 1);

  assert.equal(recap[1].department, 'IT/EDP');
  assert.equal(recap[1].totalResponses, 2);
  assert.equal(recap[1].attendingEmployees, 1);
  assert.equal(recap[1].totalGuests, 2);
  assert.equal(recap[1].absentEmployees, 1);
  assert.equal(recap[1].checkedInCount, 1);
});

test('buildPersonalizedInviteUrl and sanitizeExternalUrl handle inputs safely', () => {
  const url = buildPersonalizedInviteUrl('https://natal.kantor.id/', 'Budi Santoso', 'HR/GA');
  assert.equal(url, 'https://natal.kantor.id/?to=Budi+Santoso&dept=HR%2FGA');

  const genericUrl = buildPersonalizedInviteUrl('https://natal.kantor.id/', '', '');
  assert.equal(genericUrl, 'https://natal.kantor.id/undangan');

  assert.equal(sanitizeExternalUrl('https://maps.google.com/?q=Jakarta'), 'https://maps.google.com/?q=Jakarta');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '#');
});

test('Batch WhatsApp Forwarder builds per-guest URL to self phone and parses CSV/text lists', () => {
  assert.equal(normalizeWhatsAppPhone('0812-3456-789'), '628123456789');

  const { event } = createSeedStore();
  const inviteUrl = buildPersonalizedInviteUrl('https://contoh.id', 'Budi Santoso', 'Finance');
  const waUrl = buildWhatsAppShareUrl(event, 'Budi Santoso', 'Finance', inviteUrl, '081234567890');
  assert.ok(waUrl.startsWith('https://wa.me/6281234567890?text='));
  assert.ok(decodeURIComponent(waUrl).includes('Budi Santoso'));

  const parsed = parseBatchGuestText('Nama, Divisi\nSinta Pratiwi, Finance\nDewi Lestari; HR/GA');
  assert.deepEqual(parsed, [
    { name: 'Sinta Pratiwi', categoryOrDept: 'Finance' },
    { name: 'Dewi Lestari', categoryOrDept: 'HR/GA' },
  ]);

  const template = buildBatchGuestCsvTemplate('corporate_christmas');
  assert.ok(template.startsWith('\uFEFFnama,divisi_atau_kategori\r\n'));
  const roundTrip = parseBatchGuestText(template);
  assert.equal(roundTrip.length, 3);
  assert.equal(roundTrip[0].name, 'Budi Santoso');

  const idExcelCsv =
    '\uFEFFnama;divisi_atau_kategori\r\n"Sinta Pratiwi, S.E.";"Finance & Accounting"\r\n"Andi ""Boim"" Wijaya";IT/EDP';
  const parsedExcel = parseBatchGuestText(idExcelCsv);
  assert.deepEqual(parsedExcel, [
    { name: 'Sinta Pratiwi, S.E.', categoryOrDept: 'Finance & Accounting' },
    { name: 'Andi "Boim" Wijaya', categoryOrDept: 'IT/EDP' },
  ]);

  assert.equal(buildEventFileSlug('Perayaan Natal & Kantor 2026!'), 'perayaan-natal-kantor-2026');
  assert.equal(buildEventFileSlug('   '), 'undangan-acara');
});
