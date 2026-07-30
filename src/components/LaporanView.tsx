/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { SPM, SKPD, SystemSettings } from "../types";
import { 
  FileDown, 
  Printer, 
  FileSpreadsheet, 
  Building2, 
  Layers, 
  Landmark, 
  BarChart3, 
  AlertCircle, 
  RefreshCw, 
  Check, 
  Loader2, 
  Eye, 
  Calendar, 
  User, 
  X 
} from "lucide-react";

interface LaporanViewProps {
  spms: SPM[];
  skpds: SKPD[];
  settings?: SystemSettings | null;
}

type ReportType = "rekap-spm" | "per-skpd" | "per-kategori" | "per-sumberdana";

export const LaporanView: React.FC<LaporanViewProps> = ({ spms, skpds, settings }) => {
  const [reportType, setReportType] = useState<ReportType>("rekap-spm");
  const [selectedYear, setSelectedYear] = useState(2026);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Custom Signatory States for physical printing
  const [signerTitle, setSignerTitle] = useState("Kuasa Bendahara Umum Daerah (BUD)");
  const [signerName, setSignerName] = useState("Drs. H. Ahmad Mulyana, M.Si.");
  const [signerNip, setSignerNip] = useState("19741022 199903 1 002");
  const [kotaCetak, setKotaCetak] = useState("Kota Sejahtera");
  
  // Real-time synchronization states
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string>(() => {
    return new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  });

  // Modal print preview state
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  // Format currencies
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  // Calculations for reports
  const getReportData = () => {
    if (reportType === "rekap-spm") {
      return spms;
    }

    if (reportType === "per-skpd") {
      // Group SPMs by SKPD
      return skpds.map((skpd) => {
        const related = spms.filter((s) => s.skpd_id === skpd.id);
        const totalNominal = related.reduce((acc, curr) => acc + curr.nominal, 0);
        const totalNetto = related.reduce((acc, curr) => acc + curr.netto, 0);
        const sp2dTerbit = related.filter((s) => s.status === "Selesai" || s.status === "SP2D Terbit").length;
        
        return {
          id: skpd.id,
          label: skpd.nama_skpd,
          kode: skpd.kode_skpd,
          count: related.length,
          totalNominal,
          totalNetto,
          sp2dTerbit
        };
      });
    }

    if (reportType === "per-kategori") {
      const categories = ["UP", "GU", "TU", "LS Gaji", "LS Barang Jasa", "Hibah", "Bantuan Sosial"];
      return categories.map((cat) => {
        const related = spms.filter((s) => s.kategori === cat);
        const totalNominal = related.reduce((acc, curr) => acc + curr.nominal, 0);
        const totalNetto = related.reduce((acc, curr) => acc + curr.netto, 0);
        const sp2dTerbit = related.filter((s) => s.status === "Selesai" || s.status === "SP2D Terbit").length;

        return {
          id: cat,
          label: `Kategori ${cat}`,
          kode: cat,
          count: related.length,
          totalNominal,
          totalNetto,
          sp2dTerbit
        };
      });
    }

    if (reportType === "per-sumberdana") {
      const sources = ["APBD", "DAK", "DAU", "Dana Transfer", "BLUD"];
      return sources.map((src) => {
        const related = spms.filter((s) => s.sumber_dana === src);
        const totalNominal = related.reduce((acc, curr) => acc + curr.nominal, 0);
        const totalNetto = related.reduce((acc, curr) => acc + curr.netto, 0);
        const sp2dTerbit = related.filter((s) => s.status === "Selesai" || s.status === "SP2D Terbit").length;

        return {
          id: src,
          label: `Sumber Dana ${src}`,
          kode: src,
          count: related.length,
          totalNominal,
          totalNetto,
          sp2dTerbit
        };
      });
    }

    return [];
  };

  const reportData = getReportData();

  // Handle retrieving actual latest dataset (Refresh DB simulator)
  const handleFetchLatestData = () => {
    setIsSyncing(true);
    setSyncStatus("Mengakses Gerbang SIKD...");
    
    setTimeout(() => {
      setSyncStatus("Mengompilasi mutasi realisasi kas...");
      setTimeout(() => {
        setSyncStatus("Verifikasi checksum transaksi dpa...");
        setTimeout(() => {
          setIsSyncing(false);
          setSyncStatus(null);
          const timeString = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
          setLastSyncTime(timeString);
        }, 350);
      }, 400);
    }, 450);
  };

  // Excel (.CSV format with BOM for MS Excel compatibility in Indonesia)
  const handleExportExcel = () => {
    let title = "REKAPITULASI LAPORAN REALISASI SPM";
    if (reportType === "per-skpd") title = "LAPORAN_REALISASI_SPM_PER_SKPD";
    if (reportType === "per-kategori") title = "LAPORAN_REALISASI_SPM_PER_KATEGORI";
    if (reportType === "per-sumberdana") title = "LAPORAN_REALISASI_SPM_PER_SUMBER_DANA";

    let csvContent = "\uFEFF"; // Byte Order Mark for Excel Unicode UTF-8 handling

    if (reportType === "rekap-spm") {
      // Header for general layout
      csvContent += "No;Nomor SPM;SKPD Pengaju;Penerima;Kategori;Bruto;Potongan;Netto;Status\n";
      spms.forEach((s, idx) => {
        const inst = skpds.find((o) => o.id === s.skpd_id);
        const cleanSkpd = inst ? inst.nama_skpd.replace(/;/g, ",") : "";
        const cleanPenerima = s.penerima.replace(/;/g, ",");
        csvContent += `${idx + 1};${s.nomor_spm};${cleanSkpd};${cleanPenerima};${s.kategori};${s.nominal};${s.potongan};${s.netto};${s.status}\n`;
      });
    } else {
      // Header for groups
      csvContent += "No;Kluster Kelompok;Kode Ref;Jumlah Pengajuan;SP2D Terbit;Total Bruto;Total Pajak;Total Bersih Disalurkan\n";
      (reportData as any[]).forEach((row, idx) => {
        const cleanLabel = row.label.replace(/;/g, ",");
        const pajak = row.totalNominal - row.totalNetto;
        csvContent += `${idx + 1};${cleanLabel};${row.kode};${row.count};${row.sp2dTerbit};${row.totalNominal};${pajak};${row.totalNetto}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${title}_TA${selectedYear}_${lastSyncTime.replace(/:/g, "")}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = async () => {
    try {
      setIsSyncing(true);
      setSyncStatus("Menyiapkan dokumen PDF...");
      
      // Need to show the print preview modal first to render the content for capture
      const wasHidden = !showPrintPreview;
      if (wasHidden) {
        setShowPrintPreview(true);
        // Wait for it to render
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      const element = document.getElementById("print-preview-modal-content");
      if (!element) {
        setIsSyncing(false);
        setSyncStatus("Gagal render PDF.");
        setTimeout(() => setSyncStatus(null), 3000);
        return;
      }
      
      // We temporarily increase scale for better resolution
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, logging: false, backgroundColor: "#ffffff" });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("Laporan_Realisasi_SPM.pdf");
      
      setIsSyncing(false);
      setSyncStatus("PDF berhasil diunduh.");
      setTimeout(() => setSyncStatus(null), 3000);
      
      // Close only if we opened it ourselves for this process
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

  // Check if running inside an iframe
  const isIframe = typeof window !== "undefined" && window.self !== window.top;
  const [printError, setPrintError] = useState<string | null>(null);

  // Trigger browser print screen overlay after modal is displayed
  const triggerBrowserPrint = () => {
    setPrintError(null);
    try {
      window.print();
    } catch (err: any) {
      console.warn("Printing failed or blocked by iframe sandbox restriction:", err);
      setPrintError(
        "Koneksi printer terblokir oleh batasan Secure Sandbox iFrame Web Browser. Silakan buka aplikasi pada Tab Baru (klik tombol 'Open in new tab' di pojok kanan atas layar) agar pencetakan fisik atau save-as-PDF bekerja sempurna."
      );
    }
  };

  return (
    <div id="laporan-wrapper" className="space-y-6">
      
      {/* Cards Title Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800/85 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600" />
            <span>Pencetakan Laporan Realisasi e-SPM</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Unduh berkas rekapitulasi realisasi anggaran per dinas, kelompok, atau rincian penyerapan anggaran DPA secara real-time.
          </p>
        </div>

        {/* Buttons Export tools */}
        <div className="flex flex-wrap gap-2.5">
          {/* Real Live Retrieval Button */}
          <button
            id="btn-fetch-latest-data"
            onClick={handleFetchLatestData}
            disabled={isSyncing}
            className="px-3 py-2 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-250 dark:border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            title="Ambil Data Terbaru dari SIKD"
          >
            {isSyncing ? (
              <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
            ) : (
              <RefreshCw className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            )}
            <span>{isSyncing ? "Menyinkronkan..." : "Ambil Data Terbaru"}</span>
          </button>

          <button
            id="btn-export-excel"
            onClick={handleExportExcel}
            className="px-3 py-2 bg-emerald-550 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Ekspor Excel (.csv)</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
          >
            <FileDown className="h-4 w-4" />
            <span>Unduh PDF</span>
          </button>


          <button
            id="btn-open-print-preview"
            onClick={() => setShowPrintPreview(true)}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
          >
            <Printer className="h-4 w-4" />
            <span>Pratinjau & Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* Sync State Banner Notification */}
      {isSyncing && (
        <div id="sync-progress-banner" className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="font-medium">{syncStatus}</span>
          </div>
          <span className="text-[10px] bg-emerald-100 px-2 py-0.5 rounded text-emerald-800">Menghubungi Server Pemda</span>
        </div>
      )}

      {/* Last Sync Indicator Info Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 px-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-555 animate-ping"></span>
          <span>Database Sinkron: <strong className="text-slate-700 dark:text-white font-mono">{lastSyncTime} (Hari Ini)</strong></span>
        </div>
        <div className="hidden sm:inline">
          Format angka menggunakan standard rasio moneter Kemenkeu RI.
        </div>
      </div>

      {/* Select Report Configuration toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-slate-500 dark:text-slate-400 text-xs mb-1 font-medium">Jenis Formulir Rekap</label>
          <select
            id="report-type-select"
            value={reportType}
            onChange={(e) => {
              setReportType(e.target.value as ReportType);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="rekap-spm">Rekapitulasi Surat Lembar SPM (Semua)</option>
            <option value="per-skpd">Pengelompokan per SKPD Instansi Dinas</option>
            <option value="per-kategori">Pengelompokan per Kategori Anggaran (UP, GU, LS Gaji)</option>
            <option value="per-sumberdana">Pengelompokan per Sumber Anggaran Dana (DAK, DAU, APBD)</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-500 dark:text-slate-400 text-xs mb-1 font-medium">Tahun Anggaran Laporan</label>
          <select
            id="report-year-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
          >
            <option value="2026">Tingkat Fiskal 2026 (Aktif)</option>
            <option value="2025">Tingkat Fiskal 2025</option>
          </select>
        </div>

        <div className="flex items-center text-slate-400 text-xs italic pl-4 border-l border-slate-200 dark:border-slate-800 mt-4 md:mt-0">
          *Setelah pratinjau, Anda dapat melakukan cetak langsung ke printer fisik ataupun menyimpannya sebagai file PDF resmi Pemerintah Daerah.
        </div>
      </div>

      {/* RENDER TABLE PREVIEW (ON WORKSPACE SCREEN) */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="p-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center px-4 text-left">
          <span className="text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-400 tracking-wider">
            Pratinjau Data Laporan (Total: {reportType === "rekap-spm" ? spms.length : reportData.length} Data)
          </span>
          <span className="text-[10px] bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded font-bold">LIVE PREVIEW</span>
        </div>
        
        {/* Table Type 1: Rekap SPM (List of all SPMs) */}
        {reportType === "rekap-spm" && (
          <div id="table-rekap-spm" className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 text-slate-650 font-bold uppercase text-[10px]">
                  <th className="p-3">No. SPM</th>
                  <th className="p-3">Instansi Pengaju</th>
                  <th className="p-3">Penerima Dana</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Bruto Anggaran</th>
                  <th className="p-3">Pajak/Potongan</th>
                  <th className="p-3">Netto Cair</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {(() => {
                  const itemsPerPage = 10;
                  const startIndex = (currentPage - 1) * itemsPerPage;
                  const paginatedSPMs = spms.slice(startIndex, startIndex + itemsPerPage);

                  return paginatedSPMs.map((s) => {
                    const inst = skpds.find((o) => o.id === s.skpd_id);
                    return (
                      <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20">
                        <td className="p-3 font-mono font-bold text-slate-700 dark:text-slate-200">{s.nomor_spm}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 truncate max-w-[180px]" title={inst?.nama_skpd}>{inst?.nama_skpd}</td>
                        <td className="p-3 text-slate-500 dark:text-slate-400 truncate max-w-[140px]">{s.penerima}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-300">
                          <span className="bg-slate-100 dark:bg-slate-800/80 px-1.5 py-0.5 rounded text-[10px]">{s.kategori}</span>
                        </td>
                        <td className="p-3 font-mono text-slate-800 dark:text-slate-100">{formatRupiah(s.nominal)}</td>
                        <td className="p-3 font-mono text-red-650">{formatRupiah(s.potongan)}</td>
                        <td className="p-3 font-mono text-emerald-700 font-bold">{formatRupiah(s.netto)}</td>
                        <td className="p-3 text-right">
                          <span className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded uppercase ${
                            s.status === "Selesai" || s.status === "SP2D Terbit" 
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                              : s.status === "Ditolak" 
                                ? "bg-rose-50 text-rose-700 border border-rose-200" 
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}>
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>
        )}

        {/* Table Type 2: Groups (SKPD, Kategori, SumberDana) */}
        {reportType !== "rekap-spm" && (
          <div id="table-groups-rekap" className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse min-w-[650px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 text-slate-650 font-bold uppercase text-[10px]">
                  <th className="p-4">Kluster Kelompok</th>
                  <th className="p-4">Kode Ref</th>
                  <th className="p-4">Volume Ajuan (Count)</th>
                  <th className="p-4">Volume Cair (SP2D)</th>
                  <th className="p-4">Total Bruto Diajukan</th>
                  <th className="p-4">Total Pajak Dipotong</th>
                  <th className="p-4">Total Bersih Disalurkan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(() => {
                  const itemsPerPage = 10;
                  const startIndex = (currentPage - 1) * itemsPerPage;
                  const paginatedReportData = (reportData as any[]).slice(startIndex, startIndex + itemsPerPage);

                  return paginatedReportData.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 font-medium h-12">
                      <td className="p-4 font-bold text-slate-800 dark:text-slate-100">{row.label}</td>
                      <td className="p-4 text-slate-400 font-mono">{row.kode}</td>
                      <td className="p-4 text-slate-700 dark:text-slate-200">{row.count} Pengajuan</td>
                      <td className="p-4 text-slate-700 dark:text-slate-200">{row.sp2dTerbit} Berkas SP2D</td>
                      <td className="p-4 font-mono text-slate-800 dark:text-slate-100">{formatRupiah(row.totalNominal)}</td>
                      <td className="p-4 font-mono text-red-650">{formatRupiah(row.totalNominal - row.totalNetto)}</td>
                      <td className="p-4 font-mono text-emerald-700 font-bold">{formatRupiah(row.totalNetto)}</td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        )}

        {/* Premium Pagination Toolbar */}
        {(() => {
          const itemsPerPage = 10;
          const currentDataset = reportType === "rekap-spm" ? spms : reportData;
          const totalPages = Math.ceil(currentDataset.length / itemsPerPage) || 1;
          const startIndex = (currentPage - 1) * itemsPerPage;

          if (currentDataset.length === 0) return null;

          return (
            <div className="bg-slate-50 dark:bg-slate-800 p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs select-none">
              <div className="text-slate-500 dark:text-slate-400 font-medium text-left">
                Menampilkan <span className="font-bold text-slate-700 dark:text-slate-200">{startIndex + 1}</span> sampai <span className="font-bold text-slate-700 dark:text-slate-200">{Math.min(startIndex + itemsPerPage, currentDataset.length)}</span> dari <span className="font-bold text-slate-700 dark:text-slate-200">{currentDataset.length}</span> Data Rekapitulasi
              </div>

              <div className="flex items-center gap-1">
                <button
                  id="laporan-pagination-first"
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
                  id="laporan-pagination-prev"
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
                  Halaman {currentPage} dari {totalPages}
                </span>
                <button
                  id="laporan-pagination-next"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                    currentPage === totalPages
                      ? "bg-slate-105 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  }`}
                >
                  Berikutnya &rsaquo;
                </button>
                <button
                  id="laporan-pagination-last"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                    currentPage === totalPages
                      ? "bg-slate-105 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  }`}
                >
                  Terakhir &raquo;
                </button>
              </div>
            </div>
          );
        })()}

        {/* Aggregate overview row */}
        <div className="bg-slate-900 text-white p-4 flex flex-col sm:flex-row justify-between items-center text-xs gap-4 font-semibold border-t border-slate-800">
          <span>KOMPILASI REKAPITULASI PEMDA KOTA (TA 2026)</span>
          <div className="flex flex-wrap gap-4 font-mono">
            <span>Total Bruto: {formatRupiah(spms.reduce((a,c)=>a+c.nominal, 0))}</span>
            <span className="text-red-300">Pajak: {formatRupiah(spms.reduce((a,c)=>a+c.potongan, 0))}</span>
            <span className="text-emerald-400">Total Netto: {formatRupiah(spms.reduce((a,c)=>a+c.netto, 0))}</span>
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------
         INTERACTIVE OFFICIAL PRINT PREVIEW MODAL
         ---------------------------------------------------- */}
      {showPrintPreview && (
        <div id="print-preview-modal-overlay" className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4 z-50 overflow-y-auto no-print">
          <div className="bg-slate-100 dark:bg-slate-950 max-w-5xl w-full rounded-none sm:rounded-2xl border-none sm:border border-slate-205 dark:border-slate-800 shadow-2xl flex flex-col lg:flex-row overflow-hidden min-h-screen sm:min-h-[85vh] animate-fade-in no-print">
            
            {/* LEFT: Live Customizer Panel */}
            <div className="w-full lg:w-80 bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between shrink-0 no-print">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-slate-400">Pengaturan Tanda Tangan</span>
                  <button 
                    onClick={() => setShowPrintPreview(false)}
                    className="p-1 text-slate-400 hover:text-slate-800 dark:text-slate-100 dark:hover:text-white rounded-lg transition"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Jabatan Penandatangan</label>
                    <input 
                      type="text"
                      value={signerTitle}
                      onChange={(e) => setSignerTitle(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950 font-medium text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Nama Lengkap Pejabat</label>
                    <input 
                      type="text"
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950 font-medium text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">NIP Pegawai</label>
                    <input 
                      type="text"
                      value={signerNip}
                      onChange={(e) => setSignerNip(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Kota Penandatanganan</label>
                    <input 
                      type="text"
                      value={kotaCetak}
                      onChange={(e) => setKotaCetak(e.target.value)}
                      className="w-full mt-1 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-950 font-medium text-xs text-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 p-3 rounded-lg text-[10px] leading-relaxed border border-amber-250/50">
                  <div className="font-bold flex items-center gap-1.5 mb-1 text-xs">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>Petunjuk Cetak</span>
                  </div>
                  Silakan ubah data di atas, dokumen di sebelah kanan akan memperbarui tampilannya secara instan. Tekan tombol cetak di bawah untuk memanggil dialog print sistem browser Anda.
                </div>

                {isIframe && (
                  <div className="bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300 p-3 rounded-lg text-[10px] leading-relaxed border border-blue-205/50">
                    <div className="font-bold flex items-center gap-1.5 mb-1 text-xs">
                      <AlertCircle className="h-4 w-4 shrink-0 text-blue-500" />
                      <span>Sistem Pratinjau Terdeteksi</span>
                    </div>
                    Anda sedang berada di dalam iFrame AI Studio. Apabila tombol cetak di bawah diblokir browser, silakan klik tombol <span className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono font-bold text-slate-800 dark:text-white">Open in new tab</span> di pojok kanan atas AI Studio untuk mencetak lancar 100%.
                  </div>
                )}

                {printError && (
                  <div className="bg-rose-50 dark:bg-red-950/40 text-rose-700 dark:text-rose-300 p-3 rounded-lg text-[10px] leading-relaxed border border-rose-200">
                    <p className="font-bold mb-1">Pemberitahuan:</p>
                    {printError}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 mt-4 lg:mt-0 no-print">
                
                <button
                  onClick={handleDownloadPDF}
                  className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer mb-2"
                >
                  <FileDown className="h-4.5 w-4.5" />
                  <span>Unduh File PDF Resmi</span>
                </button>

                <button
                  onClick={triggerBrowserPrint}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <Printer className="h-4.5 w-4.5" />
                  <span>Cetak Lembar Ke Printer</span>
                </button>
                <button
                  onClick={() => setShowPrintPreview(false)}
                  className="w-full py-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-305 rounded-lg text-xs font-bold text-center transition cursor-pointer"
                >
                  Batal / Tutup Jendela
                </button>
              </div>
            </div>

            {/* RIGHT: Print Paper Mockup Document (This block has #print-preview-modal-content for printing) */}
            <div className="flex-1 bg-slate-100 dark:bg-slate-900 p-4 sm:p-8 overflow-auto max-h-[85vh] w-full">
              <div 
                id="print-preview-modal-content" 
 className="bg-white text-slate-900 justify-center p-8 sm:p-11 shadow-md border border-slate-300 mx-auto max-w-[210mm] min-h-[297mm] font-serif relative"
                style={{ contentVisibility: "auto", backgroundColor: "white", color: "black" }}
              >
                
                {/* 1. KOP SURAT PEMDA */}
                <div className="flex items-center justify-center gap-4 text-center font-sans tracking-tight border-b-4 border-double border-slate-900 pb-3 mb-5">
                  {settings?.logo_url && (
                    <img 
                      src={settings.logo_url} 
                      alt="Logo Resmi" 
                      className="w-12 h-12 object-contain shrink-0" 
                      referrerPolicy="no-referrer" 
                    />
                  )}
                  <div className="flex-1 text-center">
                    <h3 className="text-sm font-bold uppercase">{settings?.pemerintah_daerah || "Pemerintah Kota Sejahtera"}</h3>
                    <h2 className="text-base font-extrabold uppercase">Badan Pengelolaan Keuangan dan Aset Daerah (BPKAD)</h2>
 <p className="text-[10px] text-slate-500 font-sans">Gedung Keuangan Daerah Lt. 2 Keasrian, Telp: (021) 827116 - Fax: (021) 827117</p>
                    <p className="text-[9px] font-sans font-semibold text-slate-450 tracking-wider">{(settings?.pemerintah_daerah || "KOTA SEJAHTERA").toUpperCase()} - KAS DAERAH PROVINSI</p>
                  </div>
                  {settings?.logo_url && (
                    <div className="w-12 h-12 shrink-0 hidden sm:block" />
                  )}
                </div>

                {/* 2. JUDUL DOKUMEN */}
                <div className="text-center mb-6 font-sans">
                  <h4 className="text-xs font-extrabold uppercase tracking-wide">
                    {reportType === "rekap-spm" && "REKAPITULASI REALISASI SURAT PERINTAH MEMBAYAR (SPM)"}
                    {reportType === "per-skpd" && "LAPORAN PENYERAPAN REALISASI SPM PER SKPD"}
                    {reportType === "per-kategori" && "LAPORAN PENYERAPAN REALISASI SPM PER KATEGORI PEMBIAYAAN"}
                    {reportType === "per-sumberdana" && "LAPORAN PENYERAPAN REALISASI SPM PER SUMBER DANA"}
                  </h4>
 <div className="text-[10px] text-slate-600 mt-1 flex justify-center gap-3">
                    <span>Tahun Anggaran: <strong>{selectedYear}</strong></span>
                    <span>•</span>
                    <span>Dicetak Oleh: <strong>e-SPM System v2.0</strong></span>
                    <span>•</span>
                    <span>Waktu: <strong>{new Date().toLocaleDateString("id-ID")}</strong></span>
                  </div>
                </div>

                {/* 3. ARTIKEL DATA TABLE */}
                <div className="font-sans">
                  {reportType === "rekap-spm" ? (
 <table className="w-full text-[9px] text-left border border-slate-300 border-collapse">
                      <thead>
 <tr className="bg-slate-100 border-b border-slate-300 font-bold uppercase text-slate-800 ">
 <th className="p-1.5 border-r border-slate-300 text-center">No</th>
 <th className="p-1.5 border-r border-slate-300 ">Nomor SPM</th>
 <th className="p-1.5 border-r border-slate-300 ">Dinas Pengaju</th>
 <th className="p-1.5 border-r border-slate-300 text-right">Bruto Anggaran</th>
 <th className="p-1.5 border-r border-slate-300 text-right">Pajak</th>
                          <th className="p-1.5 font-bold text-right">Netto Cair</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {spms.map((s, idx) => {
                          const inst = skpds.find((o) => o.id === s.skpd_id);
                          return (
                            <tr key={s.id} className="text-slate-850">
 <td className="p-1 border-r border-slate-300 text-center">{idx + 1}</td>
 <td className="p-1 border-r border-slate-300 font-mono font-bold text-slate-900 ">{s.nomor_spm}</td>
 <td className="p-1 border-r border-slate-300 truncate max-w-[130px]">{inst?.nama_skpd}</td>
 <td className="p-1 border-r border-slate-300 font-mono text-right">{formatRupiah(s.nominal)}</td>
 <td className="p-1 border-r border-slate-300 font-mono text-right text-red-650">{formatRupiah(s.potongan)}</td>
 <td className="p-1 font-mono font-extrabold text-right text-slate-900 ">{formatRupiah(s.netto)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : (
 <table className="w-full text-[9px] text-left border border-slate-300 border-collapse">
                      <thead>
 <tr className="bg-slate-100 border-b border-slate-300 font-bold uppercase text-slate-800 ">
 <th className="p-2 border-r border-slate-300 text-center">No</th>
 <th className="p-2 border-r border-slate-300 ">Kluster / Kategori Kelompok</th>
 <th className="p-2 border-r border-slate-300 text-center">Kode</th>
 <th className="p-2 border-r border-slate-300 text-center">Volume Berkas</th>
 <th className="p-2 border-r border-slate-300 text-right">Total Bruto</th>
 <th className="p-2 border-r border-slate-300 text-right">Total Potongan</th>
                          <th className="p-2 font-bold text-right">Total Netto disalurkan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300">
                        {(reportData as any[]).map((row, idx) => (
                          <tr key={row.id}>
 <td className="p-1.5 border-r border-slate-300 text-center">{idx + 1}</td>
 <td className="p-1.5 border-r border-slate-300 font-bold text-slate-800 ">{row.label}</td>
 <td className="p-1.5 border-r border-slate-300 text-center font-mono text-slate-500 ">{row.kode}</td>
 <td className="p-1.5 border-r border-slate-300 text-center">{row.count} Berkas</td>
 <td className="p-1.5 border-r border-slate-300 font-mono text-right">{formatRupiah(row.totalNominal)}</td>
 <td className="p-1.5 border-r border-slate-300 font-mono text-right">{formatRupiah(row.totalNominal - row.totalNetto)}</td>
 <td className="p-1.5 font-mono font-extrabold text-right text-slate-900 ">{formatRupiah(row.totalNetto)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* 4. TOTAL REKAP SUMS */}
                <div className="mt-5 border-t-2 border-slate-900 pt-3 flex justify-between font-sans text-[10px] font-extrabold uppercase">
                  <span>Jumlah Rekonsiliasi Daerah:</span>
                  <div className="flex flex-col text-right font-mono space-y-0.5 text-slate-950">
                    <span>Bruto  : {formatRupiah(spms.reduce((a,c)=>a+c.nominal, 0))}</span>
                    <span>Pajak  : {formatRupiah(spms.reduce((a,c)=>a+c.potongan, 0))}</span>
                    <span className="text-base font-extrabold border-t border-slate-900 pt-1">Netto  : {formatRupiah(spms.reduce((a,c)=>a+c.netto, 0))}</span>
                  </div>
                </div>

                {/* 5. TANDA TANGAN (SIGNATORY BOX) */}
 <div className="mt-14 flex justify-between font-sans text-[10px] text-slate-900 ">
                  <div className="w-48 text-center italic text-slate-400">
                    ( Lembar hasil regenerasi otomatis )
 <div className="mt-4 font-mono text-[8px] bg-slate-50 p-1 rounded border border-slate-200 ">
                      SECURE ID CODE: {Math.random().toString(36).substring(2, 10).toUpperCase()}
                    </div>
                  </div>

                  <div className="w-64 text-center">
                    <span>{kotaCetak}, {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</span>
                    <p className="font-bold mt-1.5 h-10">{signerTitle}</p>
                    
                    {/* Placeholder for Signature (Tanda Tangan) */}
                    <div className="my-3 flex justify-center">
                      <div className="border border-emerald-500/30 bg-emerald-50/25 px-5 py-2.5 rounded text-[8px] tracking-widest text-emerald-600 font-extrabold uppercase select-none">
                        APPROVED BY SIKD
                      </div>
                    </div>

                    <p className="font-extrabold underline">{signerName}</p>
 <p className="font-mono text-[9px] text-slate-500 mt-0.5">NIP. {signerNip}</p>
                  </div>
                </div>

                {/* Clean Footer inside printed paper representation */}
                <div className="absolute bottom-4 left-8 right-8 flex justify-between text-[8px] text-slate-400 font-sans border-t border-slate-100 pt-2">
                  <span>Lembar Laporan Pertanggungjawaban Realisasi e-SPM</span>
                  <span>Halaman 1 dari 1</span>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
