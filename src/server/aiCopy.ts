import type {
  AiCopyGenerateRequest,
  AiCopyGenerateResponse,
  AiCopyTone,
} from '../types/ai.js';
import type { EventCategory, ThemePresetId } from '../types/event.js';
import {
  AI_TONE_OPTIONS,
  buildFallbackAiCopy,
  normalizeAiTone,
  sanitizeAiGeneratedCopy,
  stripHtmlAndControlChars,
} from '../utils/aiCopy.js';
import { normalizeEventCategory } from '../utils/eventConfig.js';
import { getCategoryMeta } from '../utils/eventTemplates.js';
import { THEME_PRESETS } from '../utils/theme.js';

const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_TIMEOUT_MS = 18_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 6;
const RATE_LIMIT_COOLDOWN_MS = 3_000;

export interface AiRateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export class UserAiRateLimiter {
  private readonly history = new Map<string, number[]>();

  check(userId: string, nowMs = Date.now()): AiRateLimitResult {
    const prev = (this.history.get(userId) || []).filter(
      (ts) => nowMs - ts < RATE_LIMIT_WINDOW_MS
    );

    if (prev.length > 0) {
      const lastTs = prev[prev.length - 1];
      const sinceLast = nowMs - lastTs;
      if (sinceLast < RATE_LIMIT_COOLDOWN_MS) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((RATE_LIMIT_COOLDOWN_MS - sinceLast) / 1000)),
          remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - prev.length),
        };
      }
    }

    if (prev.length >= RATE_LIMIT_MAX_REQUESTS) {
      const oldest = prev[0];
      const waitMs = Math.max(1000, RATE_LIMIT_WINDOW_MS - (nowMs - oldest));
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil(waitMs / 1000),
        remaining: 0,
      };
    }

    prev.push(nowMs);
    this.history.set(userId, prev);
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - prev.length),
    };
  }
}

export function validateAiCopyRequest(raw: unknown):
  | { ok: true; input: AiCopyGenerateRequest }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Payload permintaan AI tidak valid.' };
  }
  const body = raw as Record<string, unknown>;
  const eventCategory: EventCategory = normalizeEventCategory(body.eventCategory);
  const rawThemeId = typeof body.themeId === 'string' ? body.themeId.trim() : '';
  const themeId: ThemePresetId =
    rawThemeId && rawThemeId in THEME_PRESETS
      ? (rawThemeId as ThemePresetId)
      : 'classic_crimson_pine';
  const tone: AiCopyTone = normalizeAiTone(body.tone);
  const namesOrTitle = stripHtmlAndControlChars(body.namesOrTitle, 120);
  const extraNotes = stripHtmlAndControlChars(body.extraNotes, 400);

  return {
    ok: true,
    input: {
      eventCategory,
      themeId,
      tone,
      namesOrTitle,
      extraNotes,
    },
  };
}

export function buildGeminiCopyPrompt(input: AiCopyGenerateRequest): string {
  const categoryMeta = getCategoryMeta(input.eventCategory);
  const theme = THEME_PRESETS[input.themeId];
  const toneInfo =
    AI_TONE_OPTIONS.find((t) => t.id === input.tone) || AI_TONE_OPTIONS[0];

  const lines = [
    'Anda adalah copywriter profesional untuk platform undangan digital Indonesia.',
    'Buat paket teks undangan digital lengkap dalam Bahasa Indonesia yang natural, elegan, ringkas, dan siap tayang (tanpa tag HTML, tanpa markdown heading).',
    '',
    'KONTEKS ACARA:',
    `- Jenis Acara: ${categoryMeta.label} (${input.eventCategory})`,
    `- Tema Visual & Budaya: ${theme.name}${theme.regionOrOrigin ? ` (${theme.regionOrOrigin})` : ''} — ${theme.tagline}`,
    `- Gaya Bahasa / Nuansa: ${toneInfo.label} (${toneInfo.description})`,
    input.namesOrTitle
      ? `- Nama Utama / Detail Judul dari Customer: ${input.namesOrTitle}`
      : '- Nama Utama: gunakan contoh nama yang natural sesuai jenis acara',
    input.extraNotes
      ? `- Catatan Khusus Customer: ${input.extraNotes}`
      : '- Catatan Khusus: tidak ada',
    '',
    'ATURAN KETAT:',
    '1. DILARANG mencampur teks atau istilah agama lain yang tidak sesuai gaya bahasa/acara (misalnya jangan memasukkan teks Natal/Alkitab pada acara Islami atau pernikahan umum non-Kristiani, dan jangan memasukkan salam Islami pada acara Kristiani/Hindu Bali).',
    '2. Sesuaikan label sesi dengan acara & budaya (contoh: Akad Nikah & Resepsi, Pemberkatan & Resepsi, Upacara Pawiwahan & Resepsi, Ibadah & Perayaan Natal, Pengajian & Syukuran, dsb.).',
    '3. Field whatsappMessageTemplate WAJIB menyertakan placeholder persis seperti ini: {nama}, {tanggal}, {waktu}, {lokasi}, dan {link}.',
    '4. Kembalikan HANYA JSON valid sesuai schema yang ditentukan.',
  ];
  return lines.join('\n');
}

