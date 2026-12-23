/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { User, UserRole, SPM, SPMStatus, SKPD } from "../types";
import { FileText, Coins, Landmark, Calendar, Clock, AlertCircle, FileCheck2, Send, RotateCcw, ShieldCheck } from "lucide-react";

interface DashboardProps {
  currentUser: User;
  skpds: SKPD[];
  spms: SPM[];
  onNavigateToSPMList: (statusFilter?: SPMStatus) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  currentUser,
  skpds,
  spms,
  onNavigateToSPMList,
}) => {
  const userSKPD = skpds.find((s) => s.id === currentUser.skpd_id);

  const filteredSPMs =
    currentUser.role_id === UserRole.ADMIN || currentUser.role_id === UserRole.BUD
      ? spms
      : spms.filter((s) => s.skpd_id === currentUser.skpd_id);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const totalSPM = filteredSPMs.length;
  const totalNominal = filteredSPMs.reduce((acc, curr) => acc + curr.nominal, 0);
  const disbursedSPMs = filteredSPMs.filter(
    (s) => s.status === SPMStatus.SP2D_TERBIT || s.status === SPMStatus.SELESAI
  );
  const sp2dTerbitCount = disbursedSPMs.length;
  const totalDanaCair = disbursedSPMs.reduce((acc, curr) => acc + (curr.nominal_cair ?? curr.netto), 0);

  const awaitingPPKCount = filteredSPMs.filter((s) => s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK).length;
  const awaitingBUDCount = filteredSPMs.filter((s) => s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD).length;
  const acceptedBUDCount = filteredSPMs.filter((s) => s.status === SPMStatus.DITERIMA_BUD).length;
  const revisionCount = filteredSPMs.filter((s) => s.status === SPMStatus.REVISI_PPK).length;
  const rejectedCount = filteredSPMs.filter((s) => s.status === SPMStatus.DITOLAK_BUD).length;
  const draftCount = filteredSPMs.filter((s) => s.status === SPMStatus.DRAFT || s.status === SPMStatus.MENUNGGU_UPLOAD).length;

  const recentSPMs = [...filteredSPMs]
    .sort((a, b) => new Date(b.tanggal_spm).getTime() - new Date(a.tanggal_spm).getTime())
    .slice(0, 4);

  if (!currentUser.is_active) {
    return (
      <div
        id="dashboard-offline-container"
        className="flex flex-col items-center justify-center p-6 sm:p-10 md:p-14 bg-white border border-slate-200 rounded-2xl shadow-sm relative overflow-hidden max-w-2xl mx-auto my-4 sm:my-6 text-center animate-fade-in text-slate-800"
      >
        <div className="bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-5 inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
          <span>Status Akun: Nonaktif</span>
        </div>

        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
          Akses Transaksi Dikunci
        </h3>
        <p className="text-xs text-slate-600 mt-2 max-w-md leading-relaxed">
          Akun Anda sedang dinonaktifkan oleh Administrator Daerah. Seluruh akses pengajuan, verifikasi, dan penerbitan SP2D dikunci demi keamanan data keuangan daerah.
        </p>

        <div className="w-full max-w-md mt-6 border-t border-slate-200 pt-4 text-left space-y-2 bg-slate-50 p-4 rounded-xl border">
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block">
            Protokol Pemulihan Akses:
          </span>
          <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc list-inside leading-relaxed">
            <li>Gunakan panel simulasi di atas untuk beralih ke akun yang berstatus Aktif.</li>
            <li>Pada peran <strong className="text-slate-800">ADMINISTRATOR</strong>, aktifkan kembali akun melalui <strong className="text-slate-800">Master Data System &gt; Akun Pengguna</strong>.</li>
            <li>Hubungi Helpdesk BPKAD jika diperlukan verifikasi hak akses.</li>
          </ul>
        </div>
      </div>
    );
  }

  const draftSum = filteredSPMs
    .filter((s) => s.status === SPMStatus.DRAFT || s.status === SPMStatus.MENUNGGU_UPLOAD)
    .reduce((a, c) => a + c.nominal, 0);
  const ppkSum = filteredSPMs
    .filter((s) => s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK || s.status === SPMStatus.REVISI_PPK)
    .reduce((a, c) => a + c.nominal, 0);
  const budSum = filteredSPMs
    .filter(
      (s) =>
        s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD ||
        s.status === SPMStatus.DITERIMA_BUD ||
        s.status === SPMStatus.DITOLAK_BUD
    )
    .reduce((a, c) => a + c.nominal, 0);
  const sp2dSum = disbursedSPMs.reduce((a, c) => a + c.nominal, 0);

  return (
    <div id="dashboard-wrapper" className="space-y-5 sm:space-y-6 w-full min-w-0">
      {/* Header Info */}
      <div
        id="dashboard-header"
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs"
      >
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight leading-snug">
            Dashboard Utama{" "}
            {currentUser.role_id === UserRole.ADMIN
              ? "Administrator"
              : currentUser.role_id === UserRole.BUD
                ? "BPKAD / BUD"
                : "SKPD"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
            {currentUser.role_id === UserRole.ADMIN &&
              "Monitoring seluruh transaksi pengajuan Surat Perintah Membayar (SPM) dan audit sistem e-SPM."}
            {currentUser.role_id === UserRole.BUD &&
              "Verifikasi kelayakan SPM oleh Kuasa BUD dan penerbitan berkas SP2D Pemerintah Daerah."}
            {currentUser.role_id === UserRole.PPK &&
              `Verifikasi, persetujuan internal, dan evaluasi SPM oleh PPK untuk SKPD: ${userSKPD?.nama_skpd || "Dinas"}`}
            {currentUser.role_id === UserRole.BENDAHARA &&
              `Penyusunan berkas SPM, unggah dokumen persyaratan, dan monitoring pencairan SKPD: ${userSKPD?.nama_skpd || "Dinas"}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 bg-slate-50 px-3 sm:px-4 py-2 rounded-lg border border-slate-200 text-[11px] sm:text-xs text-slate-600 font-medium shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>
              TA: <strong className="text-emerald-700">2026</strong>
            </span>
          </span>
          <span className="text-slate-300 hidden sm:inline">|</span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>
              Status: <strong className="text-emerald-600">AKTIF</strong>
            </span>
          </span>
        </div>
      </div>

      {/* Stats Cards Row */}
      {currentUser.role_id === UserRole.ADMIN && (
        <div id="admin-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigateToSPMList()}
            className="text-left bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs hover:border-emerald-300 transition-all cursor-pointer min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">Total Pengajuan SPM</span>
              <div className="bg-emerald-50 text-emerald-600 p-2 rounded-lg shrink-0">
                <FileText className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 min-w-0">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-800 break-words">{totalSPM} Dokumen</h3>
              <p className="text-xs text-slate-400 mt-1">Seluruh SKPD terdaftar</p>
            </div>
          </button>

          <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">Total Anggaran SPM</span>
              <div className="bg-blue-50 text-blue-600 p-2 rounded-lg shrink-0">
                <Coins className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 min-w-0">
              <h3 className="text-lg sm:text-xl xl:text-2xl font-bold text-slate-800 break-words font-mono">
                {formatRupiah(totalNominal)}
              </h3>
              <p className="text-xs text-slate-400 mt-1">Bruto yang diajukan</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToSPMList(SPMStatus.SP2D_TERBIT)}
            className="text-left bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs hover:border-purple-300 transition-all cursor-pointer min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">SP2D Terbit / Cair</span>
              <div className="bg-purple-50 text-purple-600 p-2 rounded-lg shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 min-w-0">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-800 break-words">{sp2dTerbitCount} Berkas</h3>
              <p className="text-xs text-slate-500 mt-1 break-words">
                Dana cair: <span className="font-mono font-semibold text-emerald-700">{formatRupiah(totalDanaCair)}</span>
              </p>
            </div>
          </button>

          <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">Total SKPD Aktif</span>
              <div className="bg-slate-100 text-slate-600 p-2 rounded-lg shrink-0">
                <Landmark className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 min-w-0">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-800 break-words">
                {skpds.filter((s) => s.status === "Aktif").length} SKPD
              </h3>
              <p className="text-xs text-slate-400 mt-1">Dari {skpds.length} instansi terdaftar</p>
            </div>
          </div>
        </div>
      )}

      {currentUser.role_id === UserRole.BUD && (
        <div id="bud-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigateToSPMList(SPMStatus.MENUNGGU_VERIFIKASI_BUD)}
            className="text-left bg-amber-50 p-4 sm:p-5 rounded-xl border border-amber-200 shadow-xs cursor-pointer hover:shadow-md transition min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-amber-800">Menunggu Verifikasi BUD</span>
              <div className="bg-amber-100 text-amber-700 p-2 rounded-lg shrink-0">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-900">{awaitingBUDCount}</h3>
              <p className="text-xs text-amber-700/90 mt-1">Segera periksa kelengkapan berkas</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToSPMList(SPMStatus.DITERIMA_BUD)}
            className="text-left bg-blue-50 p-4 sm:p-5 rounded-xl border border-blue-200 shadow-xs cursor-pointer hover:shadow-md transition min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-blue-800">Disetujui / Antrean SP2D</span>
              <div className="bg-blue-100 text-blue-700 p-2 rounded-lg shrink-0">
                <FileCheck2 className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-blue-900">{acceptedBUDCount}</h3>
              <p className="text-xs text-blue-700/90 mt-1">Siap diterbitkan lembar SP2D</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToSPMList(SPMStatus.DITOLAK_BUD)}
            className="text-left bg-red-50 p-4 sm:p-5 rounded-xl border border-red-200 shadow-xs cursor-pointer hover:shadow-md transition min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-red-800">Ditolak / Dikembalikan</span>
              <div className="bg-red-100 text-red-700 p-2 rounded-lg shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-red-900">{rejectedCount}</h3>
              <p className="text-xs text-red-700/90 mt-1">Butuh perbaikan oleh SKPD</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToSPMList(SPMStatus.SP2D_TERBIT)}
            className="text-left bg-emerald-50 p-4 sm:p-5 rounded-xl border border-emerald-200 shadow-xs cursor-pointer hover:shadow-md transition min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-emerald-800">SP2D Telah Terbit</span>
              <div className="bg-emerald-100 text-emerald-700 p-2 rounded-lg shrink-0">
                <Send className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-900">{sp2dTerbitCount}</h3>
              <p className="text-xs text-emerald-700/90 mt-1 break-words">{formatRupiah(totalDanaCair)}</p>
            </div>
          </button>
        </div>
      )}

      {(currentUser.role_id === UserRole.PPK || currentUser.role_id === UserRole.BENDAHARA) && (
        <div id="skpd-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigateToSPMList(SPMStatus.MENUNGGU_VERIFIKASI_PPK)}
            className="text-left bg-amber-50 p-4 sm:p-5 rounded-xl border border-amber-200 hover:shadow-md transition cursor-pointer min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-amber-800">Menunggu Verifikasi PPK</span>
              <div className="bg-amber-100 text-amber-700 p-2 rounded-lg shrink-0">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-900">{awaitingPPKCount}</h3>
              <p className="text-xs text-amber-700/90 mt-1">Persetujuan PPK internal</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToSPMList(SPMStatus.REVISI_PPK)}
            className="text-left bg-orange-50 p-4 sm:p-5 rounded-xl border border-orange-200 hover:shadow-md transition cursor-pointer min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-orange-800">Perlu Revisi Dokumen</span>
              <div className="bg-orange-100 text-orange-700 p-2 rounded-lg shrink-0">
                <RotateCcw className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-orange-900">{revisionCount}</h3>
              <p className="text-xs text-orange-700/90 mt-1">Berkas kurang / perlu perbaikan</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToSPMList(SPMStatus.MENUNGGU_VERIFIKASI_BUD)}
            className="text-left bg-blue-50 p-4 sm:p-5 rounded-xl border border-blue-200 hover:shadow-md transition cursor-pointer min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-blue-800">Dalam Proses BUD</span>
              <div className="bg-blue-100 text-blue-700 p-2 rounded-lg shrink-0">
                <Send className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-blue-900">{awaitingBUDCount + acceptedBUDCount}</h3>
              <p className="text-xs text-blue-700/90 mt-1">Sedang dicek Kuasa BUD</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToSPMList(SPMStatus.SP2D_TERBIT)}
            className="text-left bg-emerald-50 p-4 sm:p-5 rounded-xl border border-emerald-200 hover:shadow-md transition cursor-pointer min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-emerald-800">Selesai / SP2D Terbit</span>
              <div className="bg-emerald-100 text-emerald-700 p-2 rounded-lg shrink-0">
                <FileCheck2 className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-900">{sp2dTerbitCount}</h3>
              <p className="text-xs text-emerald-700/90 mt-1">Pencairan selesai</p>
            </div>
          </button>
        </div>
      )}

      {/* Main Grid Content */}
      <div id="dashboard-content-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Progress Bars Card */}
        <div
          id="graphic-visualizer-container"
          className="lg:col-span-2 bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs min-w-0"
        >
          <h3 className="text-sm sm:text-base font-bold text-slate-800">
            Perkembangan Nominal Belanja SPM Berdasarkan Status
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Representasi jumlah anggaran per kluster alur kerja sistem
          </p>

          <div className="mt-5 space-y-4">
            {[
              { label: `Draft & Pengisian (${draftCount})`, amount: draftSum, color: "bg-slate-400", text: "text-slate-700" },
              { label: `Verifikasi PPK Internal (${awaitingPPKCount + revisionCount})`, amount: ppkSum, color: "bg-amber-500", text: "text-amber-700" },
              { label: `Evaluasi Kuasa BUD (${awaitingBUDCount + acceptedBUDCount + rejectedCount})`, amount: budSum, color: "bg-blue-600", text: "text-blue-700" },
              { label: `SP2D Terbit / Cair (${sp2dTerbitCount})`, amount: sp2dSum, color: "bg-emerald-600", text: "text-emerald-700" }
            ].map((row) => (
              <div key={row.label} className="min-w-0">
                <div className={`flex flex-wrap justify-between gap-x-2 gap-y-0.5 text-xs font-semibold ${row.text} mb-1.5`}>
                  <span>{row.label}</span>
                  <span className="font-mono break-all">{formatRupiah(row.amount)}</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`${row.color} h-full rounded-full transition-all duration-500`}
                    style={{
                      width: `${totalNominal > 0 && row.amount > 0 ? Math.min(100, Math.max(4, (row.amount / totalNominal) * 100)) : 0}%`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-5 border-t border-slate-100 text-center">
            <div>
              <div className="text-lg font-bold text-slate-800">
                {filteredSPMs.filter((s) => s.kategori === "UP" || s.kategori === "GU" || s.kategori === "TU").length}
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">UP/GU/TU</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800">
                {filteredSPMs.filter((s) => s.kategori === "LS Gaji" || s.kategori === "LS Barang Jasa").length}
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">LS Gaji / BJ</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800">
                {filteredSPMs.filter((s) => s.kategori === "Hibah" || s.kategori === "Bantuan Sosial").length}
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Bansos / Hibah</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800">
                {filteredSPMs.filter((s) => s.sumber_dana === "APBD").length}
              </div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Sumber APBD</div>
            </div>
          </div>
        </div>

        {/* Recent Submissions List */}
        <div
          id="recent-trans-container"
          className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between min-w-0"
        >
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-slate-800">Aktivitas Transaksi Terbaru</h3>
            <p className="text-xs text-slate-500 mt-0.5">Daftar pengajuan paling baru diperbarui</p>

            <div className="mt-4 space-y-3">
              {recentSPMs.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  Belum ada transaksi pengajuan SPM
                </div>
              ) : (
                recentSPMs.map((s) => {
                  let statusBadge = "bg-slate-100 text-slate-600 border-slate-200";
                  if (s.status === SPMStatus.SELESAI || s.status === SPMStatus.SP2D_TERBIT) {
                    statusBadge = "bg-emerald-50 text-emerald-700 border-emerald-200";
                  } else if (
                    s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD ||
                    s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK
                  ) {
                    statusBadge = "bg-amber-50 text-amber-700 border-amber-200";
                  } else if (s.status === SPMStatus.REVISI_PPK || s.status === SPMStatus.DITOLAK_BUD) {
                    statusBadge = "bg-red-50 text-red-700 border-red-200";
                  }

                  const activeSKPD = skpds.find((inst) => inst.id === s.skpd_id);

                  return (
                    <div
                      key={s.id}
                      id={`recent-item-${s.id}`}
                      className="p-3 bg-slate-50 hover:bg-slate-100/80 transition border border-slate-200/70 rounded-lg flex flex-col gap-2 min-w-0"
                    >
                      <div className="flex justify-between items-start gap-2 min-w-0">
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-bold text-slate-800 block truncate font-mono" title={s.nomor_spm}>
                            {s.nomor_spm || "(SPM Baru / Tanpa No)"}
                          </span>
                          <span className="text-[10px] text-slate-500 block mt-0.5 truncate">
                            {activeSKPD?.nama_skpd || "Dinas Terkait"}
                          </span>
                        </div>
                        <span className={`text-[9px] font-bold border px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${statusBadge}`}>
                          {s.status}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-200/70 text-[11px] gap-2">
                        <span className="text-slate-500 font-mono shrink-0">{s.tanggal_spm}</span>
                        <span className="font-bold text-slate-800 font-mono truncate">{formatRupiah(s.nominal)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <button
              id="btn-all-trans-navigate"
              type="button"
              onClick={() => onNavigateToSPMList()}
              className="w-full sm:w-auto text-xs min-h-[40px] bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 px-4 py-2 rounded-lg font-semibold border border-slate-200 transition cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              Lihat Semua Transaksi
            </button>
          </div>
        </div>
      </div>

      {/* Official Notice */}
      <div className="p-4 bg-white text-[11px] text-slate-600 border border-slate-200 flex items-start gap-3 rounded-xl leading-relaxed shadow-xs">
        <AlertCircle className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold text-slate-800">Verifikasi Berkas Digital:</span> Dokumen pengajuan wajib dibubuhi scan tanda tangan asli dan meterai bila dipersyaratkan. Seluruh histori persetujuan dan unggahan berkas oleh Bendahara Pengeluaran, PPK, dan Kuasa BUD terekam otomatis dalam <strong className="text-slate-800">Audit Trail</strong>.
        </div>
      </div>
    </div>
  );
};
