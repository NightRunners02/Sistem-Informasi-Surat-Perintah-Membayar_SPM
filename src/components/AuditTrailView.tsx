/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AuditTrail } from "../types";
import { ShieldAlert, Search, Filter, ShieldCheck, Activity, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface AuditTrailViewProps {
  audits: AuditTrail[];
}

export const AuditTrailView: React.FC<AuditTrailViewProps> = ({ audits }) => {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page to 1 when filters or search query change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, actionFilter]);

  const filtered = audits.filter((a) => {
    const matchesSearch =
      a.user_nama.toLowerCase().includes(search.toLowerCase()) ||
      a.details.toLowerCase().includes(search.toLowerCase());
    const matchesAction = actionFilter === "ALL" ? true : a.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  
  // Guard the currentPage bounds
  const activePage = Math.min(currentPage, totalPages);
  
  const startIndex = (activePage - 1) * itemsPerPage;
  const paginatedData = filtered.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div id="audit-trail-container" className="space-y-6">
      
      {/* Title */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-start gap-3">
        <div className="p-2.5 bg-slate-900 text-white rounded-lg">
          <Activity className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Audit Trail Pengawasan Keuangan</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Log penelusuran akuntabilitas transaksi pengeluaran. Seluruh perekaman aksi (Login, Unduh, Unggah, Setujui, Revisi) bersifat permanen.
          </p>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
            <Search className="h-4 w-4" />
          </span>
          <input
            id="audit-search"
            type="text"
            placeholder="Cari Aktor / Detail aktivitas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-850 placeholder-slate-450 focus:outline-none focus:ring-1 focus:ring-slate-800"
          />
        </div>

        <div>
          <select
            id="audit-action-filter"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-800"
          >
            <option value="ALL">Semua Aktivitas Log</option>
            <option value="Login">Sesi Login Pengguna</option>
            <option value="Tambah Data">Tambah Data SPM / Master</option>
            <option value="Edit Data">Pembaruan Berkas (Edit)</option>
            <option value="Hapus Data">Penghapusan Data</option>
            <option value="Upload File">Unggah Berkas Syarat</option>
            <option value="Download File">Unduh Berkas SP2D / SPM</option>
            <option value="Approval">Persetujuan Otoritas (Approval)</option>
            <option value="Revisi/Penolakan">Revisi & Penolakan</option>
          </select>
        </div>

        <div className="flex items-center text-slate-400 text-[11px] justify-end gap-2 italic">
          <span>Menampilkan {filtered.length > 0 ? `${startIndex + 1}-${Math.min(startIndex + itemsPerPage, filtered.length)}` : "0"} dari {filtered.length} riwayat jejak forensik keamanan digital</span>
        </div>
      </div>

      {/* Audit table/list card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[700px] border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800/60 text-[10px] uppercase tracking-wider">
                <th className="p-3.5 w-[20%]">Tanggal & Jam (UTC)</th>
                <th className="p-3.5 w-[25%]">Aparatur Berwenang</th>
                <th className="p-3.5 w-[15%]">Jenis Peristiwa</th>
                <th className="p-3.5 w-[40%]">Keterangan Rinci Forensik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-slate-750">
              {paginatedData.map((item) => {
                let actionStyle = "bg-slate-150 text-slate-700 dark:text-slate-200";
                if (item.action === "Login") actionStyle = "bg-blue-50 text-blue-700 border border-blue-100";
                if (item.action === "Approval" || item.action === "Tambah Data") actionStyle = "bg-emerald-50 text-emerald-700 border border-emerald-100";
                if (item.action === "Hapus Data" || item.action === "Revisi/Penolakan") actionStyle = "bg-red-50 text-red-700 border border-red-100";

                return (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    <td className="p-3.5 text-slate-450 whitespace-nowrap">
                      {item.timestamp}
                    </td>
                    <td className="p-3.5">
                      <span className="font-bold text-slate-800 dark:text-slate-100 font-sans block">{item.user_nama}</span>
                      <span className="text-[10px] text-slate-400">@{item.role_nama}</span>
                    </td>
                    <td className="p-3.5">
                      <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold ${actionStyle}`}>
                        {item.action}
                      </span>
                    </td>
                    <td className="p-3.5 font-sans text-slate-600 dark:text-slate-300 leading-relaxed max-w-[300px]">
                      {item.details}
                    </td>
                  </tr>
                );
              })}
              {paginatedData.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-450 text-xs font-sans">
                    Tidak ada riwayat aktivitas log yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Elegant Pagination Footer */}
        <div className="bg-slate-50 dark:bg-slate-900 px-4 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="text-slate-500 dark:text-slate-400 font-medium">
            Halaman <span className="text-slate-900 dark:text-white font-bold">{activePage}</span> dari <span className="text-slate-900 dark:text-white font-bold">{totalPages}</span>
          </div>
          
          <div className="flex items-center gap-1.5 font-bold">
            {/* First Page Button */}
            <button
              id="btn-audit-first"
              type="button"
              onClick={() => setCurrentPage(1)}
              disabled={activePage === 1}
              className="p-1.5 rounded-lg border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:pointer-events-none hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-850 cursor-pointer transition flex items-center gap-1"
              title="Halaman Pertama"
            >
              <ChevronsLeft className="h-4 w-4" />
              <span className="hidden sm:inline pr-1 text-[11px]">Awal</span>
            </button>

            {/* Previous Page Button */}
            <button
              id="btn-audit-prev"
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={activePage === 1}
              className="p-1.5 rounded-lg border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:pointer-events-none hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-850 cursor-pointer transition flex items-center gap-1"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline pr-0.5 text-[11px]">Kembali</span>
            </button>

            {/* Page indicators as quick numbers */}
            <div className="hidden md:flex items-center gap-1 px-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum = activePage;
                if (activePage <= 3) {
                  pageNum = i + 1;
                } else if (activePage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = activePage - 2 + i;
                }
                const isSelected = activePage === pageNum;
                if (pageNum < 1 || pageNum > totalPages) return null;

                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-7 w-7 text-xs font-bold rounded-lg flex items-center justify-center transition cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 text-white dark:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-950 border border-transparent shadow-xs"
                        : "border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-850"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            {/* Next Page Button */}
            <button
              id="btn-audit-next"
              type="button"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={activePage === totalPages}
              className="p-1.5 rounded-lg border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:pointer-events-none hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-850 cursor-pointer transition flex items-center gap-1"
              title="Halaman Berikutnya"
            >
              <span className="hidden sm:inline pl-0.5 text-[11px]">Lanjut</span>
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Last Page Button */}
            <button
              id="btn-audit-last"
              type="button"
              onClick={() => setCurrentPage(totalPages)}
              disabled={activePage === totalPages}
              className="p-1.5 rounded-lg border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:pointer-events-none hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-850 cursor-pointer transition flex items-center gap-1"
              title="Halaman Terakhir"
            >
              <span className="hidden sm:inline pl-1 text-[11px]">Akhir</span>
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
