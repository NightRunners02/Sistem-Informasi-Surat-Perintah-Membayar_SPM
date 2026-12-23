/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SKPD, User, UserRole, SPM, SPMStatus, AuditTrail, Notification, Pejabat, SystemSettings, KategoriSpmItem, SumberPembiayaanItem, JenisDokumenItem, BankPencairanItem } from "../types";

export const INITIAL_SKPD: SKPD[] = [
  {
    id: "SKPD-1",
    kode_skpd: "1.01.0.00.0.00.01.0000",
    nama_skpd: "Dinas Pendidikan dan Kebudayaan",
    alamat: "Jl. Pendidikan No. 45, Kompleks Perkantoran Pemda",
    telepon: "(021) 8899881",
    email: "disdikbud@pemda.go.id",
    pimpinan: "H. Mustofa, M.Pd",
    status: "Aktif"
  },
  {
    id: "SKPD-2",
    kode_skpd: "1.02.0.00.0.00.01.0000",
    nama_skpd: "Dinas Kesehatan",
    alamat: "Jl. Kesehatan Raya No. 12, Samping RSUD Kota",
    telepon: "(021) 8899882",
    email: "dinkes@pemda.go.id",
    pimpinan: "dr. Hj. Siti Aminah, M.Kes",
    status: "Aktif"
  },
  {
    id: "SKPD-3",
    kode_skpd: "1.03.0.00.0.00.01.0000",
    nama_skpd: "Dinas Pekerjaan Umum dan Penataan Ruang",
    alamat: "Jl. Pembangunan No. 8, Kawasan Infrastruktur Tengah",
    telepon: "(021) 8899883",
    email: "dinaspupr@pemda.go.id",
    pimpinan: "Ir. Bambang Wijoyono, M.T.",
    status: "Aktif"
  },
  {
    id: "SKPD-4",
    kode_skpd: "5.02.0.00.0.00.01.0000",
    nama_skpd: "Badan Pengelolaan Keuangan dan Aset Daerah (BPKAD)",
    alamat: "Jl. Merdeka Barat No. 2, Gedung Kantor Wali Kota Lt. 2",
    telepon: "(021) 8899880",
    email: "bpkad@pemda.go.id",
    pimpinan: "Drs. H. Ahmad Rinaldi, M.Si",
    status: "Aktif"
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: "U-1",
    username: "admin",
    password_hash: "$2b$12$K8pU9E5gD1b/jJ7q..hashed..",
    nama_lengkap: "Doni Hermawan, S.Kom (System Admin)",
    email: "admin.spm@pemda.go.id",
    no_hp: "081234567890",
    role_id: UserRole.ADMIN,
    skpd_id: "ALL",
    is_active: true,
    last_login: "2026-06-01 09:12"
  },
  {
    id: "U-2",
    username: "bud_bpkad",
    password_hash: "$2b$12$K8pU9E5gD1b/jJ7q..hashed..",
    nama_lengkap: "Ir. H. Budi Arto, M.Si (Kuasa BUD)",
    email: "budi.arto@pemda.go.id",
    no_hp: "081122334455",
    role_id: UserRole.BUD,
    skpd_id: "SKPD-4",
    is_active: true,
    last_login: "2026-06-01 10:05"
  },
  {
    id: "U-3",
    username: "ppk_pendidikan",
    password_hash: "$2b$12$K8pU9E5gD1b/jJ7q..hashed..",
    nama_lengkap: "Drs. Heri Pradana, M.Pd (PPK Pendidikan)",
    email: "heri.p@pemda.go.id",
    no_hp: "081554433221",
    role_id: UserRole.PPK,
    skpd_id: "SKPD-1",
    is_active: true,
    last_login: "2026-06-01 08:30"
  },
  {
    id: "U-4",
    username: "bendahara_pendidikan",
    password_hash: "$2b$12$K8pU9E5gD1b/jJ7q..hashed..",
    nama_lengkap: "Rina Amalia, A.Md (Bendahara Pendidikan)",
    email: "rina.amalia@pemda.go.id",
    no_hp: "081882233441",
    role_id: UserRole.BENDAHARA,
    skpd_id: "SKPD-1",
    is_active: true,
    last_login: "2026-06-01 11:34"
  },
  {
    id: "U-5",
    username: "ppk_kesehatan",
    password_hash: "$2b$12$K8pU9E5gD1b/jJ7q..hashed..",
    nama_lengkap: "dr. Hj. Indah Lestari (PPK Kesehatan)",
    email: "indah.l@pemda.go.id",
    no_hp: "081299887766",
    role_id: UserRole.PPK,
    skpd_id: "SKPD-2",
    is_active: true,
    last_login: "2026-05-31 15:20"
  },
  {
    id: "U-6",
    username: "bendahara_kesehatan",
    password_hash: "$2b$12$K8pU9E5gD1b/jJ7q..hashed..",
    nama_lengkap: "Andi Saputra, S.E. (Bendahara Kesehatan)",
    email: "andi.saputra@pemda.go.id",
    no_hp: "081377665544",
    role_id: UserRole.BENDAHARA,
    skpd_id: "SKPD-2",
    is_active: true,
    last_login: "2026-06-01 13:00"
  }
];

