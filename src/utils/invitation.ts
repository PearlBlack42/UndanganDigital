import type { BatchGuestItem, DivisionRecap, EventConfig, RsvpEntry } from '../types/event';
import { getCategoryMeta } from './eventTemplates';

export interface RecipientInfo {
  name: string;
  department: string | null;
  isPersonalized: boolean;
  autostart: boolean;
}

export interface CountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export function parseRecipientFromSearch(search: string): RecipientInfo {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const rawName = (params.get('to') || '').trim().replace(/\s+/g, ' ');
  const rawDept = (params.get('dept') || '').trim().replace(/\s+/g, ' ');
  const autostart = params.get('autostart') === '1';

  return {
    name: rawName.length > 0 ? rawName.slice(0, 80) : 'Rekan Kerja / Tamu Undangan',
    department: rawDept.length > 0 ? rawDept.slice(0, 60) : null,
    isPersonalized: rawName.length > 0,
    autostart,
  };
}

export function calculateCountdown(targetIso: string, nowMs: number = Date.now()): CountdownBreakdown {
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

export function padTwo(num: number): string {
  return String(Math.max(0, Math.floor(num))).padStart(2, '0');
}

export function formatIndonesianDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

export function formatTimeRange(startIso: string, endIso: string, tzLabel: string = 'WIB'): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '-';

  const fmt = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  });
  return `${fmt.format(start).replace('.', ':')} – ${fmt.format(end).replace('.', ':')} ${tzLabel}`;
}

function toIcsUtcTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '20261218T103000Z';
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildIcsContent(event: EventConfig): string {
  const dtStart = toIcsUtcTimestamp(event.startIso);
  const dtEnd = toIcsUtcTimestamp(event.endIso);
  const dtStamp = toIcsUtcTimestamp(new Date().toISOString());
  const location = `${event.venueName}, ${event.venueRoom}, ${event.venueAddress}`;
  const description = `${event.eventSubtitle}\nTema: ${event.christmasTheme}\nDresscode: ${event.dresscodeTitle}`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Perayaan Natal Kantor//Undangan Digital//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:natal-kantor-${dtStart}@undangan.local`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(`${event.eventTitle} — ${event.companyName}`)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function buildGoogleCalendarUrl(event: EventConfig): string {
  const start = toIcsUtcTimestamp(event.startIso);
  const end = toIcsUtcTimestamp(event.endIso);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.eventTitle} — ${event.companyName}`,
    dates: `${start}/${end}`,
    details: `${event.eventSubtitle}\nTema: ${event.christmasTheme}\nDresscode: ${event.dresscodeTitle}`,
    location: `${event.venueName}, ${event.venueRoom}, ${event.venueAddress}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function sanitizeExternalUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}

