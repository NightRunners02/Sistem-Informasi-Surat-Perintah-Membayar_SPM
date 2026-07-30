/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { SPM, SPMStatus, SKPD, User, UserRole, DokumenPersyaratan, HistoriStatus } from "../types";
import { ArrowLeft, Check, X, FileText, Send, RotateCcw, AlertCircle, Calendar, CreditCard, ChevronRight, Download, Upload, ShieldAlert, CheckCircle2 } from "lucide-react";

interface SPMDetailProps {
  currentUser: User;
  skpds: SKPD[];
  spm: SPM;
  onUpdateSPM: (updatedSpm: SPM, actionLogMessage: string) => void;
  onBack: () => void;
}

export const SPMDetail: React.FC<SPMDetailProps> = ({
  currentUser,
  skpds,
  spm,
  onUpdateSPM,
  onBack
}) => {
  const skpd = skpds.find((s) => s.id === spm.skpd_id);

  // States for active actions
  const [activeTab, setActiveTab ] = useState<"detail" | "history">("detail");
  const [catatanAction, setCatatanAction] = useState("");
  const [nomorSp2d, setNomorSp2d] = useState("");
  const [tanggalSp2d, setTanggalSp2d] = useState(new Date().toISOString().split("T")[0]);
  const [errorLocal, setErrorLocal] = useState("");
  const [revisingDocId, setRevisingDocId] = useState<string | null>(null);
  const [revisingNoteText, setRevisingNoteText] = useState("");

  // Helpers
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  // Document Upload Emulator
  const handleUploadDocumentEmulated = (docId: string) => {
    const fileNameSuggestions = {
      "Surat Pengantar Surat Permintaan Pembayaran (SPP)": "SPP-Disdik_Masa5_2026.pdf",
      "Rincian Anggaran Belanja (RAB) / Rencana Penggunaan Dana": "RPD-Disdik_Masa5_Signed.pdf",
      "Salinan DPA-SKPD / DPPA-SKPD": "DPA-Disdik_Masa5_Copy.pdf",
      "Surat Pernyataan Tanggung Jawab Mutlak (SPTJM)": "SPTJM-Disdik_Kadis_Masa5.pdf",
      "Kuitansi atau Bukti Pembayaran Resmi": "Kwitansi-Disdik_Masa5_Materi10000.pdf",
      "Surat Verifikasi Kelengkapan Dokumen PPK-SKPD": "SuratVerif-HeruPPK_Masa5.pdf"
    };

    const targetDoc = spm.dokumen.find((d) => d.id === docId);
    if (!targetDoc) return;

    const mockFileName = fileNameSuggestions[targetDoc.nama_dokumen as keyof typeof fileNameSuggestions] || "lampiran_pembayaran_digital.pdf";

    const updatedDocs = spm.dokumen.map((d) => {
      if (d.id === docId) {
        return {
          ...d,
          file_name: mockFileName,
          file_size: "1.2 MB",
          status: "Lengkap" as const,
          updated_at: new Date().toISOString().replace("T", " ").slice(0, 16)
        };
      }
      return d;
    });

    const isCurrentlyEmpty = spm.status === SPMStatus.DRAFT;
    const nextStatus = isCurrentlyEmpty ? SPMStatus.MENUNGGU_UPLOAD : spm.status;

    const updatedSPM: SPM = {
      ...spm,
      status: nextStatus,
      dokumen: updatedDocs
    };

    onUpdateSPM(updatedSPM, `Unggah berkas persyaratan: ${targetDoc.nama_dokumen}`);
  };

  // Document Status Toggle for PPK / BUD Verifier
  const handleToggleDocumentStatusVerifier = (docId: string, isApprove: boolean, rejectionReason?: string) => {
    const updatedDocs = spm.dokumen.map((d) => {
      if (d.id === docId) {
        return {
          ...d,
          status: isApprove ? ("Disetujui" as const) : ("Perlu Revisi" as const),
          catatan: rejectionReason || (isApprove ? "Berkas lengkap dan sesuai" : "Revisi diperlukan")
        };
      }
      return d;
    });

    const updatedSPM: SPM = {
      ...spm,
      dokumen: updatedDocs
    };

    onUpdateSPM(
      updatedSPM,
      `${isApprove ? "Menyetujui" : "Meminta revisi"} dokumen persyaratan: ${spm.dokumen.find((d) => d.id === docId)?.nama_dokumen}`
    );
  };

  // Send to PPK for Approval (For Bendahara)
  const handleSendToPPK = () => {
    // Audit if all files are complete
    const incompleteDocs = spm.dokumen.filter((d) => d.required && d.status !== "Lengkap" && d.status !== "Disetujui");
    if (incompleteDocs.length > 0) {
      setErrorLocal(`Harap unggah seluruh dokumen persyaratan yang berkasnya masih kosong.`);
      return;
    }

    setErrorLocal("");

    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.MENUNGGU_VERIFIKASI_PPK,
        tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction.trim() || "Berkas SPM diajukan lengkap untuk verifikasi PPK SKPD."
      }
    ];

    const updatedSPM: SPM = {
      ...spm,
      status: SPMStatus.MENUNGGU_VERIFIKASI_PPK,
      histori: updatedHistory
    };

    onUpdateSPM(updatedSPM, `Mengajukan verifikasi SPM ke PPK SKPD`);
    setCatatanAction("");
  };

  // PPK: Setujui & Teruskan ke BUD
  const handlePPKApprove = () => {
    // Check if there are any documents flagged for revision
    const needsRevisionDocs = spm.dokumen.filter((d) => d.status === "Perlu Revisi");
    if (needsRevisionDocs.length > 0) {
      setErrorLocal(`Gagal menyetujui. Terdapat dokumen yang berstatus 'Perlu Revisi'. Silakan ajukan revisi atau setujui dokumen tersebut terlebih dahulu.`);
      return;
    }

    setErrorLocal("");

    // Automatically mark all uploaded documents as Approved if they weren't explicitly marked
    const approvedDocs = spm.dokumen.map((d) => {
      if (d.status === "Lengkap") {
        return { ...d, status: "Disetujui" as const, catatan: "Disetujui PPK SKPD" };
      }
      return d;
    });

    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.DISETUJUI_PPK,
        tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction.trim() || "Disetujui PPK internal SKPD secara digital."
      },
      {
        status: SPMStatus.MENUNGGU_VERIFIKASI_BUD,
        tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
        aktor: "System",
        catatan: "Diteruskan ke antrean Kuasa BUD BPKAD."
      }
    ];

    const updatedSPM: SPM = {
      ...spm,
      status: SPMStatus.MENUNGGU_VERIFIKASI_BUD,
      dokumen: approvedDocs,
      histori: updatedHistory
    };

    onUpdateSPM(updatedSPM, `Menyetujui SPM (PPK SKPD) dan meneruskan ke BUD BPKAD`);
    setCatatanAction("");
  };

  // PPK: Minta Revisi ke Bendahara
  const handlePPKRequestRevision = () => {
    if (!catatanAction.trim()) {
      setErrorLocal("Berikan catatan atau instruksi revisi yang jelas untuk Bendahara.");
      return;
    }

    setErrorLocal("");

    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.REVISI_PPK,
        tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction
      }
    ];

    const updatedSPM: SPM = {
      ...spm,
      status: SPMStatus.REVISI_PPK,
      histori: updatedHistory
    };

    onUpdateSPM(updatedSPM, `Mengarahkan revisi SPM (PPK SKPD) ke Bendahara`);
    setCatatanAction("");
  };

  // BUD: Setujui Berkas & Menunggu SP2D
  const handleBUDApprove = () => {
    setErrorLocal("");

    const approvedDocs = spm.dokumen.map((d) => {
      if (d.status === "Lengkap" || d.status === "Disetujui") {
        return { ...d, status: "Disetujui" as const, catatan: "Sesuai / Validasi BUD BPKAD" };
      }
      return d;
    });

    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.DITERIMA_BUD,
        tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction.trim() || "Seluruh berkas persyaratan divalidasi sah oleh Kuasa BUD. Menunggu cetak SP2D."
      }
    ];

    const updatedSPM: SPM = {
      ...spm,
      status: SPMStatus.DITERIMA_BUD,
      dokumen: approvedDocs,
      histori: updatedHistory
    };

    onUpdateSPM(updatedSPM, `Menyetujui berkas SPM (BUD)`);
    setCatatanAction("");
  };

  // BUD: Tolak Berkas SPM
  const handleBUDReject = () => {
    if (!catatanAction.trim()) {
      setErrorLocal("Berikan alasan penolakan/pengembalian dokumen yang konkret.");
      return;
    }

    setErrorLocal("");

    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.DITOLAK_BUD,
        tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction
      }
    ];

    const updatedSPM: SPM = {
      ...spm,
      status: SPMStatus.DITOLAK_BUD,
      histori: updatedHistory
    };

    onUpdateSPM(updatedSPM, `Menolak pengajuan SPM (BUD) dan memberikan penolakan`);
    setCatatanAction("");
  };

  // BUD: Terbitkan SP2D
  const handleBUDGenerateSP2D = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nomorSp2d.trim()) {
      setErrorLocal("Masukkan nomor dokumen SP2D yang dicetak.");
      return;
    }

    setErrorLocal("");

    // Simulate SP2D emission with final Selesai
    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.SP2D_TERBIT,
        tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
        aktor: currentUser.nama_lengkap,
        catatan: `Surat Perintah Pencairan Dana (SP2D) nomor ${nomorSp2d} berhasil diterbitkan.`
      },
      {
        status: SPMStatus.SELESAI,
        tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
        aktor: "System",
        catatan: `Dana sebesar ${formatRupiah(spm.netto)} berhasil ditransaksikan ke rekening ${spm.rekening_penerima} (${spm.bank})`
      }
    ];

    const updatedSPM: SPM = {
      ...spm,
      status: SPMStatus.SP2D_TERBIT,
      nomor_sp2d: nomorSp2d,
      tanggal_sp2d: tanggalSp2d,
      file_sp2d: `SP2D-${nomorSp2d.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`,
      nominal_cair: spm.netto,
      histori: updatedHistory
    };

    onUpdateSPM(updatedSPM, `Menerbitkan berkas SP2D No. ${nomorSp2d}`);
    setNomorSp2d("");
  };

  // Audit if current user can execute actions on this SPM
  const isBendaharaOwner = currentUser.role_id === UserRole.BENDAHARA && currentUser.skpd_id === spm.skpd_id;
  const isPPKOwner = currentUser.role_id === UserRole.PPK && currentUser.skpd_id === spm.skpd_id;
  const isBUDOwner = currentUser.role_id === UserRole.BUD;

  const showBendaharaActions = isBendaharaOwner && (spm.status === SPMStatus.DRAFT || spm.status === SPMStatus.MENUNGGU_UPLOAD || spm.status === SPMStatus.REVISI_PPK || spm.status === SPMStatus.DITOLAK_BUD);
  const showPPKActions = isPPKOwner && spm.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK;
  const showBUDVerifActions = isBUDOwner && spm.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD;
  const showBUDSP2DActions = isBUDOwner && spm.status === SPMStatus.DITERIMA_BUD;

  return (
    <div id="spm-detail-outer" className="space-y-6">
      
      {/* Back button header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          id="btn-back-detail"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100 transition cursor-pointer font-semibold bg-white dark:bg-slate-900 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar</span>
        </button>
        <span className="text-[11px] font-mono text-slate-400">ID Pengajuan: {spm.id}</span>
      </div>

      {errorLocal && (
        <div id="detail-error" className="p-4 bg-red-550 bg-red-50 text-red-700 text-xs font-semibold border-l-4 border-red-500 rounded">
          ⚠️ {errorLocal}
        </div>
      )}

      {/* Grid Layout: Left Panel Details, Right Panel Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: SPM Fields and Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card: Primary Metadata */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800 px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100/70 px-2 py-0.5 rounded uppercase">
                  {spm.kategori}
                </span>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1 font-mono">
                  {spm.nomor_spm || "Menunggu Pengarsipan Nomor"}
                </h3>
              </div>
              <span className="text-xs font-bold text-slate-550 bg-slate-200/50 px-2.5 py-1 rounded-full border border-slate-250">
                {spm.status}
              </span>
            </div>

            <div className="p-5 space-y-5 text-xs">
              {/* SKPD details snippet */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-slate-400 block font-medium mb-0.5">Dinas SKPD Pengaju:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{skpd?.nama_skpd}</span>
                  <span className="text-slate-400 font-mono block mt-0.5">Kode: {skpd?.kode_skpd}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium mb-0.5">Tanggal SPM dibuat:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{spm.tanggal_spm}</span>
                  <span className="text-slate-400 block mt-0.5">Sumber Anggaran: <strong>{spm.sumber_dana}</strong></span>
                </div>
              </div>

              {/* Payout Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-emerald-50/10 p-4 rounded-lg border border-emerald-100">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block font-medium mb-1">Nominal Bruto</span>
                  <span className="text-lg font-bold text-slate-800 dark:text-slate-100 font-mono">{formatRupiah(spm.nominal)}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block font-medium mb-1">Potongan Pajak</span>
                  <span className="text-lg font-bold text-red-650 font-mono">{formatRupiah(spm.potongan)}</span>
                </div>
                <div>
                  <span className="text-emerald-800 block font-bold mb-1">Netto Pencairan</span>
                  <span className="text-lg font-extrabold text-emerald-700 font-mono">{formatRupiah(spm.netto)}</span>
                </div>
              </div>

              {/* Beneficiary Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                <div>
                  <span className="text-slate-400 block font-medium mb-0.5">Penerima Dana (Pihak Ketiga):</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{spm.penerima}</span>
                  <span className="text-slate-500 dark:text-slate-400 block mt-1 font-semibold">{spm.bank} - Rekening {spm.rekening_penerima}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium mb-0.5">Uraian Pembayaran Pengeluaran:</span>
                  <p className="text-slate-650 leading-relaxed font-normal">{spm.uraian}</p>
                </div>
              </div>

              {/* Audit trail / SP2D printed certificate details if issued */}
              {(spm.status === SPMStatus.SP2D_TERBIT || spm.status === SPMStatus.SELESAI) && (
                <div className="p-4 bg-emerald-600/5 text-emerald-850 rounded-xl border border-emerald-200/60 text-xs">
                  <h4 className="font-bold text-emerald-900 flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Surat Perintah Pencairan Dana (SP2D) Pembayaran Terbit</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <div>
                      <span className="text-slate-400 block">Nomor Arsip SP2D:</span>
                      <strong className="font-mono text-slate-700 dark:text-slate-200">{spm.nomor_sp2d}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Tanggal Terbit Transfer:</span>
                      <strong className="text-slate-700 dark:text-slate-200">{spm.tanggal_sp2d}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Nominal Dana Ditransfer:</span>
                      <strong className="text-emerald-700 font-mono">{formatRupiah(spm.nominal_cair || spm.netto)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Berkas Salinan Digital:</span>
                      <button
                        id="btn-fake-download-sp2d"
                        onClick={() => alert(`Simulasi unduh berkas SP2D: ${spm.file_sp2d}`)}
                        className="text-emerald-600 hover:text-emerald-700 font-bold underline cursor-pointer flex items-center gap-1 mt-0.5"
                      >
                        <Download className="h-3 w-3" />
                        <span>Unduh Berkas Salinan SP2D</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* History Timeline panel */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-5">
            <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-4">
              ⏳ Histori Catatan / Workflow Persetujuan SPM
            </h3>
            <div className="space-y-4">
              {spm.histori.map((hist, idx) => (
                <div key={idx} className="flex gap-3 text-xs align-top">
                  <div className="flex flex-col items-center">
                    <div className="h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 flex items-center justify-center font-bold text-slate-500 dark:text-slate-400 flex-shrink-0">
                      {idx + 1}
                    </div>
                    {idx < spm.histori.length - 1 && <div className="w-0.5 h-full bg-slate-100 dark:bg-slate-800/80 my-1"></div>}
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 flex-1">
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span>Peran / Aktor: <strong className="text-slate-600 dark:text-slate-300">{hist.aktor}</strong></span>
                      <span className="font-mono">{hist.tanggal}</span>
                    </div>
                    <div className="font-semibold text-slate-700 dark:text-slate-200 mt-1">
                      Status Diubah Ke: <span className="text-emerald-600 font-bold">{hist.status}</span>
                    </div>
                    {hist.catatan && (
                      <p className="text-slate-500 dark:text-slate-400 mt-1 italic pl-2 border-l border-slate-200 dark:border-slate-800">
                        "{hist.catatan}"
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Documents Checklist & Modul Verification */}
        <div className="space-y-6">
          
          {/* Card: Persyaratan Dokumen Checklist */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
              📂 Lembar Berkas Persyaratan Pengajuan
            </h3>
            
            <div className="space-y-3">
              {spm.dokumen.map((doc) => {
                let statusColor = "bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800";
                if (doc.status === "Lengkap") statusColor = "bg-blue-50 text-blue-700 border-blue-100";
                if (doc.status === "Disetujui") statusColor = "bg-emerald-50 text-emerald-700 border-emerald-100";
                if (doc.status === "Perlu Revisi") statusColor = "bg-red-50 text-red-700 border-red-105";

                return (
                  <div key={doc.id} className="p-3 bg-slate-50 dark:bg-slate-800/20 border border-slate-100 rounded-lg space-y-2 text-xs">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <h4 className="font-bold text-slate-700 dark:text-slate-200 pr-1">{doc.nama_dokumen}</h4>
                        {doc.file_name ? (
                          <div className="flex items-center gap-1.5 text-[10px] text-emerald-650 mt-1 font-semibold">
                            <FileText className="h-3 w-3" />
                            <span className="truncate max-w-[150px]" title={doc.file_name}>{doc.file_name}</span>
                            <span className="text-slate-400 font-normal">({doc.file_size})</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-450 block mt-1 italic">
                            ⚠️ Berkas belum dilampirkan
                          </span>
                        )}
                        {doc.catatan && (
                          <div className="text-[10px] text-red-600 bg-red-50 rounded p-1 border border-red-100/50 mt-1.5 italic">
                            Ket: {doc.catatan}
                          </div>
                        )}
                      </div>
                      <span className={`text-[9px] font-bold border px-1.5 py-0.5 rounded-full ${statusColor} flex-shrink-0`}>
                        {doc.status}
                      </span>
                    </div>

                    {/* ACTIONS per file depending on who viewing */}
                    {currentUser.role_id === UserRole.BENDAHARA && isBendaharaOwner && (spm.status === SPMStatus.DRAFT || spm.status === SPMStatus.MENUNGGU_UPLOAD || spm.status === SPMStatus.REVISI_PPK) && (
                      <div className="pt-2 border-t border-slate-100 flex justify-end">
                        <button
                          id={`btn-upload-${doc.id}`}
                          type="button"
                          onClick={() => handleUploadDocumentEmulated(doc.id)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-250 hover:border-emerald-300 font-bold px-2 py-1 rounded text-[10px] transition flex items-center gap-1 cursor-pointer"
                        >
                          <Upload className="h-3 w-3" />
                          <span>{doc.file_name ? "Upload Ulang" : "Unggah Berkas PDF"}</span>
                        </button>
                      </div>
                    )}

                    {/* PPK Individual File Verifier */}
                    {currentUser.role_id === UserRole.PPK && isPPKOwner && spm.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK && doc.file_name && (
                      <div className="pt-2 border-t border-slate-100 flex justify-end gap-1.5">
                        <button
                          id={`btn-ppk-reject-${doc.id}`}
                          type="button"
                          onClick={() => {
                            setRevisingDocId(doc.id);
                            setRevisingNoteText(doc.catatan || "Format berkas salah atau TTD kurang lengkap.");
                          }}
                          className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2 py-1 rounded text-[10px] font-bold cursor-pointer"
                        >
                          Minta Revisi
                        </button>
                        <button
                          id={`btn-ppk-approve-${doc.id}`}
                          type="button"
                          onClick={() => handleToggleDocumentStatusVerifier(doc.id, true)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer"
                        >
                          Sah / Setujui
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card: Active Multi-Role Approval Form (Catatan and Submission Actions) */}
          <div className="bg-slate-900 text-slate-100 rounded-xl border border-slate-800 shadow-sm p-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-emerald-400" />
              <span>Modul Autorita & Verifikasi</span>
            </h3>

            {/* BENDAHARA ACTION SUBMIT TO PPK */}
            {showBendaharaActions && (
              <div className="space-y-3.5 text-xs">
                <p className="text-slate-300">
                  Untuk mengajukan SPM ini ke PPK SKPD, mohon pastikan kelengkapan berkas di atas dipenuhi. Berikan catatan pengajuan jika dirasa perlu.
                </p>
                <div>
                  <label className="block text-slate-400 mb-1">Catatan Pengantar</label>
                  <textarea
                    id="action-bendahara-notes"
                    value={catatanAction}
                    onChange={(e) => setCatatanAction(e.target.value)}
                    rows={2}
                    placeholder="mis: Pengajuan gaji kependidikan terlampir..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white placeholder-slate-550 focus:outline-none focus:border-emerald-500"
                  ></textarea>
                </div>
                <button
                  id="action-btn-bendahara-submit"
                  type="button"
                  onClick={handleSendToPPK}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition cursor-pointer text-xs"
                >
                  <Send className="h-4 w-4" />
                  <span>Kirim SPM ke PPK SKPD</span>
                </button>
              </div>
            )}

            {/* PPK EVALUATION FORMS */}
            {showPPKActions && (
              <div className="space-y-3.5 text-xs">
                <p className="text-slate-300">
                  Anda berhak mengevaluasi berkas pengajuan ini. Berikan instruksi jika dikembalikan, atau setujui untuk meneruskan ke Kuasa BUD.
                </p>
                <div>
                  <label className="block text-slate-400 mb-1">Catatan Verifikasi PPK</label>
                  <textarea
                    id="action-ppk-notes"
                    value={catatanAction}
                    onChange={(e) => setCatatanAction(e.target.value)}
                    rows={3}
                    placeholder="Isi catatan revisi spesifik jika dikembalikan, atau catatan persetujuan..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white placeholder-slate-550 focus:outline-none focus:border-amber-500"
                  ></textarea>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="action-btn-ppk-revision"
                    type="button"
                    onClick={handlePPKRequestRevision}
                    className="bg-red-900/30 text-red-300 border border-red-900 hover:bg-red-950 hover:text-white py-2 rounded-lg font-semibold transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Kembalikan/Revisi</span>
                  </button>
                  <button
                    id="action-btn-ppk-approve"
                    type="button"
                    onClick={handlePPKApprove}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-bold transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Setujui SPM</span>
                  </button>
                </div>
              </div>
            )}

            {/* BUD EVALUATION FORMS */}
            {showBUDVerifActions && (
              <div className="space-y-3.5 text-xs">
                <p className="text-slate-300">
                  Evaluasi dari Tim Kuasa BUD BPKAD. Pastikan seluruh DPA-SKPD sesuai dengan pagu kas umum daerah sebelum menyetujui pencairan.
                </p>
                <div>
                  <label className="block text-slate-400 mb-1">Catatan validasi BUD</label>
                  <textarea
                    id="action-bud-notes"
                    value={catatanAction}
                    onChange={(e) => setCatatanAction(e.target.value)}
                    rows={3}
                    placeholder="Tulis alasan jika menolak, atau catatan berkas disetujui..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white placeholder-slate-550 focus:outline-none focus:border-purple-500"
                  ></textarea>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="action-btn-bud-reject"
                    type="button"
                    onClick={handleBUDReject}
                    className="bg-red-900/30 text-red-300 border border-red-900 hover:bg-red-950 hover:text-white py-2 rounded-lg font-semibold transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Tolak Berkas</span>
                  </button>
                  <button
                    id="action-btn-bud-approve"
                    type="button"
                    onClick={handleBUDApprove}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-bold transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Sah / Sesuai</span>
                  </button>
                </div>
              </div>
            )}

            {/* BUD GENERATE SP2D MODUL */}
            {showBUDSP2DActions && (
              <form onSubmit={handleBUDGenerateSP2D} className="space-y-4 text-xs">
                <p className="text-slate-300">
                  Arsip disetujui. Silakan input nomor lembar SP2D yang dicetak guna mencairkan nominal neto ke Bank Perseorangan SKPD.
                </p>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Nomor Surat SP2D</label>
                  <input
                    id="action-sp2d-number"
                    type="text"
                    required
                    placeholder="mis: 00045/SP2D/LS/1.01.0/2026"
                    value={nomorSp2d}
                    onChange={(e) => setNomorSp2d(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white placeholder-slate-550 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Tanggal Cetak Transfer</label>
                  <input
                    id="action-sp2d-date"
                    type="date"
                    required
                    value={tanggalSp2d}
                    onChange={(e) => setTanggalSp2d(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <button
                  id="action-btn-bud-generatesp2d"
                  type="submit"
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Terbitkan Lembar SP2D</span>
                </button>
              </form>
            )}

            {/* GENERAL STATE INFORMATION FOOTER */}
            {!showBendaharaActions && !showPPKActions && !showBUDVerifActions && !showBUDSP2DActions && (
              <div className="p-3 bg-slate-800/80 rounded border border-slate-700 text-[11px] text-slate-300 leading-relaxed text-center">
                <p className="font-semibold text-slate-200">ℹ️ Alur Kerja Terkunci</p>
                <p className="mt-1">
                  Saat ini berkas bertengger di status <strong className="text-emerald-400">{spm.status}</strong>. Tindakan persetujuan hanya dapat dieksekusi oleh aktor terkait sesuai alur verifikasi resmi (Bendahara → PPK → BUD BPKAD).
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

      {revisingDocId && (
        <div id="modal-revision-note" className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl animate-fade-in text-slate-800 dark:text-slate-200">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
              <span>Instruksi Catatan Revisi Dokumen</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Sebutkan rincian atau kesalahan berkas <strong className="text-slate-805 dark:text-slate-300">"{spm.dokumen.find(d => d.id === revisingDocId)?.nama_dokumen}"</strong> yang wajib direvisi oleh Bendahara Pengeluaran:
            </p>
            <div className="mt-4">
              <textarea
                id="doc-revision-textarea"
                rows={3}
                value={revisingNoteText}
                onChange={(e) => setRevisingNoteText(e.target.value)}
                className="w-full text-xs p-3 rounded-lg border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-red-500 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-medium"
                placeholder="mis: Bukti kuitansi belum ditandatangani oleh Pengelola SKPD..."
              />
            </div>
            <div className="mt-5 flex justify-end gap-2 text-xs font-bold">
              <button
                id="btn-close-revision-modal"
                type="button"
                onClick={() => { setRevisingDocId(null); setRevisingNoteText(""); }}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-305 rounded-xl cursor-pointer transition"
              >
                Batal
              </button>
              <button
                id="btn-submit-revision-modal"
                type="button"
                onClick={() => {
                  if (revisingDocId) {
                    handleToggleDocumentStatusVerifier(revisingDocId, false, revisingNoteText.trim() || "Format berkas salah atau TTD kurang lengkap.");
                  }
                  setRevisingDocId(null);
                  setRevisingNoteText("");
                }}
                className="px-4 py-2 bg-red-650 hover:bg-red-700 text-white rounded-xl shadow-md cursor-pointer transition"
              >
                Kirim Catatan Revisi
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