export const INITIAL_PEJABAT: Pejabat[] = [
  {
    id: "P-1",
    nama: "Drs. H. Ahmad Rinaldi, M.Si",
    nip: "196811231994031002",
    jabatan: "Kepala BPKAD (BUD)",
    skpd_id: "SKPD-4",
    is_aktif: true
  },
  {
    id: "P-2",
    nama: "H. Mustofa, M.Pd",
    nip: "197204051998031003",
    jabatan: "Pengguna Anggaran (PA) Dinas Pendidikan",
    skpd_id: "SKPD-1",
    is_aktif: true
  },
  {
    id: "P-3",
    nama: "dr. Hj. Siti Aminah, M.Kes",
    nip: "197509122002122001",
    jabatan: "Pengguna Anggaran (PA) Dinas Kesehatan",
    skpd_id: "SKPD-2",
    is_aktif: true
  }
];

export const INITIAL_SETTINGS: SystemSettings = {
  nama_aplikasi: "e-SPM",
  tahun_anggaran: 2026,
  pemerintah_daerah: "Pemerintah Daerah",
  logo_url: "",
  maintenance_mode: false,
  login_layout: "hero_card",
  login_effect: "none",
  login_animations_enabled: true,
  login_background_url: "",
  theme_color_primary: "#059669",
  theme_color_secondary: "#10b981",
  theme_color_sidebar: "#1e293b",
  theme_color_header: "#ffffff",
  theme_color_login_btn: "#059669"
};

export const INITIAL_KATEGORI_SPM: KategoriSpmItem[] = [
  { id: "K-1", kode_kategori: "UP", nama_kategori: "UP", deskripsi: "Uang Persediaan", status: "Aktif" },
  { id: "K-2", kode_kategori: "GU", nama_kategori: "GU", deskripsi: "Ganti Uang", status: "Aktif" },
  { id: "K-3", kode_kategori: "TU", nama_kategori: "TU", deskripsi: "Tambahan Uang", status: "Aktif" },
  { id: "K-4", kode_kategori: "LS-GAJI", nama_kategori: "LS Gaji", deskripsi: "Pembayaran LS Gaji dan Tunjangan Pegawai", status: "Aktif" },
  { id: "K-5", kode_kategori: "LS-BJ", nama_kategori: "LS Barang Jasa", deskripsi: "Pembayaran Barang & Jasa Pihak Ketiga", status: "Aktif" },
  { id: "K-6", kode_kategori: "HIBAH", nama_kategori: "Hibah", deskripsi: "Bantuan Hibah Kemasyarakatan / Lembaga", status: "Aktif" },
  { id: "K-7", kode_kategori: "BANSOS", nama_kategori: "Bantuan Sosial", deskripsi: "Belanja Bantuan Sosial Masyarakat Daerah", status: "Aktif" },
  { id: "K-8", kode_kategori: "MODAL", nama_kategori: "Belanja Modal", deskripsi: "Belanja Modal Aset / Pembangunan Daerah", status: "Aktif" },
  { id: "K-9", kode_kategori: "OPS", nama_kategori: "Belanja Operasional", deskripsi: "Belanja Rutin Operasional Kantor SKPD", status: "Aktif" },
  { id: "K-10", kode_kategori: "PEG", nama_kategori: "Belanja Pegawai", deskripsi: "Tunjangan Tambahan Penghasilan Pegawai (TPP)", status: "Aktif" }
];