const GEMINI_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    openingGreeting: { type: 'STRING' },
    eventTitle: { type: 'STRING' },
    eventSubtitle: { type: 'STRING' },
    invitationLead: { type: 'STRING' },
    quoteOrPrayer: { type: 'STRING' },
    quoteSource: { type: 'STRING' },
    sessionLabels: {
      type: 'OBJECT',
      properties: {
        session1: { type: 'STRING' },
        session2: { type: 'STRING' },
      },
      required: ['session1', 'session2'],
    },
    dressCodeTitle: { type: 'STRING' },
    dressCodeNote: { type: 'STRING' },
    closingText: { type: 'STRING' },
    whatsappMessageTemplate: { type: 'STRING' },
  },
  required: [
    'openingGreeting',
    'eventTitle',
    'eventSubtitle',
    'invitationLead',
    'quoteOrPrayer',
    'quoteSource',
    'sessionLabels',
    'dressCodeTitle',
    'dressCodeNote',
    'closingText',
    'whatsappMessageTemplate',
  ],
};

function isValidModelName(model: string): boolean {
  return /^[a-zA-Z0-9._-]{3,64}$/.test(model);
}

export async function generateInvitationCopyWithGemini(
  input: AiCopyGenerateRequest,
  options?: {
    apiKey?: string;
    model?: string;
    fetchImpl?: typeof fetch;
  }
): Promise<AiCopyGenerateResponse> {
  const fallbackCopy = buildFallbackAiCopy(input);
  const apiKey = (options?.apiKey ?? process.env.GEMINI_API_KEY ?? '').trim();
  const rawModel = (options?.model ?? process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL).trim();
  const model = isValidModelName(rawModel) ? rawModel : DEFAULT_GEMINI_MODEL;

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      ok: true,
      source: 'preset_fallback',
      notice:
        'GEMINI_API_KEY belum dikonfigurasi di server. Menampilkan draf cerdas otomatis berbasis tema & gaya bahasa pilihan Anda.',
      copy: fallbackCopy,
    };
  }

  const doFetch = options?.fetchImpl || fetch;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const res = await doFetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: buildGeminiCopyPrompt(input) }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: GEMINI_RESPONSE_SCHEMA,
          temperature: 0.7,
        },
      }),
    });

    if (res.status === 429) {
      return {
        ok: true,
        source: 'preset_fallback',
        model,
        notice:
          'Kuota Gemini API Free Tier sedang mencapai batas sementara. Draf teks cerdas dari preset budaya telah disiapkan agar Anda tetap dapat lanjut mengedit.',
        copy: fallbackCopy,
      };
    }

    if (!res.ok) {
      return {
        ok: true,
        source: 'preset_fallback',
        model,
        notice:
          'Layanan Gemini AI sedang tidak tersedia sementara. Menampilkan draf cerdas otomatis yang tetap siap diedit.',
        copy: fallbackCopy,
      };
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText.trim()) {
      return {
        ok: true,
        source: 'preset_fallback',
        model,
        notice:
          'Respons Gemini AI kosong; menampilkan draf cerdas otomatis berbasis tema pilihan Anda.',
        copy: fallbackCopy,
      };
    }

    // Strip accidental markdown code fences if any model wraps JSON
    const cleanedJsonText = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '');
    const parsed = JSON.parse(cleanedJsonText);
    const sanitized = sanitizeAiGeneratedCopy(parsed, fallbackCopy);

    return {
      ok: true,
      source: 'gemini',
      model,
      copy: sanitized,
    };
  } catch {
    return {
      ok: true,
      source: 'preset_fallback',
      model,
      notice:
        'Permintaan ke Gemini AI timeout atau gagal diproses. Menampilkan draf cerdas otomatis berbasis tema pilihan Anda.',
      copy: fallbackCopy,
    };
  }
}
