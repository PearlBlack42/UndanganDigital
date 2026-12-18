import crypto from 'crypto';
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
import {
  DEFAULT_MIGRATED_SLUG,
  LocalFileDataRepository,
  createDefaultPlatformProfile,
  createInitialMultiTenantStore,
} from './localFileRepository.js';
import {
  LocalDiskBlobStorage,
  decodeAudioDataUrl,
  decodeImageDataUrl,
  validateImageBuffer,
} from './localBlobStorage.js';
import type { BlobStorageAdapter, DataRepository, SavedBlobResult } from './types.js';

/**
 * Cloud-ready Supabase REST repository (table: `saas_kv_store` with columns `key text primary key`, `value jsonb`, `updated_at timestamptz`).
 * Activated automatically when `STORAGE_DRIVER=supabase`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` are configured.
 * Strictly performs ZERO local filesystem I/O so it is 100% safe on Vercel Serverless read-only environments.
 */
export class SupabaseKvDataRepository implements DataRepository {
  readonly driverName = 'supabase-rest';
  private readonly baseUrl: string;
  private readonly serviceRoleKey: string;
  private readonly tableName: string;
  private readonly storeKey = 'undangan_saas_store_v2';
  private readonly fetchImpl: typeof fetch;
  private pendingSeedPromise: Promise<MultiTenantStoreData> | null = null;

  constructor(
    supabaseUrl: string,
    serviceRoleKey: string,
    tableName = 'saas_kv_store',
    fetchImpl: typeof fetch = fetch
  ) {
    this.baseUrl = supabaseUrl.replace(/\/+$/, '');
    this.serviceRoleKey = serviceRoleKey;
    this.tableName = tableName;
    this.fetchImpl = fetchImpl;
  }

