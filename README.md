# MATS Prep — MATS Interactive Assessment (August 2026)

Aplikasi kuis & ujian interaktif **offline-first (PWA)** untuk **Manual of Air Traffic Services (MATS) — 1st Edition, August 2026 Amendment (Effective 25-Aug-26)** dalam bahasa **ICAO Aviation English**.

> **Catatan Konten:** Repositori ini hanya memuat bank soal latihan, konfigurasi aplikasi, API serverless rekap ujian, dan pengujian otomatis. Dokumen PDF sumber MATS resmi tidak disertakan di repositori ini.

## Fitur Utama

### 1. MATS Brief (Default Landing • 73 Topik Handbook & 30 Flashcard Kilat — ICAO Aviation English)
- Tab utama pertama yang dimuat secara *lazy* (`React.lazy`) berisi **73 kartu materi padat & tabel cepat** di seluruh **7 modul MATS** (`Part 1: 8`, `Part 2: 9`, `Vol. I: 8`, `Vol. II: 14`, `Vol. III: 11`, `Vol. IV: 11`, `Vol. V: 12`), mencakup materi inti ATC yang diujikan maupun referensi operasional penting lintas unit.
- **Flashcard Kilat (`30` kartu refleks 3D flip):** Toggle cepat di dalam `MATS Brief` (selaras dengan filter unit `TWR / APP / ACC` + filter modul + acak), dengan tombol & pintasan keyboard **`Space`** (balik kartu), **`Ulangi` (`←`/`1`)**, dan **`Sudah Hafal` (`→`/`2`)**.
- **Bookmark `★` & Filter `Saved`:** Simpan topik favorit langsung di kartu `MATS Brief` dan tampilkan lintas 7 modul lewat tombol **`Saved (N)`**.
- **Filter Relevansi Unit (`All Units / TWR / APP / ACC`)** dan **Quick Jump Pills** untuk melompat cepat ke topik dalam modul aktif.
- **Quick Search** lintas semua modul dengan lencana jumlah kecocokan, visualisasi **ATC Light Signals** (`Fig. 6-2` & `Fig. 6-3`), tabel **AFTN Designators**, **16 ATS Message Codes**, **Units of Measurement**, **RRSM Matrix**, **Airspace A–G**, **VSM**, **FPS Colours & Annotations (App. 8)**, **Indonesian Cruising Levels (App. 10)**, tombol **`Practice This Module`**, dan **`Print / PDF`**.

### 2. Practice Mode (Auto-Balanced 100% Sliders, Unit Presets, Mistake Bank & Bookmarks)
- **Coupled 100%-Invariant Sliders:** Menaikkan bobot salah satu modul otomatis menurunkan modul aktif lain secara proporsional sehingga total selalu tepat **100%**. Jika hanya 1 modul aktif, slider terkunci di `100%`.
- **Preset Dokumen & Unit Rating ATC:** Selain `All MATS (7)`, `Part 3 Only (Vol. I–V)`, `Ops Core (Vol. II–V)`, dan `Equal Split`, tersedia preset operasional **`TWR Focus`**, **`APP Focus`**, dan **`ACC Focus`**.
- **Personal Mistake Bank & Bookmark Soal `★` (Lokal):** Soal yang pernah salah tersimpan lokal (`ats-sword:mistake-bank:v1`) dan soal dapat ditandai saat latihan dengan tombol **`★ Tandai`** (`ats-sword:question-bookmarks:v1`) untuk diulang via **`Drill Mistakes`** atau **`Drill Bookmarked`**.
- **Identitas Warna 7 Modul, Gamifikasi & Audio Opsional:** Setiap modul (`Part 1`–`Vol. V`) memiliki warna unik yang konsisten di tab, slider, kartu soal, **Flashcard Kilat**, bar distribusi 100% bertumpuk, dan kartu analisis hasil. Saat latihan tersedia **Live Streak Counter (`🔥`)**, **Segmented Answer Dots**, animasi halus (*pop/shake/enter*), lencana huruf `A/B/C/D` pastel, serta tombol suara chime opsional (`Volume2`/`VolumeX`).
- **Speed Sprint (`10Q × 15s`):** Mode pemanasan cepat lintas semua 7 modul MATS dengan **Circular SVG Countdown Ring (15 detik)**, feedback instan, Live Streak, serta catatan **Best Score & Best Streak lokal** (`ats-sword:sprint-best:v1`).
- **Progres Saya (Lokal di Perangkat):** Ringkasan riwayat ujian pribadi (`ats-sword:local-exam-history:v1`) menampilkan grafik tren skor hingga 10 percobaan terakhir, rata-rata waktu jawab, dan 3 modul paling sering salah dengan pintasan `Review di Brief →`.
- Tombol pintas **`Brief`** di setiap kartu modul untuk langsung membuka ringkasan **MATS Brief** modul terkait.
- Filter tingkat kesulitan (`All Levels`, `Easy`, `Medium`, `Hard`), filter **Apr/Aug 2026 Amendments Only** (30 soal), pilihan sesi `10 / 20 / 30 / 50 / 100`, toggle **Auto-Advance (5s)**, dan pintasan keyboard (`A–D` / `1–4`, `Enter` / `→`).

