/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { SPM, KategoriSPM, SumberDana, SKPD, User, SPMStatus, DokumenPersyaratan, UserRole, KategoriSpmItem, SumberPembiayaanItem, JenisDokumenItem, SystemSettings, BankPencairanItem } from "../types";
import { ArrowLeft, Save, Plus, HelpCircle, Check, Coins } from "lucide-react";

interface SPMFormProps {
  currentUser: User;
  skpds: SKPD[];
  editingSPM?: SPM | null;
  onSave: (spm: SPM) => void;
  onCancel: () => void;
  settings?: SystemSettings | null;
  kategoriSpms?: KategoriSpmItem[];
  sumberDanas?: SumberPembiayaanItem[];
  jenisDokumens?: JenisDokumenItem[];
  bankPencairans?: BankPencairanItem[];
}

const BANK_LIST = [
  "BANK BPD JATIM",
  "BANK MANDIRI",
  "BANK RAKYAT INDONESIA (BRI)",
  "BANK NEGARA INDONESIA (BNI)",
  "BANK CENTRAL ASIA (BCA)",
  "BANK SYARIAH INDONESIA (BSI)"
];

export const SPMForm: React.FC<SPMFormProps> = ({
  currentUser,
  skpds,
  editingSPM,
  onSave,
  onCancel,
  settings,
  kategoriSpms,
  sumberDanas,
  jenisDokumens,
  bankPencairans = []
}) => {
  // Pre-fill fields based on active user SKPD or editing spm
  const defaultSKPD = skpds.find((s) => s.id === currentUser.skpd_id)?.id || skpds[0]?.id || "";

  const [nomorSpm, setNomorSpm] = useState("");
  const [tanggalSpm, setTanggalSpm] = useState(new Date().toISOString().split("T")[0]);
  const [selectedSkpdId, setSelectedSkpdId] = useState(defaultSKPD);
  const [kategori, setKategori] = useState<KategoriSPM>(() => {
    if (editingSPM) return editingSPM.kategori;
    if (kategoriSpms && kategoriSpms.length > 0) {
      const active = kategoriSpms.filter(k => k.status === "Aktif");
      if (active.length > 0) return active[0].nama_kategori;
    }
    return "UP";
  });
  const [sumberDana, setSumberDana] = useState<SumberDana>(() => {
    if (editingSPM) return editingSPM.sumber_dana;
    if (sumberDanas && sumberDanas.length > 0) {
      const active = sumberDanas.filter(s => s.status === "Aktif");
      if (active.length > 0) return active[0].nama_sumber;
    }
    return "APBD";
  });
  const [nominal, setNominal] = useState<number>(0);
  const [potongan, setPotongan] = useState<number>(0);
  const [netto, setNetto] = useState<number>(0);
  const [penerima, setPenerima] = useState("");
  const [rekeningPenerima, setRekeningPenerima] = useState("");
  const [bank, setBank] = useState(() => {
    if (editingSPM) return editingSPM.bank;
    if (bankPencairans && bankPencairans.length > 0) {
      const active = bankPencairans.filter(b => b.status === "Aktif");
      if (active.length > 0) return active[0].nama_bank;
      return bankPencairans[0].nama_bank;
    }
    return BANK_LIST[0];
  });
  const [uraian, setUraian] = useState("");
  const [validationError, setValidationError] = useState("");

  // Populate form if we are editing an existing SPM
  useEffect(() => {
    if (editingSPM) {
      setNomorSpm(editingSPM.nomor_spm);
      setTanggalSpm(editingSPM.tanggal_spm);
      setSelectedSkpdId(editingSPM.skpd_id);
      setKategori(editingSPM.kategori);
      setSumberDana(editingSPM.sumber_dana);
      setNominal(editingSPM.nominal);
      setPotongan(editingSPM.potongan);
      setNetto(editingSPM.netto);
      setPenerima(editingSPM.penerima);
      setRekeningPenerima(editingSPM.rekening_penerima);
      setBank(editingSPM.bank);
      setUraian(editingSPM.uraian);
    } else {
      // Set a generic format for nomor spm if new
      const randNo = Math.floor(1000 + Math.random() * 9000);
      const skpdCode = skpds.find((s) => s.id === selectedSkpdId)?.kode_skpd.split(".")[1] || "1.01";
      setNomorSpm(`0${randNo}/SPM/${kategori.toUpperCase().replace(" ", "-")}/${skpdCode}/2026`);
    }
  }, [editingSPM, skpds, selectedSkpdId, kategori]);

  // Handle auto calculations
  useEffect(() => {
    const calculatedNetto = nominal - potongan;
    setNetto(calculatedNetto >= 0 ? calculatedNetto : 0);
  }, [nominal, potongan]);

  // Update nomor SPM style if user edits fields in new mode
  const regenerateNomorSpm = () => {
    const randNo = Math.floor(1000 + Math.random() * 9000);
    const skpdCode = skpds.find((s) => s.id === selectedSkpdId)?.kode_skpd.replace(/\./g, "").slice(1, 4) || "101";
    setNomorSpm(`00${randNo}/SPM/${kategori.toUpperCase().replace(" ", "-")}/${skpdCode[0]}.${skpdCode[1]}${skpdCode[2]}/2026`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nomorSpm.trim()) {
      setValidationError("Nomor SPM wajib diisi.");
      return;
    }
    if (nominal <= 0) {
      setValidationError("Nominal bruto harus lebih besar dari 0.");
      return;
    }
    if (netto < 0) {
      setValidationError("Potongan tidak boleh melebihi Nominal bruto.");
      return;
    }
    if (!penerima.trim()) {
      setValidationError("Nama penerima dana wajib diisi.");
      return;
    }
    if (!rekeningPenerima.trim()) {
      setValidationError("Rekening bank penerima wajib diisi.");
      return;
    }
    if (!uraian.trim()) {
      setValidationError("Silakan berikan uraian singkat maksud SPM ini.");
      return;
    }

    setValidationError("");

    // Setup documents array
    let updatedDocs: DokumenPersyaratan[] = [];
    if (editingSPM) {
      updatedDocs = editingSPM.dokumen;
    } else {
      if (jenisDokumens && jenisDokumens.length > 0) {
        updatedDocs = jenisDokumens
          .filter(jd => jd.status === "Aktif")
          .map((jd, index) => ({
            id: `D-GEN-${Date.now()}-${index}`,
            nama_dokumen: jd.nama_dokumen,
            required: jd.required,
            status: "Belum Diupload"
          }));
      } else {
        const fallbackDocs = [
          "Surat Pengantar Surat Permintaan Pembayaran (SPP)",
          "Rincian Anggaran Belanja (RAB) / Rencana Penggunaan Dana",
          "Salinan DPA-SKPD / DPPA-SKPD",
          "Surat Pernyataan Tanggung Jawab Mutlak (SPTJM)",
          "Kuitansi atau Bukti Pembayaran Resmi",
          "Surat Verifikasi Kelengkapan Dokumen PPK-SKPD"
        ];
        updatedDocs = fallbackDocs.map((docName, index) => ({
          id: `D-GEN-${Date.now()}-${index}`,
          nama_dokumen: docName,
          required: true,
          status: "Belum Diupload"
        }));
      }
    }

    const savedSPM: SPM = {
      id: editingSPM ? editingSPM.id : `SPM-NEW-${Date.now()}`,
      nomor_spm: nomorSpm,
      tanggal_spm: tanggalSpm,
      skpd_id: selectedSkpdId,
      kategori,
      sumber_dana: sumberDana,
      nominal,
      potongan,
      netto,
      penerima,
      rekening_penerima: rekeningPenerima,
      bank,
      uraian,
      status: editingSPM ? editingSPM.status : SPMStatus.DRAFT,
      dokumen: updatedDocs,
      histori: editingSPM
        ? [
            ...editingSPM.histori,
            {
              status: editingSPM.status,
              tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
              aktor: currentUser.nama_lengkap,
              catatan: "Detail pengajuan SPM diperbarui secara berkala."
            }
          ]
        : [
            {
              status: SPMStatus.DRAFT,
              tanggal: new Date().toISOString().replace("T", " ").slice(0, 16),
              aktor: currentUser.nama_lengkap,
              catatan: "Draft awal SPM baru dibuat oleh Bendahara SKPD."
            }
          ],
      nomor_sp2d: editingSPM?.nomor_sp2d,
      tanggal_sp2d: editingSPM?.tanggal_sp2d,
      file_sp2d: editingSPM?.file_sp2d,
      nominal_cair: editingSPM?.nominal_cair
    };

    onSave(savedSPM);
  };

  return (
    <div id="spm-form-container" className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs p-6">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <button
            id="btn-back-form"
            onClick={onCancel}
            type="button"
            className="p-1.5 hover:bg-slate-100 dark:bg-slate-800/80 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100 transition cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {editingSPM ? `Edit Dokumen SPM - ${editingSPM.nomor_spm}` : "Buat Surat Perintah Membayar (SPM) Baru"}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Isi data pengeluaran anggaran SKPD di bawah ini secara teliti.
            </p>
          </div>
        </div>
        {!editingSPM && (
          <button
            id="btn-regenerate-no-spm"
            type="button"
            onClick={regenerateNomorSpm}
            className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 transition cursor-pointer"
          >
            Saran Nomor SPM
          </button>
        )}
      </div>

      {validationError && (
        <div id="form-error-alert" className="mb-6 p-4 bg-red-550 bg-red-50 text-red-700 text-xs font-semibold border-l-4 border-red-500 rounded flex items-center gap-2">
          <span>⚠️ {validationError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* SECTION 1: SPK & Administrative Info */}
        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-800/60 space-y-4">
          <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
            <span>⚙️ Bagian I: Informasi Administratif & SKPD</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-medium text-xs mb-1">SKPD Pembuat</label>
              <select
                id="form-skpd-select"
                value={selectedSkpdId}
                onChange={(e) => setSelectedSkpdId(e.target.value)}
                disabled={currentUser.role_id !== UserRole.ADMIN}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-100 dark:bg-slate-800/80"
              >
                {skpds.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nama_skpd}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-medium text-xs mb-1">Nomor Pengajuan SPM</label>
              <input
                id="form-nomor-spm"
                type="text"
                value={nomorSpm}
                onChange={(e) => setNomorSpm(e.target.value)}
                placeholder="mis: 00012/SPM/LS-BJ/.../2026"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-medium text-xs mb-1">Tanggal Lembar Surat</label>
              <input
                id="form-tanggal-spm"
                type="date"
                value={tanggalSpm}
                onChange={(e) => setTanggalSpm(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-medium text-xs mb-1">Kategori SPM</label>
              <select
                id="form-kategori-select"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as KategoriSPM)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-emerald-500"
              >
                {kategoriSpms && kategoriSpms.length > 0 ? (
                  kategoriSpms.filter(k => k.status === "Aktif").map((k) => (
                    <option key={k.id} value={k.nama_kategori}>
                      {k.nama_kategori}
                    </option>
                  ))
                ) : (
                  ["UP", "GU", "TU", "LS Gaji", "LS Barang Jasa", "Hibah", "Bantuan Sosial"].map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-medium text-xs mb-1">Sumber Pembiayaan Dana</label>
              <select
                id="form-sumber-dana"
                value={sumberDana}
                onChange={(e) => setSumberDana(e.target.value as SumberDana)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-emerald-500"
              >
                {sumberDanas && sumberDanas.length > 0 ? (
                  sumberDanas.filter(s => s.status === "Aktif").map((s) => (
                    <option key={s.id} value={s.nama_sumber}>
                      {s.nama_sumber}
                    </option>
                  ))
                ) : (
                  ["APBD", "DAK", "DAU", "Dana Transfer", "BLUD"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 2: Payment Nominal Calculation */}
        <div className="bg-emerald-50/20 p-4 rounded-xl border border-emerald-100 space-y-4">
          <h3 className="text-xs font-extrabold uppercase text-emerald-800 tracking-wider flex items-center gap-1.5">
            <Coins className="h-4 w-4 text-emerald-600" />
            <span>Bagian II: Penghitungan Nominal Bruto & Potongan</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-semibold text-xs mb-1">Jumlah Nominal Bruto (Rp)</label>
              <input
                id="form-nominal"
                type="number"
                value={nominal || ""}
                onChange={(e) => setNominal(parseFloat(e.target.value) || 0)}
                placeholder="Rp 0"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-semibold text-xs mb-1">Potongan Pajak / BPJS (Rp)</label>
              <input
                id="form-potongan"
                type="number"
                value={potongan || ""}
                onChange={(e) => setPotongan(parseFloat(e.target.value) || 0)}
                placeholder="Rp 0"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-550 font-semibold text-xs mb-1">Netto Pencairan (Diautorisasi)</label>
              <div id="form-computed-netto" className="bg-slate-100 dark:bg-slate-800/80 rounded-lg px-3 py-2 text-emerald-700 font-bold text-sm font-mono border border-slate-200 dark:border-slate-800 select-none">
                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(netto)}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: Beneficiary Bank Details */}
        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-800/60 space-y-4">
          <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider flex items-center gap-1">
            <span>👤 Bagian III: Informasi Penerima & Rekening Bank</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-medium text-xs mb-1">Nama Pihak Ketiga / Penerima</label>
              <input
                id="form-penerima"
                type="text"
                value={penerima}
                onChange={(e) => setPenerima(e.target.value)}
                placeholder="e.g. CV Makmur Sejahtera / Bendahara Pengeluaran"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-medium text-xs mb-1">Bank Pengganti / Pencair</label>
              <select
                id="form-bank"
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-emerald-500"
              >
                {bankPencairans && bankPencairans.length > 0 ? (
                  bankPencairans.filter(b => b.status === "Aktif").map((b) => (
                    <option key={b.id} value={b.nama_bank}>
                      {b.nama_bank} ({b.kode_bank}) - {b.jenis_bank}
                    </option>
                  ))
                ) : (
                  BANK_LIST.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-300 font-medium text-xs mb-1">Nomor Rekening Penerima</label>
              <input
                id="form-no-rekening"
                type="text"
                value={rekeningPenerima}
                onChange={(e) => setRekeningPenerima(e.target.value)}
                placeholder="mis: 0102XXXXXXXX"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-emerald-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-300 font-medium text-xs mb-1">Uraian / Maksud Pembayaran Pengeluaran</label>
            <textarea
              id="form-uraian"
              value={uraian}
              onChange={(e) => setUraian(e.target.value)}
              rows={3}
              placeholder="Berikan uraian rinci rincian pembayaran..."
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 text-xs focus:ring-1 focus:ring-emerald-500 leading-relaxed"
            ></textarea>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            id="form-btn-cancel"
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-800 transition cursor-pointer"
          >
            Batal
          </button>
          <button
            id="form-btn-submit"
            type="submit"
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold hover:shadow transition flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Simpan SPM</span>
          </button>
        </div>

      </form>
    </div>
  );
};