export const INITIAL_SUMBER_DANA: SumberPembiayaanItem[] = [
  { id: "S-1", kode_sumber: "APBD", nama_sumber: "APBD", deskripsi: "Anggaran Pendapatan Belanja Daerah Murni", status: "Aktif" },
  { id: "S-2", kode_sumber: "APBD-P", nama_sumber: "APBD Perubahan", deskripsi: "Anggaran Pendapatan Belanja Daerah Perubahan", status: "Aktif" },
  { id: "S-3", kode_sumber: "DAK-F", nama_sumber: "DAK Fisik", deskripsi: "Dana Alokasi Khusus Pembangunan Fisik", status: "Aktif" },
  { id: "S-4", kode_sumber: "DAK-NF", nama_sumber: "DAK Non Fisik", deskripsi: "Dana Alokasi Khusus Non-Fisik", status: "Aktif" },
  { id: "S-5", kode_sumber: "DAU", nama_sumber: "DAU", deskripsi: "Dana Alokasi Umum Berimbang Nasional", status: "Aktif" },
  { id: "S-6", kode_sumber: "DBH", nama_sumber: "Dana Bagi Hasil", deskripsi: "Bagi Hasil Pajak & Royalti SDA", status: "Aktif" },
  { id: "S-7", kode_sumber: "DTP", nama_sumber: "Dana Transfer Pusat", deskripsi: "Anggaran Hubungan Keuangan Pusat & Daerah", status: "Aktif" },
  { id: "S-8", kode_sumber: "BLUD", nama_sumber: "BLUD", deskripsi: "Badan Layanan Umum Daerah Pendapatan Mandiri", status: "Aktif" },
  { id: "S-9", kode_sumber: "HIBAH", nama_sumber: "Hibah Pemerintah", deskripsi: "Dana Hibah Bersumber Pemerintah Pusat/Provinsi", status: "Aktif" },
  { id: "S-10", kode_sumber: "BANPROV", nama_sumber: "Bantuan Keuangan Provinsi", deskripsi: "Bantuan Keuangan Khusus Daerah Tingkat I", status: "Aktif" },
  { id: "S-11", kode_sumber: "DAK", nama_sumber: "DAK", deskripsi: "Dana Alokasi Khusus Daerah", status: "Aktif" },
  { id: "S-12", kode_sumber: "TRANS", nama_sumber: "Dana Transfer", deskripsi: "Lain-lain Dana Penerimaan Transfer Resmi", status: "Aktif" }
];

export const INITIAL_JENIS_DOKUMEN: JenisDokumenItem[] = [
  { id: "JD-1", kode_dokumen: "SRUP", nama_dokumen: "Surat Pengantar", deskripsi: "Surat Pengantar Pengesahan SPP dari Kuasa BUD", required: true, status: "Aktif" },
  { id: "JD-2", kode_dokumen: "SPP", nama_dokumen: "SPP", deskripsi: "Surat Permintaan Pembayaran Lengkap Rincian", required: true, status: "Aktif" },
  { id: "JD-3", kode_dokumen: "SPM", nama_dokumen: "SPM", deskripsi: "Surat Perintah Membayar Terverifikasi PPK", required: true, status: "Aktif" },
  { id: "JD-4", kode_dokumen: "REK", nama_dokumen: "Rekening Koran", deskripsi: "Rekening koran validasi nomor rekening pihak ketiga", required: true, status: "Aktif" },
  { id: "JD-5", kode_dokumen: "SPTJM", nama_dokumen: "Surat Pernyataan Tanggung Jawab Mutlak", deskripsi: "Surat Pernyataan Tanggung Jawab Penggunaan Anggaran PA/KPA", required: true, status: "Aktif" },
  { id: "JD-6", kode_dokumen: "SVK", nama_dokumen: "Surat Verifikasi Kelengkapan", deskripsi: "Surat rekomendasi verifikasi kelengkapan berkas", required: true, status: "Aktif" },
  { id: "JD-7", kode_dokumen: "LAMP", nama_dokumen: "Dokumen Pendukung Lainnya", deskripsi: "Catatan rekapitulasi, foto dokumentasi kegiataan, naskah dinas pendukung", required: false, status: "Aktif" }
];

