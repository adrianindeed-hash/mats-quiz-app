# MATS Prep — MATS Interactive Assessment (August 2026)

Aplikasi kuis & ujian interaktif **offline-first (PWA)** untuk **Manual of Air Traffic Services (MATS) — 1st Edition, August 2026 Amendment (Effective 25-Aug-26)** dalam bahasa **ICAO Aviation English**.

> **Catatan Konten:** Repositori ini hanya memuat bank soal latihan, konfigurasi aplikasi, API serverless rekap ujian, dan pengujian otomatis. Dokumen PDF sumber MATS resmi tidak disertakan di repositori ini.

## Fitur Utama

### 1. Exam Mode (Ujian Resmi 50 Soal • 15 Detik / Soal • Double-Stratified & Anti-Repeat)
- **Identitas Peserta:** Wajib mengisi **Nama Lengkap**, **Unit Dinas** (`TWR`, `APP`, atau `ACC`), dan opsional **Cabang / Lokasi** (mis. JATSC, MATSC, Bali).
- **Layar Siap-Siap (`3-2-1` Countdown):** Sebelum timer 15 detik Soal #1 berjalan, tampil hitung mundur 3 detik dengan tombol **`Mulai Sekarang`** (`Enter` / `Space`) sehingga peserta tidak kehilangan detik awal.
- **50 Soal Double-Stratified Random:** Seimbang di seluruh 7 modul MATS (`Part 1: 5`, `Part 2: 6`, `Vol. I: 6`, `Vol. II: 9`, `Vol. III: 8`, `Vol. IV: 8`, `Vol. V: 8`) **dan** proporsi tingkat kesulitan (`Easy: 15`, `Medium: 23`, `Hard: 12`).
- **Anti-Repeat Memory:** Menyimpan riwayat ID soal ujian yang sudah selesai di `localStorage` (kapasitas 250 soal) sehingga percobaan berulang selalu memprioritaskan soal yang belum pernah muncul.
- **Timer 15 Detik per Soal:** Progress bar berubah warna (`sky → amber ≤5s → rose ≤3s`) dengan opsi **Audio / Haptic Cue** halus *(default OFF, dapat di-mute kapan saja tanpa mereset timer)* dan otomatis lanjut saat waktu habis (`Timed Out`).
- **Blind Scoring & Proteksi Ujian:** Tidak ada tombol unduh kunci jawaban di header peserta; klik jawaban langsung mengunci secara netral; seleksi teks, copy, dan context-menu dinonaktifkan; peringatan `beforeunload` mencegah refresh tak sengaja; perpindahan tab/aplikasi dicatat secara senyap setelah hitung mundur selesai.
- **Hasil, Learning Loop & Cetak PDF:** Skor, status lulus (≥75%), timeout, rata-rata waktu jawab, **akurasi per tingkat kesulitan (`Easy / Medium / Hard`)**, sorotan **Part/Volume dengan kesalahan terbanyak** lengkap dengan tombol 1-klik **`Review [Modul] in MATS Brief`**, pintasan `Brief →` di setiap kartu modul yang salah, review referensi klausul MATS, serta tombol **Print / PDF**.
- **Silent Cloud Auto-Save:** Hasil dikirim diam-diam ke **Vercel Private Blob** via `fetch(..., { keepalive: true })` dengan antrean retry offline (`localStorage`) dan `clientSubmissionId` idempoten (tanpa notifikasi UI kepada peserta).

### 2. Practice Mode (Auto-Balanced 100% Sliders, Unit Presets & Personal Mistake Bank)
- **Coupled 100%-Invariant Sliders:** Menaikkan bobot salah satu modul otomatis menurunkan modul aktif lain secara proporsional sehingga total selalu tepat **100%**. Jika hanya 1 modul aktif, slider terkunci di `100%`.
- **Preset Dokumen & Unit Rating ATC:** Selain `All MATS (7)`, `Part 3 Only (Vol. I–V)`, `Ops Core (Vol. II–V)`, dan `Equal Split`, tersedia preset operasional **`TWR Focus`**, **`APP Focus`**, dan **`ACC Focus`**.
- **Personal Mistake Bank (Lokal):** Soal yang pernah salah tersimpan lokal di perangkat (`ats-sword:mistake-bank:v1`) dan dapat dilatih ulang lewat tombol **`Drill Mistakes`**. Soal otomatis keluar dari daftar saat berhasil dijawab benar.
- Tombol pintas **`Brief`** di setiap kartu modul untuk langsung membuka ringkasan **MATS Brief** modul terkait.
- Filter tingkat kesulitan (`All Levels`, `Easy`, `Medium`, `Hard`), filter **Apr/Aug 2026 Amendments Only** (74 soal), pilihan sesi `10 / 20 / 30 / 50 / 100`, toggle **Auto-Advance (5s)**, dan pintasan keyboard (`A–D` / `1–4`, `Enter` / `→`).

### 3. MATS Brief (Ringkasan & Tabel Referensi — ICAO Aviation English)
- Tab ke-3 yang dimuat secara *lazy* (`React.lazy`) berisi ringkasan padat & tabel cepat untuk seluruh **7 modul MATS** yang selaras 1-ke-1 dengan bank **300 soal** (`Part 1: 30`, `Part 2: 40`, `Vol. I: 35`, `Vol. II: 55`, `Vol. III: 45`, `Vol. IV: 45`, `Vol. V: 50`).
- **Quick Search** lintas semua modul dengan lencana jumlah kecocokan, visualisasi **ATC Light Signals** (`Fig. 6-2` & `Fig. 6-3`), tabel **Airspace A–G**, **Vertical Separation Minimum (VSM)**, **Indonesian Cruising Levels (App. 10)**, tombol **`Practice This Module`**, dan **`Print / PDF`**.

