import type { EventCategory, ThemePresetId } from './event';

export type AiCopyTone =
  | 'formal_santun'
  | 'puitis_hangat'
  | 'islami'
  | 'kristiani'
  | 'hindu_bali'
  | 'ceria_santai';

export type AiCopyFieldKey =
  | 'title'
  | 'greeting'
  | 'quote'
  | 'sessions'
  | 'dresscode'
  | 'closing'
  | 'whatsapp';

export interface AiCopyGenerateRequest {
  eventCategory: EventCategory;
  themeId: ThemePresetId;
  tone: AiCopyTone;
  namesOrTitle?: string;
  extraNotes?: string;
}

export interface AiGeneratedCopy {
  openingGreeting: string;
  eventTitle: string;
  eventSubtitle: string;
  invitationLead: string;
  quoteOrPrayer: string;
  quoteSource: string;
  sessionLabels: {
    session1: string;
    session2: string;
  };
  dressCodeTitle: string;
  dressCodeNote: string;
  closingText: string;
  whatsappMessageTemplate: string;
}

export interface AiCopyGenerateResponse {
  ok: true;
  source: 'gemini' | 'preset_fallback';
  model?: string;
  notice?: string;
  copy: AiGeneratedCopy;
}
