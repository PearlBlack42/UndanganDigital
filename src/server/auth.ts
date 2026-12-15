import crypto from 'crypto';
import type { Request, Response } from 'express';
import type { CustomerPlanStatus, PublicUser, UserAccount, UserRole } from '../types/saas.js';
import type { DataRepository } from './storage/types.js';

export const SESSION_COOKIE_NAME = 'ud_session';
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const RESERVED_SLUGS = new Set([
  'admin',
  'super-admin',
  'dashboard',
  'login',
  'register',
  'signup',
  'logout',
  'api',
  'u',
  'preview',
  'undangan',
  'invite',
  'uploads',
  'assets',
  'static',
  'favicon',
]);

let cachedRuntimeSecret: string | null = null;

export function getAuthSecret(): string {
  const envSecret = (process.env.AUTH_SECRET || process.env.SESSION_SECRET || '').trim();
  if (envSecret.length >= 16) {
    return envSecret;
  }
  if (!cachedRuntimeSecret) {
    cachedRuntimeSecret = crypto.randomBytes(32).toString('hex');
  }
  return cachedRuntimeSecret;
}

export function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHashHex: string): boolean {
  if (!password || !salt || !expectedHashHex) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

export interface SessionTokenPayload {
  uid: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(user: Pick<UserAccount, 'id' | 'role'>): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: user.id,
      role: user.role,
      exp: Date.now() + TOKEN_TTL_MS,
    } satisfies SessionTokenPayload),
    'utf-8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8')
    ) as Partial<SessionTokenPayload>;
    if (
      typeof decoded.uid === 'string' &&
      (decoded.role === 'super_admin' || decoded.role === 'customer') &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    ) {
      return decoded as SessionTokenPayload;
    }
    return null;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.match(/^Bearer\s+(.+)$/i);
  if (bearer?.[1]) {
    return bearer[1].trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

export function isSecureRequest(req?: Request): boolean {
  if (req) {
    if (req.secure) return true;
    const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    if (forwardedProto === 'https') return true;
    const host = String(req.headers.host || '').toLowerCase();
    // Localhost / loopback over plain HTTP during tests or local dev
    if (host.startsWith('localhost') || host.startsWith('127.0.0.1') || host.startsWith('[::1]')) {
      return false;
    }
  }
  return Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production';
}

export function setSessionCookie(res: Response, token: string, req?: Request): void {
  const secure = isSecureRequest(req);
  const maxAgeSeconds = Math.floor(TOKEN_TTL_MS / 1000);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (secure) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: Response, req?: Request): void {
  const secure = isSecureRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (secure) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function toPublicUser(user: UserAccount): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    role: user.role,
    planStatus: user.planStatus,
    provider: user.provider,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  return trimmed.length >= 5 && trimmed.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function validateInvitationSlug(
  rawSlug: string
): { ok: true; slug: string } | { ok: false; error: string } {
  const slug = String(rawSlug || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (slug.length < 3 || slug.length > 60) {
    return {
      ok: false,
      error: 'Slug undangan harus terdiri dari 3 hingga 60 karakter huruf kecil, angka, atau tanda hubung (-).',
    };
  }
  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug)) {
    return {
      ok: false,
      error: 'Slug harus diawali dan diakhiri dengan huruf kecil atau angka.',
    };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return {
      ok: false,
      error: `Slug "${slug}" dicadangkan oleh sistem. Gunakan nama lain seperti "acara-${slug}".`,
    };
  }
  return { ok: true, slug };
}

export function resolveRoleForEmail(email: string, existingUsers: UserAccount[]): UserRole {
  const normalized = email.trim().toLowerCase();
  const configuredSuperAdmins = (process.env.SUPER_ADMIN_EMAIL || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (configuredSuperAdmins.includes(normalized)) {
    return 'super_admin';
  }
  // If no SUPER_ADMIN_EMAIL is configured and there is no super_admin yet, promote the very first user
  const hasSuperAdmin = existingUsers.some((u) => u.role === 'super_admin');
  if (configuredSuperAdmins.length === 0 && !hasSuperAdmin) {
    return 'super_admin';
  }
  return 'customer';
}

export function getMaxInvitationsForPlan(role: UserRole, planStatus: CustomerPlanStatus): number {
  if (role === 'super_admin') return 999;
  if (planStatus === 'suspended') return 0;
  if (planStatus === 'pro') return 50;
  return 5;
}

export interface VerifiedGoogleProfile {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

export async function verifyGoogleIdToken(
  credential: string,
  expectedClientId: string
): Promise<VerifiedGoogleProfile | null> {
  if (!credential || !expectedClientId) return null;
  try {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      aud?: string;
      sub?: string;
      email?: string;
      email_verified?: string | boolean;
      name?: string;
      picture?: string;
      exp?: string;
    };
    const emailVerified = data.email_verified === true || data.email_verified === 'true';
    const expSec = Number(data.exp || 0);
    if (
      data.aud !== expectedClientId ||
      !data.sub ||
      !data.email ||
      !emailVerified ||
      (expSec > 0 && expSec * 1000 < Date.now())
    ) {
      return null;
    }
    return {
      sub: data.sub,
      email: data.email.trim().toLowerCase(),
      name: (data.name || data.email.split('@')[0] || 'Pengguna Google').trim().slice(0, 80),
      picture: typeof data.picture === 'string' ? data.picture.trim().slice(0, 400) : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Idempotently seeds or updates the configured Super Admin account from environment variables
 * (`SUPER_ADMIN_EMAIL` + `SUPER_ADMIN_PASSWORD`) using scrypt password hashing.
 * Safe to invoke repeatedly on every server startup without creating duplicates or touching invitations.
 */
export async function ensureConfiguredSuperAdmin(
  repository: DataRepository,
  options?: { email?: string; password?: string; name?: string }
): Promise<UserAccount | null> {
  const rawEmailList = options?.email ?? process.env.SUPER_ADMIN_EMAIL ?? '';
  const primaryEmail = rawEmailList
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .find(Boolean);
  const rawPassword = (options?.password ?? process.env.SUPER_ADMIN_PASSWORD ?? '').trim();

  if (!primaryEmail || !isValidEmail(primaryEmail) || !rawPassword) {
    return null;
  }

  const existing = await repository.findUserByEmail(primaryEmail);
  const now = new Date().toISOString();

  if (!existing) {
    const { salt, hash } = hashPassword(rawPassword);
    const created: UserAccount = {
      id: `usr-super-${crypto.createHash('sha256').update(primaryEmail).digest('hex').slice(0, 8)}`,
      email: primaryEmail,
      name: (options?.name || 'Super Admin').trim().slice(0, 80),
      role: 'super_admin',
      planStatus: 'pro',
      provider: 'local',
      googleSub: null,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: now,
      lastLoginAt: now,
    };
    await repository.upsertUser(created);

    const platform = await repository.getPlatformProfile();
    if (
      !platform.supportEmail ||
      platform.supportEmail === 'admin@undangandigital.local' ||
      platform.supportEmail === 'admin@domainanda.com'
    ) {
      await repository.updatePlatformProfile({
        ...platform,
        supportEmail: primaryEmail,
        updatedAt: now,
      });
    }
    return created;
  }

  const passwordMatches =
    Boolean(existing.passwordSalt && existing.passwordHash) &&
    verifyPassword(rawPassword, existing.passwordSalt!, existing.passwordHash!);

  if (existing.role === 'super_admin' && existing.planStatus === 'pro' && passwordMatches) {
    return existing;
  }

  const nextHash = passwordMatches
    ? { salt: existing.passwordSalt!, hash: existing.passwordHash! }
    : hashPassword(rawPassword);

  const updated: UserAccount = {
    ...existing,
    role: 'super_admin',
    planStatus: 'pro',
    passwordSalt: nextHash.salt,
    passwordHash: nextHash.hash,
  };
  await repository.upsertUser(updated);
  return updated;
}
