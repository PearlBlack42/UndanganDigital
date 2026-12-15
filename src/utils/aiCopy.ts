import { generateCopywritingPreset } from '../data/contentPresets.js';
import type {
  AiCopyFieldKey,
  AiCopyGenerateRequest,
  AiCopyTone,
  AiGeneratedCopy,
} from '../types/ai.js';
import type { EventConfig, WeddingProfile } from '../types/event.js';
import { normalizeEventConfig } from './eventConfig.js';

export const VALID_AI_TONES: ReadonlyArray<AiCopyTone> = [
  'formal_santun',
  'puitis_hangat',
  'islami',
  'kristiani',
  'hindu_bali',
  'ceria_santai',
];

export const AI_TONE_OPTIONS: Array<{
  id: AiCopyTone;
  label: string;
  description: string;
}> = [
  {
    id: 'formal_santun',
    label: 'Formal & Santun',
    description: 'Bahasa resmi, sopan, dan elegan untuk keluarga besar, kolega, atau tamu VIP.',
  },
  {
    id: 'puitis_hangat',
    label: 'Puitis & Hangat',
    description: 'Kalimat menyentuh, romantis, dan akrab tanpa terikat istilah keagamaan tertentu.',
  },
  {
    id: 'islami',
    label: 'Islami',
    description: 'Menggunakan salam Assalamu’alaikum, doa keberkahan, dan nuansa sakinah/walimah.',
  },
  {
    id: 'kristiani',
    label: 'Kristiani',
    description: 'Menggunakan salam kasih/Shalom, ayat atau doa berkat Kristiani, dan pemberkatan.',
  },
  {
    id: 'hindu_bali',
    label: 'Hindu / Bali',
    description: 'Menggunakan salam Om Swastyastu, doa Veda/Pawiwahan, dan penutup Om Shanti.',
  },
  {
    id: 'ceria_santai',
    label: 'Ceria & Santai',
    description: 'Ramah, seru, dan energik untuk ulang tahun, gathering, pesta anak, atau reuni.',
  },
];

export const AI_COPY_FIELD_OPTIONS: Array<{
  key: AiCopyFieldKey;
  label: string;
  description: string;
}> = [
  { key: 'title', label: 'Judul & Subjudul Acara', description: 'Judul utama & subjudul di Hero dan Opening Gate.' },
  { key: 'greeting', label: 'Salam & Sambutan Utama', description: 'Salam pembuka dan paragraf ajakan utama.' },
  { key: 'quote', label: 'Kutipan / Doa / Ayat', description: 'Kutipan refleksi atau doa beserta sumbernya.' },
  { key: 'sessions', label: 'Label Sesi Acara', description: 'Label Sesi 1 & Sesi 2 (mis. Akad/Pemberkatan & Resepsi).' },
  { key: 'dresscode', label: 'Panduan Dress Code', description: 'Judul dan deskripsi singkat busana tamu.' },
  { key: 'closing', label: 'Teks Penutup', description: 'Ucapan terima kasih dan penutup di bagian akhir.' },
  { key: 'whatsapp', label: 'Template Pesan WhatsApp', description: 'Teks undangan WA otomatis dengan placeholder {nama}.' },
];

export const ALL_AI_COPY_FIELDS: AiCopyFieldKey[] = AI_COPY_FIELD_OPTIONS.map((f) => f.key);

export function normalizeAiTone(raw: unknown): AiCopyTone {
  if (typeof raw === 'string' && VALID_AI_TONES.includes(raw as AiCopyTone)) {
    return raw as AiCopyTone;
  }
  return 'formal_santun';
}

export function stripHtmlAndControlChars(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLen);
}

