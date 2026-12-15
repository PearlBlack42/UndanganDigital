import type {
  InvitationProject,
  MultiTenantStoreData,
  PlatformProfile,
  UserAccount,
} from '../../types/saas';

export interface DataRepository {
  readonly driverName: string;
  readStore(): Promise<MultiTenantStoreData>;
  writeStore(data: MultiTenantStoreData): Promise<void>;
  findUserById(id: string): Promise<UserAccount | null>;
  findUserByEmail(email: string): Promise<UserAccount | null>;
  findUserByGoogleSub(sub: string): Promise<UserAccount | null>;
  upsertUser(user: UserAccount): Promise<UserAccount>;
  listUsers(): Promise<UserAccount[]>;
  getPlatformProfile(): Promise<PlatformProfile>;
  updatePlatformProfile(profile: PlatformProfile): Promise<PlatformProfile>;
  listInvitations(ownerId?: string): Promise<InvitationProject[]>;
  findInvitationById(id: string): Promise<InvitationProject | null>;
  findInvitationBySlug(slug: string): Promise<InvitationProject | null>;
  saveInvitation(project: InvitationProject): Promise<InvitationProject>;
  deleteInvitation(id: string): Promise<boolean>;
}

export type SavedBlobResult =
  | {
      ok: true;
      url: string;
      sizeBytes: number;
      mimeType: string;
    }
  | {
      ok: false;
      error: string;
    };

export interface BlobStorageAdapter {
  readonly driverName: string;
  saveImageBuffer(buf: Buffer, hint: string, namespace: string, prefix?: string): Promise<SavedBlobResult>;
  saveImageDataUrl(dataUrl: string, namespace: string, prefix?: string): Promise<SavedBlobResult>;
  saveAudioDataUrl(dataUrl: string, namespace: string): Promise<SavedBlobResult>;
}
