<div align="center">

# Sistem Informasi SPM & SP2D Pemerintah Daerah

**Platform Digital Pengajuan, Verifikasi, Validasi, dan Pencairan Surat Perintah Membayar (SPM) hingga Penerbitan Surat Perintah Pencairan Dana (SP2D)**

<p>
  <a href="#teknologi-yang-digunakan"><img src="https://img.shields.io/badge/React-19.0-0B1F3A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19.0" /></a>
  <a href="#teknologi-yang-digunakan"><img src="https://img.shields.io/badge/Vite-6.2-0B1F3A?style=flat-square&logo=vite&logoColor=646CFF" alt="Vite 6.2" /></a>
  <a href="#teknologi-yang-digunakan"><img src="https://img.shields.io/badge/TypeScript-5.8-0B1F3A?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript 5.8" /></a>
  <a href="#teknologi-yang-digunakan"><img src="https://img.shields.io/badge/Tailwind_CSS-4.1-0B1F3A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS 4.1" /></a>
  <a href="#skema-database--keamanan-supabase"><img src="https://img.shields.io/badge/Supabase-SQL_Migration_Ready-1D4ED8?style=flat-square&logo=supabase&logoColor=3FCF8E" alt="Supabase SQL Ready" /></a>
  <a href="#panduan-deployment-vercel"><img src="https://img.shields.io/badge/Deploy-Vercel-0B1F3A?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" /></a>
  <a href="#tampilan-responsif"><img src="https://img.shields.io/badge/Responsive-360px_--_Desktop-1D4ED8?style=flat-square" alt="Responsive" /></a>
  <a href="#lisensi"><img src="https://img.shields.io/badge/License-MIT-A67C37?style=flat-square" alt="MIT License" /></a>
</p>

<p>
  <a href="#ringkasan-sistem">Ringkasan</a> ·
  <a href="#fitur-utama">Fitur</a> ·
  <a href="#alur-proses-8-tahapan">Alur Proses</a> ·
  <a href="#panduan-instalasi--pengembangan-lokal">Instalasi</a> ·
  <a href="#skema-database--keamanan-supabase">Database</a> ·
  <a href="#daftar-pustaka--referensi">Daftar Pustaka</a>
</p>

</div>

---

## Daftar Isi

