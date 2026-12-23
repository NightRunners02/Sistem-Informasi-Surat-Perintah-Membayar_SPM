/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { SPM, SPMStatus, SKPD, User, UserRole, HistoriStatus, SystemSettings } from "../types";
import { ArrowLeft, Check, X, FileText, Send, RotateCcw, AlertCircle, CreditCard, Download, Upload, ShieldAlert, CheckCircle2, Archive } from "lucide-react";

interface SPMDetailProps {
  currentUser: User;
  skpds: SKPD[];
  spm: SPM;
  onUpdateSPM: (updatedSpm: SPM, actionLogMessage: string) => void;
  onBack: () => void;
  settings?: SystemSettings | null;
}

const WORKFLOW_STEPS = [
  { key: "pengajuan", label: "Pengajuan" },
  { key: "kelengkapan", label: "Kelengkapan" },
  { key: "verif_ppk", label: "Verif PPK" },
  { key: "validasi_bud", label: "Validasi BUD" },
  { key: "persetujuan", label: "Persetujuan" },
  { key: "pencairan", label: "Pencairan" },
  { key: "sp2d", label: "SP2D Terbit" },
  { key: "arsip", label: "Arsip" }
];

function getWorkflowStepIndex(status: SPMStatus): number {
  switch (status) {
    case SPMStatus.DRAFT:
      return 0;
    case SPMStatus.MENUNGGU_UPLOAD:
      return 1;
    case SPMStatus.MENUNGGU_VERIFIKASI_PPK:
    case SPMStatus.REVISI_PPK:
      return 2;
    case SPMStatus.DISETUJUI_PPK:
    case SPMStatus.MENUNGGU_VERIFIKASI_BUD:
    case SPMStatus.DITOLAK_BUD:
      return 3;
    case SPMStatus.DITERIMA_BUD:
      return 4;
    case SPMStatus.SP2D_TERBIT:
      return 6;
    case SPMStatus.SELESAI:
      return 7;
    default:
      return 0;
  }
}

