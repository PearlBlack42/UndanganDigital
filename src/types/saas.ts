import type { EventCategory, EventConfig, RsvpEntry, ThemePresetId } from './event';

export type UserRole = 'super_admin' | 'customer';

export type CustomerPlanStatus = 'free' | 'pro' | 'suspended';

export type AuthProvider = 'local' | 'google';

export type InvitationStatus = 'draft' | 'published';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  planStatus: CustomerPlanStatus;
  provider: AuthProvider;
  googleSub?: string | null;
  passwordSalt?: string | null;
  passwordHash?: string | null;
  createdAt: string;
  lastLoginAt: string;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  planStatus: CustomerPlanStatus;
  provider: AuthProvider;
  createdAt: string;
  lastLoginAt: string;
}

export interface InvitationProject {
  id: string;
  slug: string;
  ownerId: string;
  status: InvitationStatus;
  createdAt: string;
  updatedAt: string;
  event: EventConfig;
  rsvps: RsvpEntry[];
}

export interface InvitationSummary {
  id: string;
  slug: string;
  ownerId: string;
  ownerName?: string;
  ownerEmail?: string;
  status: InvitationStatus;
  eventTitle: string;
  companyName: string;
  eventCategory: EventCategory;
  presetId: ThemePresetId;
  startIso: string;
  rsvpCount: number;
  attendingSeats: number;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformProfile {
  platformName: string;
  platformTagline: string;
  supportEmail: string;
  supportWhatsApp: string;
  allowPublicSignup: boolean;
  defaultPlan: Exclude<CustomerPlanStatus, 'suspended'>;
  updatedAt: string;
}

export interface MultiTenantStoreData {
  schemaVersion: 2;
  defaultSlug: string;
  platform: PlatformProfile;
  users: UserAccount[];
  invitations: InvitationProject[];
}

export interface PublicAuthConfig {
  googleEnabled: boolean;
  googleClientId: string;
  allowPublicSignup: boolean;
  aiEnabled: boolean;
  aiModel: string;
  platform: PlatformProfile;
}

export interface SuperAdminOverview {
  platform: PlatformProfile;
  stats: {
    totalUsers: number;
    activeCustomers: number;
    proCustomers: number;
    suspendedCustomers: number;
    totalInvitations: number;
    totalRsvps: number;
  };
  users: Array<PublicUser & { invitationCount: number }>;
  invitations: InvitationSummary[];
}
