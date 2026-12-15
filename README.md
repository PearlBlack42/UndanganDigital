# Undangan Digital Perayaan Natal Kantor 2026

Aplikasi web undangan digital khusus untuk **Perayaan Natal & Year-End Gathering Kantor**, dibangun dengan React, TypeScript, Tailwind CSS, dan backend Express + JSON store lokal.

## Fitur Utama

1. **Cover Pembuka Personal (`OpeningGate`)**
   - Sapaan personal otomatis dari query URL `?to=Nama+Karyawan&dept=Divisi` (dengan fallback `"Rekan Kerja / Tamu Undangan"`).
   - Tombol **Buka Undangan** dengan transisi halus dan kontrol musik latar akustik lembut (Web Audio API, tanpa ketergantungan file eksternal).
2. **Sambutan, Detail Acara & Countdown**
   - Sambutan manajemen & panitia beserta tema Natal tahunan.
   - Hitung mundur real-time (Hari, Jam, Menit, Detik), alamat venue, tombol **Buka di Google Maps**, **Tambah ke Kalender** (Google Calendar), dan unduh file **`.ics`**.
3. **Rundown, Dresscode & Catatan Penting**
   - Susunan acara lengkap dengan penanggung jawab tiap sesi, palet warna dresscode, dan catatan peserta.
4. **RSVP Karyawan & Dinding Ucapan**
   - Form konfirmasi cepat (Nama, Divisi/opsi manual, Status Hadir/Berhalangan, Jumlah Orang, Pesan Natal).
   - Daftar ucapan rekan kerja dengan fitur pencarian dan filter per status/divisi.
5. **Panel Panitia (`/admin`)**
   - Perlindungan passcode panitia (`ADMIN_PASSCODE` di `.env` atau pengaturan passcode pertama langsung di halaman `/admin`).
   - Rekap kehadiran otomatis per divisi & tombol **Export CSV**.
   - Mode **Check-In Pintu Masuk** untuk menandai kehadiran fisik di lokasi acara.
   - **Generator Link Undangan Personal** (satuan & massal) siap kirim ke WhatsApp.
   - Editor detail acara, jadwal, lokasi, dresscode, catatan penting, dan rundown.

## Struktur Folder

```text
├── .env.example
├── index.html
├── server.ts                  # Server Express + Vite middleware + REST API + penyimpanan JSON lokal
├── data/
│   ├── seed.ts                # Data contoh awal acara Natal & RSVP lintas divisi
│   └── store.json             # File database JSON lokal (dibuat otomatis saat server berjalan)
└── src/
    ├── App.tsx                # Router halaman utama (/) dan panel panitia (/admin)
    ├── index.css              # Konfigurasi Tailwind CSS v4 & tipografi
    ├── types/
    │   └── event.ts           # Definisi tipe TypeScript
    ├── utils/
    │   ├── audio.ts           # Synthesizer musik latar Natal lembut
    │   ├── invitation.ts      # Fungsi utilitas (parser URL, countdown, ICS/Calendar, rekap divisi, link WA)
    │   └── invitation.test.ts # Unit test dengan node:test
    └── components/
        ├── OpeningGate.tsx
        ├── TopNav.tsx
        ├── HeroSection.tsx
        ├── GreetingSection.tsx
        ├── EventDetailsSection.tsx
        ├── RundownSection.tsx
        ├── RsvpSection.tsx
        ├── Footer.tsx
        └── AdminPanel.tsx
```

## Cara Menjalankan di Lokal

1. **Instalasi dependensi**
   ```bash
   npm install
   ```

2. **Konfigurasi environment (opsional)**
   Salin `.env.example` menjadi `.env` apabila ingin menetapkan passcode panitia tetap lewat server:
   ```bash
   cp .env.example .env
   ```
   Isi `ADMIN_PASSCODE=passcode-panitia-anda` di `.env` (jika dikosongkan, panitia dapat membuat passcode pertama kali langsung dari halaman `/admin`).

3. **Jalankan mode pengembangan**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` untuk halaman undangan, atau `http://localhost:3000/admin` untuk Panel Panitia.

4. **Menjalankan unit test & build produksi**
   ```bash
   npx tsx --test src/utils/invitation.test.ts
   npm run build
   npm start
   ```
