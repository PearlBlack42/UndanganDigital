import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react';
import type { EventCategory, ThemePresetId } from '../types/event';
import type { InvitationProject, InvitationSummary, PublicUser } from '../types/saas';
import { getCategoryMeta } from '../utils/eventTemplates';
import { THEME_PRESETS } from '../utils/theme';
import { AdminPanel, type AdminTab } from './AdminPanel';
import { CreateInvitationModal } from './CreateInvitationModal';

interface CustomerWorkspaceProps {
  currentUser: PublicUser;
  authToken: string | null;
  aiEnabled?: boolean;
  initialSlug?: string | null;
  initialTab?: AdminTab | null;
  initialCategory?: EventCategory | null;
  onLogout: () => void;
  onNavigateDashboard: () => void;
  onNavigateSuperAdmin: () => void;
  onNavigatePreview: (options?: {
    slug?: string;
    device?: 'desktop' | 'mobile';
    themePreset?: ThemePresetId;
  }) => void;
  onNavigateGuestSlug: (slug: string) => void;
}

export function CustomerWorkspace({
  currentUser,
  authToken,
  aiEnabled = false,
  initialSlug = null,
  initialTab = null,
  initialCategory = null,
  onLogout,
  onNavigateDashboard,
  onNavigateSuperAdmin,
  onNavigatePreview,
  onNavigateGuestSlug,
}: CustomerWorkspaceProps) {
  const [summaries, setSummaries] = useState<InvitationSummary[]>([]);
  const [maxAllowed, setMaxAllowed] = useState(5);
  const [activeProject, setActiveProject] = useState<InvitationProject | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingProject, setLoadingProject] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const authHeaders = useCallback((): Record<string, string> => {
    const h: Record<string, string> = {};
    if (authToken) h.Authorization = `Bearer ${authToken}`;
    return h;
  }, [authToken]);

  const loadProjectById = useCallback(
    async (id: string) => {
      setLoadingProject(true);
      setError(null);
      try {
        const res = await fetch(`/api/invitations/${encodeURIComponent(id)}`, {
          headers: authHeaders(),
          credentials: 'include',
        });
        if (res.status === 401) {
          onLogout();
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Gagal memuat proyek undangan.');
          return;
        }
        setActiveProject(data.invitation as InvitationProject);
      } catch {
        setError('Gagal terhubung ke server.');
      } finally {
        setLoadingProject(false);
      }
    },
    [authHeaders, onLogout]
  );

  const loadList = useCallback(
    async (preferredSlug?: string | null) => {
      setLoadingList(true);
      setError(null);
      try {
        const query =
          currentUser.role === 'super_admin' && preferredSlug ? '?scope=all' : '';
        const res = await fetch(`/api/invitations${query}`, {
          headers: authHeaders(),
          credentials: 'include',
        });
        if (res.status === 401) {
          onLogout();
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Gagal memuat daftar undangan.');
          return;
        }
        const list = (data.invitations || []) as InvitationSummary[];
        setSummaries(list);
        setMaxAllowed(Number(data.maxAllowed) || 5);

        if (list.length === 0) {
          setActiveProject(null);
          return;
        }

        const targetSlug = preferredSlug || initialSlug;
        const matched = targetSlug
          ? list.find((item) => item.slug.toLowerCase() === targetSlug.toLowerCase())
          : null;
        const chosen = matched || list[0];
        if (chosen) {
          await loadProjectById(chosen.id);
        }
      } catch {
        setError('Gagal memuat daftar undangan dari server.');
      } finally {
        setLoadingList(false);
      }
    },
    [authHeaders, currentUser.role, initialSlug, loadProjectById, onLogout]
  );

  useEffect(() => {
    void loadList(initialSlug);
  }, [loadList, initialSlug]);

  const handleCopySlugUrl = async (slug: string) => {
    const url = `${window.location.origin}/u/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      window.setTimeout(() => setCopiedSlug((prev) => (prev === slug ? null : prev)), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDeleteProject = async (summary: InvitationSummary) => {
    if (!window.confirm(`Hapus undangan "${summary.eventTitle}" (/u/${summary.slug}) beserta data RSVP-nya?`)) {
      return;
    }
    setDeletingId(summary.id);
    setError(null);
    try {
      const res = await fetch(`/api/invitations/${encodeURIComponent(summary.id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menghapus undangan.');
        return;
      }
      const nextList = summaries.filter((s) => s.id !== summary.id);
      setSummaries(nextList);
      if (activeProject?.id === summary.id) {
        if (nextList[0]) {
          await loadProjectById(nextList[0].id);
        } else {
          setActiveProject(null);
        }
      }
    } finally {
      setDeletingId(null);
    }
  };

  const isSuspended =
    currentUser.role !== 'super_admin' && currentUser.planStatus === 'suspended';

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1D2420] overflow-x-clip">
      {/* Multi-Tenant Workspace Header */}
      <div className="border-b border-[#2E4639] bg-[#13382C] text-[#FAF7F2]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold">{currentUser.name}</span>
            <span className="hidden text-[#FAF7F2]/65 sm:inline">({currentUser.email})</span>
            <span className="bg-[#DEC07C] px-2 py-0.5 text-[10px] font-bold uppercase text-[#131F1A]">
              {currentUser.role === 'super_admin' ? 'Super Admin' : `Paket ${currentUser.planStatus}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {currentUser.role === 'super_admin' ? (
              <button
                type="button"
                onClick={onNavigateSuperAdmin}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-[#DEC07C] bg-[#DEC07C]/15 px-2.5 py-1 text-xs font-semibold text-[#DEC07C] hover:bg-[#DEC07C]/25"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Super Admin (/super-admin)</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={onNavigateDashboard}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-medium hover:bg-white/20"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-white/25 px-2.5 py-1 text-xs font-medium hover:bg-white/15"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Suspended Warning */}
      {isSuspended ? (
        <div className="border-b border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-3 text-center text-xs font-medium text-[#9B2C2C]">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Akun Anda berstatus <strong>SUSPENDED</strong>. Pembuatan dan pengeditan undangan dibatasi sementara oleh Super Admin.
            </span>
          </span>
        </div>
      ) : null}

      {/* Customer's Invitations Strip */}
      <section className="border-b border-[#E5DEC9] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7E632E]">
                Proyek Undangan Saya ({summaries.length} / {maxAllowed >= 999 ? '∞' : maxAllowed})
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#13382C]">
                Pilih atau Buat Undangan Baru
              </h2>
            </div>

            <button
              type="button"
              disabled={isSuspended}
              onClick={() => setShowCreateModal(true)}
              data-testid="open-create-invitation-btn"
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 bg-[#13382C] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>Buat Undangan Baru</span>
            </button>
          </div>

          {error ? (
            <p role="alert" className="mt-3 border border-[#9B2C2C]/35 bg-[#FDF2F2] px-3.5 py-2.5 text-xs text-[#9B2C2C]">
              {error}
            </p>
          ) : null}

          {loadingList ? (
            <p className="mt-4 text-xs text-[#5A665F]">Memuat daftar proyek undangan Anda...</p>
          ) : summaries.length === 0 ? (
            <div className="mt-4 border border-dashed border-[#D4CCB8] bg-[#FAF7F2] p-6 text-center">
              <FolderOpen className="mx-auto h-7 w-7 text-[#7E632E]" />
              <p className="mt-2 font-serif text-lg font-semibold text-[#13382C]">
                Belum Ada Proyek Undangan
              </p>
              <p className="mt-1 text-xs text-[#5A665F]">
                Klik <strong>Buat Undangan Baru</strong> untuk memilih slug unik <code>/u/nama-acara</code>, jenis acara, dan tema budaya dengan teks otomatis.
              </p>
              <button
                type="button"
                disabled={isSuspended}
                onClick={() => setShowCreateModal(true)}
                className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-2 bg-[#13382C] px-5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>Buat Undangan Pertama</span>
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {summaries.map((item) => {
                const isSelected = activeProject?.id === item.id;
                return (
                  <div
                    key={item.id}
                    data-testid={`project-card-${item.slug}`}
                    className={`flex flex-col justify-between border p-4 transition-colors ${
                      isSelected
                        ? 'border-[#13382C] bg-[#F3F8F5]'
                        : 'border-[#E5DEC9] bg-[#FAF7F2]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#7E632E]">
                          /u/{item.slug}
                        </span>
                        <span className="text-[10px] font-semibold uppercase text-[#5A665F]">
                          {getCategoryMeta(item.eventCategory).shortLabel}
                        </span>
                      </div>
                      <h3 className="mt-1 font-serif text-lg font-semibold text-[#13382C]">
                        {item.eventTitle}
                      </h3>
                      <p className="mt-1 text-[11px] text-[#5A665F]">
                        Tema: {THEME_PRESETS[item.presetId]?.name || item.presetId} · {item.rsvpCount} RSVP
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E5DEC9] pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          void loadProjectById(item.id);
                        }}
                        className={`min-h-[34px] flex-1 cursor-pointer px-2.5 text-xs font-semibold ${
                          isSelected
                            ? 'bg-[#13382C] text-[#FAF7F2]'
                            : 'border border-[#13382C] bg-white text-[#13382C] hover:bg-[#F3F8F5]'
                        }`}
                      >
                        {isSelected ? 'Sedang Diedit' : 'Kelola'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void handleCopySlugUrl(item.slug);
                        }}
                        title="Salin Link Tamu"
                        className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 border border-[#D4CCB8] bg-white px-2 text-xs text-[#2F3A34] hover:bg-[#EFE9DC]"
                      >
                        {copiedSlug === item.slug ? (
                          <Check className="h-3.5 w-3.5 text-[#13382C]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateGuestSlug(item.slug)}
                        title={`Buka /u/${item.slug}`}
                        className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 border border-[#D4CCB8] bg-white px-2 text-xs text-[#13382C] hover:bg-[#EFE9DC]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => {
                          void handleDeleteProject(item);
                        }}
                        title="Hapus Undangan"
                        className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 border border-[#9B2C2C]/35 bg-white px-2 text-xs text-[#9B2C2C] hover:bg-[#FDF2F2] disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Active Invitation Editor (Existing Full-Featured AdminPanel scoped to activeProject) */}
      {loadingProject ? (
        <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-[#5A665F]">
          Memuat editor undangan...
        </div>
      ) : activeProject ? (
        <AdminPanel
          key={activeProject.id}
          invitationId={activeProject.id}
          invitationSlug={activeProject.slug}
          event={activeProject.event}
          rsvps={activeProject.rsvps}
          adminToken={authToken || 'cookie-session'}
          aiEnabled={aiEnabled}
          initialTab={initialTab}
          initialCategory={initialCategory}
          onTokenChange={(tok) => {
            if (!tok) onLogout();
          }}
          onEventUpdated={(updatedEvent) => {
            setActiveProject((prev) =>
              prev ? { ...prev, event: updatedEvent, updatedAt: new Date().toISOString() } : prev
            );
            setSummaries((prev) =>
              prev.map((s) =>
                s.id === activeProject.id
                  ? {
                      ...s,
                      eventTitle: updatedEvent.eventTitle,
                      eventCategory: updatedEvent.eventCategory || s.eventCategory,
                      presetId: updatedEvent.theme.presetId,
                    }
                  : s
              )
            );
          }}
          onRsvpsChange={(updatedRsvps) => {
            setActiveProject((prev) => (prev ? { ...prev, rsvps: updatedRsvps } : prev));
            setSummaries((prev) =>
              prev.map((s) =>
                s.id === activeProject.id ? { ...s, rsvpCount: updatedRsvps.length } : s
              )
            );
          }}
          onNavigateDashboard={onNavigateDashboard}
          onNavigatePreview={(device, themePreset) =>
            onNavigatePreview({ slug: activeProject.slug, device, themePreset })
          }
        />
      ) : null}

      {showCreateModal ? (
        <CreateInvitationModal
          authToken={authToken}
          aiEnabled={aiEnabled}
          defaultOrganizerName={currentUser.name}
          onClose={() => setShowCreateModal(false)}
          onCreated={(created) => {
            setShowCreateModal(false);
            setActiveProject(created);
            setSummaries((prev) => [
              {
                id: created.id,
                slug: created.slug,
                ownerId: created.ownerId,
                status: created.status,
                eventTitle: created.event.eventTitle,
                companyName: created.event.companyName,
                eventCategory: created.event.eventCategory || 'wedding',
                presetId: created.event.theme.presetId,
                startIso: created.event.startIso,
                rsvpCount: 0,
                attendingSeats: 0,
                createdAt: created.createdAt,
                updatedAt: created.updatedAt,
              },
              ...prev,
            ]);
          }}
        />
      ) : null}
    </div>
  );
}
