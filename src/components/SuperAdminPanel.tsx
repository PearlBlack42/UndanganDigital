import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import type {
  CustomerPlanStatus,
  PlatformProfile,
  PublicUser,
  SuperAdminOverview,
} from '../types/saas';
import { getCategoryMeta } from '../utils/eventTemplates';
import { THEME_PRESETS } from '../utils/theme';

interface SuperAdminPanelProps {
  currentUser: PublicUser;
  authToken: string | null;
  onNavigateDashboard: () => void;
  onNavigateCustomerWorkspace: (slug?: string) => void;
  onNavigateGuestSlug: (slug: string) => void;
  onLogout: () => void;
}

export function SuperAdminPanel({
  currentUser,
  authToken,
  onNavigateDashboard,
  onNavigateCustomerWorkspace,
  onNavigateGuestSlug,
  onLogout,
}: SuperAdminPanelProps) {
  const [tab, setTab] = useState<'overview' | 'users' | 'invitations' | 'platform'>('overview');
  const [overview, setOverview] = useState<SuperAdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [savingPlatform, setSavingPlatform] = useState(false);

  const [platformDraft, setPlatformDraft] = useState<PlatformProfile | null>(null);

  const authHeaders = (): Record<string, string> => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) h.Authorization = `Bearer ${authToken}`;
    return h;
  };

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/super-admin/overview', {
        headers: authHeaders(),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memuat data Super Admin.');
        return;
      }
      const parsed = data as SuperAdminOverview;
      setOverview(parsed);
      setPlatformDraft(parsed.platform);
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  const handleChangePlan = async (userId: string, planStatus: CustomerPlanStatus) => {
    setBusyUserId(userId);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/super-admin/users/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        headers: authHeaders(),
        credentials: 'include',
        body: JSON.stringify({ planStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengubah status paket pengguna.');
        return;
      }
      setNotice(`Status paket pengguna diperbarui menjadi "${planStatus.toUpperCase()}".`);
      await loadOverview();
    } finally {
      setBusyUserId(null);
    }
  };

  const handleSavePlatform = async (e: FormEvent) => {
    e.preventDefault();
    if (!platformDraft) return;
    setSavingPlatform(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/super-admin/platform', {
        method: 'PUT',
        headers: authHeaders(),
        credentials: 'include',
        body: JSON.stringify(platformDraft),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan profil platform.');
        return;
      }
      setNotice('Profil & pengaturan platform berhasil disimpan.');
      await loadOverview();
    } finally {
      setSavingPlatform(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1D2420] overflow-x-clip">
      <header className="sticky top-0 z-30 border-b border-[#E5DEC9] bg-[#13382C] text-[#FAF7F2]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Shield className="h-4 w-4 shrink-0 text-[#DEC07C]" />
            <span className="truncate font-serif text-base font-semibold sm:text-lg">
              Super Admin Console
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateCustomerWorkspace()}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-semibold hover:bg-white/20"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Workspace Undangan</span>
            </button>
            <button
              type="button"
              onClick={onNavigateDashboard}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-semibold hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Beranda</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#DEC07C]/60 px-2.5 py-1 text-xs font-semibold text-[#DEC07C] hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        <div className="border-t border-white/15 bg-[#0E2B21]">
          <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
            {[
              { id: 'overview', label: 'Ringkasan' },
              { id: 'users', label: `Pengguna (${overview?.users.length ?? 0})` },
              { id: 'invitations', label: `Semua Undangan (${overview?.invitations.length ?? 0})` },
              { id: 'platform', label: 'Profil Platform' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`min-h-[40px] cursor-pointer whitespace-nowrap px-3.5 text-xs font-semibold transition-colors ${
                  tab === item.id
                    ? 'border-b-2 border-[#DEC07C] text-[#DEC07C]'
                    : 'text-[#FAF7F2]/75 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7E632E]">
              Login sebagai {currentUser.name} ({currentUser.email})
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
              Manajemen Platform Multi-Tenant
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              void loadOverview();
            }}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-[#D4CCB8] bg-white px-3.5 py-2 text-xs font-semibold text-[#13382C] hover:bg-[#EFE9DC]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Muat Ulang</span>
          </button>
        </div>

        {notice ? (
          <p role="status" className="border border-[#13382C]/25 bg-[#F3F8F5] px-4 py-3 text-xs font-medium text-[#13382C]">
            {notice}
          </p>
        ) : null}

        {error ? (
          <p role="alert" className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-4 py-3 text-xs font-medium text-[#9B2C2C]">
            {error}
          </p>
        ) : null}

        {loading && !overview ? (
          <div className="border border-[#E5DEC9] bg-white p-8 text-center text-sm text-[#5A665F]">
            Memuat data platform...
          </div>
        ) : overview ? (
          <>
            {tab === 'overview' ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: 'Total User', value: overview.stats.totalUsers },
                  { label: 'Customer Aktif', value: overview.stats.activeCustomers },
                  { label: 'Paket Pro', value: overview.stats.proCustomers },
                  { label: 'Suspended', value: overview.stats.suspendedCustomers },
                  { label: 'Total Undangan', value: overview.stats.totalInvitations },
                  { label: 'Total RSVP', value: overview.stats.totalRsvps },
                ].map((stat) => (
                  <div key={stat.label} className="border border-[#E5DEC9] bg-white p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A665F]">
                      {stat.label}
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-semibold text-[#13382C]">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {(tab === 'overview' || tab === 'users') ? (
              <section className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#7E632E]" />
                  <h2 className="font-serif text-xl font-semibold text-[#13382C]">
                    Daftar Pengguna &amp; Status Paket
                  </h2>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DEC9] bg-[#FAF7F2] text-[11px] uppercase tracking-wider text-[#5A665F]">
                        <th className="px-3 py-2.5">Pengguna</th>
                        <th className="px-3 py-2.5">Peran</th>
                        <th className="px-3 py-2.5">Login</th>
                        <th className="px-3 py-2.5">Undangan</th>
                        <th className="px-3 py-2.5">Status Paket</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DC]">
                      {overview.users.map((u) => (
                        <tr key={u.id}>
                          <td className="px-3 py-3">
                            <p className="font-semibold text-[#1D2420]">{u.name}</p>
                            <p className="font-mono text-[11px] text-[#5A665F]">{u.email}</p>
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-block px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                u.role === 'super_admin'
                                  ? 'bg-[#13382C] text-[#DEC07C]'
                                  : 'bg-[#F3EDE2] text-[#2F3A34]'
                              }`}
                            >
                              {u.role === 'super_admin' ? 'Super Admin' : 'Customer'}
                            </span>
                          </td>
                          <td className="px-3 py-3 uppercase text-[#5A665F]">{u.provider}</td>
                          <td className="px-3 py-3 font-mono font-semibold">{u.invitationCount}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-1.5">
                              {(['free', 'pro', 'suspended'] as CustomerPlanStatus[]).map((plan) => {
                                const active = u.planStatus === plan;
                                const disabled =
                                  busyUserId === u.id ||
                                  (u.id === currentUser.id && plan === 'suspended');
                                return (
                                  <button
                                    key={plan}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => {
                                      void handleChangePlan(u.id, plan);
                                    }}
                                    className={`min-h-[30px] cursor-pointer border px-2.5 text-[11px] font-semibold uppercase disabled:opacity-45 ${
                                      active
                                        ? plan === 'suspended'
                                          ? 'border-[#9B2C2C] bg-[#9B2C2C] text-white'
                                          : plan === 'pro'
                                            ? 'border-[#7E632E] bg-[#7E632E] text-white'
                                            : 'border-[#13382C] bg-[#13382C] text-white'
                                        : 'border-[#D4CCB8] bg-[#FAF7F2] text-[#5A665F] hover:bg-[#EFE9DC]'
                                    }`}
                                  >
                                    {plan}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}

            {(tab === 'overview' || tab === 'invitations') ? (
              <section className="border border-[#E5DEC9] bg-white p-5 sm:p-6">
                <h2 className="font-serif text-xl font-semibold text-[#13382C]">
                  Seluruh Undangan di Platform ({overview.invitations.length})
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DEC9] bg-[#FAF7F2] text-[11px] uppercase tracking-wider text-[#5A665F]">
                        <th className="px-3 py-2.5">Judul &amp; Slug</th>
                        <th className="px-3 py-2.5">Pemilik</th>
                        <th className="px-3 py-2.5">Kategori / Tema</th>
                        <th className="px-3 py-2.5">RSVP</th>
                        <th className="px-3 py-2.5">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DC]">
                      {overview.invitations.map((inv) => (
                        <tr key={inv.id}>
                          <td className="px-3 py-3">
                            <p className="font-semibold text-[#1D2420]">{inv.eventTitle}</p>
                            <p className="font-mono text-[11px] text-[#7E632E]">/u/{inv.slug}</p>
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-medium text-[#1D2420]">{inv.ownerName || inv.ownerId}</p>
                            {inv.ownerEmail ? (
                              <p className="font-mono text-[11px] text-[#5A665F]">{inv.ownerEmail}</p>
                            ) : null}
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-medium">{getCategoryMeta(inv.eventCategory).shortLabel}</p>
                            <p className="text-[11px] text-[#5A665F]">
                              {THEME_PRESETS[inv.presetId]?.name || inv.presetId}
                            </p>
                          </td>
                          <td className="px-3 py-3 font-mono">
                            {inv.rsvpCount} ({inv.attendingSeats} kursi)
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onNavigateCustomerWorkspace(inv.slug)}
                                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 border border-[#13382C] bg-white px-2.5 text-[11px] font-semibold text-[#13382C] hover:bg-[#F3F8F5]"
                              >
                                <Eye className="h-3 w-3" />
                                <span>Kelola</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onNavigateGuestSlug(inv.slug)}
                                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 bg-[#13382C] px-2.5 text-[11px] font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D]"
                              >
                                <span>Buka /u/{inv.slug}</span>
                                <ExternalLink className="h-3 w-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}

            {tab === 'platform' && platformDraft ? (
              <form onSubmit={handleSavePlatform} className="space-y-5 border border-[#E5DEC9] bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-[#7E632E]" />
                  <h2 className="font-serif text-xl font-semibold text-[#13382C]">
                    Pengaturan Profil Platform SaaS
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                      Nama Platform
                    </label>
                    <input
                      type="text"
                      value={platformDraft.platformName}
                      onChange={(e) =>
                        setPlatformDraft({ ...platformDraft, platformName: e.target.value })
                      }
                      className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                      Email Dukungan (Support)
                    </label>
                    <input
                      type="email"
                      value={platformDraft.supportEmail}
                      onChange={(e) =>
                        setPlatformDraft({ ...platformDraft, supportEmail: e.target.value })
                      }
                      className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                      Tagline Platform
                    </label>
                    <input
                      type="text"
                      value={platformDraft.platformTagline}
                      onChange={(e) =>
                        setPlatformDraft({ ...platformDraft, platformTagline: e.target.value })
                      }
                      className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                      WhatsApp CS (Opsional)
                    </label>
                    <input
                      type="text"
                      value={platformDraft.supportWhatsApp}
                      onChange={(e) =>
                        setPlatformDraft({ ...platformDraft, supportWhatsApp: e.target.value })
                      }
                      placeholder="6281234567890"
                      className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                      Paket Default Pendaftar Baru
                    </label>
                    <select
                      value={platformDraft.defaultPlan}
                      onChange={(e) =>
                        setPlatformDraft({
                          ...platformDraft,
                          defaultPlan: e.target.value === 'pro' ? 'pro' : 'free',
                        })
                      }
                      className="mt-1 min-h-[42px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                    >
                      <option value="free">Free (maks. 5 undangan)</option>
                      <option value="pro">Pro (maks. 50 undangan)</option>
                    </select>
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#1D2420]">
                  <input
                    type="checkbox"
                    checked={platformDraft.allowPublicSignup}
                    onChange={(e) =>
                      setPlatformDraft({ ...platformDraft, allowPublicSignup: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#13382C]"
                  />
                  <span>Izinkan pendaftaran customer baru secara mandiri</span>
                </label>

                <div>
                  <button
                    type="submit"
                    disabled={savingPlatform}
                    className="min-h-[44px] cursor-pointer bg-[#13382C] px-6 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60"
                  >
                    {savingPlatform ? 'Menyimpan...' : 'Simpan Profil Platform'}
                  </button>
                </div>
              </form>
            ) : null}
          </>
        ) : null}
      </main>
    </div>
  );
}
