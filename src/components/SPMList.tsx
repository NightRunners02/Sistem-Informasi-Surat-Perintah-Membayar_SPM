/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { SPM, SPMStatus, SKPD, User, UserRole, SystemSettings, KategoriSpmItem } from "../types";
import { Search, Filter, Plus, FileText, ChevronRight, AlertCircle, RefreshCw, Trash2, Eye, ShieldAlert, CheckCircle2 } from "lucide-react";

interface SPMListProps {
  currentUser: User;
  skpds: SKPD[];
  spms: SPM[];
  onAddNewSPM: () => void;
  onEditSPM: (spm: SPM) => void;
  onDeleteSPM: (id: string) => void;
  onSelectSPMDetail: (spm: SPM) => void;
  initialStatusFilter?: SPMStatus | "ALL";
  settings?: SystemSettings | null;
  kategoriSpms?: KategoriSpmItem[];
}

export const SPMList: React.FC<SPMListProps> = ({
  currentUser,
  skpds,
  spms,
  onAddNewSPM,
  onEditSPM,
  onDeleteSPM,
  onSelectSPMDetail,
  initialStatusFilter = "ALL",
  settings,
  kategoriSpms
}) => {
  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<SPMStatus | "ALL">(initialStatusFilter);
  const [skpdFilter, setSkpdFilter] = useState<string>(
    (currentUser.role_id === UserRole.BENDAHARA || currentUser.role_id === UserRole.PPK) && currentUser.skpd_id
      ? currentUser.skpd_id
      : "ALL"
  );
  const [kategoriFilter, setKategoriFilter] = useState<string>("ALL");

  // Pagination & Deletion Dialog States
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDeleteSpm, setPendingDeleteSpm] = useState<SPM | null>(null);
  const [confirmTextInput, setConfirmTextInput] = useState("");
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Reset page when any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, skpdFilter, kategoriFilter]);

  // Is writing locked due to Offline status?
  const isSystemOffline = settings?.maintenance_mode === true;
  const isRestrictedRole = currentUser.role_id !== UserRole.ADMIN;
  const isWritingLocked = isSystemOffline && isRestrictedRole;

  // Format IDR Helper
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  // Get only SPMs that this user role has rights to view
  const getAuthorizedSPMs = () => {
    if (currentUser.role_id === UserRole.ADMIN || currentUser.role_id === UserRole.BUD) {
      return spms;
    }
    // Bendahara and PPK can only see their own SKPD's SPMs
    return spms.filter((s) => s.skpd_id === currentUser.skpd_id);
  };

  const authorizedSPMs = getAuthorizedSPMs();

  // Filter application
  const filteredSPMs = authorizedSPMs.filter((s) => {
    const activeSKPD = skpds.find((inst) => inst.id === s.skpd_id);
    const matchesSearch =
      s.nomor_spm.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.penerima.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.uraian.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "ALL" 
      ? true 
      : (statusFilter === SPMStatus.SP2D_TERBIT || statusFilter === SPMStatus.SELESAI)
        ? (s.status === SPMStatus.SP2D_TERBIT || s.status === SPMStatus.SELESAI)
        : s.status === statusFilter;
    const matchesSKPD = skpdFilter === "ALL" ? true : s.skpd_id === skpdFilter;
    const matchesKategori = kategoriFilter === "ALL" ? true : s.kategori === kategoriFilter;

    return matchesSearch && matchesStatus && matchesSKPD && matchesKategori;
  });

  return (
    <div id="spm-list-section" className="space-y-4 text-left">
      
      {/* Offline Alert Banner */}
      {isSystemOffline && (
        <div id="spm-offline-banner" className="bg-rose-50 border border-red-200 rounded-xl p-4 flex gap-3 text-slate-800 dark:text-slate-100 animate-fade-in shadow-xs text-left">
          <div className="bg-red-50 text-red-600 p-2 rounded-lg shrink-0 h-10 w-10 flex items-center justify-center">
            <ShieldAlert className="h-5 w-5 animate-pulse" />
          </div>
          <div className="text-left">
            <h4 className="text-xs font-extrabold text-red-800">Status Sistem Transaksi: OFFLINE</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Seluruh operasi penulisan transaksi SPM (input data baru, pengubahan draft, pembatalan, maupun penandatanganan verifikasi/evaluasi oleh pejabat PPK dan BUD) <strong className="text-slate-800 dark:text-slate-100 font-bold">saat ini dinonaktifkan sementara</strong> oleh Administrator Daerah. Silakan beralih kembali ke peran ADMINISTRATOR untuk mengaktifkan status server atau hubungi BPKAD Bidang Perbendaharaan Daerah.
            </p>
          </div>
        </div>
      )}

      {/* Title & Add Primary Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Daftar Surat Perintah Membayar (SPM)</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Daftar pengajuan SPM digital untuk verifikasi persetujuan pimpinan dan Kuasa BUD.
          </p>
        </div>
        {currentUser.role_id === UserRole.BENDAHARA && (
          <button
            id="btn-create-spm-trigger"
            onClick={onAddNewSPM}
            disabled={isWritingLocked}
            className={`px-4 py-2 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition hover:shadow ${
              isWritingLocked
                ? "bg-slate-350 border border-slate-300 dark:border-slate-600 text-slate-400 cursor-not-allowed opacity-60"
                : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
            }`}
          >
            <Plus className="h-4 w-4" />
            <span>Buat SPM Baru {isWritingLocked && "(Kunci Offline)"}</span>
          </button>
        )}
      </div>

      {/* Filter Toolbar Container */}
      <div id="filter-toolbar" className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Search Input bar */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
            <Search className="h-4 w-4" />
          </span>
          <input
            id="search-spm-input"
            type="text"
            placeholder="Cari No. SPM / Uraian / Penerima..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Status Dropdown */}
        <div>
          <select
            id="filter-status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">Semua Alur Status</option>
            {Object.values(SPMStatus).map((statusVal) => (
              <option key={statusVal} value={statusVal}>
                {statusVal}
              </option>
            ))}
          </select>
        </div>

        {/* SKPD selection */}
        <div>
          <select
            id="filter-skpd-select"
            value={skpdFilter}
            onChange={(e) => setSkpdFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">Semua SKPD Instansi</option>
            {skpds.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama_skpd}
              </option>
            ))}
          </select>
        </div>

        {/* Category select */}
        <div>
          <select
            id="filter-kategori-select"
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">Semua Kategori SPM</option>
            {kategoriSpms && kategoriSpms.length > 0 ? (
              kategoriSpms.filter(k => k.status === "Aktif").map((k) => (
                <option key={k.id} value={k.nama_kategori}>
                  {k.nama_kategori}
                </option>
              ))
            ) : (
              <>
                <option value="UP">UP - Uang Persediaan</option>
                <option value="GU">GU - Ganti Uang</option>
                <option value="TU">TU - Tambahan Uang</option>
                <option value="LS Gaji">LS Gaji</option>
                <option value="LS Barang Jasa">LS Barang Jasa</option>
                <option value="Hibah">Hibah</option>
                <option value="Bantuan Sosial">Bantuan Sosial</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Main Results Table */}
      <div id="spm-list-results" className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {filteredSPMs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <AlertCircle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-600 dark:text-slate-300">Tidak ada data SPM ditemukan</p>
            <p className="mt-1">Coba sesuaikan kata kunci pencarian atau bersihkan filter di atas.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[850px] border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-100">
                  <th className="p-4 w-[20%] text-left">Nomor SPM & Urusan</th>
                  <th className="p-4 w-[25%] text-left">SKPD Pembuat</th>
                  <th className="p-4 w-[15%] text-left">Nilai Bruto & Potongan</th>
                  <th className="p-4 w-[15%] text-left">Kategori / Sumber Dana</th>
                  <th className="p-4 w-[15%] text-left">Status Workflow</th>
                  <th className="p-4 w-[10%] text-center">Aksi / Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(() => {
                  const itemsPerPage = 10;
                  const totalPages = Math.ceil(filteredSPMs.length / itemsPerPage) || 1;
                  const startIndex = (currentPage - 1) * itemsPerPage;
                  const paginatedSPMs = filteredSPMs.slice(startIndex, startIndex + itemsPerPage);

                  return paginatedSPMs.map((s) => {
                    const instansi = skpds.find((x) => x.id === s.skpd_id);
                    
                    // Color picker based on status
                    let statusBg = "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800";
                    if (s.status === SPMStatus.DRAFT || s.status === SPMStatus.MENUNGGU_UPLOAD) {
                      statusBg = "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800";
                    } else if (s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK || s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD) {
                      statusBg = "bg-amber-50 text-amber-700 border-amber-200/80";
                    } else if (s.status === SPMStatus.DISETUJUI_PPK || s.status === SPMStatus.DITERIMA_BUD) {
                      statusBg = "bg-blue-50 text-blue-700 border-blue-200/80";
                    } else if (s.status === SPMStatus.SP2D_TERBIT || s.status === SPMStatus.SELESAI) {
                      statusBg = "bg-emerald-50 text-emerald-700 border-emerald-200/80";
                    } else if (s.status === SPMStatus.REVISI_PPK || s.status === SPMStatus.DITOLAK_BUD) {
                      statusBg = "bg-red-50 text-red-700 border-red-200/80";
                    }

                    // Contextual suggestions of action label
                    let actionLabel = "Buka Detail";
                    let highlightAction = false;
                    
                    if (!isWritingLocked) {
                      if (currentUser.role_id === UserRole.PPK && s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK) {
                        actionLabel = "Verifikasi PPK";
                        highlightAction = true;
                      } else if (currentUser.role_id === UserRole.BUD) {
                        if (s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD) {
                          actionLabel = "Evaluasi BUD";
                          highlightAction = true;
                        } else if (s.status === SPMStatus.DITERIMA_BUD) {
                          actionLabel = "Terbitkan SP2D";
                          highlightAction = true;
                        }
                      } else if (currentUser.role_id === UserRole.BENDAHARA) {
                        if (s.status === SPMStatus.DRAFT || s.status === SPMStatus.MENUNGGU_UPLOAD) {
                          actionLabel = "Lengkapi File";
                          highlightAction = true;
                        } else if (s.status === SPMStatus.REVISI_PPK || s.status === SPMStatus.DITOLAK_BUD) {
                          actionLabel = "Perbaiki Revisi";
                          highlightAction = true;
                        }
                      }
                    }

                    const canModify = currentUser.role_id === UserRole.ADMIN || 
                      (!isWritingLocked && currentUser.role_id === UserRole.BENDAHARA && 
                        (s.status === SPMStatus.DRAFT || s.status === SPMStatus.MENUNGGU_UPLOAD || s.status === SPMStatus.REVISI_PPK));

                    return (
                      <tr
                        key={s.id}
                        id={`spm-row-${s.id}`}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition duration-150 align-top text-left"
                      >
                        {/* Nomor SPM & Uraian */}
                        <td className="p-4 text-left">
                          <div className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-1 font-mono text-left font-bold text-[11px]" title={s.nomor_spm}>
                            {s.nomor_spm || "Nomor Draft Baru"}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed text-left" title={s.uraian}>
                            {s.uraian}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1 text-left">Tanggal: {s.tanggal_spm}</div>
                        </td>

                        {/* SKPD / Pembuat */}
                        <td className="p-4 text-left">
                          <span className="font-semibold text-slate-800 dark:text-slate-100 text-[11px] block leading-snug">
                            {instansi?.nama_skpd || "Dinas Pemda Daerah"}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">
                            Kode SKPD: {instansi?.kode_skpd}
                          </span>
                        </td>

                        {/* Nilai nominal & Potongan */}
                        <td className="p-4 text-left">
                          <div className="font-bold text-slate-800 dark:text-slate-100 text-[11px]">{formatRupiah(s.nominal)}</div>
                          {s.potongan > 0 && (
                            <div className="text-[9px] text-red-500 font-medium mt-0.5" title="Nilai Potongan">
                              Potongan: {formatRupiah(s.potongan)}
                            </div>
                          )}
                          <div className="text-[9px] text-emerald-600 font-bold mt-0.5" title="Nilai Netto">
                            Netto: {formatRupiah(s.netto)}
                          </div>
                        </td>

                        {/* Kategori & Sumber Dana */}
                        <td className="p-4 text-left">
                          <div className="font-bold text-slate-700 dark:text-slate-200 text-[10px] font-mono">
                            Mekanisme: {s.kategori}
                          </div>
                          <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                            Sumber Dana: <span className="text-blue-600 font-bold">{s.sumber_dana}</span>
                          </div>
                        </td>

                        {/* Status Workflow */}
                        <td className="p-4 text-left">
                          <span className={`inline-block border px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBg}`}>
                            {s.status}
                          </span>
                          {/* Notes snippet if there is any revision */}
                          {s.histori[s.histori.length - 1]?.catatan && (s.status === SPMStatus.REVISI_PPK || s.status === SPMStatus.DITOLAK_BUD) && (
                            <div className="mt-1.5 p-1.5 bg-red-50 text-[10px] text-red-700 rounded border border-red-100 max-w-[150px] line-clamp-2 text-left" title={s.histori[s.histori.length - 1].catatan}>
                              Revisi: {s.histori[s.histori.length - 1].catatan}
                            </div>
                          )}
                        </td>

                        {/* Action buttons */}
                        <td className="p-4 text-center">
                          <div className="flex flex-col gap-1.5 items-center justify-center">
                            <button
                              id={`actions-detail-spm-${s.id}`}
                              onClick={() => onSelectSPMDetail(s)}
                              className={`w-full py-1 px-2.5 rounded text-[10px] font-bold text-center border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                highlightAction
                                  ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
                                  : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:bg-slate-800/80"
                              }`}
                            >
                              <Eye className="h-3 w-3" />
                              <span>{actionLabel}</span>
                            </button>

                            {/* Give Bendahara or Admin options to delete or edit */}
                            {canModify && (
                              <div className="flex gap-1.5 w-full">
                                <button
                                  id={`quickedit-spm-${s.id}`}
                                  onClick={() => onEditSPM(s)}
                                  className="w-1/2 py-1 text-[10px] font-semibold text-center rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  id={`delete-spm-${s.id}`}
                                  onClick={() => {
                                    setPendingDeleteSpm(s);
                                    setConfirmTextInput("");
                                  }}
                                  className="w-1/2 py-1 text-[10px] font-semibold text-center rounded border border-red-200 text-red-500 hover:bg-rose-50 hover:border-red-300 transition cursor-pointer flex items-center justify-center text-rose-600"
                                  title="Hapus SPM"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>
        )}

        {/* Premium Pagination Toolbar */}
        {filteredSPMs.length > 0 && (
          <div className="bg-slate-50 dark:bg-slate-800 p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="text-slate-500 dark:text-slate-400 font-medium text-left">
              Menampilkan <span className="font-bold text-slate-700 dark:text-slate-200">{(currentPage - 1) * 10 + 1}</span> sampai <span className="font-bold text-slate-700 dark:text-slate-200">{Math.min(currentPage * 10, filteredSPMs.length)}</span> dari <span className="font-bold text-slate-700 dark:text-slate-200">{filteredSPMs.length}</span> Data Terfilter <span className="text-slate-300">•</span> Total Sistem: <span className="font-bold text-emerald-700">{spms.length} SPM</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                id="pagination-first"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                  currentPage === 1
                    ? "bg-slate-100 dark:bg-slate-800/80 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                }`}
              >
                &laquo; Pertama
              </button>
              <button
                id="pagination-prev"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                  currentPage === 1
                    ? "bg-slate-100 dark:bg-slate-800/80 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                }`}
              >
                &lsaquo; Sblmnya
              </button>
              <span className="px-3.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold rounded-lg text-[11px]">
                Halaman {currentPage} dari {Math.ceil(filteredSPMs.length / 10) || 1}
              </span>
              <button
                id="pagination-next"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(filteredSPMs.length / 10) || 1))}
                disabled={currentPage === (Math.ceil(filteredSPMs.length / 10) || 1)}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                  currentPage === (Math.ceil(filteredSPMs.length / 10) || 1)
                    ? "bg-slate-100 dark:bg-slate-800/80 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                }`}
              >
                Berikutnya &rsaquo;
              </button>
              <button
                id="pagination-last"
                onClick={() => setCurrentPage(Math.ceil(filteredSPMs.length / 10) || 1)}
                disabled={currentPage === (Math.ceil(filteredSPMs.length / 10) || 1)}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                  currentPage === (Math.ceil(filteredSPMs.length / 10) || 1)
                    ? "bg-slate-100 dark:bg-slate-800/80 text-slate-400 border-slate-300 dark:border-slate-600 pointer-events-none cursor-not-allowed"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                }`}
              >
                Terakhir &raquo;
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Success Toast Notification */}
      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 z-55 bg-emerald-600 text-white border border-emerald-500 rounded-xl px-4 py-3.5 shadow-2xl flex items-center gap-3 animate-slide-up text-left">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-white" />
          <div className="text-left">
            <span className="font-bold text-xs block">Transaksi SPM Dihapus</span>
            <span className="text-[10px] text-emerald-100 block">Status diubah menjadi Terhapus (Soft Delete) & kalkulasi disinkronkan.</span>
          </div>
        </div>
      )}

      {/* Modern custom modal for deletion confirm */}
      {pendingDeleteSpm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div 
            id="spm-delete-confirm-dialog"
            className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-2xl border border-rose-100 overflow-hidden shadow-2xl flex flex-col animate-fade-in text-left"
          >
            {/* Warning top accent */}
            <div className="bg-gradient-to-r from-red-600 to-rose-600 px-6 py-4 text-white flex items-center gap-2.5 text-left">
              <Trash2 className="h-5 w-5 text-white" />
              <h3 className="text-sm font-bold tracking-tight">Konfirmasi Penghapusan Transaksi SPM (Soft Delete)</h3>
            </div>

            {/* Warning Content body */}
            <div className="p-6 space-y-4 text-left">
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-800 leading-relaxed space-y-1 text-left">
                <span className="font-extrabold block uppercase tracking-wide text-[10px] text-red-700 text-left">Peringatan Kepatuhan Finansial:</span>
                <span className="block text-[11px] text-left">
                  Tindakan ini akan membatalkan pengajuan dan menonaktifkan dokumen dari aliran workflow verifikasi. Anggaran, statistik nominal transaksi baru, nominal bersih (netto) di Dashboard serta rekap laporan daerah akan berkurang dan <strong className="text-red-950 font-extrabold">direkalkulasi secara real-time</strong>.
                </span>
              </div>

              {/* Transaction details block */}
              <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs text-slate-700 dark:text-slate-200 space-y-2 text-left">
                <span className="font-bold text-slate-800 dark:text-slate-100 text-[11px] block border-b border-slate-200 dark:border-slate-800 pb-1.5 text-left">Rincian Dokumen yang Akan Dihapus:</span>
                <table className="w-full text-[11px] text-left">
                  <tbody>
                    <tr className="text-left">
                      <td className="py-0.5 text-slate-400 w-1/3">No. SPM:</td>
                      <td className="py-0.5 font-mono text-slate-800 dark:text-slate-100 font-bold">{pendingDeleteSpm.nomor_spm}</td>
                    </tr>
                    <tr className="text-left">
                      <td className="py-0.5 text-slate-400">Instansi SKPD:</td>
                      <td className="py-0.5 font-semibold text-slate-800 dark:text-slate-100">{skpds.find(inst => inst.id === pendingDeleteSpm.skpd_id)?.nama_skpd || "Dinas Pemda"}</td>
                    </tr>
                    <tr className="text-left">
                      <td className="py-0.5 text-slate-400">Pihak Ketiga (Penerima):</td>
                      <td className="py-0.5 text-slate-850 font-medium">{pendingDeleteSpm.penerima}</td>
                    </tr>
                    <tr className="text-left">
                      <td className="py-0.5 text-slate-400">Jenis Belanja SPM:</td>
                      <td className="py-0.5 text-slate-705 font-mono text-[10px]">{pendingDeleteSpm.kategori} ({pendingDeleteSpm.sumber_dana})</td>
                    </tr>
                    <tr className="text-left">
                      <td className="py-0.5 text-slate-400">Nominal Bruto (Anggaran):</td>
                      <td className="py-0.5 font-extrabold text-red-600">{formatRupiah(pendingDeleteSpm.nominal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Requirement Double Step Confirmation inputs */}
              <div className="space-y-2 text-left">
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  Sistem Otoritas Keamanan: Ketik <span className="text-red-600 font-extrabold">HAPUS</span> di bawah ini untuk mengonfirmasi:
                </label>
                <input
                  id="delete-spm-input-confirm"
                  type="text"
                  placeholder="Ketik HAPUS"
                  value={confirmTextInput}
                  onChange={(e) => setConfirmTextInput(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-red-500 font-extrabold text-center tracking-widest"
                />
              </div>
            </div>

            {/* Interaction buttons footer */}
            <div className="bg-slate-50 dark:bg-slate-800 px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3 text-left">
              <button
                id="btn-cancel-delete-spm"
                type="button"
                onClick={() => {
                  setPendingDeleteSpm(null);
                  setConfirmTextInput("");
                }}
                className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                id="btn-confirm-delete-spm-permanently"
                type="button"
                disabled={confirmTextInput !== "HAPUS"}
                onClick={() => {
                  if (confirmTextInput === "HAPUS") {
                    onDeleteSPM(pendingDeleteSpm.id);
                    setPendingDeleteSpm(null);
                    setConfirmTextInput("");
                    setShowSuccessToast(true);
                    setTimeout(() => setShowSuccessToast(false), 3500);
                  }
                }}
                className={`px-4 py-2 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 border transition ${
                  confirmTextInput === "HAPUS"
                    ? "bg-red-600 hover:bg-red-700 border-red-600 hover:shadow cursor-pointer"
                    : "bg-slate-200 border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed"
                }`}
              >
                <Trash2 className="h-4 w-4" />
                <span>Simpan & Hapus Transaksi (Soft Delete)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
