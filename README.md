# 🏛️ Sistem Informasi e-SPM (Elektronik Surat Perintah Membayar)

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg?cacheSeconds=2592000)
![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)
![React](https://img.shields.io/badge/React-18-61DAFB.svg?logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF.svg?logo=vite)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-38B2AC.svg?logo=tailwind-css)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6.svg?logo=typescript)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

Sistem Informasi e-SPM (Elektronik Surat Perintah Membayar) adalah platform digital berbasis web yang dirancang khusus untuk mengelola, memantau, dan melaporkan realisasi Surat Perintah Membayar di berbagai instansi pemerintahan atau SKPD (Satuan Kerja Perangkat Daerah). 

Aplikasi ini memberikan kemudahan bagi Pejabat Pembuat Komitmen (PPK), Bendahara, dan Administrator untuk melacak pencairan dana, mengelola persyaratan dokumen, serta menghasilkan laporan yang akurat secara real-time.

---

## ✨ Fitur Utama

Aplikasi e-SPM dilengkapi dengan serangkaian fitur komprehensif untuk mendukung alur kerja tata usaha keuangan:

- **📊 Dashboard Utama Terintegrasi**: Ringkasan data realisasi, statistik pencairan, dan grafik pemantauan dana.
- **🏢 Manajemen Instansi SKPD**: Pengelolaan data Satuan Kerja Perangkat Daerah (SKPD) secara terpusat.
- **👥 Manajemen Akun & Otoritas**: Pembagian hak akses (Role-Based Access Control) untuk Admin, PPK, dan Bendahara.
- **📑 Kategori SPM & Jenis Dokumen**: Klasifikasi SPM dan pengelolaan syarat dokumen administrasi yang dinamis.
- **💰 Sumber Pembiayaan**: Manajemen alokasi anggaran dan sumber dana secara transparan.
- **🏦 Manajemen Bank Pengganti / Pencairan**: Data bank tujuan transfer terkelola dengan baik.
- **🖨️ Modul Laporan Realisasi**:
  - Pratinjau laporan cetak (Print Preview) yang rapi.
  - **Export ke Excel (.csv)** untuk analisis data lebih lanjut.
  - **Download Laporan PDF** dengan resolusi tinggi menggunakan `jsPDF` dan `html2canvas`.
  - Filter laporan berdasarkan rentang tanggal, SKPD, atau jenis SPM.
- **🌓 Tema Terang & Gelap (Light / Dark Mode)**: Antarmuka yang adaptif dan nyaman di mata untuk penggunaan jangka panjang. Seluruh elemen UI, dari tabel hingga modal, disesuaikan secara dinamis.

---

## 🛠️ Teknologi yang Digunakan

Aplikasi ini dibangun menggunakan tumpukan teknologi modern untuk memastikan performa yang cepat dan pengalaman pengguna (UX) yang interaktif:

* **Frontend Framework**: [React.js](https://reactjs.org/) (v18+)
* **Build Tool**: [Vite](https://vitejs.dev/)
* **Bahasa Pemrograman**: [TypeScript](https://www.typescriptlang.org/)
* **Styling**: [Tailwind CSS](https://tailwindcss.com/)
* **Icons**: [Lucide React](https://lucide.dev/)
* **Export PDF**: [jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/)

---

## 🚀 Cara Instalasi dan Penggunaan (Pengembangan Lokal)

Untuk menjalankan proyek ini di mesin lokal Anda, ikuti langkah-langkah di bawah ini:

### 1. Persiapan Kebutuhan Sistem
Pastikan perangkat Anda telah terinstal:
- [Node.js](https://nodejs.org/en/) (Versi 18.x atau lebih baru disarankan)
- NPM atau Yarn (Package Manager)

### 2. Kloning Repositori
Clone repositori ini ke dalam direktori lokal Anda:
```bash
git clone https://github.com/username/sistem-espm.git
cd sistem-espm
```

### 3. Instalasi Dependensi
Jalankan perintah berikut untuk mengunduh semua library dan modul yang dibutuhkan:
```bash
npm install
# atau
yarn install
```

### 4. Menjalankan Server Pengembangan (Dev Server)
Setelah instalasi selesai, jalankan aplikasi di mode pengembangan:
```bash
npm run dev
# atau
yarn dev
```
Buka browser Anda dan akses aplikasi pada URL `http://localhost:3000` (atau port lain sesuai yang tertera pada terminal).

### 5. Proses Build (Produksi)
Untuk mengompilasi aplikasi menjadi berkas statis siap pakai:
```bash
npm run build
```
Hasil kompilasi akan berada di folder `dist/`.

---

## 📂 Struktur Direktori

```text
├── public/                 # Aset publik statis (gambar, favicon, dll)
├── src/                    # Berkas kode sumber (Source Code)
│   ├── components/         # Komponen React yang dapat digunakan kembali (termasuk LaporanView, dll)
│   ├── hooks/              # Custom React Hooks
│   ├── utils/              # Fungsi utilitas / helper
│   ├── types/              # Definisi tipe data TypeScript
│   ├── App.tsx             # Komponen Utama / Layout Routing
│   ├── main.tsx            # Entry point utama React
│   └── index.css           # Gaya CSS Global (Tailwind import)
├── package.json            # Daftar dependensi dan scripts
├── vite.config.ts          # Konfigurasi Vite
├── tailwind.config.js      # Konfigurasi tema dan utilitas Tailwind CSS
└── README.md               # Dokumentasi Proyek
```

---

## 📝 Panduan Penggunaan Modul Laporan PDF
Pada modul **Laporan Realisasi e-SPM**:
1. Masuk ke halaman **Modul Laporan**.
2. Sesuaikan filter data sesuai kebutuhan.
3. Klik tombol pratinjau / cetak.
4. Anda akan melihat dua opsi ekspor di bawah/samping pratinjau:
   - **Ekspor Excel (.csv)**: Untuk mendownload data dalam format tabular.
   - **Unduh PDF**: Untuk mengunduh dokumen laporan yang di-render sempurna (WYSIWYG) berkat integrasi `html2canvas` dan `jsPDF`.
5. Mode Light/Dark dapat disesuaikan lewat ikon tema; format cetak akan otomatis menyesuaikan diri ke format tampilan kertas yang optimal (putih bersih dengan teks hitam).

---

## 🤝 Kontribusi

Kami sangat menyambut kontribusi dari para pengembang! Jika Anda ingin berkontribusi:
1. **Fork** repositori ini.
2. Buat _branch_ fitur baru Anda (`git checkout -b fitur/NamaFiturBaru`).
3. Lakukan _commit_ perubahan Anda (`git commit -m 'Menambahkan Fitur A'`).
4. _Push_ ke branch tersebut (`git push origin fitur/NamaFiturBaru`).
5. Buka **Pull Request**.

Harap pastikan kode Anda mengikuti standar *linting* dan tidak merusak fungsionalitas yang ada.

---

## 📄 Lisensi (License)

Proyek ini dilisensikan di bawah **MIT License**.

Anda bebas untuk menggunakan, menyalin, memodifikasi, menggabungkan, menerbitkan, mendistribusikan, mensublisensikan, dan/atau menjual salinan Perangkat Lunak ini, dengan ketentuan bahwa pemberitahuan hak cipta dan pemberitahuan izin disertakan dalam semua salinan atau bagian substansial dari Perangkat Lunak.

> **MIT License**
> 
> Copyright (c) 2026 Pengembang Sistem e-SPM
> 
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

*Dikembangkan dengan ❤️ untuk efisiensi birokrasi dan transparansi finansial.*