  private headers(): Record<string, string> {
    return {
      apikey: this.serviceRoleKey,
      Authorization: `Bearer ${this.serviceRoleKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    };
  }

  async readStore(): Promise<MultiTenantStoreData> {
    const res = await this.fetchImpl(
      `${this.baseUrl}/rest/v1/${encodeURIComponent(this.tableName)}?key=eq.${encodeURIComponent(this.storeKey)}&select=value`,
      { headers: this.headers() }
    );
    if (!res.ok) {
      throw new Error(`Supabase read failed (${res.status})`);
    }
    const rows = (await res.json()) as Array<{ value?: MultiTenantStoreData }>;
    const existing = rows[0]?.value;
    if (existing && Array.isArray(existing.users) && Array.isArray(existing.invitations)) {
      return {
        ...existing,
        schemaVersion: 2,
        defaultSlug: existing.defaultSlug || DEFAULT_MIGRATED_SLUG,
        platform: { ...createDefaultPlatformProfile(), ...(existing.platform || {}) },
        invitations: existing.invitations.map((inv) => ({
          ...inv,
          event: normalizeInvitationEventForSlug(inv.slug, inv.event),
          rsvps: Array.isArray(inv.rsvps) ? inv.rsvps : [],
        })),
      };
    }

    // Seed initial empty cloud store purely in memory (zero local disk I/O) with concurrency guard
    if (!this.pendingSeedPromise) {
      this.pendingSeedPromise = (async () => {
        const initialSeed = createInitialMultiTenantStore();
        await this.writeStore(initialSeed);
        return initialSeed;
      })().finally(() => {
        this.pendingSeedPromise = null;
      });
    }
    return this.pendingSeedPromise;
  }

  async writeStore(data: MultiTenantStoreData): Promise<void> {
    const res = await this.fetchImpl(
      `${this.baseUrl}/rest/v1/${encodeURIComponent(this.tableName)}`,
      {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify({
          key: this.storeKey,
          value: data,
          updated_at: new Date().toISOString(),
        }),
      }
    );
    if (!res.ok) {
      throw new Error(`Supabase write failed (${res.status})`);
    }
  }

  async findUserById(id: string): Promise<UserAccount | null> {
    const store = await this.readStore();
    return store.users.find((u) => u.id === id) || null;
  }

  async findUserByEmail(email: string): Promise<UserAccount | null> {
    const clean = email.trim().toLowerCase();
    const store = await this.readStore();
    return store.users.find((u) => u.email.toLowerCase() === clean) || null;
  }

  async findUserByGoogleSub(sub: string): Promise<UserAccount | null> {
    const store = await this.readStore();
    return store.users.find((u) => u.googleSub && u.googleSub === sub) || null;
  }

  async upsertUser(user: UserAccount): Promise<UserAccount> {
    const store = await this.readStore();
    const idx = store.users.findIndex((u) => u.id === user.id);
    if (idx === -1) store.users.push(user);
    else store.users[idx] = user;
    await this.writeStore(store);
    return user;
  }

  async listUsers(): Promise<UserAccount[]> {
    const store = await this.readStore();
    return [...store.users];
  }

  async getPlatformProfile(): Promise<PlatformProfile> {
    const store = await this.readStore();
    return store.platform;
  }

  async updatePlatformProfile(profile: PlatformProfile): Promise<PlatformProfile> {
    const store = await this.readStore();
    store.platform = profile;
    await this.writeStore(store);
    return profile;
  }

  async listInvitations(ownerId?: string): Promise<InvitationProject[]> {
    const store = await this.readStore();
    return ownerId ? store.invitations.filter((i) => i.ownerId === ownerId) : [...store.invitations];
  }

  async findInvitationById(id: string): Promise<InvitationProject | null> {
    const store = await this.readStore();
    return store.invitations.find((i) => i.id === id) || null;
  }

  async findInvitationBySlug(slug: string): Promise<InvitationProject | null> {
    const clean = slug.trim().toLowerCase();
    const store = await this.readStore();
    return store.invitations.find((i) => i.slug.toLowerCase() === clean) || null;
  }

  async saveInvitation(project: InvitationProject): Promise<InvitationProject> {
    const store = await this.readStore();
    const normalized: InvitationProject = {
      ...project,
      event: normalizeEventConfig(project.event),
      rsvps: Array.isArray(project.rsvps) ? project.rsvps : [],
    };
    const idx = store.invitations.findIndex((i) => i.id === normalized.id);
    if (idx === -1) store.invitations.unshift(normalized);
    else store.invitations[idx] = normalized;
    await this.writeStore(store);
    return normalized;
  }

  async deleteInvitation(id: string): Promise<boolean> {
    const store = await this.readStore();
    const prev = store.invitations.length;
    store.invitations = store.invitations.filter((i) => i.id !== id);
    if (store.invitations.length === prev) return false;
    await this.writeStore(store);
    return true;
  }
}

/**
 * Cloud-ready Supabase Storage bucket adapter (bucket: `SUPABASE_STORAGE_BUCKET`, default `undangan-uploads`).
 * Activated when `BLOB_DRIVER=supabase`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` are configured.
 */
export class SupabaseBucketBlobStorage implements BlobStorageAdapter {
  readonly driverName = 'supabase-storage';
  private readonly baseUrl: string;
  private readonly serviceRoleKey: string;
  private readonly bucket: string;
  private readonly fetchImpl: typeof fetch;

  constructor(
    supabaseUrl: string,
    serviceRoleKey: string,
    bucket = 'undangan-uploads',
    fetchImpl: typeof fetch = fetch
  ) {
    this.baseUrl = supabaseUrl.replace(/\/+$/, '');
    this.serviceRoleKey = serviceRoleKey;
    this.bucket = bucket;
    this.fetchImpl = fetchImpl;
  }

  async uploadObject(
    objectPath: string,
    buf: Buffer,
    mimeType: string
  ): Promise<SavedBlobResult> {
    const res = await this.fetchImpl(
      `${this.baseUrl}/storage/v1/object/${encodeURIComponent(this.bucket)}/${objectPath}`,
      {
        method: 'POST',
        headers: {
          apikey: this.serviceRoleKey,
          Authorization: `Bearer ${this.serviceRoleKey}`,
          'Content-Type': mimeType,
          'x-upsert': 'true',
        },
        body: new Uint8Array(buf),
      }
    );
    if (!res.ok) {
      return { ok: false, error: `Gagal mengunggah berkas ke cloud storage (HTTP ${res.status}).` };
    }
    return {
      ok: true,
      url: `${this.baseUrl}/storage/v1/object/public/${encodeURIComponent(this.bucket)}/${objectPath}`,
      sizeBytes: buf.length,
      mimeType,
    };
  }

  async saveImageBuffer(
    buf: Buffer,
    hint: string,
    namespace: string,
    prefix = 'img'
  ): Promise<SavedBlobResult> {
    const check = validateImageBuffer(buf, hint);
    if (!check.ok) return check;
    const safeNs = namespace.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'shared';
    const filename = `${safeNs}/${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${check.ext}`;
    return this.uploadObject(filename, buf, check.mimeType);
  }

  async saveImageDataUrl(
    dataUrl: string,
    namespace: string,
    prefix = 'img'
  ): Promise<SavedBlobResult> {
    const decoded = decodeImageDataUrl(dataUrl);
    if (!decoded.ok) return decoded;
    return this.saveImageBuffer(decoded.buf, decoded.hint, namespace, prefix);
  }

  async saveAudioDataUrl(dataUrl: string, namespace: string): Promise<SavedBlobResult> {
    const decoded = decodeAudioDataUrl(dataUrl);
    if (!decoded.ok) return decoded;
    const safeNs = namespace.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'shared';
    const filename = `${safeNs}/audio-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${decoded.ext}`;
    return this.uploadObject(filename, decoded.buf, decoded.mimeType);
  }
}

export interface StorageBundle {
  repository: DataRepository;
  blobStorage: BlobStorageAdapter;
}

export function createStorageBundle(): StorageBundle {
  const storageDriver = (process.env.STORAGE_DRIVER || 'local').trim().toLowerCase();
  const blobDriver = (process.env.BLOB_DRIVER || 'local').trim().toLowerCase();
  const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
  const supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  const repository: DataRepository =
    storageDriver === 'supabase' && supabaseUrl && supabaseKey
      ? new SupabaseKvDataRepository(
          supabaseUrl,
          supabaseKey,
          (process.env.SUPABASE_KV_TABLE || 'saas_kv_store').trim()
        )
      : new LocalFileDataRepository(process.env.DATA_DIR || undefined);

  const blobStorage: BlobStorageAdapter =
    blobDriver === 'supabase' && supabaseUrl && supabaseKey
      ? new SupabaseBucketBlobStorage(
          supabaseUrl,
          supabaseKey,
          (process.env.SUPABASE_STORAGE_BUCKET || 'undangan-uploads').trim()
        )
      : new LocalDiskBlobStorage(
          process.env.UPLOADS_DIR ||
            (process.env.DATA_DIR ? `${process.env.DATA_DIR}/uploads` : undefined)
        );

  return { repository, blobStorage };
}