### 3. Exam Mode (Immersive Focused Shell • 50 Soal • 15 Detik / Soal • Anti-Repeat)
- **Ruang Ujian Fokus (`ExamModeShell`):** Saat masuk ke **Exam Mode**, navigasi utama & tab disembunyikan dan berganti ke bar atas minimalis (**`← Keluar Mode Ujian`** di kiri atas, badge **`EXAM MODE • BLIND ASSESSMENT`** di tengah, serta toggle tema **Light / Dark / Radar Night** dan **Fullscreen opsional** di kanan atas jika didukung browser).
- **Briefing Aturan & Persetujuan (`ExamBriefing`):** Menampilkan 4 kartu aturan ujian beranimasi, input identitas peserta (**Nama Lengkap**, **Unit Dinas** `TWR`/`APP`/`ACC`, opsional **Cabang / Lokasi**), toggle **Audio/Haptic Cue** halus *(default OFF)*, serta checkbox persetujuan wajib **`"Saya siap & memahami aturan ujian"`** sebelum tombol **`Mulai Ujian`** aktif.
- **Layar Siap-Siap (`3-2-1` Countdown):** Sebelum timer 15 detik Soal #1 berjalan, tampil hitung mundur 3 detik dengan tombol **`Mulai Sekarang`** (`Enter` / `Space`) sehingga peserta tidak kehilangan detik awal.
- **50 Soal Double-Stratified Random:** Seimbang di seluruh 7 modul MATS (`Part 1: 3`, `Part 2: 3`, `Vol. I: 6`, `Vol. II: 12`, `Vol. III: 9`, `Vol. IV: 8`, `Vol. V: 9`) **dan** proporsi tingkat kesulitan (`Easy: 21`, `Medium: 21`, `Hard: 8`), dengan **Anti-Repeat Memory** (`localStorage`, kapasitas 50 soal terakhir memprioritaskan soal yang belum pernah muncul).
- **Blind Scoring, Circular Timer & Proteksi Ujian:** Dilengkapi **Circular SVG Countdown Ring** yang bergeser warna `Sky → Amber (≤5s) → Rose (≤3s)` dan aksen warna modul; tanpa skor/streak/bookmark/kunci jawaban; klik jawaban langsung mengunci secara netral; seleksi teks, copy, dan context-menu dinonaktifkan; peringatan `beforeunload` dan konfirmasi keluar mencegah kehilangan progres tak sengaja; perpindahan tab/aplikasi dicatat secara senyap setelah hitung mundur selesai.
- **Hasil, Radial Score Gauge, Confetti & Learning Loop:** **Animated SVG Radial Score Gauge**, **Confetti Burst** ringan saat lulus (**≥75%**), **ATC Proficiency Tier Badge** (*Senior Check Controller*, *Cleared for Ops • Proficient*, *Sector Review Advised*, *MATS Brief Refresh*), *Best Streak* (Practice/Sprint), akurasi per tingkat kesulitan, bar akurasi per modul berwarna, sorotan **Part/Volume dengan kesalahan terbanyak** lengkap dengan tombol **`Review [Modul] in MATS Brief`**, review referensi klausul MATS, serta tombol **Print / PDF**.
- **Silent Cloud Auto-Save:** Hasil dikirim diam-diam ke **Vercel Private Blob** via `fetch(..., { keepalive: true })` dengan antrean retry offline (`localStorage`) dan `clientSubmissionId` idempoten (tanpa notifikasi UI kepada peserta).

### 4. Dashboard Admin Rekap Tersembunyi (Dilindungi `EXAM_ADMIN_KEY`)
- **Tidak ada tombol Rekap maupun Export kunci jawaban yang terlihat** di header peserta.
- Akses khusus admin: buka URL hash **`/#rekap`** atau lakukan **ketuk/klik 5× cepat pada logo `MATS Prep`** (di halaman awal/hasil), lalu masukkan **`EXAM_ADMIN_KEY`**.
- Fitur analitik & manajemen lengkap:
  - KPI agregat, perbandingan per unit (`TWR` / `APP` / `ACC`), dan **Ringkasan per Cabang / Lokasi** (klik cabang untuk filter langsung).
  - Peringkat kesalahan terbanyak per **Part / Volume**.
  - **Top 10 Soal & Klausul MATS Paling Sering Salah** + tombol **`Export Item Analysis CSV`** (UTF-8 BOM + proteksi formula injection).
  - Tombol **`Bank Soal (100)`** untuk ekspor JSON lengkap khusus admin.
  - Filter **Unit**, **Rentang Tanggal / Periode**, pencarian **Nama / Cabang**, dan toggle **Percobaan Pertama Saja (`Attempt #1`)**.
  - Kolom **`Attempt #`** & **`Tab Switch`** di tabel peserta, modal detail jawaban lengkap dengan pembahasan, **Hapus Batch (checkbox)**, **Print / PDF**, **Export CSV**, dan **Export JSON**.