export function buildFallbackAiCopy(input: AiCopyGenerateRequest): AiGeneratedCopy {
  const base = generateCopywritingPreset(input.eventCategory, input.themeId);
  const customNames = stripHtmlAndControlChars(input.namesOrTitle, 120);
  const extraNote = stripHtmlAndControlChars(input.extraNotes, 260);

  let openingGreeting = base.greetingHeading;
  let quoteOrPrayer = base.themeQuote;
  let quoteSource = base.quoteSource;
  let closingText = base.closingText;
  let session1 = base.ceremonyTitle;
  let session2 = base.receptionTitle;

  if (input.tone === 'islami') {
    openingGreeting = 'Assalamu’alaikum Warahmatullahi Wabarakatuh,';
    if (input.eventCategory === 'wedding') {
      session1 = 'Akad Nikah';
      session2 = 'Walimatul Ursy / Resepsi';
      quoteOrPrayer =
        'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan hidup bagimu agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.';
      quoteSource = 'QS. Ar-Rum: 21';
    } else if (input.eventCategory === 'khitanan_syukuran') {
      session1 = 'Doa Bersama & Tausiyah';
      session2 = 'Ramah Tamah & Jamuan Syukuran';
      quoteOrPrayer =
        'Ya Allah, berkahilah ananda kami, jadikanlah ia anak yang sholeh, berbakti kepada orang tua, serta membawa manfaat bagi sesama.';
      quoteSource = 'Doa Syukur Keluarga';
    }
    closingText =
      'Jazakumullahu khairan katsiran atas doa restu dan kehadiran Bapak/Ibu/Saudara/i. Wassalamu’alaikum Warahmatullahi Wabarakatuh.';
  } else if (input.tone === 'kristiani') {
    openingGreeting = 'Shalom & Salam Kasih dalam Kristus,';
    if (input.eventCategory === 'wedding') {
      session1 = 'Pemberkatan Nikah Kudus';
      session2 = 'Resepsi & Jamuan Kasih';
      quoteOrPrayer =
        'Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.';
      quoteSource = 'Matius 19:6';
    } else if (input.eventCategory === 'corporate_christmas') {
      session1 = 'Ibadah Syukur Natal';
      session2 = 'Perayaan, Jamuan & Doorprize';
    }
    closingText = 'Tuhan memberkati langkah dan kehadiran Bapak/Ibu/Saudara/i sekalian.';
  } else if (input.tone === 'hindu_bali') {
    openingGreeting = 'Om Swastyastu,';
    if (input.eventCategory === 'wedding') {
      session1 = 'Upacara Pawiwahan';
      session2 = 'Resepsi Pernikahan';
      quoteOrPrayer =
        'Ihaiva stam ma vi yaustam, visvam ayur vyasnutam — Semoga senantiasa bersatu dalam cinta, kebahagiaan, dan keharmonisan abadi.';
      quoteSource = 'Rg Veda X.85.42';
    }
    closingText = 'Om Shanti, Shanti, Shanti Om. Matur suksma atas doa restu dan kehadirannya.';
  } else if (input.tone === 'puitis_hangat') {
    openingGreeting = 'Salam Hangat Penuh Kebahagiaan,';
    if (input.eventCategory === 'wedding') {
      quoteOrPrayer =
        'Di antara jutaan langkah di dunia, dua hati akhirnya bertemu untuk menuliskan kisah indah yang akan dirawat sepanjang masa.';
      quoteSource = 'Catatan Hati';
    }
    closingText = 'Kehadiran dan doa tulus Anda akan menyempurnakan kenangan indah hari istimewa ini.';
  } else if (input.tone === 'ceria_santai') {
    openingGreeting = 'Halo Sahabat & Keluarga Tersayang!';
    closingText = 'Jangan sampai kelewatan ya—kehadiranmu bikin momen ini makin seru dan berkesan!';
  } else {
    openingGreeting = 'Kepada Yth. Bapak/Ibu/Saudara/i,';
    closingText = 'Atas kehadiran serta doa restu Bapak/Ibu/Saudara/i, kami mengucapkan terima kasih.';
  }

  const eventTitle = customNames || base.eventTitle;
  const invitationLead = extraNote
    ? `${base.greetingBody} ${extraNote}`
    : base.greetingBody;

  const whatsappMessageTemplate = [
    openingGreeting,
    '',
    'Yth. *{nama}*{grup},',
    '',
    `Dengan penuh sukacita, kami mengundang Anda untuk menghadiri acara *${eventTitle}*.`,
    '',
    'Hari/Tanggal: {tanggal}',
    'Waktu: {waktu}',
    'Lokasi: {lokasi}',
    '',
    'Buka undangan digital & konfirmasi kehadiran (RSVP) melalui tautan berikut:',
    '{link}',
    '',
    closingText,
  ].join('\n');

  return {
    openingGreeting,
    eventTitle,
    eventSubtitle: base.eventSubtitle,
    invitationLead,
    quoteOrPrayer,
    quoteSource,
    sessionLabels: {
      session1,
      session2,
    },
    dressCodeTitle: base.dresscodeTitle,
    dressCodeNote: base.dresscodeDescription,
    closingText,
    whatsappMessageTemplate,
  };
}