export const SPMDetail: React.FC<SPMDetailProps> = ({
  currentUser,
  skpds,
  spm,
  onUpdateSPM,
  onBack,
  settings
}) => {
  const skpd = skpds.find((s) => s.id === spm.skpd_id);

  const [catatanAction, setCatatanAction] = useState("");
  const [nomorSp2d, setNomorSp2d] = useState("");
  const [tanggalSp2d, setTanggalSp2d] = useState(new Date().toISOString().split("T")[0]);
  const [errorLocal, setErrorLocal] = useState("");
  const [noticeLocal, setNoticeLocal] = useState("");
  const [revisingDocId, setRevisingDocId] = useState<string | null>(null);
  const [revisingNoteText, setRevisingNoteText] = useState("");

  const isMaintenanceLocked = Boolean(settings?.maintenance_mode && currentUser.role_id !== UserRole.ADMIN);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const showNotice = (msg: string) => {
    setNoticeLocal(msg);
    setTimeout(() => setNoticeLocal(""), 3500);
  };

  const hasIncompleteRequiredDocs = spm.dokumen.some(
    (d) => d.required && d.status !== "Lengkap" && d.status !== "Disetujui"
  );
  const hasRevisionDocs = spm.dokumen.some((d) => d.status === "Perlu Revisi");

  // Access checks
  const isBendaharaOwner =
    currentUser.is_active &&
    !isMaintenanceLocked &&
    currentUser.role_id === UserRole.BENDAHARA &&
    currentUser.skpd_id === spm.skpd_id;
  const isPPKOwner =
    currentUser.is_active &&
    !isMaintenanceLocked &&
    currentUser.role_id === UserRole.PPK &&
    currentUser.skpd_id === spm.skpd_id;
  const isBUDOwner =
    currentUser.is_active &&
    !isMaintenanceLocked &&
    currentUser.role_id === UserRole.BUD;

  const canUploadDocs =
    isBendaharaOwner &&
    (spm.status === SPMStatus.DRAFT ||
      spm.status === SPMStatus.MENUNGGU_UPLOAD ||
      spm.status === SPMStatus.REVISI_PPK ||
      spm.status === SPMStatus.DITOLAK_BUD);

  const showBendaharaActions = canUploadDocs;
  const showPPKActions = isPPKOwner && spm.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK;
  const showBUDVerifActions = isBUDOwner && spm.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD;
  const showBUDSP2DActions = isBUDOwner && spm.status === SPMStatus.DITERIMA_BUD;
  const showBUDArchiveActions = isBUDOwner && spm.status === SPMStatus.SP2D_TERBIT;

  // Simulated upload handler
  const handleUploadDocumentEmulated = (docId: string) => {
    if (!canUploadDocs) return;
    const fileNameSuggestions: Record<string, string> = {
      "Surat Pengantar Surat Permintaan Pembayaran (SPP)": "SPP_Signed_2026.pdf",
      "Rincian Anggaran Belanja (RAB) / Rencana Penggunaan Dana": "RPD_Signed_2026.pdf",
      "Salinan DPA-SKPD / DPPA-SKPD": "DPA_SKPD_Copy_2026.pdf",
      "Surat Pernyataan Tanggung Jawab Mutlak (SPTJM)": "SPTJM_Kadis_2026.pdf",
      "Kuitansi atau Bukti Pembayaran Resmi": "Kwitansi_Resmi_2026.pdf",
      "Surat Verifikasi Kelengkapan Dokumen PPK-SKPD": "SuratVerif_PPK_2026.pdf"
    };

    const targetDoc = spm.dokumen.find((d) => d.id === docId);
    if (!targetDoc) return;

    const mockFileName = fileNameSuggestions[targetDoc.nama_dokumen] || `lampiran_${docId}.pdf`;
    const updatedDocs = spm.dokumen.map((d) =>
      d.id === docId
        ? {
            ...d,
            file_name: mockFileName,
            file_size: "1.2 MB",
            status: "Lengkap" as const,
            catatan: undefined,
            updated_at: new Date().toISOString().replace("T", " ").slice(0, 16)
          }
        : d
    );

    const nextStatus = spm.status === SPMStatus.DRAFT ? SPMStatus.MENUNGGU_UPLOAD : spm.status;
    onUpdateSPM(
      { ...spm, status: nextStatus, dokumen: updatedDocs },
      `Unggah berkas persyaratan: ${targetDoc.nama_dokumen}`
    );
    showNotice(`Berkas "${targetDoc.nama_dokumen}" berhasil diunggah (simulasi).`);
  };

  // Individual document verification for PPK / BUD
  const handleToggleDocumentStatusVerifier = (docId: string, isApprove: boolean, rejectionReason?: string) => {
    const canVerifyDoc =
      (isPPKOwner && spm.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK) ||
      (isBUDOwner && spm.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD);
    if (!canVerifyDoc) return;

    const targetDoc = spm.dokumen.find((d) => d.id === docId);
    if (!targetDoc) return;

    const updatedDocs = spm.dokumen.map((d) =>
      d.id === docId
        ? {
            ...d,
            status: isApprove ? ("Disetujui" as const) : ("Perlu Revisi" as const),
            catatan: rejectionReason || (isApprove ? "Berkas lengkap dan sesuai" : "Revisi diperlukan")
          }
        : d
    );

    onUpdateSPM(
      { ...spm, dokumen: updatedDocs },
      `${isApprove ? "Menyetujui" : "Meminta revisi"} dokumen persyaratan: ${targetDoc.nama_dokumen}`
    );
  };

  // Bendahara -> PPK
  const handleSendToPPK = () => {
    if (!showBendaharaActions) return;
    if (hasIncompleteRequiredDocs) {
      setErrorLocal("Harap unggah seluruh dokumen persyaratan wajib sebelum mengirim ke PPK.");
      return;
    }

    setErrorLocal("");
    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.MENUNGGU_VERIFIKASI_PPK,
        tanggal: now,
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction.trim() || "Berkas SPM diajukan lengkap untuk verifikasi PPK SKPD."
      }
    ];

    onUpdateSPM(
      { ...spm, status: SPMStatus.MENUNGGU_VERIFIKASI_PPK, histori: updatedHistory },
      "Mengajukan verifikasi SPM ke PPK SKPD"
    );
    setCatatanAction("");
    showNotice("SPM berhasil dikirim ke antrean verifikasi PPK.");
  };

  // PPK -> BUD
  const handlePPKApprove = () => {
    if (!showPPKActions) return;
    if (hasIncompleteRequiredDocs || hasRevisionDocs) {
      setErrorLocal("Gagal menyetujui. Pastikan seluruh dokumen wajib sudah lengkap dan tidak berstatus 'Perlu Revisi'.");
      return;
    }

    setErrorLocal("");
    const approvedDocs = spm.dokumen.map((d) =>
      d.status === "Lengkap" ? { ...d, status: "Disetujui" as const, catatan: "Disetujui PPK SKPD" } : d
    );

    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.DISETUJUI_PPK,
        tanggal: now,
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction.trim() || "Disetujui PPK internal SKPD secara digital."
      },
      {
        status: SPMStatus.MENUNGGU_VERIFIKASI_BUD,
        tanggal: now,
        aktor: "System",
        catatan: "Diteruskan ke antrean validasi Kuasa BUD BPKAD."
      }
    ];

    onUpdateSPM(
      { ...spm, status: SPMStatus.MENUNGGU_VERIFIKASI_BUD, dokumen: approvedDocs, histori: updatedHistory },
      "Menyetujui SPM (PPK SKPD) dan meneruskan ke BUD BPKAD"
    );
    setCatatanAction("");
    showNotice("SPM disetujui PPK dan diteruskan ke Kuasa BUD.");
  };

  // PPK -> Revisi
  const handlePPKRequestRevision = () => {
    if (!showPPKActions) return;
    if (!catatanAction.trim()) {
      setErrorLocal("Berikan catatan atau instruksi revisi yang jelas untuk Bendahara.");
      return;
    }

    setErrorLocal("");
    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.REVISI_PPK,
        tanggal: now,
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction.trim()
      }
    ];

    onUpdateSPM(
      { ...spm, status: SPMStatus.REVISI_PPK, histori: updatedHistory },
      "Mengarahkan revisi SPM (PPK SKPD) ke Bendahara"
    );
    setCatatanAction("");
    showNotice("Permintaan revisi berhasil dikirim ke Bendahara.");
  };

  // BUD -> Diterima (Validasi & Persetujuan)
  const handleBUDApprove = () => {
    if (!showBUDVerifActions) return;
    if (hasIncompleteRequiredDocs || hasRevisionDocs) {
      setErrorLocal("Validasi ditolak. Pastikan seluruh dokumen wajib telah lengkap dan tidak memerlukan revisi.");
      return;
    }

    setErrorLocal("");
    const approvedDocs = spm.dokumen.map((d) =>
      d.status === "Lengkap" || d.status === "Disetujui"
        ? { ...d, status: "Disetujui" as const, catatan: "Sesuai / Validasi BUD BPKAD" }
        : d
    );

    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.DITERIMA_BUD,
        tanggal: now,
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction.trim() || "Seluruh berkas divalidasi sah oleh Kuasa BUD. Menunggu penerbitan SP2D."
      }
    ];

    onUpdateSPM(
      { ...spm, status: SPMStatus.DITERIMA_BUD, dokumen: approvedDocs, histori: updatedHistory },
      "Menyetujui dan memvalidasi berkas SPM (BUD)"
    );
    setCatatanAction("");
    showNotice("Validasi BUD berhasil. Siap diterbitkan SP2D.");
  };

  // BUD -> Tolak
  const handleBUDReject = () => {
    if (!showBUDVerifActions) return;
    if (!catatanAction.trim()) {
      setErrorLocal("Berikan alasan penolakan/pengembalian dokumen yang jelas.");
      return;
    }

    setErrorLocal("");
    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.DITOLAK_BUD,
        tanggal: now,
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction.trim()
      }
    ];

    onUpdateSPM(
      { ...spm, status: SPMStatus.DITOLAK_BUD, histori: updatedHistory },
      "Menolak pengajuan SPM (BUD) dan mengembalikan ke SKPD"
    );
    setCatatanAction("");
    showNotice("Berkas SPM dikembalikan ke SKPD.");
  };

  // BUD -> Terbitkan SP2D
  const handleBUDGenerateSP2D = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showBUDSP2DActions) return;

    if (!nomorSp2d.trim()) {
      setErrorLocal("Masukkan nomor dokumen SP2D yang resmi.");
      return;
    }
    if (!tanggalSp2d) {
      setErrorLocal("Pilih tanggal penerbitan SP2D.");
      return;
    }

    setErrorLocal("");
    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    const cleanNomor = nomorSp2d.trim();
    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.SP2D_TERBIT,
        tanggal: now,
        aktor: currentUser.nama_lengkap,
        catatan: `SP2D nomor ${cleanNomor} diterbitkan. Dana ${formatRupiah(spm.netto)} diproses ke ${spm.bank} (${spm.rekening_penerima}).`
      }
    ];

    onUpdateSPM(
      {
        ...spm,
        status: SPMStatus.SP2D_TERBIT,
        nomor_sp2d: cleanNomor,
        tanggal_sp2d: tanggalSp2d,
        file_sp2d: `SP2D-${cleanNomor.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`,
        nominal_cair: spm.netto,
        histori: updatedHistory
      },
      `Menerbitkan berkas SP2D No. ${cleanNomor}`
    );
    setNomorSp2d("");
    showNotice(`SP2D ${cleanNomor} berhasil diterbitkan.`);
  };

  // BUD -> Selesai / Arsip
  const handleBUDArchive = () => {
    if (!showBUDArchiveActions) return;
    setErrorLocal("");
    const now = new Date().toISOString().replace("T", " ").slice(0, 16);
    const updatedHistory: HistoriStatus[] = [
      ...spm.histori,
      {
        status: SPMStatus.SELESAI,
        tanggal: now,
        aktor: currentUser.nama_lengkap,
        catatan: catatanAction.trim() || `Pencairan selesai dan dokumen ${spm.nomor_sp2d || spm.nomor_spm} diarsipkan.`
      }
    ];

    onUpdateSPM(
      { ...spm, status: SPMStatus.SELESAI, histori: updatedHistory },
      `Menyelesaikan pencairan dan mengarsipkan SP2D ${spm.nomor_sp2d || spm.nomor_spm}`
    );
    setCatatanAction("");
    showNotice("Transaksi SP2D ditandai selesai dan masuk arsip.");
  };

  const activeStepIdx = getWorkflowStepIndex(spm.status);

  return (
    <div id="spm-detail-outer" className="space-y-5 w-full min-w-0">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <button
          id="btn-back-detail"
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto min-h-[40px] flex items-center justify-center sm:justify-start gap-1.5 text-xs text-slate-600 hover:text-slate-900 transition cursor-pointer font-semibold bg-white px-3.5 py-2 border border-slate-200 rounded-lg shadow-xs"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Kembali ke Daftar</span>
        </button>
        <span className="text-[11px] font-mono text-slate-500 break-all">ID Pengajuan: {spm.id}</span>
      </div>

      {/* 8-Stage Sequential Workflow Stepper */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 overflow-x-auto table-scroll-container">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-3">
          Tahapan Alur Kerja SPM → SP2D
        </div>
        <div className="flex items-center min-w-[640px] gap-1">
          {WORKFLOW_STEPS.map((step, idx) => {
            const isCompleted = idx < activeStepIdx || spm.status === SPMStatus.SELESAI;
            const isCurrent = idx === activeStepIdx && spm.status !== SPMStatus.SELESAI;
            const isReturned =
              isCurrent && (spm.status === SPMStatus.REVISI_PPK || spm.status === SPMStatus.DITOLAK_BUD);

            return (
              <React.Fragment key={step.key}>
                <div className="flex flex-col items-center flex-1 text-center min-w-[68px]">
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                      isCompleted
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : isReturned
                          ? "bg-red-600 text-white border-red-600"
                          : isCurrent
                            ? "bg-amber-500 text-white border-amber-500"
                            : "bg-slate-100 text-slate-400 border-slate-200"
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                  </div>
                  <span
                    className={`text-[9px] mt-1 font-semibold leading-tight ${
                      isCompleted
                        ? "text-emerald-700"
                        : isReturned
                          ? "text-red-700"
                          : isCurrent
                            ? "text-amber-700"
                            : "text-slate-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <div className={`h-0.5 flex-1 -mt-4 ${idx < activeStepIdx ? "bg-emerald-500" : "bg-slate-200"}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {isMaintenanceLocked && (
        <div className="p-3.5 bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200 rounded-lg">
          Mode pemeliharaan aktif: aksi perubahan status dikunci sementara untuk non-administrator.
        </div>
      )}

      {errorLocal && (
        <div id="detail-error" className="p-3.5 bg-red-50 text-red-700 text-xs font-semibold border-l-4 border-red-500 rounded">
          {errorLocal}
        </div>
      )}

      {noticeLocal && (
        <div className="p-3.5 bg-emerald-50 text-emerald-700 text-xs font-semibold border-l-4 border-emerald-500 rounded flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{noticeLocal}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 space-y-5 min-w-0">
          {/* Primary Metadata Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="bg-slate-50 px-4 sm:px-5 py-4 border-b border-slate-200 flex flex-wrap items-start sm:items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded uppercase inline-block">
                  {spm.kategori}
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-slate-800 mt-1.5 font-mono break-all">
                  {spm.nomor_spm || "Menunggu Pengarsipan Nomor"}
                </h3>
              </div>
              <span className="text-[10px] sm:text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-full border border-slate-200 shrink-0 whitespace-nowrap">
                {spm.status}
              </span>
            </div>

            <div className="p-4 sm:p-5 space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-slate-400 block font-medium mb-0.5">Dinas SKPD Pengaju</span>
                  <span className="font-bold text-slate-800">{skpd?.nama_skpd || "-"}</span>
                  <span className="text-slate-500 font-mono block mt-0.5 text-[11px]">Kode: {skpd?.kode_skpd || "-"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium mb-0.5">Tanggal SPM</span>
                  <span className="font-bold text-slate-800 font-mono">{spm.tanggal_spm}</span>
                  <span className="text-slate-500 block mt-0.5">
                    Sumber Anggaran: <strong className="text-slate-700">{spm.sumber_dana}</strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 bg-emerald-50/40 p-4 rounded-lg border border-emerald-200/70">
                <div className="min-w-0">
                  <span className="text-slate-500 block font-medium mb-1">Nominal Bruto</span>
                  <span className="text-base sm:text-lg font-bold text-slate-800 font-mono break-all">
                    {formatRupiah(spm.nominal)}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="text-slate-500 block font-medium mb-1">Potongan Pajak</span>
                  <span className="text-base sm:text-lg font-bold text-red-600 font-mono break-all">
                    {formatRupiah(spm.potongan)}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="text-emerald-800 block font-bold mb-1">Netto Pencairan</span>
                  <span className="text-base sm:text-lg font-extrabold text-emerald-700 font-mono break-all">
                    {formatRupiah(spm.netto)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                <div>
                  <span className="text-slate-400 block font-medium mb-0.5">Penerima Dana</span>
                  <span className="font-bold text-slate-800">{spm.penerima}</span>
                  <span className="text-slate-600 block mt-1 font-semibold font-mono text-[11px] break-all">
                    {spm.bank} • Rek: {spm.rekening_penerima}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium mb-0.5">Uraian Pembayaran</span>
                  <p className="text-slate-700 leading-relaxed break-words">{spm.uraian}</p>
                </div>
              </div>

              {(spm.status === SPMStatus.SP2D_TERBIT || spm.status === SPMStatus.SELESAI) && (
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs">
                  <h4 className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Surat Perintah Pencairan Dana (SP2D) Terbit</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                    <div>
                      <span className="text-slate-500 block">Nomor Arsip SP2D</span>
                      <strong className="font-mono text-slate-800 break-all">{spm.nomor_sp2d}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Tanggal Terbit</span>
                      <strong className="text-slate-800 font-mono">{spm.tanggal_sp2d}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Nominal Dana Cair</span>
                      <strong className="text-emerald-700 font-mono">{formatRupiah(spm.nominal_cair || spm.netto)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Berkas Salinan Digital</span>
                      <button
                        id="btn-fake-download-sp2d"
                        type="button"
                        onClick={() =>
                          showNotice(`Simulasi unduh berkas SP2D: ${spm.file_sp2d || "SP2D.pdf"} (hubungkan Supabase Storage untuk unduhan berkas asli).`)
                        }
                        className="text-emerald-700 hover:text-emerald-800 font-bold underline cursor-pointer inline-flex items-center gap-1 mt-0.5"
                      >
                        <Download className="h-3.5 w-3.5 shrink-0" />
                        <span>Unduh Salinan SP2D</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* History Timeline */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5">
            <h3 className="text-xs font-extrabold uppercase text-slate-500 tracking-wider mb-4">
              Histori Workflow Persetujuan SPM
            </h3>
            <div className="space-y-3.5">
              {spm.histori.map((hist, idx) => (
                <div key={idx} className="flex gap-3 text-xs">
                  <div className="flex flex-col items-center">
                    <div className="h-6 w-6 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center font-bold text-slate-600 shrink-0 text-[10px]">
                      {idx + 1}
                    </div>
                    {idx < spm.histori.length - 1 && <div className="w-0.5 flex-1 bg-slate-200 my-1"></div>}
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/80 flex-1 min-w-0">
                    <div className="flex flex-wrap justify-between gap-1 text-[10px] text-slate-500">
                      <span>
                        Aktor: <strong className="text-slate-700">{hist.aktor}</strong>
                      </span>
                      <span className="font-mono">{hist.tanggal}</span>
                    </div>
                    <div className="font-semibold text-slate-800 mt-1">
                      Status: <span className="text-emerald-700 font-bold">{hist.status}</span>
                    </div>
                    {hist.catatan && (
                      <p className="text-slate-600 mt-1 italic pl-2 border-l-2 border-slate-300 break-words">
                        &ldquo;{hist.catatan}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5 min-w-0">
          {/* Documents Checklist */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase text-slate-500 tracking-wider">
              Berkas Persyaratan Pengajuan
            </h3>

            <div className="space-y-3">
              {spm.dokumen.map((doc) => {
                let statusColor = "bg-slate-100 text-slate-600 border-slate-200";
                if (doc.status === "Lengkap") statusColor = "bg-blue-50 text-blue-700 border-blue-200";
                if (doc.status === "Disetujui") statusColor = "bg-emerald-50 text-emerald-700 border-emerald-200";
                if (doc.status === "Perlu Revisi") statusColor = "bg-red-50 text-red-700 border-red-200";

                return (
                  <div key={doc.id} className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg space-y-2 text-xs">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-slate-800 leading-snug">
                          {doc.nama_dokumen}
                          {doc.required && <span className="text-red-500 ml-1">*</span>}
                        </h4>
                        {doc.file_name ? (
                          <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 mt-1 font-semibold min-w-0">
                            <FileText className="h-3 w-3 shrink-0" />
                            <span className="truncate" title={doc.file_name}>
                              {doc.file_name}
                            </span>
                            <span className="text-slate-400 font-normal shrink-0">({doc.file_size})</span>
                          </div>
                        ) : (
                          <span className="text-[10px] text-amber-700 block mt-1 italic">
                            Berkas belum dilampirkan
                          </span>
                        )}
                        {doc.catatan && (
                          <div className="text-[10px] text-red-700 bg-red-50 rounded p-1.5 border border-red-100 mt-1.5 italic break-words">
                            Ket: {doc.catatan}
                          </div>
                        )}
                      </div>
                      <span className={`text-[9px] font-bold border px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${statusColor}`}>
                        {doc.status}
                      </span>
                    </div>

                    {canUploadDocs && (
                      <div className="pt-2 border-t border-slate-200/70 flex justify-end">
                        <button
                          id={`btn-upload-${doc.id}`}
                          type="button"
                          onClick={() => handleUploadDocumentEmulated(doc.id)}
                          className="min-h-[34px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold px-2.5 py-1 rounded-lg text-[10px] transition flex items-center gap-1 cursor-pointer"
                        >
                          <Upload className="h-3 w-3 shrink-0" />
                          <span>{doc.file_name ? "Upload Ulang" : "Unggah Berkas PDF"}</span>
                        </button>
                      </div>
                    )}

                    {((isPPKOwner && spm.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK) ||
                      (isBUDOwner && spm.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD)) &&
                      doc.file_name && (
                        <div className="pt-2 border-t border-slate-200/70 flex justify-end gap-1.5">
                          <button
                            id={`btn-ppk-reject-${doc.id}`}
                            type="button"
                            onClick={() => {
                              setRevisingDocId(doc.id);
                              setRevisingNoteText(doc.catatan || "Format berkas kurang sesuai atau tanda tangan belum lengkap.");
                            }}
                            className="min-h-[32px] bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            Minta Revisi
                          </button>
                          <button
                            id={`btn-ppk-approve-${doc.id}`}
                            type="button"
                            onClick={() => handleToggleDocumentStatusVerifier(doc.id, true)}
                            className="min-h-[32px] bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            Setujui
                          </button>
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Authorization Action Panel */}
          <div className="bg-slate-900 text-slate-100 rounded-xl border border-slate-800 shadow-sm p-4 sm:p-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase text-slate-300 tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Modul Otoritas &amp; Verifikasi</span>
            </h3>

            {showBendaharaActions && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-300 leading-relaxed">
                  Pastikan seluruh berkas wajib telah diunggah sebelum mengajukan SPM ke PPK SKPD.
                </p>
                {hasIncompleteRequiredDocs && (
                  <p className="text-[11px] text-amber-300 bg-amber-950/50 border border-amber-800/60 rounded-lg p-2.5">
                    Masih ada dokumen wajib yang belum lengkap.
                  </p>
                )}
                <div>
                  <label className="block text-slate-300 mb-1">Catatan Pengantar</label>
                  <textarea
                    id="action-bendahara-notes"
                    value={catatanAction}
                    onChange={(e) => setCatatanAction(e.target.value)}
                    rows={2}
                    placeholder="mis: Pengajuan lengkap terlampir..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                  ></textarea>
                </div>
                <button
                  id="action-btn-bendahara-submit"
                  type="button"
                  onClick={handleSendToPPK}
                  className="w-full min-h-[42px] bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition cursor-pointer text-xs"
                >
                  <Send className="h-4 w-4" />
                  <span>Kirim SPM ke PPK SKPD</span>
                </button>
              </div>
            )}

            {showPPKActions && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-300 leading-relaxed">
                  Evaluasi kelengkapan berkas SPM ini. Kembalikan untuk revisi atau setujui agar diteruskan ke Kuasa BUD.
                </p>
                <div>
                  <label className="block text-slate-300 mb-1">Catatan Verifikasi PPK</label>
                  <textarea
                    id="action-ppk-notes"
                    value={catatanAction}
                    onChange={(e) => setCatatanAction(e.target.value)}
                    rows={3}
                    placeholder="Isi catatan revisi jika dikembalikan, atau catatan persetujuan..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                  ></textarea>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    id="action-btn-ppk-revision"
                    type="button"
                    onClick={handlePPKRequestRevision}
                    className="min-h-[40px] bg-red-900/40 text-red-200 border border-red-800 hover:bg-red-900 hover:text-white py-2 rounded-lg font-semibold transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Kembalikan</span>
                  </button>
                  <button
                    id="action-btn-ppk-approve"
                    type="button"
                    onClick={handlePPKApprove}
                    className="min-h-[40px] bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-bold transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Setujui SPM</span>
                  </button>
                </div>
              </div>
            )}

            {showBUDVerifActions && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-300 leading-relaxed">
                  Validasi akhir oleh Kuasa BUD BPKAD. Pastikan DPA-SKPD dan dokumen persyaratan sudah lengkap.
                </p>
                <div>
                  <label className="block text-slate-300 mb-1">Catatan Validasi BUD</label>
                  <textarea
                    id="action-bud-notes"
                    value={catatanAction}
                    onChange={(e) => setCatatanAction(e.target.value)}
                    rows={3}
                    placeholder="Tulis alasan penolakan atau catatan validasi..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500"
                  ></textarea>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    id="action-btn-bud-reject"
                    type="button"
                    onClick={handleBUDReject}
                    className="min-h-[40px] bg-red-900/40 text-red-200 border border-red-800 hover:bg-red-900 hover:text-white py-2 rounded-lg font-semibold transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Tolak Berkas</span>
                  </button>
                  <button
                    id="action-btn-bud-approve"
                    type="button"
                    onClick={handleBUDApprove}
                    className="min-h-[40px] bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-bold transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Sah / Sesuai</span>
                  </button>
                </div>
              </div>
            )}

            {showBUDSP2DActions && (
              <form onSubmit={handleBUDGenerateSP2D} className="space-y-3.5 text-xs">
                <p className="text-slate-300 leading-relaxed">
                  Berkas telah divalidasi. Masukkan nomor SP2D resmi untuk memproses pencairan dana neto.
                </p>
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Nomor Surat SP2D</label>
                  <input
                    id="action-sp2d-number"
                    type="text"
                    required
                    placeholder="mis: 00045/SP2D/LS/1.01.0/2026"
                    value={nomorSp2d}
                    onChange={(e) => setNomorSp2d(e.target.value)}
                    className="w-full min-h-[40px] bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Tanggal Penerbitan SP2D</label>
                  <input
                    id="action-sp2d-date"
                    type="date"
                    required
                    value={tanggalSp2d}
                    onChange={(e) => setTanggalSp2d(e.target.value)}
                    className="w-full min-h-[40px] bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <button
                  id="action-btn-bud-generatesp2d"
                  type="submit"
                  className="w-full min-h-[42px] bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Terbitkan Lembar SP2D</span>
                </button>
              </form>
            )}

            {showBUDArchiveActions && (
              <div className="space-y-3 text-xs">
                <p className="text-slate-300 leading-relaxed">
                  SP2D telah diterbitkan. Setelah dana dikonfirmasi masuk rekening penerima, tandai selesai untuk masuk arsip.
                </p>
                <div>
                  <label className="block text-slate-300 mb-1">Catatan Penyelesaian (Opsional)</label>
                  <textarea
                    value={catatanAction}
                    onChange={(e) => setCatatanAction(e.target.value)}
                    rows={2}
                    placeholder="mis: Bukti transfer bank telah diverifikasi..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                  ></textarea>
                </div>
                <button
                  id="action-btn-bud-archive"
                  type="button"
                  onClick={handleBUDArchive}
                  className="w-full min-h-[42px] bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Archive className="h-4 w-4" />
                  <span>Selesaikan &amp; Arsipkan SP2D</span>
                </button>
              </div>
            )}

            {!showBendaharaActions &&
              !showPPKActions &&
              !showBUDVerifActions &&
              !showBUDSP2DActions &&
              !showBUDArchiveActions && (
                <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-[11px] text-slate-300 leading-relaxed text-center">
                  <p className="font-semibold text-slate-100">Alur Kerja Terkunci</p>
                  <p className="mt-1">
                    Status saat ini: <strong className="text-emerald-400">{spm.status}</strong>. Tindakan hanya dapat dilakukan oleh peran berwenang pada tahapan aktif.
                  </p>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Document Revision Modal */}
      {revisingDocId && (
        <div
          id="modal-revision-note"
          className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl animate-fade-in text-slate-800 my-auto">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
              <span>Instruksi Catatan Revisi Dokumen</span>
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Sebutkan rincian perbaikan untuk berkas{" "}
              <strong className="text-slate-800">
                &ldquo;{spm.dokumen.find((d) => d.id === revisingDocId)?.nama_dokumen}&rdquo;
              </strong>
              :
            </p>
            <div className="mt-4">
              <textarea
                id="doc-revision-textarea"
                rows={3}
                value={revisingNoteText}
                onChange={(e) => setRevisingNoteText(e.target.value)}
                className="w-full text-xs p-3 rounded-lg border border-slate-300 focus:outline-none focus:border-red-500 bg-slate-50 text-slate-900 font-medium"
                placeholder="mis: Bukti kuitansi belum ditandatangani oleh PPK..."
              />
            </div>
            <div className="mt-5 flex flex-col-reverse sm:flex-row justify-end gap-2 text-xs font-bold">
              <button
                id="btn-close-revision-modal"
                type="button"
                onClick={() => {
                  setRevisingDocId(null);
                  setRevisingNoteText("");
                }}
                className="w-full sm:w-auto min-h-[40px] px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl cursor-pointer transition"
              >
                Batal
              </button>
              <button
                id="btn-submit-revision-modal"
                type="button"
                onClick={() => {
                  if (revisingDocId) {
                    handleToggleDocumentStatusVerifier(
                      revisingDocId,
                      false,
                      revisingNoteText.trim() || "Format berkas kurang sesuai atau tanda tangan belum lengkap."
                    );
                  }
                  setRevisingDocId(null);
                  setRevisingNoteText("");
                }}
                className="w-full sm:w-auto min-h-[40px] px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-sm cursor-pointer transition"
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