### 5. PWA, Keamanan & Tema Aviasi (`Light / Dark / Radar Night`)
- Service Worker [`public/sw.js`](public/sw.js) (`ats-sword-mats-v2026-08-13`) mem-bypass seluruh request `/api/*` dan `/_vercel/*` serta menampilkan toast **"Versi baru MATS Prep tersedia — Muat Ulang"** saat rilis baru siap (tidak pernah memaksa reload di tengah sesi ujian/latihan).
- Header CSP ketat (`object-src 'none'`, `upgrade-insecure-requests`), `Cache-Control: no-store` untuk `/api/*`, `/sw.js`, dan `/manifest.json` di [`vercel.json`](vercel.json), serta **Vercel Firewall aktif** (1 aturan terpadu batas Hobby: `30 req / 1 mnt` per IP, `HTTP 429` pada `/api/exam-results`).
- Code-splitting Vite 8 / Rolldown dengan lazy-loading untuk `question-bank`, `FlashcardDrill`, `LocalProgressModal`, `ExamModeShell`, `ExamBriefing`, `QuizScreen`, `ExamScreen`, `ResultsScreen` (termasuk `ConfettiBurst`), `InstallModal`, `MatsBrief`, dan `AdminDashboard` agar halaman awal tetap ringan.
- **3 Preset Tema (`Light`, `Dark`, `Radar Night`)** + latar atmosfer aviasi halus (radial mesh & grid koordinat tipis) tanpa kedipan saat muat halaman via [`public/theme-init.js`](public/theme-init.js).

## Bank Soal 100 Pertanyaan Inti (ATC & AirNav Indonesia)

| Modul | Jumlah Soal | Easy | Medium | Hard | Kuota Ujian (50Q) |
| --- | :---: | :---: | :---: | :---: | :---: |
| Part 1 | 10 | 4 | 4 | 2 | 3 |
| Part 2 | 12 | 6 | 4 | 2 | 3 |
| Part 3 • Vol. I | 12 | 4 | 6 | 2 | 6 |
| Part 3 • Vol. II | 20 | 8 | 8 | 4 | 12 |
| Part 3 • Vol. III | 16 | 7 | 7 | 2 | 9 |
| Part 3 • Vol. IV | 14 | 6 | 6 | 2 | 8 |
| Part 3 • Vol. V | 16 | 7 | 7 | 2 | 9 |
| **Total** | **100** | **42** | **42** | **16** | **50** (`21/21/8`) |

## Arsitektur Proyek

```text
├── api/
│   └── exam-results.js        # Vercel Node.js Function (POST origin check + idempoten, GET + Runtime Cache, DELETE)
├── lib/
│   ├── examCache.js           # Vercel Runtime Cache (summary/list caching + tag invalidation)
│   └── examServer.js          # Validasi, origin check, timing-safe auth, attempt numbering, agregasi & batch safety
├── public/                    # Ikon PWA SVG/PNG, og-image.png, theme-init.js, manifest.json, sw.js
├── src/
│   ├── components/            # Header (stealth tap), ConfigScreen, MatsBrief (lazy), FlashcardDrill (lazy), LocalProgressModal (lazy), ConfettiBurst (lazy via ResultsScreen), ExamModeShell (lazy), ExamBriefing (lazy), ExamScreen, QuizScreen, QuizTimer, ResultsScreen, AdminDashboard (lazy), InstallModal (lazy)
│   ├── data/                  # modules.js, bankStats.js, loadQuestionBank.js, brief.js (73 cards), flashcards.js (30 cards), part1–2, part3Vol1–5, index.js
│   ├── hooks/                 # useTheme.js (Light/Dark/Radar Night), usePwaInstall.js
│   ├── utils/                 # moduleTheme.js, soundFx.js, quiz.js (balanced sliders, double-stratified anti-repeat exam, Speed Sprint, streaks, analytics, CSV), localStudy.js (bookmarks, local exam history, sprint best), examCue.js, examSync.js
│   ├── App.jsx
│   ├── index.css              # Tailwind v4 Dark + Radar Night variants, atmosphere mesh, micro-animations & @media print rules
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