### 4. Dashboard Admin Rekap Tersembunyi (Dilindungi `EXAM_ADMIN_KEY`)
- **Tidak ada tombol Rekap maupun Export kunci jawaban yang terlihat** di header peserta.
- Akses khusus admin: buka URL hash **`/#rekap`** atau lakukan **ketuk/klik 5× cepat pada logo `MATS Prep`** (di halaman awal/hasil), lalu masukkan **`EXAM_ADMIN_KEY`**.
- Fitur analitik & manajemen lengkap:
  - KPI agregat, perbandingan per unit (`TWR` / `APP` / `ACC`), dan **Ringkasan per Cabang / Lokasi** (klik cabang untuk filter langsung).
  - Peringkat kesalahan terbanyak per **Part / Volume**.
  - **Top 10 Soal & Klausul MATS Paling Sering Salah** + tombol **`Export Item Analysis CSV`** (UTF-8 BOM + proteksi formula injection).
  - Tombol **`Bank Soal (300)`** untuk ekspor JSON lengkap khusus admin.
  - Filter **Unit**, **Rentang Tanggal / Periode**, pencarian **Nama / Cabang**, dan toggle **Percobaan Pertama Saja (`Attempt #1`)**.
  - Kolom **`Attempt #`** & **`Tab Switch`** di tabel peserta, modal detail jawaban lengkap dengan pembahasan, **Hapus Batch (checkbox)**, **Print / PDF**, **Export CSV**, dan **Export JSON**.

### 5. PWA, Keamanan & Dark Mode
- Service Worker [`public/sw.js`](public/sw.js) (`ats-sword-mats-v2026-08-8`) mem-bypass seluruh request `/api/*` dan `/_vercel/*` serta menampilkan toast **"Versi baru MATS Prep tersedia — Muat Ulang"** saat rilis baru siap (tidak pernah memaksa reload di tengah sesi ujian/latihan).
- Header CSP ketat (`object-src 'none'`, `upgrade-insecure-requests`) & `Cache-Control: no-store` untuk `/api/*`, `/sw.js`, dan `/manifest.json` di [`vercel.json`](vercel.json).
- Code-splitting Vite 8 / Rolldown dengan lazy-loading untuk `question-bank`, `QuizScreen`, `ExamScreen`, `ResultsScreen`, `InstallModal`, `MatsBrief`, dan `AdminDashboard` agar halaman awal tetap ringan.
- Dark Mode Tailwind v4 tanpa kedipan tema saat muat halaman via [`public/theme-init.js`](public/theme-init.js).

## Bank Soal 300 Pertanyaan Unik

| Modul | Jumlah Soal | Easy | Medium | Hard | Kuota Ujian (50Q) |
| --- | :---: | :---: | :---: | :---: | :---: |
| Part 1 | 30 | 11 | 11 | 8 | 5 |
| Part 2 | 40 | 15 | 17 | 8 | 6 |
| Part 3 • Vol. I | 35 | 10 | 16 | 9 | 6 |
| Part 3 • Vol. II | 55 | 17 | 25 | 13 | 9 |
| Part 3 • Vol. III | 45 | 13 | 20 | 12 | 8 |
| Part 3 • Vol. IV | 45 | 12 | 20 | 13 | 8 |
| Part 3 • Vol. V | 50 | 16 | 19 | 15 | 8 |
| **Total** | **300** | **94** | **128** | **78** | **50** (`15/23/12`) |

## Arsitektur Proyek

```text
├── api/
│   └── exam-results.js        # Vercel Node.js Function (POST origin check + idempoten, GET + Runtime Cache, DELETE)
├── lib/
│   ├── examCache.js           # Vercel Runtime Cache (summary/list caching + tag invalidation)
│   └── examServer.js          # Validasi, origin check, timing-safe auth, attempt numbering, agregasi & batch safety
├── public/                    # Ikon PWA SVG/PNG, og-image.png, theme-init.js, manifest.json, sw.js
├── src/
│   ├── components/            # Header (stealth tap), ConfigScreen, MatsBrief (lazy), ExamScreen, QuizScreen, QuizTimer, ResultsScreen, AdminDashboard (lazy), InstallModal (lazy)
│   ├── data/                  # modules.js, bankStats.js, loadQuestionBank.js, brief.js, part1–2, part3Vol1–5, index.js
│   ├── hooks/                 # useTheme.js, usePwaInstall.js
│   ├── utils/                 # quiz.js (balanced sliders, double-stratified anti-repeat exam, analytics, CSV), examCue.js, examSync.js
│   ├── App.jsx
│   ├── index.css              # Tailwind v4 Dark Mode + @media print rules
│   └── main.jsx               # Entry point + @vercel/analytics (prod only)
├── tests/
│   ├── examApi.test.js
│   ├── questionBank.test.js
│   └── quizUtils.test.js
├── vercel.json
└── package.json
```

## Environment Variable (Vercel)

- `BLOB_READ_WRITE_TOKEN` — otomatis disuntikkan oleh **Vercel Private Blob** (`mats-exam-results`).
- `EXAM_ADMIN_KEY` — passcode rahasia untuk membuka dashboard admin (`/#rekap`). Dapat dirotasi kapan saja di **Vercel Project Settings → Environment Variables**.

## Pengembangan & Pengujian

```bash
npm install
npm run dev       # Server pengembangan lokal
npm run lint      # Audit kode dengan Oxlint
npm test          # Pengujian Vitest
npm run build     # Build produksi ke dist/
npm run preview   # Pratinjau build produksi
```
