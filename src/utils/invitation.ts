import type { DivisionRecap, EventConfig, RsvpEntry } from '../types/event';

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

export function buildPersonalizedInviteUrl(baseOrigin: string, name: string, department: string): string {
  const cleanOrigin = baseOrigin.replace(/\/+$/, '');
  const params = new URLSearchParams();
  if (name.trim()) params.set('to', name.trim());
  if (department.trim()) params.set('dept', department.trim());
  const qs = params.toString();
  return qs ? `${cleanOrigin}/?${qs}` : `${cleanOrigin}/`;
}

export function buildWhatsAppShareUrl(
  event: EventConfig,
  recipientName: string,
  department: string,
  inviteUrl: string
): string {
  const greetingName = recipientName.trim() || 'Rekan Kerja';
  const deptText = department.trim() ? ` (${department.trim()})` : '';
  const dateLabel = formatIndonesianDate(event.startIso);
  const timeLabel = formatTimeRange(event.startIso, event.endIso, event.timezoneLabel);

  const lines = [
    `Shalom & Salam Sejahtera *${greetingName}*${deptText},`,
    '',
    `Dengan penuh sukacita, ${event.committeeName} mengundang Anda untuk hadir dalam acara:`,
    `*${event.eventTitle}*`,
    `${event.companyName}`,
    '',
    `Hari/Tanggal: ${dateLabel}`,
    `Waktu: ${timeLabel}`,
    `Lokasi: ${event.venueName} (${event.venueRoom})`,
    '',
    `Silakan buka undangan digital & konfirmasi kehadiran (RSVP) melalui tautan berikut:`,
    inviteUrl,
    '',
    `Terima kasih dan sampai bertemu di acara!`,
  ];

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}
