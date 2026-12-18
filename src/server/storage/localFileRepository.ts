import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { createSeedStore } from '../../../data/seed.js';
import type { EventConfig, RsvpEntry, StoreData } from '../../types/event.js';
import type {
  InvitationProject,
  MultiTenantStoreData,
  PlatformProfile,
  UserAccount,
} from '../../types/saas.js';
import {
  normalizeEventConfig,
  normalizeInvitationEventForSlug,
} from '../../utils/eventConfig.js';
import type { DataRepository } from './types.js';

export const DEFAULT_MIGRATED_SLUG = 'christmas-2026';
export const SYSTEM_OWNER_ID = 'usr-system-admin';

export function createDefaultPlatformProfile(): PlatformProfile {
  return {
    platformName: 'UndanganDigital SaaS',
    platformTagline: 'Platform Undangan Digital Multi-Event & Multi-Budaya Profesional',
    supportEmail: (process.env.SUPER_ADMIN_EMAIL || 'admin@undangandigital.local').trim(),
    supportWhatsApp: '',
    allowPublicSignup: true,
    defaultPlan: 'free',
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Pure in-memory initial store seed (zero filesystem I/O).
 * Safe for Vercel Serverless & Supabase cold-start initialization.
 */
export function createInitialMultiTenantStore(): MultiTenantStoreData {
  const now = new Date().toISOString();
  const seed = createSeedStore();
  const christmasEvent = normalizeEventConfig(seed.event);

  const christmasProject: InvitationProject = {
    id: 'inv-christmas-2026',
    slug: DEFAULT_MIGRATED_SLUG,
    ownerId: SYSTEM_OWNER_ID,
    status: 'published',
    createdAt: now,
    updatedAt: christmasEvent.updatedAt || now,
    event: christmasEvent,
    rsvps: [],
  };

  return {
    schemaVersion: 2,
    defaultSlug: DEFAULT_MIGRATED_SLUG,
    platform: createDefaultPlatformProfile(),
    users: [],
    invitations: [christmasProject],
  };
}

function buildSeedMultiTenantStore(legacyStorePath: string): MultiTenantStoreData {
  const base = createInitialMultiTenantStore();
  let legacyEvent: EventConfig = base.invitations[0].event;
  let legacyRsvps: RsvpEntry[] = [];

  if (fs.existsSync(legacyStorePath)) {
    try {
      const raw = fs.readFileSync(legacyStorePath, 'utf-8');
      const parsed = JSON.parse(raw) as StoreData;
      if (parsed && parsed.event && Array.isArray(parsed.rsvps)) {
        legacyEvent = normalizeInvitationEventForSlug(DEFAULT_MIGRATED_SLUG, parsed.event);
        legacyRsvps = parsed.rsvps;
      }
    } catch {
      // Fall back to pure in-memory seed
    }
  }

  base.invitations[0] = {
    ...base.invitations[0],
    updatedAt: legacyEvent.updatedAt || base.invitations[0].updatedAt,
    event: legacyEvent,
    rsvps: legacyRsvps,
  };
  return base;
}

export class LocalFileDataRepository implements DataRepository {
  readonly driverName = 'local-file';
  private readonly dataDir: string;
  private readonly storePath: string;
  private readonly legacyStorePath: string;

  constructor(dataDir?: string) {
    const defaultDir = process.env.VERCEL
      ? path.join(os.tmpdir(), 'undangan-digital-data')
      : path.resolve(process.cwd(), 'data');
    this.dataDir = dataDir || defaultDir;
    this.storePath = path.resolve(this.dataDir, 'saas-store.json');
    this.legacyStorePath = path.resolve(this.dataDir, 'store.json');
  }

  private ensureStoreSync(): MultiTenantStoreData {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
    if (!fs.existsSync(this.storePath)) {
      const initial = buildSeedMultiTenantStore(this.legacyStorePath);
      this.writeStoreSync(initial);
      return initial;
    }
    try {
      const raw = fs.readFileSync(this.storePath, 'utf-8');
      const parsed = JSON.parse(raw) as MultiTenantStoreData;
      if (
        !parsed ||
        !Array.isArray(parsed.users) ||
        !Array.isArray(parsed.invitations)
      ) {
        throw new Error('Invalid multi-tenant store');
      }
      parsed.schemaVersion = 2;
      parsed.defaultSlug = parsed.defaultSlug || DEFAULT_MIGRATED_SLUG;
      parsed.platform = {
        ...createDefaultPlatformProfile(),
        ...(parsed.platform || {}),
      };
      parsed.invitations = parsed.invitations.map((inv) => ({
        ...inv,
        event: normalizeInvitationEventForSlug(inv.slug, inv.event),
        rsvps: Array.isArray(inv.rsvps) ? inv.rsvps : [],
      }));
      return parsed;
    } catch {
      const initial = buildSeedMultiTenantStore(this.legacyStorePath);
      this.writeStoreSync(initial);
      return initial;
    }
  }

  private writeStoreSync(data: MultiTenantStoreData): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
    const tmpPath = path.resolve(
      this.dataDir,
      `saas-store.${process.pid}.${crypto.randomUUID().slice(0, 6)}.tmp.json`
    );
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmpPath, this.storePath);
  }

  async readStore(): Promise<MultiTenantStoreData> {
    return this.ensureStoreSync();
  }

  async writeStore(data: MultiTenantStoreData): Promise<void> {
    this.writeStoreSync(data);
  }

  async findUserById(id: string): Promise<UserAccount | null> {
    const store = this.ensureStoreSync();
    return store.users.find((u) => u.id === id) || null;
  }

  async findUserByEmail(email: string): Promise<UserAccount | null> {
    const normalized = email.trim().toLowerCase();
    const store = this.ensureStoreSync();
    return store.users.find((u) => u.email.toLowerCase() === normalized) || null;
  }

  async findUserByGoogleSub(sub: string): Promise<UserAccount | null> {
    const store = this.ensureStoreSync();
    return store.users.find((u) => u.googleSub && u.googleSub === sub) || null;
  }

  async upsertUser(user: UserAccount): Promise<UserAccount> {
    const store = this.ensureStoreSync();
    const idx = store.users.findIndex((u) => u.id === user.id);
    if (idx === -1) {
      store.users.push(user);
    } else {
      store.users[idx] = user;
    }
    this.writeStoreSync(store);
    return user;
  }

  async listUsers(): Promise<UserAccount[]> {
    const store = this.ensureStoreSync();
    return [...store.users];
  }

  async getPlatformProfile(): Promise<PlatformProfile> {
    const store = this.ensureStoreSync();
    return store.platform;
  }

  async updatePlatformProfile(profile: PlatformProfile): Promise<PlatformProfile> {
    const store = this.ensureStoreSync();
    store.platform = profile;
    this.writeStoreSync(store);
    return profile;
  }

  async listInvitations(ownerId?: string): Promise<InvitationProject[]> {
    const store = this.ensureStoreSync();
    if (!ownerId) {
      return [...store.invitations];
    }
    return store.invitations.filter((inv) => inv.ownerId === ownerId);
  }

  async findInvitationById(id: string): Promise<InvitationProject | null> {
    const store = this.ensureStoreSync();
    return store.invitations.find((inv) => inv.id === id) || null;
  }

  async findInvitationBySlug(slug: string): Promise<InvitationProject | null> {
    const clean = slug.trim().toLowerCase();
    const store = this.ensureStoreSync();
    return store.invitations.find((inv) => inv.slug.toLowerCase() === clean) || null;
  }

  async saveInvitation(project: InvitationProject): Promise<InvitationProject> {
    const store = this.ensureStoreSync();
    const normalized: InvitationProject = {
      ...project,
      event: normalizeEventConfig(project.event),
      rsvps: Array.isArray(project.rsvps) ? project.rsvps : [],
    };
    const idx = store.invitations.findIndex((inv) => inv.id === normalized.id);
    if (idx === -1) {
      store.invitations.unshift(normalized);
    } else {
      store.invitations[idx] = normalized;
    }
    this.writeStoreSync(store);
    return normalized;
  }

  async deleteInvitation(id: string): Promise<boolean> {
    const store = this.ensureStoreSync();
    const prev = store.invitations.length;
    store.invitations = store.invitations.filter((inv) => inv.id !== id);
    if (store.invitations.length === prev) {
      return false;
    }
    this.writeStoreSync(store);
    return true;
  }
}