1. [Ringkasan Sistem](#ringkasan-sistem)
2. [Fitur Utama](#fitur-utama)
3. [Alur Proses (8 Tahapan)](#alur-proses-8-tahapan)
4. [Peran Pengguna & Hak Akses](#peran-pengguna--hak-akses)
5. [Tampilan Responsif](#tampilan-responsif)
6. [Teknologi yang Digunakan](#teknologi-yang-digunakan)
7. [Struktur Direktori Proyek](#struktur-direktori-proyek)
8. [Panduan Instalasi & Pengembangan Lokal](#panduan-instalasi--pengembangan-lokal)
9. [Konfigurasi Environment Variables](#konfigurasi-environment-variables)
10. [Skema Database & Keamanan Supabase](#skema-database--keamanan-supabase)
11. [Panduan Deployment (Vercel)](#panduan-deployment-vercel)
12. [Daftar Pustaka & Referensi](#daftar-pustaka--referensi)
13. [Lisensi](#lisensi)

---

## Ringkasan Sistem

**Sistem Informasi SPM & SP2D Pemerintah Daerah** adalah aplikasi web yang dirancang untuk mendigitalisasi siklus administrasi belanja daerah mulai dari pengajuan **Surat Perintah Membayar (SPM)** oleh SKPD, pemeriksaan kelengkapan berkas, verifikasi oleh PPK, validasi dan persetujuan oleh Kuasa BUD, pencairan dana, hingga penerbitan serta pengarsipan **Surat Perintah Pencairan Dana (SP2D)**.

Aplikasi mengusung konsep visual **Premium Government Digital Service** dengan satu tema terang yang konsisten, tipografi bersih (`Plus Jakarta Sans` & `Inter`), palet institusional (navy, putih/off-white, aksen biru interaksi, dan sentuhan emas tipis), serta navigasi yang ramah desktop maupun perangkat seluler.

> **Catatan Status Backend:** Versi aplikasi di repositori ini saat ini berjalan dalam **mode simulasi lokal (`localStorage`)** untuk kemudahan pratinjau dan pengujian alur kerja. Paket migrasi PostgreSQL/Supabase lengkap yang siap dieksekusi tersedia pada [`supabase/full_migration.sql`](./supabase/full_migration.sql).

---

## Fitur Utama

- **Landing Page Publik**: Halaman informasi resmi sebelum login yang memuat profil sistem, visual pratinjau antarmuka berlabel data contoh/ilustrasi, alur 8 tahap, ringkasan fitur, keunggulan, panduan bantuan/FAQ, dan navigasi langsung ke halaman autentikasi tanpa menampilkan data transaksi internal.
- **Halaman Login Dua Kolom**: Layout profesional dengan panel branding institusional di desktop, validasi form berbahasa Indonesia, tombol tampilkan/sembunyikan kata sandi, opsi *Ingat Saya* (hanya menyimpan *username*), pencegahan klik ganda saat memverifikasi, serta tombol kembali ke beranda.
- **Dashboard Otoritas**: Ringkasan status pengajuan dan akumulasi realisasi dana cair aktual (`nominal_cair ?? netto` untuk SPM berstatus `SP2D_TERBIT` / `SELESAI`) yang disesuaikan dengan cakupan peran pengguna.
- **Pengelolaan SPM Lengkap**: Pembuatan, penyuntingan, daftar berfilter, pencarian, detail berkas, perhitungan otomatis nominal bruto/potongan/netto, validasi kelengkapan dokumen wajib, serta aksi hapus lunak (*soft delete*).
- **Verifikasi, Validasi & Penerbitan SP2D**: Pemeriksaan dokumen satu per satu, pencatatan revisi/penolakan beserta alasan, penerbitan SP2D, dan pengarsipan dokumen selesai secara berurutan.
- **Laporan Realisasi & Ekspor**:
  - Pratinjau cetak (*print preview*) dengan tata letak kertas putih bersih.
  - Ekspor data tabular ke **CSV (Excel)**.
  - Ekspor dokumen **PDF** berbasis `jsPDF` dan `html2canvas` (dilengkapi sanitasi warna `oklch` pada Tailwind CSS v4 saat proses kloning dokumen).
- **Master Data System (Admin)**: Pengelolaan SKPD, pengguna, pejabat penandatangan, kategori SPM, sumber pembiayaan, jenis dokumen persyaratan, bank pencairan, serta pengaturan identitas aplikasi dan mode pemeliharaan.
- **Audit Trail & Notifikasi**: Pencatatan kronologis aktivitas penting (login, logout, tambah/ubah/hapus data, unggah dokumen, persetujuan, revisi/penolakan) serta notifikasi yang dibatasi sesuai peran dan SKPD.

---

## Alur Proses (8 Tahapan)

Setiap berkas diproses secara berurutan sesuai tahapan berikut:

| No. | Tahapan | Deskripsi Singkat |
| :---: | :--- | :--- |
| **01** | **Pengajuan SPM** | Bendahara SKPD menyusun data pengajuan belanja beserta rincian nominal dan penerima. |
| **02** | **Pemeriksaan Kelengkapan** | Dokumen persyaratan wajib diperiksa dan dilengkapi sebelum diajukan. |
| **03** | **Verifikasi** | PPK SKPD memeriksa kesesuaian dokumen pendukung, nilai belanja, dan administrasi berkas. |
| **04** | **Validasi** | Kuasa BUD meninjau ulang berkas yang telah diverifikasi pada tingkat perbendaharaan daerah. |
| **05** | **Persetujuan** | Penetapan persetujuan berjenjang atas berkas yang telah memenuhi seluruh ketentuan. |
| **06** | **Proses Pencairan** | Persiapan penyaluran dana sesuai bank pencairan dan nilai bersih (*netto*). |
| **07** | **Penerbitan SP2D** | Pencatatan nomor, tanggal, dan status penerbitan dokumen SP2D sebagai dasar pencairan. |
| **08** | **Pengarsipan** | Penyimpanan seluruh berkas dan jejak keputusan dalam arsip digital serta bahan laporan. |

---

## Peran Pengguna & Hak Akses

| Peran | Cakupan Data | Kewenangan Utama |
| :--- | :--- | :--- |
| **Bendahara** | SKPD sendiri | Membuat/mengedit draf SPM, melengkapi dokumen wajib, mengajukan ke PPK, memperbaiki revisi, dan melihat laporan SKPD terkait. |
| **PPK** | SKPD sendiri | Memverifikasi kelengkapan dan kesesuaian dokumen, menyetujui ke tahap BUD, atau mengembalikan berkas untuk revisi. |
| **BUD** | Seluruh SKPD | Memvalidasi SPM, menyetujui/menolak pengajuan, menerbitkan SP2D, menyelesaikan pengarsipan, serta melihat audit trail dan laporan. |
| **Admin** | Seluruh sistem | Mengelola master data (SKPD, pengguna, pejabat, kategori, sumber dana, dokumen, bank), pengaturan sistem, mode pemeliharaan, dan audit trail. |

Untuk keperluan pengujian cepat dalam mode simulasi lokal, tersedia kredensial default `admin` / `admin123` serta fitur perpindahan peran melalui panel simulasi (*Role Switcher*) setelah masuk.

---

## Tampilan Responsif

Antarmuka dirancang agar nyaman diakses pada ukuran layar **360px, 375px, 390px, 430px, tablet, hingga desktop**:

- Pencegahan pergeseran horizontal (*horizontal overflow*) di level root maupun komponen utama.
- Navigasi desktop otomatis berubah menjadi *hamburger drawer* pada perangkat mobile.
- Tabel data beralih ke tampilan kartu pada mobile (`md:hidden`) dan *scroll* internal khusus tabel pada desktop.
- Timeline alur proses tampil horizontal di desktop dan vertikal di mobile.
- Modal dan formulir dapat di-scroll vertikal dengan area sentuh tombol dan input yang nyaman.
- Animasi CSS ringan yang menghormati pengaturan `prefers-reduced-motion` tanpa peringatan konsol.

---

## Teknologi yang Digunakan

| Kategori | Teknologi | Versi (`package.json`) |
| :--- | :--- | :--- |
| **Library UI** | [React](https://react.dev/) | `^19.0.1` |
| **Build Tool** | [Vite](https://vite.dev/) | `^6.2.3` |
| **Bahasa** | [TypeScript](https://www.typescriptlang.org/) | `~5.8.2` |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | `^4.1.14` |
| **Ikon** | [Lucide React](https://lucide.dev/) | `^0.546.0` |
| **Ekspor PDF** | [jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/) | `^4.2.1` / `^1.4.1` |
| **Database Schema** | [Supabase](https://supabase.com/) / [PostgreSQL](https://www.postgresql.org/) | Migrasi SQL (`supabase/full_migration.sql`) |
| **Deployment** | [Vercel](https://vercel.com/) | Konfigurasi SPA (`vercel.json`) |

---

## Struktur Direktori Proyek

```text
├── public/                     # Aset publik statis
├── src/
│   ├── assets/                 # Aset media yang dibundel Vite
│   ├── components/
│   │   ├── LandingPage.tsx     # Halaman utama publik (sebelum login)
│   │   ├── Login.tsx           # Halaman autentikasi dua kolom responsif
│   │   ├── RoleSwitcher.tsx    # Panel simulasi perpindahan peran pengguna
│   │   ├── Dashboard.tsx       # Ringkasan & metrik sesuai peran
│   │   ├── SPMList.tsx         # Daftar, pencarian, filter & kartu mobile SPM
│   │   ├── SPMForm.tsx         # Formulir tambah/ubah pengajuan SPM
│   │   ├── SPMDetail.tsx       # Detail, stepper 8 tahap, verifikasi & SP2D
│   │   ├── LaporanView.tsx     # Rekapitulasi, cetak, ekspor CSV & PDF
│   │   ├── AuditTrailView.tsx  # Log riwayat aktivitas pengguna
│   │   └── AdminMasterData.tsx # Pengelolaan master data & pengaturan sistem
│   ├── data/
│   │   └── initialData.ts      # Data awal simulasi lokal & helper localStorage
│   ├── App.tsx                 # Pengelola alur tampilan, sesi & validasi peran
│   ├── index.css               # Import Tailwind v4, font, animasi & aturan cetak
│   ├── main.tsx                # Entry point aplikasi React
│   ├── types.ts                # Definisi tipe & enum TypeScript
│   └── vite-env.d.ts           # Deklarasi tipe aset statis Vite
├── supabase/
│   └── full_migration.sql      # Skrip migrasi PostgreSQL/Supabase idempotent
├── .env.example                # Contoh variabel lingkungan (tanpa nilai rahasia)
├── .gitignore                  # Daftar file/folder yang diabaikan Git
├── index.html                  # Entry point HTML & metadata OpenGraph
├── package.json                # Daftar dependensi & skrip npm
├── tsconfig.json               # Konfigurasi TypeScript
├── vercel.json                 # Konfigurasi SPA & header keamanan Vercel
└── vite.config.ts              # Konfigurasi Vite & dedupe React
```

---

## Panduan Instalasi & Pengembangan Lokal

### 1. Prasyarat
- [Node.js](https://nodejs.org/) versi 18 atau lebih baru.
- Manajer paket `npm`.

### 2. Instalasi Dependensi
```bash
npm install
```

### 3. Konfigurasi Variabel Lingkungan
Salin berkas `.env.example` menjadi `.env` lalu sesuaikan nilainya bila diperlukan:
```bash
cp .env.example .env
```

### 4. Menjalankan Server Pengembangan
```bash
npm run dev
```
Aplikasi akan berjalan pada alamat lokal yang ditampilkan Vite (default port `3000`).

### 5. Pemeriksaan Tipe & Build Produksi
```bash
npm run lint    # Menjalankan tsc --noEmit
npm run build   # Membangun bundel produksi ke folder dist/
npm run preview # Meninjau hasil build produksi secara lokal
```

---

## Konfigurasi Environment Variables

Daftar variabel yang terdokumentasi pada [`.env.example`](./.env.example):

| Nama Variabel | Keterangan |
| :--- | :--- |
| `VITE_SUPABASE_URL` | URL proyek Supabase (diperlukan saat menghubungkan backend Supabase aktif). |
| `VITE_SUPABASE_ANON_KEY` | Kunci publik *anon* Supabase yang dilindungi oleh kebijakan Row Level Security (RLS). |
| `GEMINI_API_KEY` | Kunci layanan Gemini untuk kebutuhan server-side (bila fitur AI diaktifkan). |
| `APP_URL` | URL publik tempat aplikasi di-host. |

> **Penting:** Jangan pernah menyimpan kunci rahasia nyata di repositori Git. File `.env` sudah dikecualikan di `.gitignore`.

---

## Skema Database & Keamanan Supabase

File migrasi idempotent tersedia di [`supabase/full_migration.sql`](./supabase/full_migration.sql) untuk proyek PostgreSQL/Supabase, mencakup:

- **14 Tabel Relasional**: `roles`, `skpds`, `users`, `pejabats`, `system_settings`, `kategori_spms`, `sumber_pembiayaans`, `jenis_dokumens`, `bank_pencairans`, `spms`, `spm_dokumen_persyaratan`, `spm_histori_status`, `audit_trails`, dan `notifications`.
- **Integritas & Trigger**: primary/foreign key, index, constraint nominal/potongan/netto/SP2D, trigger `set_updated_at()`, perlindungan log permanen `prevent_log_mutation()`, dan validasi urutan status `enforce_spm_workflow_transition()`.
- **5 Fungsi RPC**: `submit_spm_to_ppk`, `verify_spm_ppk`, `validate_spm_bud`, `issue_sp2d`, dan `complete_disbursement`.
- **Row Level Security (RLS)**: pembatasan baca/tulis pada tabel `users`, `spms`, `spm_dokumen_persyaratan`, `spm_histori_status`, `audit_trails`, dan `notifications` sesuai peran dan SKPD.
- **2 Bucket Storage Privat (batas 10 MB, filter MIME)**: `spm-documents` (PDF, PNG, JPEG) dan `sp2d-documents` (PDF) lengkap dengan kebijakan akses baca/unggah berbasis peran.

Untuk menghubungkan aplikasi ke Supabase secara langsung, pasang `@supabase/supabase-js`, jalankan `supabase/full_migration.sql` pada SQL Editor Supabase, isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`, lalu migrasikan operasi `localStorage` dan autentikasi simulasi ke Supabase Auth, database, serta Storage.

---

## Panduan Deployment (Vercel)

Repositori sudah dilengkapi berkas [`vercel.json`](./vercel.json) (tidak diabaikan oleh `.gitignore`) dengan pengaturan:
- **Install Command**: `npm install`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **SPA Rewrite**: mengarahkan rute halaman ke `/index.html` sambil mengecualikan `/assets/` dan berkas berekstensi.
- **Headers**: cache jangka panjang untuk aset ter-hash dan header keamanan dasar.

Langkah singkat: hubungkan repositori ke proyek Vercel, tambahkan variabel lingkungan yang dibutuhkan pada menu *Environment Variables*, lalu jalankan deployment.

---

## Daftar Pustaka & Referensi

Seluruh tautan di bawah ini dapat diklik untuk membuka sumber resmi secara langsung.

### Regulasi Pengelolaan Keuangan Daerah
1. Pemerintah Republik Indonesia. (2019). *Peraturan Pemerintah Nomor 12 Tahun 2019 tentang Pengelolaan Keuangan Daerah*. JDIH BPK RI. [https://peraturan.bpk.go.id/](https://peraturan.bpk.go.id/)
2. Kementerian Dalam Negeri Republik Indonesia. (2020). *Peraturan Menteri Dalam Negeri Nomor 77 Tahun 2020 tentang Pedoman Teknis Pengelolaan Keuangan Daerah*. JDIH BPK RI. [https://peraturan.bpk.go.id/](https://peraturan.bpk.go.id/)
3. Kementerian Hukum dan Hak Asasi Manusia Republik Indonesia. *Portal Peraturan Perundang-undangan Indonesia*. [https://peraturan.go.id/](https://peraturan.go.id/)

### Dokumentasi Teknologi & Pustaka Utama
4. Meta Open Source. *React Documentation (v19)*. [https://react.dev/](https://react.dev/)
5. VoidZero & Vite Contributors. *Vite — Next Generation Frontend Tooling Documentation*. [https://vite.dev/](https://vite.dev/)
6. Microsoft. *TypeScript Documentation*. [https://www.typescriptlang.org/docs/](https://www.typescriptlang.org/docs/)
7. Tailwind Labs. *Tailwind CSS Documentation (v4)*. [https://tailwindcss.com/docs](https://tailwindcss.com/docs)
8. Lucide Contributors. *Lucide Icons Documentation*. [https://lucide.dev/](https://lucide.dev/)
9. Parallax. *jsPDF — Client-side JavaScript PDF Generation*. [https://github.com/parallax/jsPDF](https://github.com/parallax/jsPDF)
10. Niklas von Hertzen. *html2canvas — Screenshots with JavaScript*. [https://html2canvas.hertzen.com/](https://html2canvas.hertzen.com/)

### Basis Data, Keamanan & Deployment
11. Supabase Inc. *Supabase Documentation (PostgreSQL, Auth, RLS & Storage)*. [https://supabase.com/docs](https://supabase.com/docs)
12. PostgreSQL Global Development Group. *PostgreSQL Official Documentation*. [https://www.postgresql.org/docs/](https://www.postgresql.org/docs/)
13. Vercel Inc. *Vercel Documentation — Deploying Vite Projects*. [https://vercel.com/docs](https://vercel.com/docs)
14. Node.js OpenJS Foundation. *Node.js Documentation*. [https://nodejs.org/docs/latest/api/](https://nodejs.org/docs/latest/api/)

### Standar Web, Responsivitas & Aksesibilitas
15. MDN Web Docs. *Intersection Observer API*. [https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)
16. MDN Web Docs. *`prefers-reduced-motion` CSS Media Feature*. [https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
17. W3C. *Web Content Accessibility Guidelines (WCAG) 2.2*. [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)

---

## Lisensi

Proyek ini dirilis di bawah **MIT License**.

```text
MIT License

Copyright (c) 2026 Pengembang Sistem Informasi SPM & SP2D

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
