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
  // Get active SKPD details if not admin
  const userSKPD = skpds.find((s) => s.id === currentUser.skpd_id);

  // Filter spms depending on user's SKPD
  const getFilteredSPMs = () => {
    if (currentUser.role_id === UserRole.ADMIN || currentUser.role_id === UserRole.BUD) {
      return spms;
    }
    return spms.filter((s) => s.skpd_id === currentUser.skpd_id);
  };

  const filteredSPMs = getFilteredSPMs();

  // Helper formats
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  // Calculations
  const totalSPM = filteredSPMs.length;
  const totalNominal = filteredSPMs.reduce((acc, curr) => acc + curr.nominal, 0);
  const totalNetto = filteredSPMs.reduce((acc, curr) => acc + curr.netto, 0);
  const sp2dTerbitCount = filteredSPMs.filter(
    (s) => s.status === SPMStatus.SP2D_TERBIT || s.status === SPMStatus.SELESAI
  ).length;

  const awaitingPPKCount = filteredSPMs.filter((s) => s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK).length;
  const approvedPPKCount = filteredSPMs.filter((s) => s.status === SPMStatus.DISETUJUI_PPK).length;
  const awaitingBUDCount = filteredSPMs.filter((s) => s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD).length;
  const acceptedBUDCount = filteredSPMs.filter((s) => s.status === SPMStatus.DITERIMA_BUD).length;
  const revisionCount = filteredSPMs.filter((s) => s.status === SPMStatus.REVISI_PPK).length;
  const rejectedCount = filteredSPMs.filter((s) => s.status === SPMStatus.DITOLAK_BUD).length;
  const draftCount = filteredSPMs.filter((s) => s.status === SPMStatus.DRAFT || s.status === SPMStatus.MENUNGGU_UPLOAD).length;

  // Recent 4 active transactions to show
  const recentSPMs = [...filteredSPMs]
    .sort((a, b) => new Date(b.tanggal_spm).getTime() - new Date(a.tanggal_spm).getTime())
    .slice(0, 4);

  if (!currentUser.is_active) {
    return (
      <div id="dashboard-offline-container" className="flex flex-col items-center justify-center p-8 md:p-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl relative overflow-hidden max-w-2xl mx-auto my-6 text-center animate-fade-in text-slate-800 dark:text-slate-100">
        {/* Decorative background blur crimson circle */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-rose-500/10 dark:bg-rose-550/5 rounded-full blur-2xl pointer-events-none"></div>
        
        {/* Connection status tag */}
        <div className="bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200/60 dark:border-red-900/40 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-6 inline-flex items-center gap-1.5 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-red-600 dark:bg-red-400 animate-ping"></span>
          <span>Status Sistem: Offline</span>
        </div>

        <div className="bg-red-50 dark:bg-rose-955 bg-opacity-10 dark:bg-rose-950/20 text-red-650 dark:text-rose-400 p-4 rounded-full border border-red-100 dark:border-rose-900/30 shadow-md mb-5">
          <div className="h-10 w-10 flex items-center justify-center text-red-600 dark:text-rose-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-wifi-off"><line x1="2" x2="22" y1="2" y2="22"/><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12"/><path d="M5 11a7 7 0 0 1 3.5-6"/><path d="M12 12a5 5 0 0 1-5-5"/><path d="M19.07 4.93a10 10 0 0 1 .93 11.57"/><rect width="2" height="2" x="11" y="19" rx="1" fill="currentColor"/></svg>
          </div>
        </div>

        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">Koneksi Gateway e-SPM Terputus</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-md leading-relaxed">
          Sistem mendeteksi bahwa <strong className="text-slate-750 dark:text-white">Status Server saat ini sedang TIDAK AKTIF</strong> atau akun Anda dinonaktifkan oleh administrator daerah. Seluruh akses pengajuan, pencairan, dan audit database SP2D dikunci demi kepatuhan keamanan data keuangan daerah.
        </p>

        <div className="w-full max-w-md mt-6 border-t border-slate-100 dark:border-slate-800 pt-5 text-left space-y-2.5 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Protokol Pemulihan Akses:</span>
          <ul className="text-[11px] text-slate-600 dark:text-slate-400 space-y-2 list-disc list-inside">
            <li>Gunakan <strong className="text-slate-800 dark:text-slate-200">Bilah Pintasan Profil (Multi-Role Switcher)</strong> di atas untuk berganti ke akun lain yang bertatus Aktif.</li>
            <li>Di bawah peran <strong className="text-slate-800 dark:text-slate-200 font-bold">ADMINISTRATOR</strong>, Anda dapat mengaktifkan kembali akun ini di menu <strong className="text-slate-800 dark:text-slate-200">Master Data System &gt; Manajemen Pengguna</strong> (klik tombol gembok/aktifkan).</li>
            <li>Hubungi Helpdesk BPKAD Bidang Perbendaharaan Daerah jika terjadi kesalahan operasional terkait hak akses.</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div id="dashboard-wrapper" className="space-y-6">
      {/* Header Info */}
      <div id="dashboard-header" className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            Dashboard Utama {currentUser.role_id === UserRole.ADMIN ? "Administrator" : currentUser.role_id === UserRole.BUD ? "BPKAD / BUD" : "SKPD"}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {currentUser.role_id === UserRole.ADMIN && "Monitoring seluruh transaksi pengajuan Surat Perintah Membayar (SPM) dan audit sistem e-SPM."}
            {currentUser.role_id === UserRole.BUD && "Verifikasi kelayakan SPM oleh Kuasa BUD dan penerbitan berkas SP2D Kota."}
            {currentUser.role_id === UserRole.PPK && `Verifikasi, persetujuan internal, dan penandatanganan SPM oleh PPK untuk SKPD: ${userSKPD?.nama_skpd || "Dinas"}`}
            {currentUser.role_id === UserRole.BENDAHARA && `Penyusunan berkas SPM, unggah dokumen persyaratan, dan monitoring pencairan SKPD: ${userSKPD?.nama_skpd || "Dinas"}`}
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 font-medium">
          <Calendar className="h-4 w-4 text-emerald-600" />
          <span>Tahun Anggaran: <strong className="text-emerald-700">2026</strong></span>
          <span className="text-slate-300">|</span>
          <Clock className="h-4 w-4 text-emerald-600" />
          <span>Status Server: <span className={currentUser.is_active ? "text-emerald-600 font-bold" : "text-rose-500 font-bold animate-pulse"}>{currentUser.is_active ? "AKTIF" : "TIDAK AKTIF"}</span></span>
        </div>
      </div>

      {/* Stats Cards Row Depending on User Role */}
      {currentUser.role_id === UserRole.ADMIN && (
        <div id="admin-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-emerald-300 transition-all cursor-pointer" onClick={() => onNavigateToSPMList()}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Pengajuan SPM</span>
              <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 p-2.5 rounded-lg">
                <FileText className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{totalSPM} Dokumen</h3>
              <p className="text-xs text-slate-400 mt-1">Seluruh SKPD terdaftar</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-300 transition-all cursor-pointer">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Anggaran SPM</span>
              <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 p-2.5 rounded-lg">
                <Coins className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{formatRupiah(totalNominal)}</h3>
              <p className="text-xs text-slate-400 mt-1">Bruto yang diajukan</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-purple-300 transition-all cursor-pointer" onClick={() => onNavigateToSPMList(SPMStatus.SP2D_TERBIT)}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">SP2D Terbit / Cair</span>
              <div className="bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 p-2.5 rounded-lg">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{sp2dTerbitCount} Berkas</h3>
              <p className="text-xs text-slate-400 mt-1">Dana cair: {formatRupiah(totalNetto * (sp2dTerbitCount / (totalSPM || 1)))}</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-600 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Total SKPD Aktif</span>
              <div className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 p-2.5 rounded-lg">
                <Landmark className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{skpds.length} SKPD</h3>
              <p className="text-xs text-slate-400 mt-1">Instansi Pemerintah Daerah</p>
            </div>
          </div>
        </div>
      )}

      {currentUser.role_id === UserRole.BUD && (
        <div id="bud-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-amber-50 p-5 rounded-xl border border-amber-200 shadow-xs cursor-pointer hover:shadow-md transition" onClick={() => onNavigateToSPMList(SPMStatus.MENUNGGU_VERIFIKASI_BUD)}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-amber-800">Menunggu Verifikasi BUD</span>
              <div className="bg-amber-100 text-amber-700 p-2 rounded-lg">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-amber-900">{awaitingBUDCount}</h3>
              <p className="text-xs text-amber-700/80 mt-1">Segera periksa kelengkapan file</p>
            </div>
          </div>

          <div className="bg-blue-50 p-5 rounded-xl border border-blue-200 shadow-xs cursor-pointer hover:shadow-md transition" onClick={() => onNavigateToSPMList(SPMStatus.DITERIMA_BUD)}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-blue-800">Disetujui / Antrean SP2D</span>
              <div className="bg-blue-100 text-blue-700 p-2 rounded-lg">
                <FileCheck2 className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-blue-900">{acceptedBUDCount}</h3>
              <p className="text-xs text-blue-700/80 mt-1">Siap diterbitkan lembar SP2D</p>
            </div>
          </div>

          <div className="bg-red-50 p-5 rounded-xl border border-red-200 shadow-xs cursor-pointer hover:shadow-md transition" onClick={() => onNavigateToSPMList(SPMStatus.DITOLAK_BUD)}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-red-800">Ditolak / Dikembalikan</span>
              <div className="bg-red-100 text-red-700 p-2 rounded-lg">
                <AlertCircle className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-red-900">{rejectedCount}</h3>
              <p className="text-xs text-red-700/80 mt-1">Butuh verifikasi ulang SKPD</p>
            </div>
          </div>

          <div className="bg-emerald-50 p-5 rounded-xl border border-emerald-200 shadow-xs cursor-pointer hover:shadow-md transition" onClick={() => onNavigateToSPMList(SPMStatus.SP2D_TERBIT)}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-emerald-800">SP2D Telah Terbit</span>
              <div className="bg-emerald-100 text-emerald-700 p-2 rounded-lg">
                <Send className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-emerald-900">{sp2dTerbitCount}</h3>
              <p className="text-xs text-emerald-700/80 mt-1">Dana cair sepenuhnya ke bank</p>
            </div>
          </div>
        </div>
      )}

      {(currentUser.role_id === UserRole.PPK || currentUser.role_id === UserRole.BENDAHARA) && (
        <div id="skpd-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-amber-50 p-5 rounded-xl border border-amber-200 hover:shadow-md transition cursor-pointer" onClick={() => onNavigateToSPMList(SPMStatus.MENUNGGU_VERIFIKASI_PPK)}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-amber-800">Belum Diverifikasi PPK</span>
              <div className="bg-amber-100 text-amber-700 p-2 rounded-lg">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-amber-900">{awaitingPPKCount}</h3>
              <p className="text-xs text-amber-700/80 mt-1">Menunggu persetujuan PPK internal</p>
            </div>
          </div>

          <div className="bg-orange-50 p-5 rounded-xl border border-orange-200 hover:shadow-md transition cursor-pointer" onClick={() => onNavigateToSPMList(SPMStatus.REVISI_PPK)}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-orange-850">Perlu Revisi Dokumen</span>
              <div className="bg-orange-100 text-orange-700 p-2 rounded-lg">
                <RotateCcw className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-orange-900">{revisionCount}</h3>
              <p className="text-xs text-orange-700/80 mt-1">Kesalahan upload / berkas kurang</p>
            </div>
          </div>

          <div className="bg-blue-50 p-5 rounded-xl border border-blue-200 hover:shadow-md transition cursor-pointer" onClick={() => onNavigateToSPMList(SPMStatus.MENUNGGU_VERIFIKASI_BUD)}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-blue-800 font-medium">Dalam Proses BPKAD (BUD)</span>
              <div className="bg-blue-100 text-blue-700 p-2 rounded-lg">
                <Send className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-blue-900">{(awaitingBUDCount + acceptedBUDCount)}</h3>
              <p className="text-xs text-blue-700/80 mt-1">Sedang dicek oleh tim Kuasa BUD</p>
            </div>
          </div>

          <div className="bg-emerald-50 p-5 rounded-xl border border-emerald-200 hover:shadow-md transition cursor-pointer" onClick={() => onNavigateToSPMList(SPMStatus.SP2D_TERBIT)}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-emerald-800">Selesai / SP2D Terbit</span>
              <div className="bg-emerald-100 text-emerald-700 p-2 rounded-lg">
                <FileCheck2 className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-emerald-900">{sp2dTerbitCount}</h3>
              <p className="text-xs text-emerald-700/80 mt-1">Pencairan sukses selesai</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid Content: Visualization & Detailed Lists */}
      <div id="dashboard-content-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graph & Stats Visualizer */}
        <div id="graphic-visualizer-container" className="lg:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Perkembangan Nominal Belanja SPM Berdasarkan Status</h3>
          <p className="text-xs text-slate-400 mt-0.5">Representasi jumlah anggaran per kluster alur kerja sistem</p>

          <div className="mt-6 space-y-4">
            {/* Draft */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                <span>Draft & Pengisian ({draftCount} Transaksi)</span>
                <span>{formatRupiah(filteredSPMs.filter(s => s.status === SPMStatus.DRAFT || s.status === SPMStatus.MENUNGGU_UPLOAD).reduce((a,c)=>a+c.nominal, 0))}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-slate-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(5, (filteredSPMs.filter(s => s.status === SPMStatus.DRAFT || s.status === SPMStatus.MENUNGGU_UPLOAD).reduce((a,c)=>a+c.nominal, 0) / (totalNominal || 1)) * 100))}%` }}
                ></div>
              </div>
            </div>

            {/* PPK Approval Wait */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-amber-700 mb-1.5">
                <span>Verifikasi PPK Internal ({awaitingPPKCount + revisionCount} Transaksi)</span>
                <span>{formatRupiah(filteredSPMs.filter(s => s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK || s.status === SPMStatus.REVISI_PPK).reduce((a,c)=>a+c.nominal, 0))}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-550 bg-amber-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(5, (filteredSPMs.filter(s => s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK || s.status === SPMStatus.REVISI_PPK).reduce((a,c)=>a+c.nominal, 0) / (totalNominal || 1)) * 100))}%` }}
                ></div>
              </div>
            </div>

            {/* BUD Process */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-blue-700 mb-1.5">
                <span>Evaluasi Tim Kuasa BUD ({awaitingBUDCount + acceptedBUDCount + rejectedCount} Transaksi)</span>
                <span>{formatRupiah(filteredSPMs.filter(s => s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD || s.status === SPMStatus.DITERIMA_BUD || s.status === SPMStatus.DITOLAK_BUD).reduce((a,c)=>a+c.nominal, 0))}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(5, (filteredSPMs.filter(s => s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD || s.status === SPMStatus.DITERIMA_BUD || s.status === SPMStatus.DITOLAK_BUD).reduce((a,c)=>a+c.nominal, 0) / (totalNominal || 1)) * 100))}%` }}
                ></div>
              </div>
            </div>

            {/* Resolved - SP2D Terbit */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-emerald-700 mb-1.5">
                <span>SP2D Terbit / Cair ({sp2dTerbitCount} Transaksi)</span>
                <span>{formatRupiah(filteredSPMs.filter(s => s.status === SPMStatus.SP2D_TERBIT || s.status === SPMStatus.SELESAI).reduce((a,c)=>a+c.nominal, 0))}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-600 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(5, (filteredSPMs.filter(s => s.status === SPMStatus.SP2D_TERBIT || s.status === SPMStatus.SELESAI).reduce((a,c)=>a+c.nominal, 0) / (totalNominal || 1)) * 100))}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100 text-center">
            <div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-100">{filteredSPMs.filter(s => s.kategori === "UP" || s.kategori === "GU" || s.kategori === "TU").length}</div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">UP/GU/TU</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-100">{filteredSPMs.filter(s => s.kategori === "LS Gaji" || s.kategori === "LS Barang Jasa").length}</div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">LS Gaji / LS BJ</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-100">{filteredSPMs.filter(s => s.kategori === "Hibah" || s.kategori === "Bantuan Sosial").length}</div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Bansos / Hibah</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-800 dark:text-slate-100">{filteredSPMs.filter(s => s.sumber_dana === "APBD").length}</div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Sumber Dana APBD</div>
            </div>
          </div>
        </div>

        {/* Recent Submissions List / History */}
        <div id="recent-trans-container" className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Aktivitas Transaksi Terbaru</h3>
            <p className="text-xs text-slate-400 mt-0.5">Daftar pengajuan paling baru diperbarui</p>

            <div className="mt-4 space-y-3.5">
              {recentSPMs.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  Belum ada transaksi pengajuan SPM
                </div>
              ) : (
                recentSPMs.map((s) => {
                  let statusBadge = "";
                  if (s.status === SPMStatus.SELESAI || s.status === SPMStatus.SP2D_TERBIT) {
                    statusBadge = "bg-emerald-50 text-emerald-700 border-emerald-200";
                  } else if (s.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD || s.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK) {
                    statusBadge = "bg-amber-50 text-amber-700 border-amber-200";
                  } else if (s.status === SPMStatus.REVISI_PPK || s.status === SPMStatus.DITOLAK_BUD) {
                    statusBadge = "bg-red-50 text-red-700 border-red-200";
                  } else {
                    statusBadge = "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800";
                  }

                  const activeSKPD = skpds.find((inst) => inst.id === s.skpd_id);

                  return (
                    <div key={s.id} id={`recent-item-${s.id}`} className="p-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition border border-slate-100 rounded-lg flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 block max-w-[200px] truncate" title={s.nomor_spm}>
                            {s.nomor_spm || "(SPM Baru / Tanpa No)"}
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            {activeSKPD?.nama_skpd || "Dinas Terkait"}
                          </span>
                        </div>
                        <span className={`text-[10px] font-semibold border px-1.5 py-0.5 rounded-full ${statusBadge}`}>
                          {s.status}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-[11px]">
                        <span className="text-slate-400 font-mono">{s.tanggal_spm}</span>
                        <span className="font-bold text-slate-700 dark:text-slate-200">{formatRupiah(s.nominal)}</span>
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
              onClick={() => onNavigateToSPMList()}
              className="text-xs bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white px-4 py-2 rounded-lg font-semibold border border-slate-200 dark:border-slate-800 transition cursor-pointer inline-flex items-center gap-1.5"
            >
              Lihat Semua Transaksi
            </button>
          </div>
        </div>

      </div>

      {/* Official State Notice */}
      <div className="p-4 bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-550 border border-slate-250 flex items-start gap-3 rounded-lg leading-relaxed">
        <AlertCircle className="h-4 w-4 text-slate-500 dark:text-slate-400 mt-0.5 flex-shrink-0" />
        <div>
          <span className="font-semibold text-slate-700 dark:text-slate-200">Verifikasi Berkas Digital:</span> Dokumen pengajuan wajib dibubuhkan scan tanda tangan ttd asli dan dibubuhi meterai Rp 10.000 (jika dipersyaratkan). Seluruh histori persetujuan dan unggahan file oleh Bendahara Pengeluaran, PPK, dan tim Kuasa BUD terekam secara otomatis dalam <strong className="text-slate-700 dark:text-slate-200">Audit Trail</strong> guna memenuhi prinsip akuntabilitas keuangan negara.
        </div>
      </div>
    </div>
  );
};
