import { useMemo, useState, type FormEvent } from 'react';
import { Check, Search, Send } from 'lucide-react';
import type { EventCategory, RsvpEntry, RsvpStatus } from '../types/event';
import { getCategoryMeta } from '../utils/eventTemplates';
import type { RecipientInfo } from '../utils/invitation';
import type { ResolvedThemeTokens } from '../utils/theme';
import { DesktopSideOrnaments } from './FestiveOrnaments';
import { MotionReveal } from './MotionReveal';

interface RsvpSectionProps {
  rsvps: RsvpEntry[];
  recipient: RecipientInfo;
  eventCategory?: EventCategory;
  invitationSlug?: string | null;
  theme: ResolvedThemeTokens;
  showForm: boolean;
  showWishes: boolean;
  showOrnaments: boolean;
  onRsvpCreated: (entry: RsvpEntry) => void;
}

export function RsvpSection({
  rsvps,
  recipient,
  eventCategory,
  invitationSlug = null,
  theme,
  showForm,
  showWishes,
  showOrnaments,
  onRsvpCreated,
}: RsvpSectionProps) {
  const meta = getCategoryMeta(eventCategory);
  const groupOptions = meta.groupDefaultOptions;
  const initialDept = recipient.department || '';
  const isPresetDept = groupOptions.includes(initialDept);

  const [name, setName] = useState(recipient.isPersonalized ? recipient.name : '');
  const [selectedDept, setSelectedDept] = useState(
    initialDept ? (isPresetDept ? initialDept : '__manual__') : ''
  );
  const [manualDept, setManualDept] = useState(!isPresetDept && initialDept ? initialDept : '');
  const [status, setStatus] = useState<RsvpStatus>('hadir');
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedEntry, setSubmittedEntry] = useState<RsvpEntry | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState<'all' | RsvpStatus>('all');

  const resolvedDepartment = selectedDept === '__manual__' ? manualDept.trim() : selectedDept.trim();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('Mohon isi Nama Lengkap Anda (minimal 2 karakter).');
      return;
    }
    if (resolvedDepartment.length < 2) {
      setErrorMsg('Mohon pilih atau tuliskan Divisi/Departemen Anda.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = invitationSlug
        ? `/api/u/${encodeURIComponent(invitationSlug)}/rsvps`
        : '/api/rsvps';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          department: resolvedDepartment,
          status,
          guestCount: status === 'hadir' ? guestCount : 0,
          message: message.trim(),
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setErrorMsg(payload.error || 'Gagal menyimpan konfirmasi kehadiran.');
        return;
      }
      onRsvpCreated(payload as RsvpEntry);
      setSubmittedEntry(payload as RsvpEntry);
      setMessage('');
    } catch {
      setErrorMsg('Terjadi gangguan jaringan saat mengirim RSVP. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const availableDepts = useMemo(() => {
    const set = new Set<string>(groupOptions);
    for (const r of rsvps) {
      if (r.department.trim()) set.add(r.department.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [groupOptions, rsvps]);

  const filteredRsvps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rsvps.filter((item) => {
      if (filterDept !== 'ALL' && item.department !== filterDept) return false;
      if (filterStatus !== 'all' && item.status !== filterStatus) return false;
      if (q) {
        const hay = `${item.name} ${item.department} ${item.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rsvps, searchQuery, filterDept, filterStatus]);

  const totalAttendingPeople = useMemo(
    () =>
      rsvps
        .filter((r) => r.status === 'hadir')
        .reduce((sum, r) => sum + Math.max(1, r.guestCount || 1), 0),
    [rsvps]
  );

  const attendingEmployeesCount = useMemo(
    () => rsvps.filter((r) => r.status === 'hadir').length,
    [rsvps]
  );

  const fieldStyle = {
    borderColor: 'var(--t-border)',
    backgroundColor: 'var(--t-bg)',
    color: 'var(--t-text)',
  };

  if (!showForm && !showWishes) {
    return null;
  }

  return (
    <section
      id="rsvp"
      className="relative scroll-mt-20 overflow-hidden border-b"
      style={{
        backgroundColor: 'var(--t-bg)',
        borderColor: 'var(--t-border)',
      }}
    >
      {showOrnaments ? (
        <DesktopSideOrnaments
          ornamentStyle={theme.config.ornamentStyle}
          intensity={theme.config.ornamentIntensity}
          isDarkBackground={theme.isDarkBackground}
          placement="rsvp"
        />
      ) : null}
      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 md:px-12 lg:py-20">
        <div
          className="flex flex-col justify-between gap-3 border-b pb-6 sm:pb-8 md:flex-row md:items-end"
          style={{ borderColor: 'var(--t-border)' }}
        >
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t-accent)' }}>
              {showForm && showWishes
                ? 'Konfirmasi Kehadiran & Ucapan'
                : showForm
                  ? 'Konfirmasi Kehadiran'
                  : 'Ucapan & Harapan Rekan Kerja'}
            </p>
            <h2
              className="mt-2 font-serif text-2xl font-semibold sm:text-3xl md:text-4xl"
              style={{ color: 'var(--t-heading)' }}
            >
              {showForm && showWishes
                ? meta.rsvpTitle
                : showForm
                  ? 'Formulir RSVP Tamu'
                  : meta.rsvpWishesLabel}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm tabular-nums" style={{ color: 'var(--t-muted)' }}>
            <span>
              <strong className="font-semibold" style={{ color: 'var(--t-heading)' }}>
                {attendingEmployeesCount}
              </strong>{' '}
              tamu konfirmasi hadir
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-semibold" style={{ color: 'var(--t-heading)' }}>
                {totalAttendingPeople}
              </strong>{' '}
              total kursi terkonfirmasi
            </span>
          </div>
        </div>

        <div
          className={
            showForm && showWishes
              ? 'mt-8 grid grid-cols-1 gap-8 sm:mt-10 lg:grid-cols-12 lg:gap-12'
              : 'mt-8 grid grid-cols-1 gap-8 sm:mt-10'
          }
        >
          {/* Left: RSVP Form */}
          {showForm ? (
            <MotionReveal
              animationMode={theme.animationMode}
              variant="fadeUp"
              className={showWishes ? 'lg:col-span-5' : 'mx-auto w-full max-w-2xl'}
            >
            <div className="theme-surface-card border p-5 sm:p-8">
              <h3 className="font-serif text-2xl font-semibold" style={{ color: 'var(--t-heading)' }}>
                Isi Konfirmasi Kehadiran
              </h3>
              <p className="mt-1 text-sm" style={{ color: 'var(--t-muted)' }}>
                Bantu panitia menyiapkan konsumsi &amp; tempat duduk dengan akurat.
              </p>

              {submittedEntry ? (
                <div
                  className="mt-5 border p-4 sm:p-5"
                  style={{
                    borderColor: 'var(--t-accent)',
                    backgroundColor: 'var(--t-surface-alt)',
                  }}
                  data-testid="rsvp-success-banner"
                >
                  <div className="flex items-start gap-3">
                    <Check className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--t-heading)' }} />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'var(--t-heading)' }}>
                        Terima kasih, {submittedEntry.name}!
                      </p>
                      <p className="mt-1 text-sm" style={{ color: 'var(--t-text)' }}>
                        Konfirmasi Anda (
                        {submittedEntry.status === 'hadir' ? 'Hadir' : 'Berhalangan Hadir'}
                        {submittedEntry.status === 'hadir'
                          ? `, ${submittedEntry.guestCount} orang`
                          : ''}
                        ) dari divisi {submittedEntry.department} sudah tercatat.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmittedEntry(null)}
                        className="mt-3 text-xs font-semibold underline underline-offset-4 cursor-pointer"
                        style={{ color: 'var(--t-heading)' }}
                      >
                        Kirim konfirmasi lain
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4 sm:space-y-5">
                <div>
                  <label
                    htmlFor="rsvp-name"
                    className="block text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--t-text)' }}
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Sinta Pratiwi"
                    style={fieldStyle}
                    className="mt-1.5 min-h-[44px] w-full border px-3.5 py-2.5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rsvp-dept"
                    className="block text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--t-text)' }}
                  >
                    {meta.groupFieldLabel}
                  </label>
                  <select
                    id="rsvp-dept"
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    style={fieldStyle}
                    className="mt-1.5 min-h-[44px] w-full border px-3.5 py-2.5 text-sm focus:outline-none"
                  >
                    <option value="">-- Pilih {meta.groupFieldLabel} --</option>
                    {groupOptions.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                    <option value="__manual__">Lainnya (tulis manual)</option>
                  </select>

                  {selectedDept === '__manual__' ? (
                    <div className="mt-2.5">
                      <label htmlFor="rsvp-manual-dept" className="sr-only">
                        Nama Divisi Manual
                      </label>
                      <input
                        id="rsvp-manual-dept"
                        type="text"
                        maxLength={60}
                        value={manualDept}
                        onChange={(e) => setManualDept(e.target.value)}
                        placeholder="Tuliskan nama divisi / tim Anda"
                        style={fieldStyle}
                        className="min-h-[44px] w-full border px-3.5 py-2.5 text-sm focus:outline-none"
                      />
                    </div>
                  ) : null}
                </div>

                <div>
                  <span
                    className="block text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--t-text)' }}
                  >
                    Status Kehadiran
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setStatus('hadir');
                        if (guestCount < 1) setGuestCount(1);
                      }}
                      aria-pressed={status === 'hadir'}
                      className="min-h-[44px] border px-3 py-2 text-sm font-medium transition-opacity cursor-pointer"
                      style={
                        status === 'hadir'
                          ? {
                              backgroundColor: 'var(--t-primary)',
                              color: 'var(--t-on-primary)',
                              borderColor: 'var(--t-primary)',
                            }
                          : fieldStyle
                      }
                    >
                      Hadir
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus('tidak_hadir')}
                      aria-pressed={status === 'tidak_hadir'}
                      className="min-h-[44px] border px-3 py-2 text-sm font-medium transition-opacity cursor-pointer"
                      style={
                        status === 'tidak_hadir'
                          ? {
                              backgroundColor: 'var(--t-danger)',
                              color: '#FFFFFF',
                              borderColor: 'var(--t-danger)',
                            }
                          : fieldStyle
                      }
                    >
                      Berhalangan Hadir
                    </button>
                  </div>
                </div>

                {status === 'hadir' ? (
                  <div>
                    <label
                      htmlFor="rsvp-guests"
                      className="block text-xs font-semibold tracking-wider uppercase"
                      style={{ color: 'var(--t-text)' }}
                    >
                      Jumlah Orang (Termasuk Anda)
                    </label>
                    <select
                      id="rsvp-guests"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      style={fieldStyle}
                      className="mt-1.5 min-h-[44px] w-full border px-3.5 py-2.5 text-sm focus:outline-none"
                    >
                      <option value={1}>1 Orang (Sendiri)</option>
                      <option value={2}>2 Orang (Dengan Pasangan/Pendamping)</option>
                      <option value={3}>3 Orang</option>
                      <option value={4}>4 Orang</option>
                    </select>
                  </div>
                ) : null}

                <div>
                  <label
                    htmlFor="rsvp-message"
                    className="block text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--t-text)' }}
                  >
                    Pesan &amp; Doa / Harapan (Opsional)
                  </label>
                  <textarea
                    id="rsvp-message"
                    rows={3}
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tulis ucapan, doa restu, atau harapan hangat..."
                    style={fieldStyle}
                    className="mt-1.5 w-full border px-3.5 py-2.5 text-sm focus:outline-none"
                  />
                </div>

                {errorMsg ? (
                  <p
                    role="alert"
                    className="border px-3.5 py-2.5 text-xs font-medium"
                    style={{
                      borderColor: 'var(--t-danger)',
                      color: 'var(--t-danger)',
                      backgroundColor: 'var(--t-surface-alt)',
                    }}
                  >
                    {errorMsg}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="motion-btn inline-flex min-h-[46px] w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--t-primary)',
                    color: 'var(--t-on-primary)',
                  }}
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Menyimpan...' : 'Kirim Konfirmasi RSVP'}</span>
                </button>
              </form>
            </div>
          </MotionReveal>
          ) : null}

          {/* Right: Colleague Wishes & Attendance Feed */}
          {showWishes ? (
            <div className={showForm ? 'lg:col-span-7' : 'mx-auto w-full max-w-4xl'}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="font-serif text-2xl font-semibold" style={{ color: 'var(--t-heading)' }}>
                {meta.rsvpWishesLabel} ({filteredRsvps.length})
              </h3>

              {/* Interactive filter segmented buttons */}
              <div
                className="flex w-full items-center gap-1 border p-1 sm:w-auto"
                style={{
                  borderColor: 'var(--t-border)',
                  backgroundColor: 'var(--t-surface-alt)',
                }}
              >
                {[
                  { key: 'all', label: 'Semua' },
                  { key: 'hadir', label: 'Hadir' },
                  { key: 'tidak_hadir', label: 'Berhalangan' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilterStatus(tab.key as 'all' | RsvpStatus)}
                    className="min-h-[36px] flex-1 px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:flex-initial cursor-pointer"
                    style={
                      filterStatus === tab.key
                        ? {
                            backgroundColor: 'var(--t-primary)',
                            color: 'var(--t-on-primary)',
                          }
                        : {
                            color: 'var(--t-muted)',
                          }
                    }
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Division Filter */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-7">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                  style={{ color: 'var(--t-muted)' }}
                />
                <label htmlFor="wishes-search" className="sr-only">
                  Cari nama atau ucapan rekan kerja
                </label>
                <input
                  id="wishes-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama rekan atau kata ucapan..."
                  style={{
                    borderColor: 'var(--t-border)',
                    backgroundColor: 'var(--t-surface)',
                    color: 'var(--t-text)',
                  }}
                  className="min-h-[44px] w-full border pr-3.5 pl-10 text-sm focus:outline-none"
                />
              </div>
              <div className="sm:col-span-5">
                <label htmlFor="wishes-dept-filter" className="sr-only">
                  Filter berdasarkan divisi
                </label>
                <select
                  id="wishes-dept-filter"
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  style={{
                    borderColor: 'var(--t-border)',
                    backgroundColor: 'var(--t-surface)',
                    color: 'var(--t-text)',
                  }}
                  className="min-h-[44px] w-full border px-3.5 text-sm focus:outline-none"
                >
                  <option value="ALL">Semua Divisi</option>
                  {availableDepts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Wishes List */}
            <div className="theme-surface-card mt-5 divide-y border sm:mt-6">
              {filteredRsvps.length === 0 ? (
                <div className="p-8 text-center text-sm" style={{ color: 'var(--t-muted)' }}>
                  Belum ada data konfirmasi atau ucapan yang sesuai dengan filter pencarian.
                </div>
              ) : (
                filteredRsvps.map((item) => (
                  <article
                    key={item.id}
                    className="p-4 sm:px-6 sm:py-5"
                    style={{ borderColor: 'var(--t-border)' }}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-base font-semibold" style={{ color: 'var(--t-text)' }}>
                        {item.name}
                      </h4>
                      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--t-muted)' }}>
                        <span>{item.department}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className="font-semibold"
                          style={{
                            color: item.status === 'hadir' ? 'var(--t-heading)' : 'var(--t-danger)',
                          }}
                        >
                          {item.status === 'hadir'
                            ? `Hadir (${item.guestCount} orang)`
                            : 'Berhalangan Hadir'}
                        </span>
                      </div>
                    </div>

                    {item.message ? (
                      <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--t-text)' }}>
                        “{item.message}”
                      </p>
                    ) : (
                      <p className="mt-1.5 text-xs italic" style={{ color: 'var(--t-muted)' }}>
                        Mengonfirmasi kehadiran tanpa pesan tambahan.
                      </p>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
