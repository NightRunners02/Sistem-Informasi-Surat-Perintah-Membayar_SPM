/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  ADMIN = "ADMIN",
  BUD = "BUD",
  PPK = "PPK",
  BENDAHARA = "BENDAHARA"
}

export enum SPMStatus {
  DRAFT = "Draft",
  MENUNGGU_UPLOAD = "Menunggu Upload",
  MENUNGGU_VERIFIKASI_PPK = "Menunggu Verifikasi PPK",
  DISETUJUI_PPK = "Disetujui PPK",
  MENUNGGU_VERIFIKASI_BUD = "Menunggu Verifikasi BUD",
  DITERIMA_BUD = "Diterima BUD",
  SP2D_TERBIT = "SP2D Terbit",
  SELESAI = "Selesai",
  REVISI_PPK = "Revisi PPK",
  DITOLAK_BUD = "Ditolak BUD"
}

export interface SKPD {
  id: string;
  kode_skpd: string;
  nama_skpd: string;
  alamat: string;
  telepon: string;
  email: string;
  pimpinan: string;
  status: "Aktif" | "Non-Aktif";
}

export interface User {
  id: string;
  username: string;
  password_hash: string;
  nama_lengkap: string;
  email: string;
  no_hp: string;
  role_id: UserRole;
  skpd_id: string; // Hubungan ke SKPD. Administrator tidak terikat SKPD (atau skpd_id = "ALL").
  foto?: string;
  last_login?: string;
  is_active: boolean;
}

export interface Role {
  id: UserRole;
  nama_role: string;
  deskripsi: string;
}

export type KategoriSPM = string;

export type SumberDana = string;

export interface KategoriSpmItem {
  id: string;
  kode_kategori: string;
  nama_kategori: string;
  deskripsi?: string;
  status: "Aktif" | "Non-Aktif";
}

export interface SumberPembiayaanItem {
  id: string;
  kode_sumber: string;
  nama_sumber: string;
  deskripsi?: string;
  status: "Aktif" | "Non-Aktif";
}

export interface JenisDokumenItem {
  id: string;
  kode_dokumen: string;
  nama_dokumen: string;
  deskripsi?: string;
  required: boolean;
  status: "Aktif" | "Non-Aktif";
}

export interface DokumenPersyaratan {
  id: string;
  nama_dokumen: string;
  required: boolean;
  file_name?: string;
  file_size?: string;
  status: "Belum Diupload" | "Lengkap" | "Perlu Revisi" | "Disetujui";
  catatan?: string;
  updated_at?: string;
}

export interface HistoriStatus {
  status: SPMStatus;
  tanggal: string;
  aktor: string;
  catatan?: string;
}

export interface SPM {
  id: string;
  nomor_spm: string;
  tanggal_spm: string;
  skpd_id: string;
  kategori: KategoriSPM;
  sumber_dana: SumberDana;
  nominal: number;
  potongan: number;
  netto: number;
  penerima: string;
  rekening_penerima: string;
  bank: string;
  uraian: string;
  status: SPMStatus;
  dokumen: DokumenPersyaratan[];
  histori: HistoriStatus[];
  nomor_sp2d?: string;
  tanggal_sp2d?: string;
  file_sp2d?: string;
  nominal_cair?: number;
  is_deleted?: boolean;
  deleted_at?: string;
}

export interface AuditTrail {
  id: string;
  timestamp: string;
  user_id: string;
  user_nama: string;
  role_nama: string;
  action: "Login" | "Logout" | "Tambah Data" | "Edit Data" | "Hapus Data" | "Upload File" | "Download File" | "Approval" | "Revisi/Penolakan";
  details: string;
}

export interface Notification {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  read: boolean;
  type: "info" | "success" | "warning" | "error";
  skpd_id?: string; // Null if for everyone or specific skpd
  role_target?: UserRole; // Target roles
}

export interface Pejabat {
  id: string;
  nama: string;
  nip: string;
  jabatan: string;
  skpd_id: string;
  is_aktif: boolean;
}

export interface SystemSettings {
  nama_aplikasi: string;
  tahun_anggaran: number;
  pemerintah_daerah: string;
  logo_url?: string;
  maintenance_mode: boolean;
  login_layout?: "hero_card" | "split_panel" | "glassmorphism" | "modern_government" | "enterprise" | "minimal";
  login_effect?: "rain" | "snow" | "particles" | "floating" | "gradient" | "none";
  login_animations_enabled?: boolean;
  login_background_url?: string;
  theme_color_primary?: string;
  theme_color_secondary?: string;
  theme_color_sidebar?: string;
  theme_color_header?: string;
  theme_color_login_btn?: string;
}

export interface BankPencairanItem {
  id: string;
  nama_bank: string;
  kode_bank: string;
  jenis_bank: string;
  status: "Aktif" | "Non-Aktif";
  tanggal_dibuat: string;
  keterangan?: string;
}

