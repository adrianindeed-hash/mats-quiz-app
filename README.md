# ATS SWORD — MATS Interactive Quiz (August 2026)

Aplikasi kuis interaktif **offline-first (PWA)** untuk latihan **Manual of Air Traffic Services (MATS) — 1st Edition, August 2026 Amendment (Effective 25-Aug-26)** dalam bahasa **ICAO Aviation English**.

> **Catatan Konten:** Repositori ini hanya memuat bank soal latihan, konfigurasi aplikasi, dan pengujian otomatis. Dokumen PDF sumber MATS resmi tidak disertakan di repositori ini.

## Fitur Utama

- **200 Soal Unik Terverifikasi (7 Modul MATS)** dalam ICAO Aviation English dengan referensi klausul yang telah disesuaikan ke edisi **August 2026 Amendment**.
- **Filter & Pembobotan Fleksibel:**
  - Pilih modul secara individual atau gunakan preset (`All MATS (7)`, `Part 3 Only (Vol. I–V)`, `Ops Core (Vol. II–V)`).
  - Atur persentase bobot per modul, normalisasi otomatis ke `100%`, atau bagi rata (`Equal Split`).
  - Filter tingkat kesulitan (`All Levels`, `Easy`, `Medium`, `Hard`).
  - Filter khusus soal **Apr/Aug 2026 Amendments Only**.
  - Pilihan jumlah soal per sesi: `10`, `20`, `30`, `50`, atau `100`.
- **Pengalaman Belajar Terfokus:**
  - Penjelasan referensi klausul tetap tampil setelah menjawab tanpa lompat otomatis paksa.
  - Toggle opsional **Auto-Advance (5s)** dengan tombol batal.
  - Pintasan keyboard: `A–D` / `1–4` untuk memilih jawaban, `Enter` / `→` untuk soal berikutnya.
  - Konfirmasi keluar saat menekan logo header di tengah sesi aktif.
- **Evaluasi & Tinjauan Hasil:**
  - Nilai, kategori kelulusan, serta ringkasan performa per modul.
  - Filter tinjauan jawaban (`All`, `Incorrect`, `Correct`).
  - Tombol **Retake Same Mix**, **Retake Missed (N)**, dan **Change Configuration**.
- **Ekspor Bank Soal JSON:** Unduh seluruh bank soal (`MATS_Aug2026_ICAO_QuestionBank_200Q.json`).
- **PWA & Offline Support:** `manifest.json`, Service Worker (`/sw.js`), ikon SVG + PNG (`192`, `512`, `apple-touch-icon`), dan header keamanan/cache untuk deployment Vercel (`vercel.json`).
- **Dark Mode:** Mendukung mode terang dan gelap dengan Tailwind CSS v4 (`@custom-variant dark`) serta persistensi `localStorage` tanpa kedipan tema saat load.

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
├── public/
│   ├── apple-touch-icon.png
│   ├── favicon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icon.svg
│   ├── manifest.json
│   └── sw.js
├── src/
│   ├── components/       # Header, ConfigScreen, QuizScreen, QuizTimer, ResultsScreen, InstallModal
│   ├── data/             # modules.js, part1.js, part2.js, part3Vol1–5.js, index.js
│   ├── hooks/            # useTheme.js, usePwaInstall.js
│   ├── utils/            # quiz.js (deduplikasi, alokasi, normalisasi bobot, ekspor JSON)
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── questionBank.test.js   # Integritas skema, duplikasi, referensi lama & keseimbangan panjang opsi
│   └── quizUtils.test.js      # Pengujian utilitas alokasi, bobot, timer & grading
├── vercel.json                # Header CSP, keamanan, dan caching PWA
└── package.json
```

## Pengembangan & Pengujian

Pastikan Node.js 22+ telah terpasang:

```bash
npm install
npm run dev       # Jalankan server pengembangan lokal
npm run lint      # Audit kode dengan Oxlint
npm test          # Jalankan pengujian Vitest (integritas bank soal & utilitas)
npm run build     # Build produksi ke dist/
npm run preview   # Pratinjau hasil build produksi
```

## Deploy ke Vercel

Repositori ini dikonfigurasi untuk **Vite** di Vercel dengan `vercel.json` yang mengatur:
- **Content Security Policy (CSP)** ketat (`script-src 'self'`, `worker-src 'self'`, `manifest-src 'self'`, `frame-ancestors 'none'`).
- Header `Cache-Control: no-cache` untuk `/sw.js` dan `/manifest.json` agar pembaruan PWA langsung terdeteksi.
- Header `Cache-Control: public, max-age=31536000, immutable` untuk aset ter-hash di `/assets/*`.