export function aggregateDivisionRecap(rsvps: RsvpEntry[]): DivisionRecap[] {
  const map = new Map<string, DivisionRecap>();

  for (const r of rsvps) {
    const dept = r.department.trim() || 'Lainnya';
    const existing = map.get(dept) || {
      department: dept,
      totalResponses: 0,
      attendingEmployees: 0,
      totalGuests: 0,
      absentEmployees: 0,
      checkedInCount: 0,
    };
    existing.totalResponses += 1;
    if (r.status === 'hadir') {
      existing.attendingEmployees += 1;
      existing.totalGuests += Math.max(1, r.guestCount || 1);
    } else {
      existing.absentEmployees += 1;
    }
    if (r.checkedIn) {
      existing.checkedInCount += 1;
    }
    map.set(dept, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.department.localeCompare(b.department, 'id'));
}

export function buildPersonalizedInviteUrl(
  baseOrigin: string,
  name: string,
  department: string,
  slug?: string
): string {
  const cleanOrigin = baseOrigin.replace(/\/+$/, '');
  const cleanSlug = slug ? slug.trim().replace(/^\/+|\/+$/g, '') : '';
  const params = new URLSearchParams();
  if (name.trim()) params.set('to', name.trim());
  if (department.trim()) params.set('dept', department.trim());
  const qs = params.toString();
  if (cleanSlug) {
    return qs ? `${cleanOrigin}/u/${encodeURIComponent(cleanSlug)}?${qs}` : `${cleanOrigin}/u/${encodeURIComponent(cleanSlug)}`;
  }
  return qs ? `${cleanOrigin}/?${qs}` : `${cleanOrigin}/undangan`;
}

export function normalizeWhatsAppPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppMessage(
  event: EventConfig,
  recipientName: string,
  departmentOrGroup: string,
  inviteUrl: string
): string {
  const category = event.eventCategory || 'corporate_christmas';
  const meta = getCategoryMeta(category);
  const greetingName = recipientName.trim() || meta.defaultRecipientFallback;
  const groupText = departmentOrGroup.trim() ? ` (${departmentOrGroup.trim()})` : '';
  const dateLabel = formatIndonesianDate(event.startIso);
  const timeLabel = formatTimeRange(event.startIso, event.endIso, event.timezoneLabel);
  const locationLabel = `${event.venueName}${event.venueRoom ? ` (${event.venueRoom})` : ''}`;

  if (event.whatsappTemplate && event.whatsappTemplate.trim().length > 0) {
    return event.whatsappTemplate
      .replace(/\{nama\}/g, greetingName)
      .replace(/\{grup\}/g, groupText)
      .replace(/\{judul\}/g, event.eventTitle)
      .replace(/\{tanggal\}/g, dateLabel)
      .replace(/\{waktu\}/g, category === 'wedding' ? event.weddingProfile?.receptionTimeLabel || timeLabel : timeLabel)
      .replace(/\{lokasi\}/g, locationLabel)
      .replace(/\{link\}/g, inviteUrl);
  }

  if (category === 'wedding') {
    const groom = event.weddingProfile?.groomName || 'Mempelai Pria';
    const bride = event.weddingProfile?.brideName || 'Mempelai Wanita';
    return [
      `Yth. Bapak/Ibu/Saudara/i *${greetingName}*${groupText},`,
      '',
      `Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Anda untuk menghadiri pernikahan:`,
      `*${bride} & ${groom}*`,
      '',
      `Hari/Tanggal: ${dateLabel}`,
      `Waktu: ${event.weddingProfile?.receptionTimeLabel || timeLabel}`,
      `Lokasi: ${event.venueName}${event.venueRoom ? ` (${event.venueRoom})` : ''}`,
      '',
      `Buka undangan digital & konfirmasi kehadiran melalui tautan personal berikut:`,
      inviteUrl,
      '',
      `Merupakan suatu kehormatan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.`,
    ].join('\n');
  }

  if (category === 'birthday') {
    const celebrant = event.celebrantProfile?.primaryName || event.companyName;
    return [
      `Hai *${greetingName}*${groupText}!`,
      '',
      `Yuk hadir & rayakan momen spesial dalam acara:`,
      `*${event.eventTitle}*`,
      `Untuk: ${celebrant}`,
      '',
      `Hari/Tanggal: ${dateLabel}`,
      `Waktu: ${timeLabel}`,
      `Lokasi: ${event.venueName}${event.venueRoom ? ` (${event.venueRoom})` : ''}`,
      '',
      `Cek detail dress code, rundown & konfirmasi kehadiran di sini:`,
      inviteUrl,
      '',
      `Ditunggu kehadirannya ya!`,
    ].join('\n');
  }

  if (category === 'khitanan_syukuran') {
    const childName = event.celebrantProfile?.primaryName || event.companyName;
    return [
      `Assalamu’alaikum Warahmatullahi Wabarakatuh`,
      `Yth. Bapak/Ibu/Saudara/i *${greetingName}*${groupText},`,
      '',
      `Dengan penuh rasa syukur, kami mengundang Anda untuk menghadiri acara:`,
      `*${event.eventTitle}*`,
      `Ananda: *${childName}*`,
      '',
      `Hari/Tanggal: ${dateLabel}`,
      `Waktu: ${timeLabel}`,
      `Lokasi: ${event.venueName}${event.venueRoom ? ` (${event.venueRoom})` : ''}`,
      '',
      `Buka undangan digital & kirimkan doa/konfirmasi kehadiran melalui tautan berikut:`,
      inviteUrl,
      '',
      `Terima kasih atas doa dan kehadirannya.`,
    ].join('\n');
  }

  if (category === 'general_event') {
    return [
      `Halo *${greetingName}*${groupText},`,
      '',
      `${event.committeeName || event.companyName} mengundang Anda untuk menghadiri:`,
      `*${event.eventTitle}*`,
      `${event.companyName}`,
      '',
      `Hari/Tanggal: ${dateLabel}`,
      `Waktu: ${timeLabel}`,
      `Lokasi: ${event.venueName}${event.venueRoom ? ` (${event.venueRoom})` : ''}`,
      '',
      `Silakan buka undangan & konfirmasi kehadiran melalui tautan berikut:`,
      inviteUrl,
      '',
      `Terima kasih dan sampai jumpa di acara!`,
    ].join('\n');
  }

  return [
    `Shalom & Salam Sejahtera *${greetingName}*${groupText},`,
    '',
    `Dengan penuh sukacita, ${event.committeeName} mengundang Anda untuk hadir dalam acara:`,
    `*${event.eventTitle}*`,
    `${event.companyName}`,
    '',
    `Hari/Tanggal: ${dateLabel}`,
    `Waktu: ${timeLabel}`,
    `Lokasi: ${event.venueName}${event.venueRoom ? ` (${event.venueRoom})` : ''}`,
    '',
    `Silakan buka undangan digital & konfirmasi kehadiran (RSVP) melalui tautan berikut:`,
    inviteUrl,
    '',
    `Terima kasih dan sampai bertemu di acara!`,
  ].join('\n');
}

export function buildWhatsAppShareUrl(
  event: EventConfig,
  recipientName: string,
  department: string,
  inviteUrl: string,
  targetPhone?: string
): string {
  const message = buildWhatsAppMessage(event, recipientName, department, inviteUrl);
  const normalizedPhone = targetPhone ? normalizeWhatsAppPhone(targetPhone) : '';
  if (normalizedPhone) {
    return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function countUnquotedDelimiter(line: string, delimiter: string): number {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      count += 1;
    }
  }
  return count;
}

function detectCsvDelimiter(line: string): string {
  const semicolonCount = countUnquotedDelimiter(line, ';');
  const commaCount = countUnquotedDelimiter(line, ',');
  const tabCount = countUnquotedDelimiter(line, '\t');

  if (semicolonCount > commaCount && semicolonCount >= tabCount) {
    return ';';
  }
  if (tabCount > commaCount && tabCount > semicolonCount) {
    return '\t';
  }
  return ',';
}

function splitCsvRow(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function escapeCsvField(value: string): string {
  if (/[",\r\n;]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildBatchGuestCsvTemplate(eventCategory?: EventConfig['eventCategory']): string {
  const meta = getCategoryMeta(eventCategory);
  const opt1 = meta.groupDefaultOptions[0] || 'IT/EDP';
  const opt2 = meta.groupDefaultOptions[1] || opt1;
  const opt3 = meta.groupDefaultOptions[2] || opt1;

  const rows: Array<[string, string]> = [
    ['nama', 'divisi_atau_kategori'],
    ['Budi Santoso', opt1],
    ['Sinta Pratiwi', opt2],
    ['Dewi Lestari', opt3],
  ];

  const csvBody = rows
    .map(([name, group]) => `${escapeCsvField(name)},${escapeCsvField(group)}`)
    .join('\r\n');

  return `\uFEFF${csvBody}\r\n`;
}

export function parseBatchGuestText(rawText: string): Array<Pick<BatchGuestItem, 'name' | 'categoryOrDept'>> {
  const cleanedText = rawText.replace(/^\uFEFF/, '');
  const lines = cleanedText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const results: Array<Pick<BatchGuestItem, 'name' | 'categoryOrDept'>> = [];
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const delimiter = detectCsvDelimiter(line);
    const cols = splitCsvRow(line, delimiter);
    const rawName = (cols[0] || '').trim().slice(0, 100);
    const rawCat = (cols[1] || '').trim().slice(0, 80);

    // Skip standard CSV header row if present on line 0
    if (
      idx === 0 &&
      /^(nama(\s*lengkap|[_\s]*tamu)?|name|tamu|guest([_\s]*name)?)$/i.test(rawName) &&
      (!rawCat || /(divisi|departemen|dept|kategori|grup|group|category|hubungan|unit)/i.test(rawCat))
    ) {
      continue;
    }

    if (rawName.length > 0) {
      results.push({
        name: rawName,
        categoryOrDept: rawCat,
      });
    }
  }

  return results;
}

export function buildEventFileSlug(title: string, fallback = 'undangan-acara'): string {
  const cleaned = String(title || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
}