export function sanitizeAiGeneratedCopy(
  raw: unknown,
  fallback: AiGeneratedCopy
): AiGeneratedCopy {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawSessions =
    obj.sessionLabels && typeof obj.sessionLabels === 'object'
      ? (obj.sessionLabels as Record<string, unknown>)
      : {};

  const pick = (val: unknown, fb: string, maxLen: number): string => {
    const cleaned = stripHtmlAndControlChars(val, maxLen);
    return cleaned.length > 0 ? cleaned : fb;
  };

  let waTemplate = pick(obj.whatsappMessageTemplate, fallback.whatsappMessageTemplate, 1200);
  if (!waTemplate.includes('{link}')) {
    waTemplate = `${waTemplate}\n\nTautan undangan: {link}`.slice(0, 1200);
  }
  if (!waTemplate.includes('{nama}')) {
    waTemplate = `Yth. *{nama}*,\n\n${waTemplate}`.slice(0, 1200);
  }

  return {
    openingGreeting: pick(obj.openingGreeting, fallback.openingGreeting, 160),
    eventTitle: pick(obj.eventTitle, fallback.eventTitle, 140),
    eventSubtitle: pick(obj.eventSubtitle, fallback.eventSubtitle, 240),
    invitationLead: pick(obj.invitationLead, fallback.invitationLead, 1200),
    quoteOrPrayer: pick(obj.quoteOrPrayer, fallback.quoteOrPrayer, 360),
    quoteSource: pick(obj.quoteSource, fallback.quoteSource, 120),
    sessionLabels: {
      session1: pick(rawSessions.session1, fallback.sessionLabels.session1, 80),
      session2: pick(rawSessions.session2, fallback.sessionLabels.session2, 80),
    },
    dressCodeTitle: pick(obj.dressCodeTitle, fallback.dressCodeTitle, 100),
    dressCodeNote: pick(obj.dressCodeNote, fallback.dressCodeNote, 400),
    closingText: pick(obj.closingText, fallback.closingText, 300),
    whatsappMessageTemplate: waTemplate,
  };
}

export function applyAiCopyToEventDraft(
  draft: EventConfig,
  copy: AiGeneratedCopy,
  selectedFields: ReadonlyArray<AiCopyFieldKey> = ALL_AI_COPY_FIELDS
): EventConfig {
  const fields = new Set<AiCopyFieldKey>(selectedFields);
  const next: EventConfig = { ...draft };

  if (fields.has('title')) {
    next.eventTitle = copy.eventTitle;
    next.eventSubtitle = copy.eventSubtitle;
  }
  if (fields.has('greeting')) {
    next.greetingHeading = copy.openingGreeting;
    next.greetingBody = copy.invitationLead;
  }
  if (fields.has('quote')) {
    next.themeQuote = copy.quoteOrPrayer;
    next.quoteSource = copy.quoteSource;
  }
  if (fields.has('sessions')) {
    if (next.eventCategory === 'wedding' || next.weddingProfile) {
      next.weddingProfile = {
        ...(next.weddingProfile || ({} as WeddingProfile)),
        ceremonyTitle: copy.sessionLabels.session1,
        receptionTitle: copy.sessionLabels.session2,
      };
    }
    if (Array.isArray(next.rundown) && next.rundown.length >= 2) {
      const updatedRundown = [...next.rundown];
      if (updatedRundown.length >= 3) {
        updatedRundown[1] = { ...updatedRundown[1], title: copy.sessionLabels.session1 };
        updatedRundown[2] = { ...updatedRundown[2], title: copy.sessionLabels.session2 };
      } else {
        updatedRundown[0] = { ...updatedRundown[0], title: copy.sessionLabels.session1 };
        updatedRundown[1] = { ...updatedRundown[1], title: copy.sessionLabels.session2 };
      }
      next.rundown = updatedRundown;
    }
  }
  if (fields.has('dresscode')) {
    next.dresscodeTitle = copy.dressCodeTitle;
    next.dresscodeDescription = copy.dressCodeNote;
  }
  if (fields.has('closing')) {
    next.closingText = copy.closingText;
  }
  if (fields.has('whatsapp')) {
    next.whatsappTemplate = copy.whatsappMessageTemplate;
  }

  return normalizeEventConfig(next);
}
