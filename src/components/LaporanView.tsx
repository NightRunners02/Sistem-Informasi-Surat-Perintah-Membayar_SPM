/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { SPM, SKPD, SystemSettings } from "../types";
import { FileDown, Printer, FileSpreadsheet, BarChart3, AlertCircle, RefreshCw, Loader2, X } from "lucide-react";

interface LaporanViewProps {
  spms: SPM[];
  skpds: SKPD[];
  settings?: SystemSettings | null;
}

type ReportType = "rekap-spm" | "per-skpd" | "per-kategori" | "per-sumberdana";

interface GroupRow {
  id: string;
  label: string;
  kode: string;
  count: number;
  totalNominal: number;
  totalNetto: number;
  sp2dTerbit: number;
}

export const LaporanView: React.FC<LaporanViewProps> = ({ spms, skpds, settings }) => {
  const [reportType, setReportType] = useState<ReportType>("rekap-spm");
  const [selectedYear, setSelectedYear] = useState(settings?.tahun_anggaran || 2026);
  const [currentPage, setCurrentPage] = useState(1);

  const [signerTitle, setSignerTitle] = useState("Kuasa Bendahara Umum Daerah (BUD)");
  const [signerName, setSignerName] = useState("Drs. H. Ahmad Mulyana, M.Si.");
  const [signerNip, setSignerNip] = useState("19741022 199903 1 002");
  const [kotaCetak, setKotaCetak] = useState("Kota Sejahtera");

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string>(() =>
    new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  );
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [printError, setPrintError] = useState<string | null>(null);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const getGroupData = (): GroupRow[] => {
    if (reportType === "per-skpd") {
      return skpds.map((skpd) => {
        const related = spms.filter((s) => s.skpd_id === skpd.id);
        return {
          id: skpd.id,
          label: skpd.nama_skpd,
          kode: skpd.kode_skpd,
          count: related.length,
          totalNominal: related.reduce((acc, curr) => acc + curr.nominal, 0),
          totalNetto: related.reduce((acc, curr) => acc + curr.netto, 0),
          sp2dTerbit: related.filter((s) => s.status === "Selesai" || s.status === "SP2D Terbit").length
        };
      });
    }

    if (reportType === "per-kategori") {
      const categories = Array.from(new Set(["UP", "GU", "TU", "LS Gaji", "LS Barang Jasa", "Hibah", "Bantuan Sosial", ...spms.map((s) => s.kategori)]));
      return categories.map((cat) => {
        const related = spms.filter((s) => s.kategori === cat);
        return {
          id: cat,
          label: `Kategori ${cat}`,
          kode: cat,
          count: related.length,
          totalNominal: related.reduce((acc, curr) => acc + curr.nominal, 0),
          totalNetto: related.reduce((acc, curr) => acc + curr.netto, 0),
          sp2dTerbit: related.filter((s) => s.status === "Selesai" || s.status === "SP2D Terbit").length
        };
      });
    }

    if (reportType === "per-sumberdana") {
      const sources = Array.from(new Set(["APBD", "DAK", "DAU", "Dana Transfer", "BLUD", ...spms.map((s) => s.sumber_dana)]));
      return sources.map((src) => {
        const related = spms.filter((s) => s.sumber_dana === src);
        return {
          id: src,
          label: `Sumber Dana ${src}`,
          kode: src,
          count: related.length,
          totalNominal: related.reduce((acc, curr) => acc + curr.nominal, 0),
          totalNetto: related.reduce((acc, curr) => acc + curr.netto, 0),
          sp2dTerbit: related.filter((s) => s.status === "Selesai" || s.status === "SP2D Terbit").length
        };
      });
    }

    return [];
  };

  const groupData = getGroupData();
  const totalDatasetLength = reportType === "rekap-spm" ? spms.length : groupData.length;
  const itemsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(totalDatasetLength / itemsPerPage));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * itemsPerPage;
  const pagedSPMs = spms.slice(startIndex, startIndex + itemsPerPage);
  const pagedGroups = groupData.slice(startIndex, startIndex + itemsPerPage);

  const totalBruto = spms.reduce((a, c) => a + c.nominal, 0);
  const totalPotongan = spms.reduce((a, c) => a + c.potongan, 0);
  const totalNetto = spms.reduce((a, c) => a + c.netto, 0);

  const handleFetchLatestData = () => {
    setIsSyncing(true);
    setSyncStatus("Memperbarui ringkasan data...");
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus(null);
      setLastSyncTime(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }, 600);
  };

  const handleExportExcel = () => {
    let title = "REKAPITULASI_LAPORAN_REALISASI_SPM";
    if (reportType === "per-skpd") title = "LAPORAN_REALISASI_SPM_PER_SKPD";
    if (reportType === "per-kategori") title = "LAPORAN_REALISASI_SPM_PER_KATEGORI";
    if (reportType === "per-sumberdana") title = "LAPORAN_REALISASI_SPM_PER_SUMBER_DANA";

    let csvContent = "\uFEFF";
    if (reportType === "rekap-spm") {
      csvContent += "No;Nomor SPM;SKPD Pengaju;Penerima;Kategori;Bruto;Potongan;Netto;Status\n";
      spms.forEach((s, idx) => {
        const inst = skpds.find((o) => o.id === s.skpd_id);
        const cleanSkpd = (inst?.nama_skpd || "").replace(/;/g, ",");
        const cleanPenerima = s.penerima.replace(/;/g, ",");
        csvContent += `${idx + 1};${s.nomor_spm};${cleanSkpd};${cleanPenerima};${s.kategori};${s.nominal};${s.potongan};${s.netto};${s.status}\n`;
      });
    } else {
      csvContent += "No;Kluster Kelompok;Kode Ref;Jumlah Pengajuan;SP2D Terbit;Total Bruto;Total Pajak;Total Bersih Disalurkan\n";
      groupData.forEach((row, idx) => {
        const cleanLabel = row.label.replace(/;/g, ",");
        const pajak = row.totalNominal - row.totalNetto;
        csvContent += `${idx + 1};${cleanLabel};${row.kode};${row.count};${row.sp2dTerbit};${row.totalNominal};${pajak};${row.totalNetto}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title}_TA${selectedYear}_${lastSyncTime.replace(/[:.]/g, "")}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Strip unsupported oklch() rules in cloned document so html2canvas succeeds under Tailwind v4
  const handleDownloadPDF = async () => {
    try {
      setIsSyncing(true);
      setSyncStatus("Menyiapkan dokumen PDF...");

      const wasHidden = !showPrintPreview;
      if (wasHidden) {
        setShowPrintPreview(true);
        await new Promise((resolve) => setTimeout(resolve, 450));
      }

      const element = document.getElementById("print-preview-modal-content");
      if (!element) {
        setIsSyncing(false);
        setSyncStatus("Gagal menyiapkan pratinjau PDF.");
        setTimeout(() => setSyncStatus(null), 3000);
        return;
      }

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        onclone: (clonedDoc) => {
          // Neutralize oklch() color tokens in stylesheets for html2canvas compatibility
          const styles = clonedDoc.querySelectorAll("style");
          styles.forEach((styleEl) => {
            if (styleEl.textContent && styleEl.textContent.includes("oklch")) {
              styleEl.textContent = styleEl.textContent.replace(/oklch\([^)]*\)/g, "#334155");
            }
          });
          const paper = clonedDoc.getElementById("print-preview-modal-content");
          if (paper) {
            paper.style.backgroundColor = "#ffffff";
            paper.style.color = "#0f172a";
          }
        }
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgProps = pdf.getImageProperties(imgData);
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, Math.min(pdfHeight, pdf.internal.pageSize.getHeight()));
      pdf.save(`Laporan_Realisasi_SPM_TA${selectedYear}.pdf`);

      setIsSyncing(false);
      setSyncStatus("PDF berhasil diunduh.");
      setTimeout(() => setSyncStatus(null), 3000);

      if (wasHidden) {
        setShowPrintPreview(false);
      }
    } catch (error) {
      console.error(error);
      setIsSyncing(false);
      setSyncStatus("Gagal mengunduh PDF.");
      setTimeout(() => setSyncStatus(null), 3000);
    }
  };

  const triggerBrowserPrint = () => {
    setPrintError(null);
    try {
      window.print();
    } catch (err) {
      console.warn("Printing failed:", err);
      setPrintError("Pencetakan langsung tidak tersedia di browser ini. Silakan gunakan tombol Unduh File PDF Resmi.");
    }
  };

  return (
    <div id="laporan-wrapper" className="space-y-5 w-full min-w-0">
      {/* Header Card */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-xs">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>Laporan Realisasi e-SPM</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
            Unduh rekapitulasi realisasi anggaran per dinas, kategori, atau sumber dana secara terstruktur.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
          <button
            id="btn-fetch-latest-data"
            type="button"
            onClick={handleFetchLatestData}
            disabled={isSyncing}
            className="min-h-[40px] px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {isSyncing ? <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> : <RefreshCw className="h-4 w-4 text-slate-600" />}
            <span>{isSyncing ? "Memproses..." : "Perbarui Data"}</span>
          </button>

          <button
            id="btn-export-excel"
            type="button"
            onClick={handleExportExcel}
            className="min-h-[40px] px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Ekspor CSV</span>
          </button>

          <button
            id="btn-download-pdf"
            type="button"
            onClick={handleDownloadPDF}
            className="min-h-[40px] px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <FileDown className="h-4 w-4" />
            <span>Unduh PDF</span>
          </button>

          <button
            id="btn-open-print-preview"
            type="button"
            onClick={() => setShowPrintPreview(true)}
            className="min-h-[40px] px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <Printer className="h-4 w-4" />
            <span>Pratinjau &amp; Cetak</span>
          </button>
        </div>
      </div>

      {/* Sync / Status Notice */}
      {syncStatus && (
        <div
          id="sync-progress-banner"
          className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs flex items-center gap-2"
        >
          {isSyncing && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
          <span className="font-medium">{syncStatus}</span>
        </div>
      )}

      {/* Last Sync Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-white p-3 rounded-lg border border-slate-200 px-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
          <span>
            Pembaruan terakhir: <strong className="text-slate-800 font-mono">{lastSyncTime}</strong>
          </span>
        </div>
        <div className="hidden sm:inline text-slate-500">Format nominal menggunakan standar Rupiah (IDR).</div>
      </div>

      {/* Report Configuration */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-slate-600 text-xs mb-1 font-semibold">Jenis Formulir Rekap</label>
          <select
            id="report-type-select"
            value={reportType}
            onChange={(e) => {
              setReportType(e.target.value as ReportType);
              setCurrentPage(1);
            }}
            className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="rekap-spm">Rekapitulasi Surat SPM (Semua)</option>
            <option value="per-skpd">Pengelompokan per SKPD</option>
            <option value="per-kategori">Pengelompokan per Kategori</option>
            <option value="per-sumberdana">Pengelompokan per Sumber Dana</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-600 text-xs mb-1 font-semibold">Tahun Anggaran</label>
          <select
            id="report-year-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="w-full min-h-[40px] px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
          >
            <option value={2026}>Tahun Anggaran 2026</option>
            <option value={2025}>Tahun Anggaran 2025</option>
          </select>
        </div>

        <div className="flex items-center text-slate-500 text-xs italic md:pl-4 md:border-l border-slate-200">
          Gunakan pratinjau cetak untuk mengatur pejabat penandatangan sebelum mencetak atau mengunduh PDF.
        </div>
      </div>

      {/* Data Preview Card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2 px-4">
          <span className="text-[11px] font-extrabold uppercase text-slate-600 tracking-wider">
            Pratinjau Data Laporan (Total: {totalDatasetLength} Data)
          </span>
          <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded font-bold">
            PRATINJAU LANGSUNG
          </span>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {reportType === "rekap-spm" ? (
            pagedSPMs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">Belum ada data SPM untuk ditampilkan.</div>
            ) : (
              pagedSPMs.map((s) => {
                const inst = skpds.find((o) => o.id === s.skpd_id);
                return (
                  <div key={s.id} className="p-4 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono font-bold text-slate-800 break-all">{s.nomor_spm}</div>
                        <div className="text-[11px] text-slate-600">{inst?.nama_skpd || "-"}</div>
                      </div>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                        {s.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[10px] bg-slate-50 p-2 rounded border border-slate-100">
                      <div>
                        <span className="text-slate-400 block">Bruto</span>
                        <span className="font-mono font-semibold text-slate-800">{formatRupiah(s.nominal)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Pajak</span>
                        <span className="font-mono font-semibold text-red-600">{formatRupiah(s.potongan)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Netto</span>
                        <span className="font-mono font-bold text-emerald-700">{formatRupiah(s.netto)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )
          ) : (
            pagedGroups.map((row) => (
              <div key={row.id} className="p-4 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-800">{row.label}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{row.kode}</div>
                  </div>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-semibold shrink-0">
                    {row.count} Ajuan • {row.sp2dTerbit} SP2D
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-50 p-2 rounded border border-slate-100">
                  <div>
                    <span className="text-slate-400 block">Total Bruto</span>
                    <span className="font-mono font-semibold text-slate-800">{formatRupiah(row.totalNominal)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Total Netto</span>
                    <span className="font-mono font-bold text-emerald-700">{formatRupiah(row.totalNetto)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        {reportType === "rekap-spm" ? (
          <div id="table-rekap-spm" className="hidden md:block overflow-x-auto table-scroll-container">
            <table className="w-full text-xs text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                  <th className="p-3">No. SPM</th>
                  <th className="p-3">Instansi Pengaju</th>
                  <th className="p-3">Penerima Dana</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Bruto</th>
                  <th className="p-3">Potongan</th>
                  <th className="p-3">Netto Cair</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {pagedSPMs.map((s) => {
                  const inst = skpds.find((o) => o.id === s.skpd_id);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-800">{s.nomor_spm}</td>
                      <td className="p-3 text-slate-700 max-w-[180px] truncate" title={inst?.nama_skpd}>
                        {inst?.nama_skpd}
                      </td>
                      <td className="p-3 text-slate-600 max-w-[140px] truncate">{s.penerima}</td>
                      <td className="p-3">
                        <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px]">{s.kategori}</span>
                      </td>
                      <td className="p-3 font-mono text-slate-800">{formatRupiah(s.nominal)}</td>
                      <td className="p-3 font-mono text-red-600">{formatRupiah(s.potongan)}</td>
                      <td className="p-3 font-mono text-emerald-700 font-bold">{formatRupiah(s.netto)}</td>
                      <td className="p-3 text-right">
                        <span
                          className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded uppercase border ${
                            s.status === "Selesai" || s.status === "SP2D Terbit"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : s.status === "Ditolak BUD" || s.status === "Revisi PPK"
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div id="table-groups-rekap" className="hidden md:block overflow-x-auto table-scroll-container">
            <table className="w-full text-xs text-left border-collapse min-w-[650px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                  <th className="p-3.5">Kluster Kelompok</th>
                  <th className="p-3.5">Kode Ref</th>
                  <th className="p-3.5">Jumlah Pengajuan</th>
                  <th className="p-3.5">SP2D Terbit</th>
                  <th className="p-3.5">Total Bruto</th>
                  <th className="p-3.5">Total Pajak</th>
                  <th className="p-3.5">Total Netto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedGroups.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 font-medium h-12">
                    <td className="p-3.5 font-bold text-slate-800">{row.label}</td>
                    <td className="p-3.5 text-slate-500 font-mono">{row.kode}</td>
                    <td className="p-3.5 text-slate-700">{row.count} Pengajuan</td>
                    <td className="p-3.5 text-slate-700">{row.sp2dTerbit} SP2D</td>
                    <td className="p-3.5 font-mono text-slate-800">{formatRupiah(row.totalNominal)}</td>
                    <td className="p-3.5 font-mono text-red-600">{formatRupiah(row.totalNominal - row.totalNetto)}</td>
                    <td className="p-3.5 font-mono text-emerald-700 font-bold">{formatRupiah(row.totalNetto)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalDatasetLength > 0 && (
          <div className="bg-slate-50 p-3.5 sm:p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="text-slate-600 font-medium">
              Menampilkan <span className="font-bold text-slate-800">{startIndex + 1}</span>–
              <span className="font-bold text-slate-800">{Math.min(startIndex + itemsPerPage, totalDatasetLength)}</span> dari{" "}
              <span className="font-bold text-slate-800">{totalDatasetLength}</span> data
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                disabled={activePage === 1}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
              >
                &laquo;
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={activePage === 1}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
              >
                &lsaquo; Sblmnya
              </button>
              <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold rounded-lg text-[11px]">
                {activePage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={activePage === totalPages}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
              >
                Lanjut &rsaquo;
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(totalPages)}
                disabled={activePage === totalPages}
                className="px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
              >
                &raquo;
              </button>
            </div>
          </div>
        )}

        {/* Totals Footer */}
        <div className="bg-slate-900 text-white p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs gap-2 font-semibold border-t border-slate-800">
          <span>KOMPILASI REKAPITULASI (TA {selectedYear})</span>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px]">
            <span>Bruto: {formatRupiah(totalBruto)}</span>
            <span className="text-red-300">Pajak: {formatRupiah(totalPotongan)}</span>
            <span className="text-emerald-400">Netto: {formatRupiah(totalNetto)}</span>
          </div>
        </div>
      </div>

      {/* Print Preview Modal */}
      {showPrintPreview && (
        <div
          id="print-preview-modal-overlay"
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-start sm:items-center justify-center p-0 sm:p-4 z-50 overflow-y-auto no-print"
        >
          <div className="bg-slate-100 max-w-5xl w-full rounded-none sm:rounded-2xl border-none sm:border border-slate-200 shadow-2xl flex flex-col lg:flex-row overflow-hidden max-h-none sm:max-h-[92vh] animate-fade-in no-print">
            {/* Customizer panel */}
            <div className="w-full lg:w-80 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-4 sm:p-5 flex flex-col justify-between shrink-0 no-print">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-slate-600">Pengaturan Tanda Tangan</span>
                  <button
                    type="button"
                    aria-label="Tutup pratinjau cetak"
                    onClick={() => setShowPrintPreview(false)}
                    className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg transition cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Jabatan Penandatangan</label>
                    <input
                      type="text"
                      value={signerTitle}
                      onChange={(e) => setSignerTitle(e.target.value)}
                      className="w-full mt-1 min-h-[38px] px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-medium text-xs text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Nama Lengkap Pejabat</label>
                    <input
                      type="text"
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      className="w-full mt-1 min-h-[38px] px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-medium text-xs text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">NIP Pegawai</label>
                    <input
                      type="text"
                      value={signerNip}
                      onChange={(e) => setSignerNip(e.target.value)}
                      className="w-full mt-1 min-h-[38px] px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-mono text-xs text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">Kota Penandatanganan</label>
                    <input
                      type="text"
                      value={kotaCetak}
                      onChange={(e) => setKotaCetak(e.target.value)}
                      className="w-full mt-1 min-h-[38px] px-3 py-1.5 border border-slate-300 rounded-lg bg-slate-50 font-medium text-xs text-slate-800"
                    />
                  </div>
                </div>

                <div className="bg-amber-50 text-amber-800 p-3 rounded-lg text-[11px] leading-relaxed border border-amber-200">
                  <div className="font-bold flex items-center gap-1.5 mb-1">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>Petunjuk Cetak</span>
                  </div>
                  Ubah informasi penandatangan di atas untuk memperbarui dokumen laporan sebelum dicetak atau diunduh sebagai PDF.
                </div>

                {printError && (
                  <div className="bg-rose-50 text-rose-700 p-3 rounded-lg text-[11px] leading-relaxed border border-rose-200">
                    <p className="font-bold mb-0.5">Pemberitahuan:</p>
                    {printError}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2 mt-4 lg:mt-0 no-print">
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="w-full min-h-[40px] py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer"
                >
                  <FileDown className="h-4 w-4" />
                  <span>Unduh File PDF Resmi</span>
                </button>
                <button
                  type="button"
                  onClick={triggerBrowserPrint}
                  className="w-full min-h-[40px] py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Cetak ke Printer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrintPreview(false)}
                  className="w-full min-h-[40px] py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold text-center transition cursor-pointer"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </div>

            {/* Print Paper Document */}
            <div className="flex-1 bg-slate-200 p-3 sm:p-6 overflow-auto lg:max-h-[92vh] w-full table-scroll-container">
              <div
                id="print-preview-modal-content"
                className="bg-white text-slate-900 p-6 sm:p-10 shadow-md border border-slate-300 mx-auto w-[210mm] min-w-[680px] min-h-[297mm] font-serif relative"
                style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
              >
                <div className="flex items-center justify-center gap-4 text-center font-sans border-b-4 border-double border-slate-900 pb-3 mb-5">
                  {settings?.logo_url && (
                    <img src={settings.logo_url} alt="Logo Resmi" className="w-12 h-12 object-contain shrink-0" referrerPolicy="no-referrer" />
                  )}
                  <div className="flex-1 text-center">
                    <h3 className="text-sm font-bold uppercase">{settings?.pemerintah_daerah || "Pemerintah Daerah"}</h3>
                    <h2 className="text-base font-extrabold uppercase">Badan Pengelolaan Keuangan dan Aset Daerah (BPKAD)</h2>
                    <p className="text-[10px] text-slate-600 font-sans">Gedung Keuangan Daerah • Laporan Resmi e-SPM</p>
                  </div>
                  {settings?.logo_url && <div className="w-12 h-12 shrink-0 hidden sm:block" />}
                </div>

                <div className="text-center mb-5 font-sans">
                  <h4 className="text-xs font-extrabold uppercase tracking-wide">
                    {reportType === "rekap-spm" && "REKAPITULASI REALISASI SURAT PERINTAH MEMBAYAR (SPM)"}
                    {reportType === "per-skpd" && "LAPORAN PENYERAPAN REALISASI SPM PER SKPD"}
                    {reportType === "per-kategori" && "LAPORAN PENYERAPAN REALISASI SPM PER KATEGORI PEMBIAYAAN"}
                    {reportType === "per-sumberdana" && "LAPORAN PENYERAPAN REALISASI SPM PER SUMBER DANA"}
                  </h4>
                  <div className="text-[10px] text-slate-600 mt-1 flex justify-center gap-3">
                    <span>Tahun Anggaran: <strong>{selectedYear}</strong></span>
                    <span>•</span>
                    <span>Tanggal Cetak: <strong>{new Date().toLocaleDateString("id-ID")}</strong></span>
                  </div>
                </div>

                <div className="font-sans">
                  {reportType === "rekap-spm" ? (
                    <table className="w-full text-[9px] text-left border border-slate-300 border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-300 font-bold uppercase text-slate-800">
                          <th className="p-1.5 border-r border-slate-300 text-center">No</th>
                          <th className="p-1.5 border-r border-slate-300">Nomor SPM</th>
                          <th className="p-1.5 border-r border-slate-300">Dinas Pengaju</th>
                          <th className="p-1.5 border-r border-slate-300 text-right">Bruto</th>
                          <th className="p-1.5 border-r border-slate-300 text-right">Pajak</th>
                          <th className="p-1.5 font-bold text-right">Netto Cair</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {spms.map((s, idx) => {
                          const inst = skpds.find((o) => o.id === s.skpd_id);
                          return (
                            <tr key={s.id} className="text-slate-800">
                              <td className="p-1 border-r border-slate-300 text-center">{idx + 1}</td>
                              <td className="p-1 border-r border-slate-300 font-mono font-bold text-slate-900">{s.nomor_spm}</td>
                              <td className="p-1 border-r border-slate-300 truncate max-w-[140px]">{inst?.nama_skpd}</td>
                              <td className="p-1 border-r border-slate-300 font-mono text-right">{formatRupiah(s.nominal)}</td>
                              <td className="p-1 border-r border-slate-300 font-mono text-right text-red-700">{formatRupiah(s.potongan)}</td>
                              <td className="p-1 font-mono font-extrabold text-right text-slate-900">{formatRupiah(s.netto)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-[9px] text-left border border-slate-300 border-collapse">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-300 font-bold uppercase text-slate-800">
                          <th className="p-2 border-r border-slate-300 text-center">No</th>
                          <th className="p-2 border-r border-slate-300">Kluster / Kategori</th>
                          <th className="p-2 border-r border-slate-300 text-center">Kode</th>
                          <th className="p-2 border-r border-slate-300 text-center">Volume</th>
                          <th className="p-2 border-r border-slate-300 text-right">Total Bruto</th>
                          <th className="p-2 border-r border-slate-300 text-right">Potongan</th>
                          <th className="p-2 font-bold text-right">Netto</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {groupData.map((row, idx) => (
                          <tr key={row.id}>
                            <td className="p-1.5 border-r border-slate-300 text-center">{idx + 1}</td>
                            <td className="p-1.5 border-r border-slate-300 font-bold text-slate-800">{row.label}</td>
                            <td className="p-1.5 border-r border-slate-300 text-center font-mono text-slate-600">{row.kode}</td>
                            <td className="p-1.5 border-r border-slate-300 text-center">{row.count} Berkas</td>
                            <td className="p-1.5 border-r border-slate-300 font-mono text-right">{formatRupiah(row.totalNominal)}</td>
                            <td className="p-1.5 border-r border-slate-300 font-mono text-right">{formatRupiah(row.totalNominal - row.totalNetto)}</td>
                            <td className="p-1.5 font-mono font-extrabold text-right text-slate-900">{formatRupiah(row.totalNetto)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                <div className="mt-5 border-t-2 border-slate-900 pt-3 flex justify-between font-sans text-[10px] font-extrabold uppercase">
                  <span>Jumlah Rekonsiliasi:</span>
                  <div className="flex flex-col text-right font-mono space-y-0.5 text-slate-950">
                    <span>Bruto : {formatRupiah(totalBruto)}</span>
                    <span>Pajak : {formatRupiah(totalPotongan)}</span>
                    <span className="text-sm font-extrabold border-t border-slate-900 pt-1">Netto : {formatRupiah(totalNetto)}</span>
                  </div>
                </div>

                <div className="mt-14 flex justify-between font-sans text-[10px] text-slate-900">
                  <div className="w-48 text-center italic text-slate-500">
                    (Dokumen dihasilkan otomatis oleh sistem e-SPM)
                  </div>
                  <div className="w-64 text-center">
                    <span>
                      {kotaCetak}, {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                    </span>
                    <p className="font-bold mt-1.5 h-10">{signerTitle}</p>
                    <div className="my-3 flex justify-center">
                      <div className="border border-emerald-600 bg-emerald-50 px-5 py-2 rounded text-[8px] tracking-widest text-emerald-700 font-extrabold uppercase select-none">
                        TERVERIFIKASI e-SPM
                      </div>
                    </div>
                    <p className="font-extrabold underline">{signerName}</p>
                    <p className="font-mono text-[9px] text-slate-600 mt-0.5">NIP. {signerNip}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
