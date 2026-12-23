/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { SPM, SPMStatus, SKPD, User, UserRole, SystemSettings, KategoriSpmItem } from "../types";
import { Search, Plus, AlertCircle, Trash2, Eye, ShieldAlert, CheckCircle2 } from "lucide-react";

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
  const isSkpdScoped =
    currentUser.role_id === UserRole.BENDAHARA || currentUser.role_id === UserRole.PPK;

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<SPMStatus | "ALL">(initialStatusFilter);
  const [skpdFilter, setSkpdFilter] = useState<string>(
    isSkpdScoped && currentUser.skpd_id ? currentUser.skpd_id : "ALL"
  );
  const [kategoriFilter, setKategoriFilter] = useState<string>("ALL");

  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDeleteSpm, setPendingDeleteSpm] = useState<SPM | null>(null);
  const [confirmTextInput, setConfirmTextInput] = useState("");
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Sync status filter when navigating from Dashboard
  useEffect(() => {
    setStatusFilter(initialStatusFilter);
  }, [initialStatusFilter]);

  // Sync SKPD filter when switching user role
  useEffect(() => {
    if (isSkpdScoped && currentUser.skpd_id) {
      setSkpdFilter(currentUser.skpd_id);
    } else {
      setSkpdFilter("ALL");
    }
  }, [currentUser.id, currentUser.role_id, currentUser.skpd_id, isSkpdScoped]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, skpdFilter, kategoriFilter]);

  const isSystemOffline = settings?.maintenance_mode === true;
  const isRestrictedRole = currentUser.role_id !== UserRole.ADMIN;
  const isWritingLocked = isSystemOffline && isRestrictedRole;

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const authorizedSPMs =
    currentUser.role_id === UserRole.ADMIN || currentUser.role_id === UserRole.BUD
      ? spms
      : spms.filter((s) => s.skpd_id === currentUser.skpd_id);

  const filteredSPMs = authorizedSPMs.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      s.nomor_spm.toLowerCase().includes(q) ||
      s.penerima.toLowerCase().includes(q) ||
      s.uraian.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === "ALL"
        ? true
        : statusFilter === SPMStatus.SP2D_TERBIT || statusFilter === SPMStatus.SELESAI
          ? s.status === SPMStatus.SP2D_TERBIT || s.status === SPMStatus.SELESAI
          : s.status === statusFilter;
    const matchesSKPD = skpdFilter === "ALL" ? true : s.skpd_id === skpdFilter;
    const matchesKategori = kategoriFilter === "ALL" ? true : s.kategori === kategoriFilter;

    return matchesSearch && matchesStatus && matchesSKPD && matchesKategori;
  });

  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(filteredSPMs.length / itemsPerPage));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * itemsPerPage;
  const paginatedSPMs = filteredSPMs.slice(startIndex, startIndex + itemsPerPage);

  const getStatusMeta = (s: SPM) => {
    let statusBg = "bg-slate-100 text-slate-700 border-slate-200";
    if (s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK || s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD) {
      statusBg = "bg-amber-50 text-amber-700 border-amber-200";
    } else if (s.status === SPMStatus.DISETUJUI_PPK || s.status === SPMStatus.DITERIMA_BUD) {
      statusBg = "bg-blue-50 text-blue-700 border-blue-200";
    } else if (s.status === SPMStatus.SP2D_TERBIT || s.status === SPMStatus.SELESAI) {
      statusBg = "bg-emerald-50 text-emerald-700 border-emerald-200";
    } else if (s.status === SPMStatus.REVISI_PPK || s.status === SPMStatus.DITOLAK_BUD) {
      statusBg = "bg-red-50 text-red-700 border-red-200";
    }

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
        } else if (s.status === SPMStatus.SP2D_TERBIT) {
          actionLabel = "Arsipkan";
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

    const canModify =
      currentUser.role_id === UserRole.ADMIN ||
      (!isWritingLocked &&
        currentUser.role_id === UserRole.BENDAHARA &&
        s.skpd_id === currentUser.skpd_id &&
        (s.status === SPMStatus.DRAFT ||
          s.status === SPMStatus.MENUNGGU_UPLOAD ||
          s.status === SPMStatus.REVISI_PPK));

    return { statusBg, actionLabel, highlightAction, canModify };
  };

  return (
    <div id="spm-list-section" className="space-y-4 text-left w-full min-w-0">
      {/* Offline / Maintenance Banner */}
      {isSystemOffline && (
        <div
          id="spm-offline-banner"
          className="bg-rose-50 border border-red-200 rounded-xl p-4 flex gap-3 text-slate-800 animate-fade-in shadow-xs"
        >
          <div className="bg-red-100 text-red-600 p-2 rounded-lg shrink-0 h-10 w-10 flex items-center justify-center">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-extrabold text-red-800">Status Sistem Transaksi: MODE PEMELIHARAAN</h4>
            <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
              Operasi penulisan transaksi SPM sementara dinonaktifkan oleh Administrator Daerah untuk non-admin. Hubungi Administrator atau BPKAD untuk informasi lebih lanjut.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800">Daftar Surat Perintah Membayar (SPM)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar pengajuan SPM digital untuk verifikasi, validasi, pencairan, dan penerbitan SP2D.
          </p>
        </div>
        {(currentUser.role_id === UserRole.BENDAHARA || currentUser.role_id === UserRole.ADMIN) && (
          <button
            id="btn-create-spm-trigger"
            type="button"
            onClick={onAddNewSPM}
            disabled={isWritingLocked}
            className={`w-full sm:w-auto min-h-[42px] px-4 py-2 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition shrink-0 ${
              isWritingLocked
                ? "bg-slate-300 border border-slate-300 text-slate-500 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
            }`}
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Buat SPM Baru {isWritingLocked && "(Terkunci)"}</span>
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div
        id="filter-toolbar"
        className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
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
            className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div>
          <select
            id="filter-status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as SPMStatus | "ALL")}
            className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">Semua Alur Status</option>
            {Object.values(SPMStatus).map((statusVal) => (
              <option key={statusVal} value={statusVal}>
                {statusVal}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            id="filter-skpd-select"
            value={skpdFilter}
            disabled={isSkpdScoped}
            onChange={(e) => setSkpdFilter(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-100 disabled:text-slate-500"
          >
            {!isSkpdScoped && <option value="ALL">Semua SKPD Instansi</option>}
            {skpds
              .filter((s) => !isSkpdScoped || s.id === currentUser.skpd_id)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama_skpd}
                </option>
              ))}
          </select>
        </div>

        <div>
          <select
            id="filter-kategori-select"
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">Semua Kategori SPM</option>
            {kategoriSpms && kategoriSpms.length > 0 ? (
              kategoriSpms
                .filter((k) => k.status === "Aktif")
                .map((k) => (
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

      {/* Results Container */}
      <div id="spm-list-results" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredSPMs.length === 0 ? (
          <div className="p-10 sm:p-12 text-center text-slate-500 text-xs">
            <AlertCircle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-700">Tidak ada data SPM ditemukan</p>
            <p className="mt-1">Coba sesuaikan kata kunci pencarian atau bersihkan filter di atas.</p>
          </div>
        ) : (
          <>
            {/* Mobile Card Layout */}
            <div className="md:hidden divide-y divide-slate-100">
              {paginatedSPMs.map((s) => {
                const instansi = skpds.find((x) => x.id === s.skpd_id);
                const { statusBg, actionLabel, highlightAction, canModify } = getStatusMeta(s);
                const lastNote = s.histori[s.histori.length - 1]?.catatan;

                return (
                  <div key={s.id} className="p-4 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="font-mono font-bold text-slate-800 text-[11px] break-all">
                          {s.nomor_spm || "Nomor Draft Baru"}
                        </div>
                        <div className="text-[11px] font-medium text-slate-600 mt-0.5">
                          {instansi?.nama_skpd || "Dinas Pemda"}
                        </div>
                      </div>
                      <span className={`inline-block border px-2 py-0.5 rounded-full text-[9px] font-bold shrink-0 whitespace-nowrap ${statusBg}`}>
                        {s.status}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{s.uraian}</p>

                    <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Bruto / Netto</span>
                        <span className="font-mono font-bold text-slate-800 block text-[11px]">{formatRupiah(s.nominal)}</span>
                        <span className="font-mono font-semibold text-emerald-700 block text-[10px]">Netto: {formatRupiah(s.netto)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Kategori / Sumber</span>
                        <span className="font-semibold text-slate-700 block text-[11px]">{s.kategori}</span>
                        <span className="text-blue-600 font-bold block text-[10px]">{s.sumber_dana}</span>
                      </div>
                    </div>

                    {lastNote && (s.status === SPMStatus.REVISI_PPK || s.status === SPMStatus.DITOLAK_BUD) && (
                      <div className="p-2 bg-red-50 text-[10px] text-red-700 rounded border border-red-100">
                        Catatan: {lastNote}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onSelectSPMDetail(s)}
                        className={`flex-1 min-h-[38px] px-3 py-2 rounded-lg text-[11px] font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          highlightAction
                            ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{actionLabel}</span>
                      </button>

                      {canModify && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditSPM(s)}
                            className="min-h-[38px] px-3 py-2 text-[11px] font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label="Hapus SPM"
                            onClick={() => {
                              setPendingDeleteSpm(s);
                              setConfirmTextInput("");
                            }}
                            className="min-h-[38px] min-w-[38px] px-2.5 py-2 rounded-lg border border-red-200 text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden md:block overflow-x-auto table-scroll-container">
              <table className="w-full text-left text-xs min-w-[850px] border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <th className="p-4 w-[20%] text-left">Nomor SPM &amp; Urusan</th>
                    <th className="p-4 w-[23%] text-left">SKPD Pembuat</th>
                    <th className="p-4 w-[16%] text-left">Nilai Bruto &amp; Potongan</th>
                    <th className="p-4 w-[15%] text-left">Kategori / Sumber Dana</th>
                    <th className="p-4 w-[15%] text-left">Status Workflow</th>
                    <th className="p-4 w-[11%] text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedSPMs.map((s) => {
                    const instansi = skpds.find((x) => x.id === s.skpd_id);
                    const { statusBg, actionLabel, highlightAction, canModify } = getStatusMeta(s);

                    return (
                      <tr key={s.id} id={`spm-row-${s.id}`} className="hover:bg-slate-50 transition align-top text-left">
                        <td className="p-4">
                          <div className="font-mono font-bold text-slate-800 text-[11px] line-clamp-1" title={s.nomor_spm}>
                            {s.nomor_spm || "Nomor Draft Baru"}
                          </div>
                          <div className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed" title={s.uraian}>
                            {s.uraian}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-1">Tanggal: {s.tanggal_spm}</div>
                        </td>

                        <td className="p-4">
                          <span className="font-semibold text-slate-800 text-[11px] block leading-snug">
                            {instansi?.nama_skpd || "Dinas Pemda Daerah"}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">
                            Kode SKPD: {instansi?.kode_skpd}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="font-bold text-slate-800 text-[11px] font-mono">{formatRupiah(s.nominal)}</div>
                          {s.potongan > 0 && (
                            <div className="text-[9px] text-red-600 font-medium mt-0.5 font-mono">
                              Potongan: {formatRupiah(s.potongan)}
                            </div>
                          )}
                          <div className="text-[9px] text-emerald-700 font-bold mt-0.5 font-mono">
                            Netto: {formatRupiah(s.netto)}
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="font-bold text-slate-700 text-[10px] font-mono">{s.kategori}</div>
                          <div className="text-[9px] text-slate-500 mt-0.5 font-medium">
                            Sumber: <span className="text-blue-600 font-bold">{s.sumber_dana}</span>
                          </div>
                        </td>

                        <td className="p-4">
                          <span className={`inline-block border px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBg}`}>
                            {s.status}
                          </span>
                          {s.histori[s.histori.length - 1]?.catatan &&
                            (s.status === SPMStatus.REVISI_PPK || s.status === SPMStatus.DITOLAK_BUD) && (
                              <div
                                className="mt-1.5 p-1.5 bg-red-50 text-[10px] text-red-700 rounded border border-red-100 max-w-[160px] line-clamp-2"
                                title={s.histori[s.histori.length - 1].catatan}
                              >
                                Revisi: {s.histori[s.histori.length - 1].catatan}
                              </div>
                            )}
                        </td>

                        <td className="p-4 text-center">
                          <div className="flex flex-col gap-1.5 items-center justify-center">
                            <button
                              id={`actions-detail-spm-${s.id}`}
                              type="button"
                              onClick={() => onSelectSPMDetail(s)}
                              className={`w-full py-1.5 px-2.5 rounded text-[10px] font-bold text-center border transition cursor-pointer flex items-center justify-center gap-1 ${
                                highlightAction
                                  ? "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
                                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              <Eye className="h-3 w-3 shrink-0" />
                              <span>{actionLabel}</span>
                            </button>

                            {canModify && (
                              <div className="flex gap-1.5 w-full">
                                <button
                                  id={`quickedit-spm-${s.id}`}
                                  type="button"
                                  onClick={() => onEditSPM(s)}
                                  className="w-1/2 py-1 text-[10px] font-semibold text-center rounded border border-slate-200 text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  id={`delete-spm-${s.id}`}
                                  type="button"
                                  onClick={() => {
                                    setPendingDeleteSpm(s);
                                    setConfirmTextInput("");
                                  }}
                                  className="w-1/2 py-1 text-[10px] font-semibold text-center rounded border border-red-200 text-rose-600 hover:bg-rose-50 transition cursor-pointer flex items-center justify-center"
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
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Pagination */}
        {filteredSPMs.length > 0 && (
          <div className="bg-slate-50 p-3.5 sm:p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="text-slate-600 font-medium text-center sm:text-left">
              Menampilkan <span className="font-bold text-slate-800">{startIndex + 1}</span>–
              <span className="font-bold text-slate-800">{Math.min(startIndex + itemsPerPage, filteredSPMs.length)}</span> dari{" "}
              <span className="font-bold text-slate-800">{filteredSPMs.length}</span> data
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                id="pagination-first"
                type="button"
                onClick={() => setCurrentPage(1)}
                disabled={activePage === 1}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 cursor-pointer"
              >
                &laquo;
              </button>
              <button
                id="pagination-prev"
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={activePage === 1}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 cursor-pointer"
              >
                &lsaquo; Sblmnya
              </button>
              <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold rounded-lg text-[11px]">
                {activePage} / {totalPages}
              </span>
              <button
                id="pagination-next"
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={activePage === totalPages}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 cursor-pointer"
              >
                Lanjut &rsaquo;
              </button>
              <button
                id="pagination-last"
                type="button"
                onClick={() => setCurrentPage(totalPages)}
                disabled={activePage === totalPages}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 cursor-pointer"
              >
                &raquo;
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 bg-emerald-600 text-white border border-emerald-500 rounded-xl px-4 py-3 shadow-2xl flex items-center gap-3 text-left">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-white" />
          <div>
            <span className="font-bold text-xs block">Transaksi SPM Dihapus</span>
            <span className="text-[10px] text-emerald-100 block">Status diubah menjadi Soft Delete dan audit trail tercatat.</span>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDeleteSpm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto">
          <div
            id="spm-delete-confirm-dialog"
            className="bg-white max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-rose-100 shadow-2xl flex flex-col animate-fade-in text-left my-auto"
          >
            <div className="bg-gradient-to-r from-red-600 to-rose-600 px-5 py-4 text-white flex items-center gap-2.5 shrink-0">
              <Trash2 className="h-5 w-5 shrink-0" />
              <h3 className="text-sm font-bold tracking-tight">Konfirmasi Penghapusan Transaksi SPM</h3>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-xs text-rose-800 leading-relaxed space-y-1">
                <span className="font-extrabold block uppercase tracking-wide text-[10px] text-red-700">
                  Peringatan Kepatuhan Finansial:
                </span>
                <span className="block text-[11px]">
                  Tindakan ini menonaktifkan dokumen secara soft delete sehingga histori audit tetap tersimpan, dan total nominal di Dashboard serta laporan akan dihitung ulang.
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 space-y-2">
                <span className="font-bold text-slate-800 text-[11px] block border-b border-slate-200 pb-1.5">
                  Rincian Dokumen:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">No. SPM</span>
                    <span className="font-mono text-slate-800 font-bold break-all">{pendingDeleteSpm.nomor_spm}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Instansi SKPD</span>
                    <span className="font-semibold text-slate-800">
                      {skpds.find((inst) => inst.id === pendingDeleteSpm.skpd_id)?.nama_skpd || "Dinas Pemda"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Penerima</span>
                    <span className="text-slate-800 font-medium">{pendingDeleteSpm.penerima}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Nominal Bruto</span>
                    <span className="font-extrabold text-red-600 font-mono">{formatRupiah(pendingDeleteSpm.nominal)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-700">
                  Ketik <span className="text-red-600 font-extrabold">HAPUS</span> untuk mengonfirmasi:
                </label>
                <input
                  id="delete-spm-input-confirm"
                  type="text"
                  placeholder="Ketik HAPUS"
                  value={confirmTextInput}
                  onChange={(e) => setConfirmTextInput(e.target.value)}
                  className="w-full min-h-[40px] bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-red-500 font-extrabold text-center tracking-widest"
                />
              </div>
            </div>

            <div className="bg-slate-50 px-4 sm:px-6 py-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row justify-end gap-2.5 shrink-0">
              <button
                id="btn-cancel-delete-spm"
                type="button"
                onClick={() => {
                  setPendingDeleteSpm(null);
                  setConfirmTextInput("");
                }}
                className="w-full sm:w-auto min-h-[40px] px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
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
                className={`w-full sm:w-auto min-h-[40px] px-4 py-2 text-white rounded-lg text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 border transition ${
                  confirmTextInput === "HAPUS"
                    ? "bg-red-600 hover:bg-red-700 border-red-600 cursor-pointer"
                    : "bg-slate-300 border-slate-300 text-slate-500 cursor-not-allowed"
                }`}
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                <span>Hapus Transaksi (Soft Delete)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