export const INITIAL_BANK_PENCAIRAN: BankPencairanItem[] = [
  { id: "B-1", nama_bank: "Bank Mandiri", kode_bank: "008", jenis_bank: "Bank BUMN", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank Badan Usaha Milik Negara Utama" },
  { id: "B-2", nama_bank: "Bank Rakyat Indonesia (BRI)", kode_bank: "002", jenis_bank: "Bank BUMN", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank BUMN Jaringan Terluas" },
  { id: "B-3", nama_bank: "Bank Negara Indonesia (BNI)", kode_bank: "009", jenis_bank: "Bank BUMN", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank BUMN Transaksi Internasional" },
  { id: "B-4", nama_bank: "Bank Tabungan Negara (BTN)", kode_bank: "200", jenis_bank: "Bank BUMN", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank BUMN Spesialis Pembiayaan Perumahan" },
  { id: "B-5", nama_bank: "Bank Jatim", kode_bank: "114", jenis_bank: "Bank Pembangunan Daerah (BPD)", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank Kas Daerah Provinsi Jawa Timur" },
  { id: "B-6", nama_bank: "Bank DKI", kode_bank: "111", jenis_bank: "Bank Pembangunan Daerah (BPD)", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank Kas Daerah DKI Jakarta" },
  { id: "B-7", nama_bank: "Bank Jabar Banten (BJB)", kode_bank: "110", jenis_bank: "Bank Pembangunan Daerah (BPD)", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank Kas Daerah Jawa Barat & Banten" },
  { id: "B-8", nama_bank: "Bank Syariah Indonesia (BSI)", kode_bank: "451", jenis_bank: "Bank Syariah", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank Syariah Terbesar Nasional" },
  { id: "B-9", nama_bank: "Bank Mega", kode_bank: "426", jenis_bank: "Bank Swasta Nasional", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank Swasta Nasional CT Corp" },
  { id: "B-10", nama_bank: "Bank CIMB Niaga", kode_bank: "022", jenis_bank: "Bank Swasta Nasional", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank Swasta Nasional Afiliasi Asing" },
  { id: "B-11", nama_bank: "Bank Permata", kode_bank: "013", jenis_bank: "Bank Swasta Nasional", status: "Aktif", tanggal_dibuat: "2026-06-03", keterangan: "Bank Swasta Swasta Umum Nasional" }
];

const DOK_TEMPLATES = [
  { nama_dokumen: "Surat Pengantar Surat Permintaan Pembayaran (SPP)", required: true },
  { nama_dokumen: "Rincian Anggaran Belanja (RAB) / Rencana Penggunaan Dana", required: true },
  { nama_dokumen: "Salinan DPA-SKPD / DPPA-SKPD", required: true },
  { nama_dokumen: "Surat Pernyataan Tanggung Jawab Mutlak (SPTJM)", required: true },
  { nama_dokumen: "Kuitansi atau Bukti Pembayaran Resmi", required: true },
  { nama_dokumen: "Surat Verifikasi Kelengkapan Dokumen PPK-SKPD", required: true }
];

export const INITIAL_SPM: SPM[] = [
  {
    id: "SPM-01",
    nomor_spm: "00045/SPM/LS-GAJI/1.01.0/2026",
    tanggal_spm: "2026-05-10",
    skpd_id: "SKPD-1",
    kategori: "LS Gaji",
    sumber_dana: "DAU",
    nominal: 450000000,
    potongan: 12500000,
    netto: 437500000,
    penerima: "Bank Jatim Cabang Pemda (a.n. Rekening Gaji Guru)",
    rekening_penerima: "0102934481029",
    bank: "BANK BPD JATIM",
    uraian: "Pembayaran Belanja Gaji Pokok, Tunjangan Keluarga, serta Tunjangan Jabatan Pendidik dan Tenaga Kependidikan PNS Dinas Pendidikan dan Kebudayaan Masa Bulan Mei Tahun Anggaran 2026.",
    status: SPMStatus.SELESAI,
    nomor_sp2d: "00045/SP2D/LS/1.01.0/2026",
    tanggal_sp2d: "2026-05-12",
    file_sp2d: "SP2D_00045_Ttd_BUD.pdf",
    nominal_cair: 437500000,
    dokumen: DOK_TEMPLATES.map((t, idx) => ({
      id: `D-01-${idx}`,
      nama_dokumen: t.nama_dokumen,
      required: t.required,
      file_name: `${t.nama_dokumen.toLowerCase().replace(/[^a-z0-9]/g, "_")}_validated.pdf`,
      file_size: "1.2 MB",
      status: "Disetujui",
      catatan: "Dokumen lengkap dan sesuai",
      updated_at: "2026-05-11 11:20"
    })),
    histori: [
      { status: SPMStatus.DRAFT, tanggal: "2026-05-10 08:30", aktor: "Rina Amalia, A.Md" },
      { status: SPMStatus.MENUNGGU_UPLOAD, tanggal: "2026-05-10 09:15", aktor: "Rina Amalia, A.Md" },
      { status: SPMStatus.MENUNGGU_VERIFIKASI_PPK, tanggal: "2026-05-10 10:20", aktor: "Rina Amalia, A.Md", catatan: "Mohon segera diverifikasi PPK" },
      { status: SPMStatus.DISETUJUI_PPK, tanggal: "2026-05-11 09:00", aktor: "Drs. Heri Pradana, M.Pd", catatan: "Dokumen lengkap dan nominal sesuai pagu DPA" },
      { status: SPMStatus.MENUNGGU_VERIFIKASI_BUD, tanggal: "2026-05-11 09:05", aktor: "Drs. Heri Pradana, M.Pd" },
      { status: SPMStatus.DITERIMA_BUD, tanggal: "2026-05-11 15:30", aktor: "Ir. H. Budi Arto, M.Si", catatan: "Pengajuan diterima, proses antrean SP2D" },
      { status: SPMStatus.SP2D_TERBIT, tanggal: "2026-05-12 10:00", aktor: "Ir. H. Budi Arto, M.Si", catatan: "SP2D Telah dicetak dan ditandatangani secara elektronik" },
      { status: SPMStatus.SELESAI, tanggal: "2026-05-12 11:15", aktor: "System", catatan: "Dana telah dicairkan ke bank perseorangan" }
    ]
  },
  {
    id: "SPM-02",
    nomor_spm: "00008/SPM/UP/1.02.0/2026",
    tanggal_spm: "2026-05-28",
    skpd_id: "SKPD-2",
    kategori: "UP",
    sumber_dana: "APBD",
    nominal: 75000000,
    potongan: 0,
    netto: 75000000,
    penerima: "Bendahara Pengeluaran Dinas Kesehatan (Andi Saputra)",
    rekening_penerima: "502930198882",
    bank: "BANK BPD JATIM",
    uraian: "Pengajuan Uang Persediaan (UP) Dinas Kesehatan Tahun Anggaran 2026 untuk mendukung operasional harian kantor pengeluaran kecil SKPD.",
    status: SPMStatus.MENUNGGU_VERIFIKASI_PPK,
    dokumen: DOK_TEMPLATES.map((t, idx) => ({
      id: `D-02-${idx}`,
      nama_dokumen: t.nama_dokumen,
      required: t.required,
      file_name: idx < 5 ? `${t.nama_dokumen.toLowerCase().replace(/[^a-z0-9]/g, "_")}.pdf` : undefined,
      file_size: idx < 5 ? "850 KB" : undefined,
      status: idx < 5 ? "Lengkap" : "Belum Diupload"
    })),
    histori: [
      { status: SPMStatus.DRAFT, tanggal: "2026-05-28 10:00", aktor: "Andi Saputra, S.E." },
      { status: SPMStatus.MENUNGGU_UPLOAD, tanggal: "2026-05-28 10:30", aktor: "Andi Saputra, S.E." },
      { status: SPMStatus.MENUNGGU_VERIFIKASI_PPK, tanggal: "2026-05-29 11:00", aktor: "Andi Saputra, S.E.", catatan: "Persyaratan lengkap, mohon disetujui" }
    ]
  },
  {
    id: "SPM-03",
    nomor_spm: "00012/SPM/LS-BJ/1.03.0/2026",
    tanggal_spm: "2026-05-30",
    skpd_id: "SKPD-3",
    kategori: "LS Barang Jasa",
    sumber_dana: "DAK",
    nominal: 1850000000,
    potongan: 198500000,
    netto: 1651500000,
    penerima: "PT Jasa Konstruksi Sejahtera Utama",
    rekening_penerima: "09088822331",
    bank: "BANK MANDIRI",
    uraian: "Pembayaran Belanja Modal Jasa Konstruksi Pembangunan Gedung Laboratorium dan Fasilitas Medis RSUD (Sertifikat Pembayaran Fisik 100% Selesai Pekerjaan).",
    status: SPMStatus.MENUNGGU_VERIFIKASI_BUD,
    dokumen: DOK_TEMPLATES.map((t, idx) => ({
      id: `D-03-${idx}`,
      nama_dokumen: t.nama_dokumen,
      required: t.required,
      file_name: `${t.nama_dokumen.toLowerCase().replace(/[^a-z0-9]/g, "_")}_verified_ppk.pdf`,
      file_size: "2.4 MB",
      status: "Disetujui",
      catatan: "Diverifikasi lengkap oleh PPK SKPD",
      updated_at: "2026-05-31 09:30"
    })),
    histori: [
      { status: SPMStatus.DRAFT, tanggal: "2026-05-30 14:00", aktor: "PUPR Bendahara" },
      { status: SPMStatus.MENUNGGU_UPLOAD, tanggal: "2026-05-30 15:00", aktor: "PUPR Bendahara" },
      { status: SPMStatus.MENUNGGU_VERIFIKASI_PPK, tanggal: "2026-05-30 16:30", aktor: "PUPR Bendahara" },
      { status: SPMStatus.DISETUJUI_PPK, tanggal: "2026-05-31 10:20", aktor: "Herwan Hadi, S.T. (PPK PUPR)", catatan: "Pekerjaan fisik terverifikasi 100% lunas, berkas sah" },
      { status: SPMStatus.MENUNGGU_VERIFIKASI_BUD, tanggal: "2026-05-31 10:25", aktor: "Herwan Hadi, S.T. (PPK PUPR)" }
    ]
  },
  {
    id: "SPM-04",
    nomor_spm: "00019/SPM/TU-PERSYARATAN/1.01.0/2026",
    tanggal_spm: "2026-05-25",
    skpd_id: "SKPD-1",
    kategori: "TU",
    sumber_dana: "APBD",
    nominal: 120000000,
    potongan: 0,
    netto: 120000000,
    penerima: "Bendahara Pengeluaran Dinas Pendidikan dan Kebudayaan",
    rekening_penerima: "0102934481300",
    bank: "BANK BPD JATIM",
    uraian: "Tambahan Uang Persediaan (TU) Guna Pelaksanaan Kegiatan Festival Budaya Daerah dan Kirab Nusantara Dinas Pendidikan Tahun Anggaran 2026.",
    status: SPMStatus.REVISI_PPK,
    dokumen: DOK_TEMPLATES.map((t, idx) => ({
      id: `D-04-${idx}`,
      nama_dokumen: t.nama_dokumen,
      required: t.required,
      file_name: idx !== 3 ? `${t.nama_dokumen.toLowerCase().replace(/[^a-z0-9]/g, "_")}.pdf` : undefined,
      file_size: idx !== 3 ? "720 KB" : undefined,
      status: idx === 3 ? "Perlu Revisi" : "Lengkap",
      catatan: idx === 3 ? "SPTJM belum dibubuhkan tanda tangan pimpinan SKPD basah, mohon diperbaiki." : undefined
    })),
    histori: [
      { status: SPMStatus.DRAFT, tanggal: "2026-05-25 09:00", aktor: "Rina Amalia, A.Md" },
      { status: SPMStatus.MENUNGGU_UPLOAD, tanggal: "2026-05-25 09:30", aktor: "Rina Amalia, A.Md" },
      { status: SPMStatus.MENUNGGU_VERIFIKASI_PPK, tanggal: "2026-05-25 11:30", aktor: "Rina Amalia, A.Md" },
      { status: SPMStatus.REVISI_PPK, tanggal: "2026-05-26 14:00", aktor: "Drs. Heri Pradana, M.Pd", catatan: "Revisi Dokumen SPTJM, tanda tangan pimpinan SKPD wajib dibubuhkan tinta biru asli, kemudian di-scan ulang." }
    ]
  }
];

export const INITIAL_AUDIT: AuditTrail[] = [
  {
    id: "A-01",
    timestamp: "2026-06-01 13:00:22",
    user_id: "U-6",
    user_nama: "Andi Saputra, S.E.",
    role_nama: "Bendahara SKPD",
    action: "Login",
    details: "Sukses masuk ke sistem dengan IP 192.168.1.100"
  },
  {
    id: "A-02",
    timestamp: "2026-06-01 11:34:50",
    user_id: "U-4",
    user_nama: "Rina Amalia, A.Md",
    role_nama: "Bendahara SKPD",
    action: "Login",
    details: "Sukses masuk ke sistem dengan IP 192.168.1.104"
  },
  {
    id: "A-03",
    timestamp: "2026-06-01 10:05:12",
    user_id: "U-2",
    user_nama: "Ir. H. Budi Arto, M.Si",
    role_nama: "BUD / BPKAD",
    action: "Login",
    details: "Sukses masuk ke sistem dengan IP 10.10.12.18"
  },
  {
    id: "A-04",
    timestamp: "2026-05-31 10:25:31",
    user_id: "U-3",
    user_nama: "Herwan Hadi, S.T.",
    role_nama: "PPK SKPD",
    action: "Approval",
    details: "Menyetujui SPM nomor 00012/SPM/LS-BJ/1.03.0/2026 dan mengajukan verifikasi ke Kuasa BUD"
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "N-01",
    timestamp: "2026-06-01 13:02:15",
    title: "Menunggu Verifikasi Baru",
    message: "SPM baru dengan nomor 00008/SPM/UP/1.02.0/2026 diajukan oleh Bendahara Dinas Kesehatan untuk verifikasi PPK.",
    read: false,
    type: "info",
    skpd_id: "SKPD-2",
    role_target: UserRole.PPK
  },
  {
    id: "N-02",
    timestamp: "2026-05-31 10:26:00",
    title: "SPM Disetujui PPK",
    message: "SPM nomor 00012/SPM/LS-BJ/1.03.0/2026 (Dinas PUPR) disetujui PPK dan dialihkan ke BUD BPKAD.",
    read: true,
    type: "success"
  },
  {
    id: "N-03",
    timestamp: "2026-05-26 14:02:00",
    title: "Revisi Diminta",
    message: "Berkas SPM nomor 00019/SPM/TU-PERSYARATAN/1.01.0/2026 dinyatakan PERLU REVISI oleh PPK Drs. Heri Pradana, M.Pd.",
    read: false,
    type: "warning",
    skpd_id: "SKPD-1",
    role_target: UserRole.BENDAHARA
  }
];

// Helper to interact with state (localstorage fallback)
export const getStoredData = () => {
  if (typeof window === "undefined") {
    return {
      skpds: INITIAL_SKPD,
      users: INITIAL_USERS,
      pejabats: INITIAL_PEJABAT,
      settings: INITIAL_SETTINGS,
      spms: INITIAL_SPM,
      audits: INITIAL_AUDIT,
      notifications: INITIAL_NOTIFICATIONS,
      kategoriSpms: INITIAL_KATEGORI_SPM,
      sumberDanas: INITIAL_SUMBER_DANA,
      jenisDokumens: INITIAL_JENIS_DOKUMEN,
      bankPencairans: INITIAL_BANK_PENCAIRAN
    };
  }

  const skpds = localStorage.getItem("spm_skpds") ? JSON.parse(localStorage.getItem("spm_skpds")!) : INITIAL_SKPD;
  const users = localStorage.getItem("spm_users") ? JSON.parse(localStorage.getItem("spm_users")!) : INITIAL_USERS;
  const pejabats = localStorage.getItem("spm_pejabats") ? JSON.parse(localStorage.getItem("spm_pejabats")!) : INITIAL_PEJABAT;
  const settings = localStorage.getItem("spm_settings") ? JSON.parse(localStorage.getItem("spm_settings")!) : INITIAL_SETTINGS;
  const spms = localStorage.getItem("spm_spms") ? JSON.parse(localStorage.getItem("spm_spms")!) : INITIAL_SPM;
  const audits = localStorage.getItem("spm_audits") ? JSON.parse(localStorage.getItem("spm_audits")!) : INITIAL_AUDIT;
  const notifications = localStorage.getItem("spm_notifications") ? JSON.parse(localStorage.getItem("spm_notifications")!) : INITIAL_NOTIFICATIONS;
  
  const kategoriSpms = localStorage.getItem("spm_kategori_spms") ? JSON.parse(localStorage.getItem("spm_kategori_spms")!) : INITIAL_KATEGORI_SPM;
  const sumberDanas = localStorage.getItem("spm_sumber_danas") ? JSON.parse(localStorage.getItem("spm_sumber_danas")!) : INITIAL_SUMBER_DANA;
  const jenisDokumens = localStorage.getItem("spm_jenis_dokumens") ? JSON.parse(localStorage.getItem("spm_jenis_dokumens")!) : INITIAL_JENIS_DOKUMEN;
  const bankPencairans = localStorage.getItem("spm_bank_pencairans") ? JSON.parse(localStorage.getItem("spm_bank_pencairans")!) : INITIAL_BANK_PENCAIRAN;

  // Sync to localstorage so it has a starting point
  if (!localStorage.getItem("spm_skpds")) {
    localStorage.setItem("spm_skpds", JSON.stringify(INITIAL_SKPD));
    localStorage.setItem("spm_users", JSON.stringify(INITIAL_USERS));
    localStorage.setItem("spm_pejabats", JSON.stringify(INITIAL_PEJABAT));
    localStorage.setItem("spm_settings", JSON.stringify(INITIAL_SETTINGS));
    localStorage.setItem("spm_spms", JSON.stringify(INITIAL_SPM));
    localStorage.setItem("spm_audits", JSON.stringify(INITIAL_AUDIT));
    localStorage.setItem("spm_notifications", JSON.stringify(INITIAL_NOTIFICATIONS));
    localStorage.setItem("spm_kategori_spms", JSON.stringify(INITIAL_KATEGORI_SPM));
    localStorage.setItem("spm_sumber_danas", JSON.stringify(INITIAL_SUMBER_DANA));
    localStorage.setItem("spm_jenis_dokumens", JSON.stringify(INITIAL_JENIS_DOKUMEN));
    localStorage.setItem("spm_bank_pencairans", JSON.stringify(INITIAL_BANK_PENCAIRAN));
  } else {
    // If some keys are missing, initialize them specifically
    if (!localStorage.getItem("spm_kategori_spms")) {
      localStorage.setItem("spm_kategori_spms", JSON.stringify(INITIAL_KATEGORI_SPM));
    }
    if (!localStorage.getItem("spm_sumber_danas")) {
      localStorage.setItem("spm_sumber_danas", JSON.stringify(INITIAL_SUMBER_DANA));
    }
    if (!localStorage.getItem("spm_jenis_dokumens")) {
      localStorage.setItem("spm_jenis_dokumens", JSON.stringify(INITIAL_JENIS_DOKUMEN));
    }
    if (!localStorage.getItem("spm_bank_pencairans")) {
      localStorage.setItem("spm_bank_pencairans", JSON.stringify(INITIAL_BANK_PENCAIRAN));
    }
  }

  return { skpds, users, pejabats, settings, spms, audits, notifications, kategoriSpms, sumberDanas, jenisDokumens, bankPencairans };
};

export const saveStoredData = (data: {
  skpds?: SKPD[];
  users?: User[];
  pejabats?: Pejabat[];
  settings?: SystemSettings;
  spms?: SPM[];
  audits?: AuditTrail[];
  notifications?: Notification[];
  kategoriSpms?: KategoriSpmItem[];
  sumberDanas?: SumberPembiayaanItem[];
  jenisDokumens?: JenisDokumenItem[];
  bankPencairans?: BankPencairanItem[];
}) => {
  if (typeof window === "undefined") return;
  if (data.skpds) localStorage.setItem("spm_skpds", JSON.stringify(data.skpds));
  if (data.users) localStorage.setItem("spm_users", JSON.stringify(data.users));
  if (data.pejabats) localStorage.setItem("spm_pejabats", JSON.stringify(data.pejabats));
  if (data.settings) localStorage.setItem("spm_settings", JSON.stringify(data.settings));
  if (data.spms) localStorage.setItem("spm_spms", JSON.stringify(data.spms));
  if (data.audits) localStorage.setItem("spm_audits", JSON.stringify(data.audits));
  if (data.notifications) localStorage.setItem("spm_notifications", JSON.stringify(data.notifications));
  if (data.kategoriSpms) localStorage.setItem("spm_kategori_spms", JSON.stringify(data.kategoriSpms));
  if (data.sumberDanas) localStorage.setItem("spm_sumber_danas", JSON.stringify(data.sumberDanas));
  if (data.jenisDokumens) localStorage.setItem("spm_jenis_dokumens", JSON.stringify(data.jenisDokumens));
  if (data.bankPencairans) localStorage.setItem("spm_bank_pencairans", JSON.stringify(data.bankPencairans));
};
