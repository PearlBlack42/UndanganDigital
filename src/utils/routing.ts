import type { EventCategory, ThemePresetId } from '../types/event';
import { VALID_EVENT_CATEGORIES } from './eventConfig';
import { THEME_PRESETS } from './theme';

export type AppViewMode =
  | 'dashboard'
  | 'auth'
  | 'admin'
  | 'super_admin'
  | 'invitation'
  | 'preview';

export interface ResolvedAppRoute {
  mode: AppViewMode;
  authMode: 'login' | 'register';
  invitationSlug: string | null;
  previewTemplateCategory: EventCategory | null;
  previewThemePreset: ThemePresetId | null;
  previewDevice: 'desktop' | 'mobile';
  adminInitialTab: 'recap' | 'theme' | 'media' | 'visibility' | 'links' | 'event' | null;
  adminInitialCategory: EventCategory | null;
}

const VALID_ADMIN_TABS = new Set(['recap', 'theme', 'media', 'visibility', 'links', 'event']);

function parseCategoryParam(val: string | null): EventCategory | null {
  if (val && VALID_EVENT_CATEGORIES.includes(val as EventCategory)) {
    return val as EventCategory;
  }
  return null;
}

function parseThemePresetParam(val: string | null): ThemePresetId | null {
  if (val && val in THEME_PRESETS) {
    return val as ThemePresetId;
  }
  return null;
}

function cleanSlugSegment(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const cleaned = decodeURIComponent(raw).trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return cleaned.length > 0 ? cleaned : null;
}

export function resolveAppRoute(pathname: string, search: string): ResolvedAppRoute {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const lowerPath = cleanPath.toLowerCase();
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

  const previewTemplateCategory = parseCategoryParam(params.get('template'));
  const previewThemePreset = parseThemePresetParam(params.get('theme'));
  const previewDevice = params.get('device') === 'mobile' ? 'mobile' : 'desktop';
  const querySlug = cleanSlugSegment(params.get('slug'));
  const rawTab = params.get('tab');
  const adminInitialTab =
    rawTab && VALID_ADMIN_TABS.has(rawTab)
      ? (rawTab as ResolvedAppRoute['adminInitialTab'])
      : null;
  const adminInitialCategory = parseCategoryParam(params.get('category'));

  const base: Omit<ResolvedAppRoute, 'mode'> = {
    authMode: 'login',
    invitationSlug: null,
    previewTemplateCategory: null,
    previewThemePreset: null,
    previewDevice: 'desktop',
    adminInitialTab: null,
    adminInitialCategory: null,
  };

  if (lowerPath === '/super-admin' || lowerPath.startsWith('/super-admin/')) {
    return { ...base, mode: 'super_admin' };
  }

  if (lowerPath === '/login' || lowerPath === '/register') {
    return {
      ...base,
      mode: 'auth',
      authMode: lowerPath === '/register' ? 'register' : 'login',
    };
  }

  if (lowerPath === '/admin' || lowerPath.startsWith('/admin/')) {
    const pathSlug = lowerPath.startsWith('/admin/')
      ? cleanSlugSegment(lowerPath.slice('/admin/'.length).split('/')[0])
      : null;
    return {
      ...base,
      mode: 'admin',
      invitationSlug: pathSlug || querySlug,
      adminInitialTab,
      adminInitialCategory,
    };
  }

  if (lowerPath === '/dashboard' || lowerPath.startsWith('/dashboard/')) {
    const pathSlug = lowerPath.startsWith('/dashboard/')
      ? cleanSlugSegment(lowerPath.slice('/dashboard/'.length).split('/')[0])
      : null;
    return {
      ...base,
      mode: 'admin',
      invitationSlug: pathSlug || querySlug,
      adminInitialTab,
      adminInitialCategory,
    };
  }

  if (lowerPath.startsWith('/u/')) {
    const slug = cleanSlugSegment(lowerPath.slice('/u/'.length).split('/')[0]);
    return {
      ...base,
      mode: 'invitation',
      invitationSlug: slug,
    };
  }

  if (lowerPath === '/preview' || lowerPath.startsWith('/preview/') || params.get('preview') === '1') {
    const pathSlug = lowerPath.startsWith('/preview/')
      ? cleanSlugSegment(lowerPath.slice('/preview/'.length).split('/')[0])
      : null;
    return {
      ...base,
      mode: 'preview',
      invitationSlug: pathSlug || querySlug,
      previewTemplateCategory,
      previewThemePreset,
      previewDevice,
    };
  }

  const hasGuestParams =
    params.has('to') || params.has('dept') || params.get('autostart') === '1';

  if (hasGuestParams || lowerPath.startsWith('/undangan') || lowerPath.startsWith('/invite')) {
    return {
      ...base,
      mode: 'invitation',
      invitationSlug: querySlug,
    };
  }

  return {
    ...base,
    mode: 'dashboard',
  };
}
