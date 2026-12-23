/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AuditTrail } from "../types";
import { Search, Activity, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface AuditTrailViewProps {
  audits: AuditTrail[];
}

export const AuditTrailView: React.FC<AuditTrailViewProps> = ({ audits }) => {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, actionFilter]);

  const filtered = audits.filter((a) => {
    const matchesSearch =
      a.user_nama.toLowerCase().includes(search.toLowerCase()) ||
      a.details.toLowerCase().includes(search.toLowerCase()) ||
      a.role_nama.toLowerCase().includes(search.toLowerCase());
    const matchesAction = actionFilter === "ALL" ? true : a.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * itemsPerPage;
  const paginatedData = filtered.slice(startIndex, startIndex + itemsPerPage);

  const getActionStyle = (action: string) => {
    if (action === "Login" || action === "Logout") return "bg-blue-50 text-blue-700 border border-blue-200";
    if (action === "Approval" || action === "Tambah Data") return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    if (action === "Hapus Data" || action === "Revisi/Penolakan") return "bg-red-50 text-red-700 border border-red-200";
    return "bg-slate-100 text-slate-700 border border-slate-200";
  };

  return (
    <div id="audit-trail-container" className="space-y-4 sm:space-y-6 w-full min-w-0">
      {/* Title */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs flex items-start gap-3">
        <div className="p-2.5 bg-slate-900 text-white rounded-lg shrink-0">
          <Activity className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight">
            Audit Trail Pengawasan Keuangan
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
            Log penelusuran akuntabilitas transaksi pengeluaran. Seluruh perekaman aksi bersifat permanen (append-only).
          </p>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
            <Search className="h-4 w-4" />
          </span>
          <input
            id="audit-search"
            type="text"
            placeholder="Cari Aktor / Peran / Detail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-800"
          />
        </div>

        <div>
          <select
            id="audit-action-filter"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-800"
          >
            <option value="ALL">Semua Aktivitas Log</option>
            <option value="Login">Sesi Login Pengguna</option>
            <option value="Logout">Sesi Logout Pengguna</option>
            <option value="Tambah Data">Tambah Data SPM / Master</option>
            <option value="Edit Data">Pembaruan Berkas (Edit)</option>
            <option value="Hapus Data">Penghapusan Data</option>
            <option value="Upload File">Unggah Berkas Syarat</option>
            <option value="Download File">Unduh Berkas SP2D / SPM</option>
            <option value="Approval">Persetujuan Otoritas (Approval)</option>
            <option value="Revisi/Penolakan">Revisi &amp; Penolakan</option>
          </select>
        </div>

        <div className="flex items-center text-slate-500 text-[11px] sm:col-span-2 lg:col-span-1 lg:justify-end italic">
          <span>
            Menampilkan {filtered.length > 0 ? `${startIndex + 1}-${Math.min(startIndex + itemsPerPage, filtered.length)}` : "0"} dari {filtered.length} riwayat jejak audit
          </span>
        </div>
      </div>

      {/* Audit list/table card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
        {/* Mobile card layout */}
        <div className="md:hidden divide-y divide-slate-100">
          {paginatedData.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-xs">
              Tidak ada riwayat aktivitas log yang sesuai dengan filter pencarian.
            </div>
          ) : (
            paginatedData.map((item) => (
              <div key={item.id} className="p-4 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800 block truncate">{item.user_nama}</span>
                    <span className="text-[10px] text-slate-500 font-mono">@{item.role_nama}</span>
                  </div>
                  <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold shrink-0 ${getActionStyle(item.action)}`}>
                    {item.action}
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed break-words">{item.details}</p>
                <div className="text-[10px] text-slate-400 font-mono pt-1 border-t border-slate-100">
                  {item.timestamp}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto table-scroll-container">
          <table className="w-full text-left text-xs min-w-[700px] border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200 text-[10px] uppercase tracking-wider">
                <th className="p-3.5 w-[20%]">Tanggal &amp; Jam</th>
                <th className="p-3.5 w-[25%]">Aparatur Berwenang</th>
                <th className="p-3.5 w-[15%]">Jenis Peristiwa</th>
                <th className="p-3.5 w-[40%]">Keterangan Rinci</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-slate-700">
              {paginatedData.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition">
                  <td className="p-3.5 text-slate-500 whitespace-nowrap">{item.timestamp}</td>
                  <td className="p-3.5">
                    <span className="font-bold text-slate-800 font-sans block">{item.user_nama}</span>
                    <span className="text-[10px] text-slate-500">@{item.role_nama}</span>
                  </td>
                  <td className="p-3.5">
                    <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold font-sans ${getActionStyle(item.action)}`}>
                      {item.action}
                    </span>
                  </td>
                  <td className="p-3.5 font-sans text-slate-600 leading-relaxed max-w-[340px] break-words">
                    {item.details}
                  </td>
                </tr>
              ))}
              {paginatedData.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-500 text-xs font-sans">
                    Tidak ada riwayat aktivitas log yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="bg-slate-50 px-4 py-3.5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="text-slate-600 font-medium">
            Halaman <span className="text-slate-900 font-bold">{activePage}</span> dari <span className="text-slate-900 font-bold">{totalPages}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 font-bold">
            <button
              id="btn-audit-first"
              type="button"
              onClick={() => setCurrentPage(1)}
              disabled={activePage === 1}
              className="p-2 min-h-[36px] rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-100 cursor-pointer transition flex items-center gap-1"
              title="Halaman Pertama"
            >
              <ChevronsLeft className="h-4 w-4" />
              <span className="hidden sm:inline pr-1 text-[11px]">Awal</span>
            </button>

            <button
              id="btn-audit-prev"
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={activePage === 1}
              className="p-2 min-h-[36px] rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-100 cursor-pointer transition flex items-center gap-1"
              title="Halaman Sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline pr-0.5 text-[11px]">Kembali</span>
            </button>

            <div className="hidden md:flex items-center gap-1 px-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum = activePage;
                if (activePage <= 3) pageNum = i + 1;
                else if (activePage >= totalPages - 2) pageNum = totalPages - 4 + i;
                else pageNum = activePage - 2 + i;
                if (pageNum < 1 || pageNum > totalPages) return null;

                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-8 w-8 text-xs font-bold rounded-lg flex items-center justify-center transition cursor-pointer ${
                      activePage === pageNum
                        ? "bg-slate-900 text-white shadow-xs"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              id="btn-audit-next"
              type="button"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={activePage === totalPages}
              className="p-2 min-h-[36px] rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-100 cursor-pointer transition flex items-center gap-1"
              title="Halaman Berikutnya"
            >
              <span className="hidden sm:inline pl-0.5 text-[11px]">Lanjut</span>
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              id="btn-audit-last"
              type="button"
              onClick={() => setCurrentPage(totalPages)}
              disabled={activePage === totalPages}
              className="p-2 min-h-[36px] rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-100 cursor-pointer transition flex items-center gap-1"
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
