import { Plus, Sparkles, Trash2 } from 'lucide-react';
import type {
  CelebrantProfile,
  DigitalGiftAccount,
  DigitalGiftConfig,
  EventCategory,
  EventConfig,
  LoveStoryItem,
  WeddingProfile,
} from '../types/event';
import {
  DEFAULT_CELEBRANT_PROFILE,
  DEFAULT_DIGITAL_GIFT,
  DEFAULT_IMAGE_FIT,
  DEFAULT_IMAGE_ZOOM,
  DEFAULT_PROFILE_IMAGE_POSITION,
  DEFAULT_WEDDING_PROFILE,
} from '../utils/eventConfig';
import { EVENT_CATEGORY_LIST, getCategoryMeta } from '../utils/eventTemplates';
import { AdminImageInput } from './AdminImageInput';

interface AdminMultiEventEditorsProps {
  adminToken: string;
  invitationId?: string;
  draftEvent: EventConfig;
  onChangeEvent: (next: EventConfig) => void;
  onLoadCategoryTemplate: (category: EventCategory) => void;
  onTokenInvalid: () => void;
}

export function AdminMultiEventEditors({
  adminToken,
  invitationId,
  draftEvent,
  onChangeEvent,
  onLoadCategoryTemplate,
  onTokenInvalid,
}: AdminMultiEventEditorsProps) {
  const category = draftEvent.eventCategory || 'corporate_christmas';
  const meta = getCategoryMeta(category);
  const wedding: WeddingProfile = draftEvent.weddingProfile || DEFAULT_WEDDING_PROFILE;
  const celebrant: CelebrantProfile = draftEvent.celebrantProfile || DEFAULT_CELEBRANT_PROFILE;
  const loveStory: LoveStoryItem[] = draftEvent.loveStory || [];
  const digitalGift: DigitalGiftConfig = draftEvent.digitalGift || DEFAULT_DIGITAL_GIFT;

  const updateWedding = (patch: Partial<WeddingProfile>) => {
    onChangeEvent({
      ...draftEvent,
      weddingProfile: { ...wedding, ...patch },
    });
  };

  const updateCelebrant = (patch: Partial<CelebrantProfile>) => {
    onChangeEvent({
      ...draftEvent,
      celebrantProfile: { ...celebrant, ...patch },
    });
  };

  const updateDigitalGift = (patch: Partial<DigitalGiftConfig>) => {
    onChangeEvent({
      ...draftEvent,
      digitalGift: { ...digitalGift, ...patch },
    });
  };

  const addLoveStoryRow = () => {
    onChangeEvent({
      ...draftEvent,
      loveStory: [
        ...loveStory,
        {
          id: `ls-${Date.now()}`,
          dateLabel: '2025',
          title: 'Momen Spesial',
          description: 'Cerita singkat momen berharga bersama.',
        },
      ],
    });
  };

  const updateLoveStoryRow = (idx: number, patch: Partial<LoveStoryItem>) => {
    const copy = [...loveStory];
    copy[idx] = { ...copy[idx], ...patch };
    onChangeEvent({ ...draftEvent, loveStory: copy });
  };

  const removeLoveStoryRow = (idx: number) => {
    onChangeEvent({
      ...draftEvent,
      loveStory: loveStory.filter((_, i) => i !== idx),
    });
  };

  const addGiftAccount = () => {
    const nextAcc: DigitalGiftAccount = {
      id: `dg-${Date.now()}`,
      bankOrWallet: 'Bank BCA',
      accountNumber: '',
      accountHolder: '',
    };
    updateDigitalGift({ accounts: [...digitalGift.accounts, nextAcc] });
  };

  const updateGiftAccount = (idx: number, patch: Partial<DigitalGiftAccount>) => {
    const copy = [...digitalGift.accounts];
    copy[idx] = { ...copy[idx], ...patch };
    updateDigitalGift({ accounts: copy });
  };

  const removeGiftAccount = (idx: number) => {
    updateDigitalGift({ accounts: digitalGift.accounts.filter((_, i) => i !== idx) });
  };

  const showWeddingEditor = category === 'wedding';
  const showCelebrantEditor =
    category === 'birthday' ||
    category === 'khitanan_syukuran' ||
    category === 'general_event' ||
    (!showWeddingEditor && draftEvent.visibility.coupleProfile);
  const showGiftEditor =
    category === 'wedding' ||
    category === 'khitanan_syukuran' ||
    draftEvent.visibility.digitalGift;

  return (
    <div className="space-y-8">
      {/* 1. Pemilih Jenis Acara & Tombol Muat Template */}
      <div className="border border-[#E5DEC9] bg-white p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EFE9DC] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
              Platform Multi-Event
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#13382C]">
              Pilih Jenis Acara (Event Category)
            </h2>
            <p className="mt-1 text-xs text-[#4A554E]">
              Menyesuaikan label undangan, bagian khusus, template pesan WhatsApp, dan rekomendasi tema.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onLoadCategoryTemplate(category)}
            data-testid="load-category-template-btn"
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 border border-[#13382C] bg-[#F3F8F5] px-4 py-2 text-xs font-semibold text-[#13382C] hover:bg-[#E4EFE9]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Muat Contoh Data Template ({meta.shortLabel})</span>
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {EVENT_CATEGORY_LIST.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChangeEvent({ ...draftEvent, eventCategory: cat.id })}
                aria-pressed={active}
                className={`flex flex-col justify-between border p-3.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#13382C] bg-[#F3F8F5]'
                    : 'border-[#E5DEC9] bg-[#FAF7F2] hover:bg-[#F3EDE2]'
                }`}
              >
                <div>
                  <p className="text-xs font-semibold text-[#13382C]">{cat.shortLabel}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#5A665F]">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-2.5 text-[10px] font-semibold uppercase text-[#7E632E]">
                  {active ? 'Aktif Dipilih' : 'Pilih Jenis Ini'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2A. Editor Khusus Pernikahan */}
      {showWeddingEditor ? (
        <>
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Mempelai Wanita */}
            <div className="space-y-3 border border-[#E5DEC9] bg-white p-6">
              <h3 className="font-serif text-xl font-semibold text-[#13382C]">
                Profil Mempelai Wanita
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={wedding.brideName}
                    onChange={(e) => updateWedding({ brideName: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Gelar
                  </label>
                  <input
                    type="text"
                    value={wedding.brideTitle}
                    onChange={(e) => updateWedding({ brideTitle: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Urutan Anak
                  </label>
                  <input
                    type="text"
                    value={wedding.brideChildOrder}
                    onChange={(e) => updateWedding({ brideChildOrder: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={wedding.brideInstagram}
                    onChange={(e) => updateWedding({ brideInstagram: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                  Nama Kedua Orang Tua
                </label>
                <input
                  type="text"
                  value={wedding.brideParents}
                  onChange={(e) => updateWedding({ brideParents: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                />
              </div>
              <AdminImageInput
                id="wedding-bride-photo"
                label="Foto Mempelai Wanita (Opsional)"
                value={wedding.bridePhotoUrl}
                positionValue={wedding.bridePhotoPosition}
                defaultPosition={DEFAULT_PROFILE_IMAGE_POSITION}
                fitValue={wedding.bridePhotoFit ?? DEFAULT_IMAGE_FIT}
                zoomValue={wedding.bridePhotoZoom ?? DEFAULT_IMAGE_ZOOM}
                positionPreviewClass="h-24 w-24 rounded-full mx-auto"
                adminToken={adminToken}
              invitationId={invitationId}
                onChange={(url) => updateWedding({ bridePhotoUrl: url })}
                onChangePosition={(pos) => updateWedding({ bridePhotoPosition: pos })}
                onChangeFit={(fit) => updateWedding({ bridePhotoFit: fit })}
                onChangeZoom={(zoom) => updateWedding({ bridePhotoZoom: zoom })}
                onTokenInvalid={onTokenInvalid}
                previewHeightClass="h-24"
              />
            </div>

            {/* Mempelai Pria */}
            <div className="space-y-3 border border-[#E5DEC9] bg-white p-6">
              <h3 className="font-serif text-xl font-semibold text-[#13382C]">
                Profil Mempelai Pria
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={wedding.groomName}
                    onChange={(e) => updateWedding({ groomName: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Gelar
                  </label>
                  <input
                    type="text"
                    value={wedding.groomTitle}
                    onChange={(e) => updateWedding({ groomTitle: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Urutan Anak
                  </label>
                  <input
                    type="text"
                    value={wedding.groomChildOrder}
                    onChange={(e) => updateWedding({ groomChildOrder: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={wedding.groomInstagram}
                    onChange={(e) => updateWedding({ groomInstagram: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                  Nama Kedua Orang Tua
                </label>
                <input
                  type="text"
                  value={wedding.groomParents}
                  onChange={(e) => updateWedding({ groomParents: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                />
              </div>
              <AdminImageInput
                id="wedding-groom-photo"
                label="Foto Mempelai Pria (Opsional)"
                value={wedding.groomPhotoUrl}
                positionValue={wedding.groomPhotoPosition}
                defaultPosition={DEFAULT_PROFILE_IMAGE_POSITION}
                fitValue={wedding.groomPhotoFit ?? DEFAULT_IMAGE_FIT}
                zoomValue={wedding.groomPhotoZoom ?? DEFAULT_IMAGE_ZOOM}
                positionPreviewClass="h-24 w-24 rounded-full mx-auto"
                adminToken={adminToken}
              invitationId={invitationId}
                onChange={(url) => updateWedding({ groomPhotoUrl: url })}
                onChangePosition={(pos) => updateWedding({ groomPhotoPosition: pos })}
                onChangeFit={(fit) => updateWedding({ groomPhotoFit: fit })}
                onChangeZoom={(zoom) => updateWedding({ groomPhotoZoom: zoom })}
                onTokenInvalid={onTokenInvalid}
                previewHeightClass="h-24"
              />
            </div>
          </div>

          {/* Sesi Akad & Resepsi */}
          <div className="border border-[#E5DEC9] bg-white p-6 space-y-4">
            <h3 className="font-serif text-xl font-semibold text-[#13382C]">
              Sesi Akad Nikah / Pemberkatan &amp; Resepsi
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                  Judul Sesi 1
                </label>
                <input
                  type="text"
                  value={wedding.ceremonyTitle}
                  onChange={(e) => updateWedding({ ceremonyTitle: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                  Jam Sesi 1
                </label>
                <input
                  type="text"
                  value={wedding.ceremonyTimeLabel}
                  onChange={(e) => updateWedding({ ceremonyTimeLabel: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                  Judul Sesi 2
                </label>
                <input
                  type="text"
                  value={wedding.receptionTitle}
                  onChange={(e) => updateWedding({ receptionTitle: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                  Jam Sesi 2
                </label>
                <input
                  type="text"
                  value={wedding.receptionTimeLabel}
                  onChange={(e) => updateWedding({ receptionTimeLabel: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                  Lokasi Sesi 1
                </label>
                <input
                  type="text"
                  value={wedding.ceremonyVenueName}
                  onChange={(e) => updateWedding({ ceremonyVenueName: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                  Alamat Sesi 1
                </label>
                <input
                  type="text"
                  value={wedding.ceremonyVenueAddress}
                  onChange={(e) => updateWedding({ ceremonyVenueAddress: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                  Link Maps Sesi 1
                </label>
                <input
                  type="url"
                  value={wedding.ceremonyMapsUrl}
                  onChange={(e) => updateWedding({ ceremonyMapsUrl: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Love Story Editor */}
          <div className="border border-[#E5DEC9] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif text-xl font-semibold text-[#13382C]">
                Editor Love Story / Timeline Perjalanan
              </h3>
              <button
                type="button"
                onClick={addLoveStoryRow}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#13382C] px-3 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Momen</span>
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {loveStory.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid gap-3 border border-[#E5DEC9] bg-[#FAF7F2] p-3.5 sm:grid-cols-12 sm:items-start"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#5A665F]">Waktu</label>
                    <input
                      type="text"
                      value={item.dateLabel}
                      onChange={(e) => updateLoveStoryRow(idx, { dateLabel: e.target.value })}
                      className="mt-1 min-h-[38px] w-full border border-[#D4CCB8] bg-white px-2.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-[#5A665F]">Judul Momen</label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateLoveStoryRow(idx, { title: e.target.value })}
                      className="mt-1 min-h-[38px] w-full border border-[#D4CCB8] bg-white px-2.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-medium text-[#5A665F]">Cerita Singkat</label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateLoveStoryRow(idx, { description: e.target.value })}
                      className="mt-1 min-h-[38px] w-full border border-[#D4CCB8] bg-white px-2.5 text-sm"
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1 sm:pt-5">
                    <button
                      type="button"
                      onClick={() => removeLoveStoryRow(idx)}
                      aria-label={`Hapus momen ${item.title}`}
                      className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center border border-[#D4CCB8] bg-white text-[#9B2C2C] hover:bg-[#FDF2F2]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}

      {/* 2B. Editor Profil Utama (Ulang Tahun / Khitanan / Umum) */}
      {showCelebrantEditor ? (
        <div className="space-y-4 border border-[#E5DEC9] bg-white p-6">
          <h3 className="font-serif text-xl font-semibold text-[#13382C]">
            Profil {meta.profileNavLabel}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                Nama Utama (Yang Berulang Tahun / Anak / Pembicara)
              </label>
              <input
                type="text"
                value={celebrant.primaryName}
                onChange={(e) => updateCelebrant({ primaryName: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                Subjudul / Usia / Jabatan
              </label>
              <input
                type="text"
                value={celebrant.subtitleOrAge}
                onChange={(e) => updateCelebrant({ subtitleOrAge: e.target.value })}
                placeholder="Contoh: Ulang Tahun ke-17 / Keynote Speaker"
                className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                Nama Kedua Orang Tua / Penyelenggara
              </label>
              <input
                type="text"
                value={celebrant.parentsInfo}
                onChange={(e) => updateCelebrant({ parentsInfo: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <AdminImageInput
                id="celebrant-profile-photo"
                label="Foto Profil (Opsional)"
                value={celebrant.photoUrl}
                positionValue={celebrant.photoPosition}
                defaultPosition={DEFAULT_PROFILE_IMAGE_POSITION}
                fitValue={celebrant.photoFit ?? DEFAULT_IMAGE_FIT}
                zoomValue={celebrant.photoZoom ?? DEFAULT_IMAGE_ZOOM}
                positionPreviewClass="h-24 w-24 rounded-full mx-auto"
                adminToken={adminToken}
              invitationId={invitationId}
                onChange={(url) => updateCelebrant({ photoUrl: url })}
                onChangePosition={(pos) => updateCelebrant({ photoPosition: pos })}
                onChangeFit={(fit) => updateCelebrant({ photoFit: fit })}
                onChangeZoom={(zoom) => updateCelebrant({ photoZoom: zoom })}
                onTokenInvalid={onTokenInvalid}
                previewHeightClass="h-24"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                Catatan Sorotan / Tema Pesta
              </label>
              <input
                type="text"
                value={celebrant.highlightNote}
                onChange={(e) => updateCelebrant({ highlightNote: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                Tautan Online / Zoom / Meet (Opsional)
              </label>
              <input
                type="url"
                value={celebrant.onlineMeetingUrl}
                onChange={(e) => updateCelebrant({ onlineMeetingUrl: e.target.value })}
                placeholder="https://meet.google.com/..."
                className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-xs"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* 3. Editor Amplop Digital / Kado Online */}
      {showGiftEditor ? (
        <div className="space-y-4 border border-[#E5DEC9] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif text-xl font-semibold text-[#13382C]">
              Editor Amplop Digital &amp; Kado Online
            </h3>
            <button
              type="button"
              onClick={addGiftAccount}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#13382C] px-3 text-xs font-semibold text-[#13382C] hover:bg-[#F3F8F5]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Rekening / E-Wallet</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A554E]">
              Pengantar Amplop Digital
            </label>
            <textarea
              rows={2}
              value={digitalGift.introText}
              onChange={(e) => updateDigitalGift({ introText: e.target.value })}
              className="mt-1 w-full border border-[#D4CCB8] bg-[#FAF7F2] p-3 text-sm"
            />
          </div>

          <div className="space-y-3">
            {digitalGift.accounts.map((acc, idx) => (
              <div
                key={acc.id}
                className="grid gap-3 border border-[#E5DEC9] bg-[#FAF7F2] p-3.5 sm:grid-cols-12 sm:items-start"
              >
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-medium text-[#5A665F]">Bank / E-Wallet</label>
                  <input
                    type="text"
                    value={acc.bankOrWallet}
                    onChange={(e) => updateGiftAccount(idx, { bankOrWallet: e.target.value })}
                    className="mt-1 min-h-[38px] w-full border border-[#D4CCB8] bg-white px-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-[#5A665F]">Nomor Rekening / HP</label>
                  <input
                    type="text"
                    value={acc.accountNumber}
                    onChange={(e) => updateGiftAccount(idx, { accountNumber: e.target.value })}
                    className="mt-1 min-h-[38px] w-full border border-[#D4CCB8] bg-white px-2.5 font-mono text-sm"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-[#5A665F]">Atas Nama</label>
                  <input
                    type="text"
                    value={acc.accountHolder}
                    onChange={(e) => updateGiftAccount(idx, { accountHolder: e.target.value })}
                    className="mt-1 min-h-[38px] w-full border border-[#D4CCB8] bg-white px-2.5 text-sm"
                  />
                </div>
                <div className="flex justify-end sm:col-span-1 sm:pt-5">
                  <button
                    type="button"
                    onClick={() => removeGiftAccount(idx)}
                    aria-label={`Hapus rekening ${acc.bankOrWallet}`}
                    className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center border border-[#D4CCB8] bg-white text-[#9B2C2C] hover:bg-[#FDF2F2]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                Penerima Kado Fisik (Opsional)
              </label>
              <input
                type="text"
                value={digitalGift.physicalGiftRecipient}
                onChange={(e) => updateDigitalGift({ physicalGiftRecipient: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A554E]">
                Alamat Kirim Kado Fisik (Opsional)
              </label>
              <input
                type="text"
                value={digitalGift.physicalGiftAddress}
                onChange={(e) => updateDigitalGift({ physicalGiftAddress: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3 text-sm"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
