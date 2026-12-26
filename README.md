# ATS SWORD — MATS Interactive Quiz (August 2026)

Aplikasi kuis & ujian interaktif **offline-first (PWA)** untuk **Manual of Air Traffic Services (MATS) — 1st Edition, August 2026 Amendment (Effective 25-Aug-26)** dalam bahasa **ICAO Aviation English**.

> **Catatan Konten:** Repositori ini hanya memuat bank soal latihan, konfigurasi aplikasi, API serverless rekap ujian, dan pengujian otomatis. Dokumen PDF sumber MATS resmi tidak disertakan di repositori ini.

## Fitur Utama

### 1. Exam Mode (Ujian Resmi 50 Soal • 15 Detik / Soal)
- **Identitas Peserta:** Wajib mengisi **Nama Lengkap** dan memilih **Unit Dinas** (`TWR`, `APP`, atau `ACC`).
- **50 Soal Acak** dari seluruh 7 modul MATS (200 soal) dengan opsi diacak.
- **Timer 15 Detik per Soal:** Progress bar berubah warna (`sky → amber ≤5s → rose ≤3s`) dan otomatis lanjut saat waktu habis (`Timed Out`).
- **Blind Scoring:** Klik jawaban langsung mengunci & lanjut secara netral tanpa membocorkan benar/salah, skor, atau referensi selama ujian.
- **Hasil & Analisa Lengkap di Akhir:** Skor, status lulus (≥75%), jumlah timeout, **rata-rata waktu jawab per soal**, sorotan **Part / Volume dengan kesalahan terbanyak**, rincian per modul, serta **review seluruh soal** lengkap dengan referensi klausul MATS & pembahasan.
- **Penyimpanan Cloud Otomatis:** Hasil ujian tersimpan otomatis ke **Vercel Private Blob** (plus cadangan lokal jika offline dengan tombol `Retry`).

### 2. Practice Mode (Auto-Balanced 100% Sliders)
- **Coupled 100%-Invariant Sliders:** Menaikkan bobot salah satu modul otomatis menurunkan modul aktif lain secara proporsional sehingga total selalu tepat **100%**. Jika hanya 1 modul aktif, slider terkunci di `100%`.
- Preset cepat (`All MATS (7)`, `Part 3 Only (Vol. I–V)`, `Ops Core (Vol. II–V)`) dan `Equal Split`.
- Filter tingkat kesulitan (`All Levels`, `Easy`, `Medium`, `Hard`), filter khusus **Apr/Aug 2026 Amendments Only** (67 soal), pilihan sesi `10 / 20 / 30 / 50 / 100`, toggle **Auto-Advance (5s)**, dan pintasan keyboard (`A–D` / `1–4`, `Enter` / `→`).

### 3. Dashboard Admin Rekap (`/rekap` via tombol `Rekap` di Header)
- Dilindungi **`EXAM_ADMIN_KEY`** (disimpan di `sessionStorage`, tidak di-hardcode di repositori).
- Menampilkan KPI keseluruhan, perbandingan per unit (`TWR` / `APP` / `ACC`), peringkat kesalahan terbanyak per Part/Volume, pencarian nama, filter unit, tabel peserta, **modal detail jawaban peserta**, hapus record, serta **Export CSV (kompatibel Excel UTF-8 BOM + proteksi formula injection)** & **Export JSON**.

### 4. PWA, Keamanan & Dark Mode
- Service Worker [`public/sw.js`](public/sw.js) (`ats-sword-mats-v2026-08-2`) mem-bypass seluruh request `/api/*`.
- Header CSP ketat & `Cache-Control: no-store` untuk `/api/*`, `/sw.js`, dan `/manifest.json` di [`vercel.json`](vercel.json).
- Dark Mode Tailwind v4 tanpa kedipan tema saat muat halaman.

## Cakupan 7 Modul MATS (200 Soal)

| Modul | Bagian | Jumlah Soal | Topik Utama |
| :--- | :--- | :---: | :--- |
| `Part 1` | Foundations | 20 | Introduction, Regulatory Framework, Document Control & SWORD |
| `Part 2` | Foundations | 25 | Definitions, Terms, Abbreviations & Codes |
| `Vol. I` | Part 3 • Vol. I | 25 | ATS Safety Management, Capacity, ATFM & Combined Sector Ops |
| `Vol. II` | Part 3 • Vol. II | 35 | General Provisions, Airspace A–G, FPL & Separation Minima |
| `Vol. III` | Part 3 • Vol. III | 30 | Aerodrome Control, IAP, Light Signals, LVO, Ground Lights & Hot Spots |
| `Vol. IV` | Part 3 • Vol. IV | 30 | ATS Surveillance, MSAW, Position Discrepancy, FIS, Alerting & Coordination |
| `Vol. V` | Part 3 • Vol. V | 35 | Communications, Phraseology, Emergencies, Volcanic Ash & Cruising Levels (App. 10) |

## Arsitektur Proyek

```text
├── api/
│   └── exam-results.js        # Vercel Node.js Function (POST/GET/DELETE ke Private Blob + Custom Metrics)
├── lib/
│   └── examServer.js          # Validasi payload, timing-safe auth, agregasi & pathname safety
├── public/
│   ├── apple-touch-icon.png
│   ├── favicon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon.svg
│   ├── manifest.json
│   └── sw.js
├── src/
│   ├── components/            # Header, ConfigScreen, ExamScreen, QuizScreen, QuizTimer, ResultsScreen, AdminDashboard, InstallModal
│   ├── data/                  # modules.js (incl. ATS_UNITS & EXAM_CONFIG), part1–2, part3Vol1–5, index.js
│   ├── hooks/                 # useTheme.js, usePwaInstall.js
│   ├── utils/                 # quiz.js (auto-balanced sliders, exam analytics, CSV/JSON export)
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── examApi.test.js        # Pengujian helper server & keamanan
│   ├── questionBank.test.js   # Integritas skema, duplikasi, referensi lama & keseimbangan opsi
│   └── quizUtils.test.js      # Pengujian slider 100%, analitik ujian, CSV & alokasi
├── vercel.json                # Header CSP, keamanan, dan caching PWA / API
└── package.json
```

## Konfigurasi Environment Variable (Vercel)

- `BLOB_READ_WRITE_TOKEN` — otomatis disuntikkan saat menghubungkan store **Vercel Private Blob** (`mats-exam-results`).
- `EXAM_ADMIN_KEY` — passcode rahasia untuk membuka dashboard **Rekap** (`GET`/`DELETE /api/exam-results`). Dapat dirotasi kapan saja di **Vercel Project Settings → Environment Variables** (lalu redeploy).

## Pengembangan & Pengujian

Pastikan Node.js 22+ telah terpasang:

```bash
npm install
npm run dev       # Jalankan server pengembangan lokal
npm run lint      # Audit kode dengan Oxlint
npm test          # Jalankan pengujian Vitest
npm run build     # Build produksi ke dist/
npm run preview   # Pratinjau hasil build produksi
```
