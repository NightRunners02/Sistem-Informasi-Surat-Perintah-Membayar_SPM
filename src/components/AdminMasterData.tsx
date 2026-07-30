/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { SKPD, User, Pejabat, SystemSettings, UserRole, SPM, KategoriSpmItem, SumberPembiayaanItem, JenisDokumenItem, BankPencairanItem } from "../types";
import { Landmark, Users, ClipboardSignature, Settings, Plus, Save, ToggleLeft, ToggleRight, Edit3, Trash2, Mail, Phone, ShieldCheck, Upload, Image, Eye, CheckSquare, Square, AlertTriangle, RefreshCw, Tag, Coins, FolderOpen, Briefcase, FileStack } from "lucide-react";

interface AdminMasterDataProps {
  skpds: SKPD[];
  users: User[];
  pejabats: Pejabat[];
  settings: SystemSettings;
  spms: SPM[];
  onUpdateSKPD: (skpds: SKPD[]) => void;
  onUpdateUsers: (users: User[]) => void;
  onUpdatePejabat: (pejabat: Pejabat[]) => void;
  onUpdateSettings: (settings: SystemSettings) => void;
  onAddAudit?: (action: string, detail: string) => void;
  onUpdateSpms?: (spms: SPM[]) => void;
  kategoriSpms?: KategoriSpmItem[];
  sumberDanas?: SumberPembiayaanItem[];
  jenisDokumens?: JenisDokumenItem[];
  bankPencairans?: BankPencairanItem[];
  onUpdateKategoriSpms?: (updated: KategoriSpmItem[]) => void;
  onUpdateSumberDanas?: (updated: SumberPembiayaanItem[]) => void;
  onUpdateJenisDokumens?: (updated: JenisDokumenItem[]) => void;
  onUpdateBankPencairans?: (updated: BankPencairanItem[]) => void;
}

export const AdminMasterData: React.FC<AdminMasterDataProps> = ({
  skpds,
  users,
  pejabats,
  settings,
  spms,
  onUpdateSKPD,
  onUpdateUsers,
  onUpdatePejabat,
  onUpdateSettings,
  onAddAudit,
  onUpdateSpms,
  kategoriSpms = [],
  sumberDanas = [],
  jenisDokumens = [],
  bankPencairans = [],
  onUpdateKategoriSpms,
  onUpdateSumberDanas,
  onUpdateJenisDokumens,
  onUpdateBankPencairans
}) => {
  const [activeTab, setActiveTab] = useState<"skpd" | "users" | "pejabat" | "settings" | "kategori" | "sumber_dana" | "jenis_dokumen" | "bank">("skpd");
  const [errorText, setErrorText] = useState("");
  const [successText, setSuccessText] = useState("");

  // States for SKPD Bulk Actions & Interactive Modals
  const [selectedSkpdIds, setSelectedSkpdIds] = useState<string[]>([]);
  const [editingSkpd, setEditingSkpd] = useState<SKPD | null>(null);
  const [editSkpdNama, setEditSkpdNama] = useState("");
  const [editSkpdKode, setEditSkpdKode] = useState("");
  const [editSkpdPimpinan, setEditSkpdPimpinan] = useState("");
  const [editSkpdEmail, setEditSkpdEmail] = useState("");
  const [editSkpdAlamat, setEditSkpdAlamat] = useState("");
  const [editSkpdTelepon, setEditSkpdTelepon] = useState("");
  const [editSkpdStatus, setEditSkpdStatus] = useState<"Aktif" | "Non-Aktif">("Aktif");

  const [deletingSkpdIds, setDeletingSkpdIds] = useState<string[]>([]);
  const [confirmDeleteText, setConfirmDeleteText] = useState("");

  const [previewSkpd, setPreviewSkpd] = useState<SKPD | null>(null);
  const [previewBulkSkpds, setPreviewBulkSkpds] = useState<SKPD[] | null>(null);

  // States for User interactive actions (Edit, Delete, Preview)
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUsrName, setEditUsrName] = useState("");
  const [editUsrFullName, setEditUsrFullName] = useState("");
  const [editUsrEmail, setEditUsrEmail] = useState("");
  const [editUsrPhone, setEditUsrPhone] = useState("");
  const [editUsrRole, setEditUsrRole] = useState<UserRole>(UserRole.BENDAHARA);
  const [editUsrSkpdId, setEditUsrSkpdId] = useState("");
  const [editUsrActive, setEditUsrActive] = useState(true);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [previewUser, setPreviewUser] = useState<User | null>(null);

  // States for Pejabat interactive actions (Edit, Delete, Preview)
  const [editingPejabat, setEditingPejabat] = useState<Pejabat | null>(null);
  const [editPejNama, setEditPejNama] = useState("");
  const [editPejNip, setEditPejNip] = useState("");
  const [editPejJabatan, setEditPejJabatan] = useState("");
  const [editPejSkpdId, setEditPejSkpdId] = useState("");
  const [editPejAktif, setEditPejAktif] = useState(true);
  const [deletingPejabatId, setDeletingPejabatId] = useState<string | null>(null);
  const [previewPejabat, setPreviewPejabat] = useState<Pejabat | null>(null);

  // Input states for Add Forms
  // SKPD form
  const [newSkpdNama, setNewSkpdNama] = useState("");
  const [newSkpdKode, setNewSkpdKode] = useState("");
  const [newSkpdPimpinan, setNewSkpdPimpinan] = useState("");
  const [newSkpdEmail, setNewSkpdEmail] = useState("");

  // User form
  const [newUsrName, setNewUsrName] = useState("");
  const [newUsrFullName, setNewUsrFullName] = useState("");
  const [newUsrEmail, setNewUsrEmail] = useState("");
  const [newUsrPhone, setNewUsrPhone] = useState("");
  const [newUsrRole, setNewUsrRole] = useState<UserRole>(UserRole.BENDAHARA);
  const [newUsrSkpdId, setNewUsrSkpdId] = useState(skpds[0]?.id || "");

  // Pejabat form
  const [newPejNama, setNewPejNama] = useState("");
  const [newPejNip, setNewPejNip] = useState("");
  const [newPejJabatan, setNewPejJabatan] = useState("");
  const [newPejSkpdId, setNewPejSkpdId] = useState(skpds[0]?.id || "");

  // System Settings state
  const [sysAppName, setSysAppName] = useState(settings.nama_aplikasi);
  const [sysFiscalYear, setSysFiscalYear] = useState(settings.tahun_anggaran);
  const [sysPemda, setSysPemda] = useState(settings.pemerintah_daerah);
  const [sysMaint, setSysMaint] = useState(settings.maintenance_mode);
  const [sysLogoUrl, setSysLogoUrl] = useState(settings.logo_url || "");
  const [sysLoginLayout, setSysLoginLayout] = useState(settings.login_layout || "hero_card");
  const [sysLoginEffect, setSysLoginEffect] = useState(settings.login_effect || "none");
  const [sysLoginAnim, setSysLoginAnim] = useState(settings.login_animations_enabled ?? true);
  const [sysLoginBg, setSysLoginBg] = useState(settings.login_background_url || "");
  const [sysThemePrimary, setSysThemePrimary] = useState(settings.theme_color_primary || "#059669");
  const [sysThemeSecondary, setSysThemeSecondary] = useState(settings.theme_color_secondary || "#10b981");
  const [sysThemeSidebar, setSysThemeSidebar] = useState(settings.theme_color_sidebar || "#1e293b");
  const [sysThemeHeader, setSysThemeHeader] = useState(settings.theme_color_header || "#ffffff");
  const [sysThemeLoginBtn, setSysThemeLoginBtn] = useState(settings.theme_color_login_btn || "#059669");

  // ==========================================
  // STATE & MODALS FOR NEW MASTER MODULES
  // ==========================================

  // 1. Kategori SPM States
  const [kategoriSearch, setKategoriSearch] = useState("");
  const [kategoriFilterStatus, setKategoriFilterStatus] = useState<"Semua" | "Aktif" | "Non-Aktif">("Semua");
  const [kategoriPage, setKategoriPage] = useState(1);
  const [newKategoriNama, setNewKategoriNama] = useState("");
  const [newKategoriKode, setNewKategoriKode] = useState("");
  const [newKategoriDeskripsi, setNewKategoriDeskripsi] = useState("");
  const [previewKategori, setPreviewKategori] = useState<KategoriSpmItem | null>(null);
  const [editingKategori, setEditingKategori] = useState<KategoriSpmItem | null>(null);
  const [editKategoriNama, setEditKategoriNama] = useState("");
  const [editKategoriKode, setEditKategoriKode] = useState("");
  const [editKategoriDeskripsi, setEditKategoriDeskripsi] = useState("");
  const [editKategoriStatus, setEditKategoriStatus] = useState<"Aktif" | "Non-Aktif">("Aktif");
  const [deletingKategoriId, setDeletingKategoriId] = useState<string | null>(null);
  const [confirmDeleteKategoriText, setConfirmDeleteKategoriText] = useState("");

  // 2. Sumber Pembiayaan Dana States
  const [sumberSearch, setSumberSearch] = useState("");
  const [sumberFilterStatus, setSumberFilterStatus] = useState<"Semua" | "Aktif" | "Non-Aktif">("Semua");
  const [sumberPage, setSumberPage] = useState(1);
  const [newSumberNama, setNewSumberNama] = useState("");
  const [newSumberKode, setNewSumberKode] = useState("");
  const [newSumberDeskripsi, setNewSumberDeskripsi] = useState("");
  const [previewSumber, setPreviewSumber] = useState<SumberPembiayaanItem | null>(null);
  const [editingSumber, setEditingSumber] = useState<SumberPembiayaanItem | null>(null);
  const [editSumberNama, setEditSumberNama] = useState("");
  const [editSumberKode, setEditSumberKode] = useState("");
  const [editSumberDeskripsi, setEditSumberDeskripsi] = useState("");
  const [editSumberStatus, setEditSumberStatus] = useState<"Aktif" | "Non-Aktif">("Aktif");
  const [deletingSumberId, setDeletingSumberId] = useState<string | null>(null);
  const [confirmDeleteSumberText, setConfirmDeleteSumberText] = useState("");

  // 3. Jenis Dokumen Persyaratan States
  const [dokumenSearch, setDokumenSearch] = useState("");
  const [dokumenFilterStatus, setDokumenFilterStatus] = useState<"Semua" | "Aktif" | "Non-Aktif">("Semua");
  const [dokumenPage, setDokumenPage] = useState(1);
  const [newDokumenNama, setNewDokumenNama] = useState("");
  const [newDokumenKode, setNewDokumenKode] = useState("");
  const [newDokumenDeskripsi, setNewDokumenDeskripsi] = useState("");
  const [newDokumenRequired, setNewDokumenRequired] = useState(true);
  const [previewDokumen, setPreviewDokumen] = useState<JenisDokumenItem | null>(null);
  const [editingDokumen, setEditingDokumen] = useState<JenisDokumenItem | null>(null);
  const [editDokumenNama, setEditDokumenNama] = useState("");
  const [editDokumenKode, setEditDokumenKode] = useState("");
  const [editDokumenDeskripsi, setEditDokumenDeskripsi] = useState("");
  const [editDokumenRequired, setEditDokumenRequired] = useState(true);
  const [editDokumenStatus, setEditDokumenStatus] = useState<"Aktif" | "Non-Aktif">("Aktif");
  const [deletingDokumenId, setDeletingDokumenId] = useState<string | null>(null);
  const [confirmDeleteDokumenText, setConfirmDeleteDokumenText] = useState("");

  // ==========================================
  // STATE & MODALS FOR BANK PENCAIRAN
  // ==========================================
  const [bankSearch, setBankSearch] = useState("");
  const [bankFilterStatus, setBankFilterStatus] = useState<"Semua" | "Aktif" | "Non-Aktif">("Semua");
  const [bankPage, setBankPage] = useState(1);
  const [newBankNama, setNewBankNama] = useState("");
  const [newBankKode, setNewBankKode] = useState("");
  const [newBankJenis, setNewBankJenis] = useState("Bank BUMN");
  const [newBankKeterangan, setNewBankKeterangan] = useState("");
  const [previewBank, setPreviewBank] = useState<BankPencairanItem | null>(null);
  const [editingBank, setEditingBank] = useState<BankPencairanItem | null>(null);
  const [editBankNama, setEditBankNama] = useState("");
  const [editBankKode, setEditBankKode] = useState("");
  const [editBankJenis, setEditBankJenis] = useState("Bank BUMN");
  const [editBankKeterangan, setEditBankKeterangan] = useState("");
  const [editBankStatus, setEditBankStatus] = useState<"Aktif" | "Non-Aktif">("Aktif");
  const [deletingBankId, setDeletingBankId] = useState<string | null>(null);
  const [confirmDeleteBankText, setConfirmDeleteBankText] = useState("");

  // ==========================================
  // CHECKLIST SELECTION STATE (ALL MODULES)
  // ==========================================
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [selectedPejabatIds, setSelectedPejabatIds] = useState<string[]>([]);
  const [selectedKategoriIds, setSelectedKategoriIds] = useState<string[]>([]);
  const [selectedSumberIds, setSelectedSumberIds] = useState<string[]>([]);
  const [selectedDokumenIds, setSelectedDokumenIds] = useState<string[]>([]);
  const [selectedBankIds, setSelectedBankIds] = useState<string[]>([]);

  // Bulk Previews
  const [previewBulkUsers, setPreviewBulkUsers] = useState<User[] | null>(null);
  const [previewBulkPejabats, setPreviewBulkPejabats] = useState<Pejabat[] | null>(null);
  const [previewBulkKategoris, setPreviewBulkKategoris] = useState<KategoriSpmItem[] | null>(null);
  const [previewBulkSumbers, setPreviewBulkSumbers] = useState<SumberPembiayaanItem[] | null>(null);
  const [previewBulkDokumens, setPreviewBulkDokumens] = useState<JenisDokumenItem[] | null>(null);
  const [previewBulkBanks, setPreviewBulkBanks] = useState<BankPencairanItem[] | null>(null);

  // Search, Filter, and Pagination for SKPD, User & Pejabat Otoritas
  const [skpdSearch, setSkpdSearch] = useState("");
  const [skpdFilterStatus, setSkpdFilterStatus] = useState<"Semua" | "Aktif" | "Non-Aktif">("Semua");
  const [skpdPage, setSkpdPage] = useState(1);

  const [userSearch, setUserSearch] = useState("");
  const [userFilterStatus, setUserFilterStatus] = useState<"Semua" | "Aktif" | "Non-Aktif">("Semua");
  const [userPage, setUserPage] = useState(1);

  const [pejabatSearch, setPejabatSearch] = useState("");
  const [pejabatFilterStatus, setPejabatFilterStatus] = useState<"Semua" | "Aktif" | "Non-Aktif">("Semua");
  const [pejabatPage, setPejabatPage] = useState(1);

  const triggerToast = (msg: string, isError = false) => {
    if (isError) {
      setErrorText(msg);
      setTimeout(() => setErrorText(""), 4000);
    } else {
      setSuccessText(msg);
      setTimeout(() => setSuccessText(""), 4050);
    }
  };

  // HANDLERS
  // SKPD create
  const handleCreateSKPD = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkpdNama || !newSkpdKode || !newSkpdPimpinan) {
      triggerToast("Mohon isi seluruh bidang form SKPD.", true);
      return;
    }
    const newSkpd: SKPD = {
      id: `SKPD-${Date.now()}`,
      kode_skpd: newSkpdKode,
      nama_skpd: newSkpdNama,
      pimpinan: newSkpdPimpinan,
      email: newSkpdEmail || "dinas.baru@pemda.go.id",
      telepon: "(021) 8800000",
      alamat: "Gedung Kompleks Pemkab, Gd. B Lt. 3",
      status: "Aktif"
    };

    onUpdateSKPD([...skpds, newSkpd]);
    setNewSkpdNama("");
    setNewSkpdKode("");
    setNewSkpdPimpinan("");
    setNewSkpdEmail("");
    triggerToast("Data SKPD Baru Berhasil Ditambahkan!");
  };

  const handleToggleSKPDStatus = (id: string) => {
    const targetSkpd = skpds.find((s) => s.id === id);
    if (!targetSkpd) return;
    const newStatus = targetSkpd.status === "Aktif" ? "Non-Aktif" : "Aktif";
    
    const updated = skpds.map((s) => {
      if (s.id === id) {
        return { ...s, status: newStatus as any };
      }
      return s;
    });
    onUpdateSKPD(updated);

    // Real-time synchronization log
    onAddAudit?.("UBAH_STATUS_SKPD", `Mengubah status SKPD ${targetSkpd.nama_skpd} menjadi ${newStatus}`);
    
    triggerToast(`Status keaktifan SKPD ${targetSkpd.nama_skpd} diperbarui menjadi ${newStatus}!`);
  };

  const handleStartEditSKPD = (skpd: SKPD) => {
    setEditingSkpd(skpd);
    setEditSkpdNama(skpd.nama_skpd);
    setEditSkpdKode(skpd.kode_skpd);
    setEditSkpdPimpinan(skpd.pimpinan || "");
    setEditSkpdEmail(skpd.email || "");
    setEditSkpdAlamat(skpd.alamat || "Gedung Kompleks Pemkab, Gd. B Lt. 3");
    setEditSkpdTelepon(skpd.telepon || "(021) 8800000");
    setEditSkpdStatus(skpd.status);
  };

  const handleSaveEditSKPD = () => {
    if (!editingSkpd) return;
    if (!editSkpdNama || !editSkpdKode) {
      triggerToast("Nama dan Kode SKPD tidak boleh kosong.", true);
      return;
    }

    const updated = skpds.map((s) => {
      if (s.id === editingSkpd.id) {
        return {
          ...s,
          nama_skpd: editSkpdNama,
          kode_skpd: editSkpdKode,
          pimpinan: editSkpdPimpinan,
          email: editSkpdEmail,
          alamat: editSkpdAlamat,
          telepon: editSkpdTelepon,
          status: editSkpdStatus
        };
      }
      return s;
    });

    onUpdateSKPD(updated);

    // Audit Log
    onAddAudit?.(
      "EDIT_SKPD",
      `Mengubah atribut SKPD ID ${editingSkpd.id} (${editSkpdNama}) - Pimpinan: ${editSkpdPimpinan}`
    );

    setEditingSkpd(null);
    triggerToast("Data SKPD berhasil diperbarui!");
  };

  const handlePrepareDeleteSKPD = (ids: string[]) => {
    setDeletingSkpdIds(ids);
    setConfirmDeleteText("");
  };

  const handleDeleteSKPDsCommit = () => {
    if (confirmDeleteText !== "HAPUS") {
      triggerToast("Mohon ketik 'HAPUS' untuk mengonfirmasi tindakan.", true);
      return;
    }

    // Filter out the deleted SKPDs
    const updatedSkpds = skpds.filter((s) => !deletingSkpdIds.includes(s.id));

    // Dependency check real-time sync with user accounts and pejabat!
    // 1. Users sync: Non-aktifkan / hilangkan skpd_id dari penugasan user
    const updatedUsers = users.map((u) => {
      if (deletingSkpdIds.includes(u.skpd_id)) {
        // Clear assignment, can turn off user as well
        return {
          ...u,
          skpd_id: "",
          is_active: u.role_id === UserRole.ADMIN ? true : false // Disable non-admin associated with deleted SKPD
        };
      }
      return u;
    });

    // 2. Pejabat sync: Non-aktifkan pejabat associated
    const updatedPejabats = pejabats.map((p) => {
      if (deletingSkpdIds.includes(p.skpd_id)) {
        return { ...p, is_aktif: false };
      }
      return p;
    });

    // Save/update databases
    onUpdateSKPD(updatedSkpds);
    onUpdateUsers(updatedUsers);
    onUpdatePejabat(updatedPejabats);

    // Log complete Audits
    deletingSkpdIds.forEach((id) => {
      const orig = skpds.find((s) => s.id === id);
      if (orig) {
        onAddAudit?.(
          "HAPUS_SKPD",
          `Menghapus SKPD ${orig.nama_skpd} (${orig.kode_skpd}). Real-time sinkronisasi menonaktifkan pengguna & pejabat terkait.`
        );
      }
    });

    // Clear selections & state
    setSelectedSkpdIds((prev) => prev.filter((id) => !deletingSkpdIds.includes(id)));
    setDeletingSkpdIds([]);
    setConfirmDeleteText("");

    triggerToast(`Berhasil menghapus ${deletingSkpdIds.length} SKPD. Data Akun Pengguna & Pejabat terkait disinkronkan secara real-time!`);
  };

  // Users create
  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsrName || !newUsrFullName || !newUsrEmail) {
      triggerToast("Mohon kelengkapan formulir pendaftaran User.", true);
      return;
    }
    const newUser: User = {
      id: `U-${Date.now()}`,
      username: newUsrName.toLowerCase().replace(/[^a-z0-9]/g, ""),
      password_hash: "$2b$12$K89P-Simulated_Encrypt",
      nama_lengkap: newUsrFullName,
      email: newUsrEmail,
      no_hp: newUsrPhone || "081200000000",
      role_id: newUsrRole,
      skpd_id: newUsrRole === UserRole.ADMIN ? "ALL" : newUsrSkpdId,
      is_active: true
    };

    onUpdateUsers([...users, newUser]);
    setNewUsrName("");
    setNewUsrFullName("");
    setNewUsrEmail("");
    setNewUsrPhone("");
    triggerToast("Akun Pengguna Baru Berhasil Didaftarkan!");
  };

  const handleToggleUserStatus = (id: string) => {
    const updated = users.map((u) => {
      if (u.id === id) {
        return { ...u, is_active: !u.is_active };
      }
      return u;
    });
    onUpdateUsers(updated);
    triggerToast("Status pemakaian akun user diperbarui!");
  };

  // Pejabat create
  const handleCreatePejabat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPejNama || !newPejNip || !newPejJabatan) {
      triggerToast("Mohon kelengkapan formulir Pejabat Anggaran.", true);
      return;
    }
    const newPej: Pejabat = {
      id: `P-${Date.now()}`,
      nama: newPejNama,
      nip: newPejNip,
      jabatan: newPejJabatan,
      skpd_id: newPejSkpdId,
      is_aktif: true
    };

    onUpdatePejabat([...pejabats, newPej]);
    setNewPejNama("");
    setNewPejNip("");
    setNewPejJabatan("");
    triggerToast("Data Pejabat Otoritas Keuangan Berhasil Ditambahkan!");
  };

  const handleTogglePejabatStatus = (id: string) => {
    const updated = pejabats.map((p) => {
      if (p.id === id) {
        return { ...p, is_aktif: !p.is_aktif };
      }
      return p;
    });
    onUpdatePejabat(updated);
    triggerToast("Status Pejabat berwenang diperbarui!");
  };

  // Interactive Handlers for User Accounts
  const handleStartEditUser = (u: User) => {
    setEditingUser(u);
    setEditUsrName(u.username);
    setEditUsrFullName(u.nama_lengkap);
    setEditUsrEmail(u.email);
    setEditUsrPhone(u.no_hp);
    setEditUsrRole(u.role_id);
    setEditUsrSkpdId(u.skpd_id || (skpds[0]?.id || ""));
    setEditUsrActive(u.is_active);
  };

  const handleSaveEditUser = () => {
    if (!editingUser) return;
    if (!editUsrName || !editUsrFullName || !editUsrEmail) {
      triggerToast("Nama, Username, dan Email tidak boleh kosong.", true);
      return;
    }
    const cleanUsername = editUsrName.toLowerCase().replace(/[^a-z0-9]/g, "");
    
    // Check for username duplication (excluding self)
    const isDup = users.some(u => u.username === cleanUsername && u.id !== editingUser.id);
    if (isDup) {
      triggerToast(`Nama pengguna @${cleanUsername} sudah digunakan oleh akun lain.`, true);
      return;
    }

    const updated = users.map((u) => {
      if (u.id === editingUser.id) {
        return {
          ...u,
          username: cleanUsername,
          nama_lengkap: editUsrFullName,
          email: editUsrEmail,
          no_hp: editUsrPhone || "081200000000",
          role_id: editUsrRole,
          skpd_id: editUsrRole === UserRole.ADMIN ? "ALL" : editUsrSkpdId,
          is_active: editUsrActive
        };
      }
      return u;
    });

    onUpdateUsers(updated);
    onAddAudit?.("UBAH_USER", `Mengedit akun pengguna @${cleanUsername} (${editUsrFullName}) - Peran: ${editUsrRole}`);
    setEditingUser(null);
    triggerToast("Profil akun pengguna berhasil disimpan!");
  };

  const handlePrepareDeleteUser = (id: string) => {
    setDeletingUserId(id);
  };

  const handleDeleteUserCommit = () => {
    if (!deletingUserId) return;
    const target = users.find(u => u.id === deletingUserId);
    if (!target) return;

    // Preventive check to avoid deleting the template's active session user if same (though any admin can delete others, we can allow it)
    const updated = users.filter((u) => u.id !== deletingUserId);
    onUpdateUsers(updated);

    onAddAudit?.("HAPUS_USER", `Menghapus akun pengguna @${target.username} (${target.nama_lengkap})`);
    setDeletingUserId(null);
    triggerToast("Akun pengguna berhasil dihapus dari basis data Pemda.");
  };

  // Interactive Handlers for Officials (Pejabat Otoritas)
  const handleStartEditPejabat = (p: Pejabat) => {
    setEditingPejabat(p);
    setEditPejNama(p.nama);
    setEditPejNip(p.nip);
    setEditPejJabatan(p.jabatan);
    setEditPejSkpdId(p.skpd_id || (skpds[0]?.id || ""));
    setEditPejAktif(p.is_aktif);
  };

  const handleSaveEditPejabat = () => {
    if (!editingPejabat) return;
    if (!editPejNama || !editPejNip || !editPejJabatan) {
      triggerToast("Nama, NIP, dan Jabatan pejabat tidak boleh kosong.", true);
      return;
    }

    const updated = pejabats.map((p) => {
      if (p.id === editingPejabat.id) {
        return {
          ...p,
          nama: editPejNama,
          nip: editPejNip,
          jabatan: editPejJabatan,
          skpd_id: editPejSkpdId,
          is_aktif: editPejAktif
        };
      }
      return p;
    });

    onUpdatePejabat(updated);
    onAddAudit?.("UBAH_PEJABAT", `Mengedit tanda tangan pejabat ${editPejNama} (NIP: ${editPejNip})`);
    setEditingPejabat(null);
    triggerToast("Atribut pejabat penandatangan berhasil diperbarui!");
  };

  const handlePrepareDeletePejabat = (id: string) => {
    setDeletingPejabatId(id);
  };

  const handleDeletePejabatCommit = () => {
    if (!deletingPejabatId) return;
    const target = pejabats.find(p => p.id === deletingPejabatId);
    if (!target) return;

    const updated = pejabats.filter((p) => p.id !== deletingPejabatId);
    onUpdatePejabat(updated);

    onAddAudit?.("HAPUS_PEJABAT", `Menghapus data pejabat ${target.nama} (NIP: ${target.nip})`);
    setDeletingPejabatId(null);
    triggerToast("Data pejabat penandatangan berhasil dihapus.");
  };

  // ==========================================
  // HANDLERS FOR BANK PENCAIRAN
  // ==========================================
  const handleCreateBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBankNama || !newBankKode) {
      triggerToast("Mohon isi nama bank dan kode kliring bank.", true);
      return;
    }
    const exists = (bankPencairans || []).some(b => b.nama_bank.toLowerCase() === newBankNama.trim().toLowerCase() || b.kode_bank === newBankKode.trim());
    if (exists) {
      triggerToast("Bank dengan nama atau kode kliring tersebut sudah terdaftar.", true);
      return;
    }

    const newItem: BankPencairanItem = {
      id: `BANK-${Date.now()}`,
      nama_bank: newBankNama.trim(),
      kode_bank: newBankKode.trim(),
      jenis_bank: newBankJenis,
      status: "Aktif",
      tanggal_dibuat: new Date().toISOString().split("T")[0],
      keterangan: newBankKeterangan.trim() || "-"
    };

    const updated = [...(bankPencairans || []), newItem];
    onUpdateBankPencairans?.(updated);
    onAddAudit?.("TAMBAH_BANK_PENCARIAN", `Menambahkan Bank Pencairan baru: ${newItem.nama_bank} (${newItem.kode_bank})`);

    // Reset form
    setNewBankNama("");
    setNewBankKode("");
    setNewBankKeterangan("");
    triggerToast("Bank Pencairan baru berhasil ditambahkan.");
  };

  const handleStartEditBank = (item: BankPencairanItem) => {
    setEditingBank(item);
    setEditBankNama(item.nama_bank);
    setEditBankKode(item.kode_bank);
    setEditBankJenis(item.jenis_bank);
    setEditBankKeterangan(item.keterangan || "");
    setEditBankStatus(item.status);
  };

  const handleSaveEditBank = () => {
    if (!editingBank) return;
    if (!editBankNama || !editBankKode) {
      triggerToast("Nama bank dan kode kliring bank tidak boleh kosong.", true);
      return;
    }

    const oldName = editingBank.nama_bank;
    const newName = editBankNama.trim();

    const updated = (bankPencairans || []).map((b) => {
      if (b.id === editingBank.id) {
        return {
          ...b,
          nama_bank: newName,
          kode_bank: editBankKode.trim(),
          jenis_bank: editBankJenis,
          keterangan: editBankKeterangan.trim(),
          status: editBankStatus
        };
      }
      return b;
    });

    onUpdateBankPencairans?.(updated);

    // Cascade to spms if needed
    if (oldName !== newName && spms && onUpdateSpms) {
      const updatedSpms = spms.map(s => {
        if (s.bank === oldName) {
          return { ...s, bank: newName };
        }
        return s;
      });
      onUpdateSpms(updatedSpms);
    }

    onAddAudit?.("EDIT_BANK_PENCARIAN", `Mengubah Bank Pencairan dari ${oldName} menjadi ${newName}`);
    setEditingBank(null);
    triggerToast("Data Bank Pencairan berhasil diperbarui.");
  };

  const handlePrepareDeleteBank = (id: string) => {
    setDeletingBankId(id);
    setConfirmDeleteBankText("");
  };

  const handleDeleteBankCommit = () => {
    if (!deletingBankId) return;
    const target = (bankPencairans || []).find(b => b.id === deletingBankId);
    if (!target) return;

    const updated = (bankPencairans || []).filter((b) => b.id !== deletingBankId);
    onUpdateBankPencairans?.(updated);

    onAddAudit?.("HAPUS_BANK_PENCARIAN", `Menghapus Bank Pencairan: ${target.nama_bank}`);
    setDeletingBankId(null);
    triggerToast("Data Bank Pencairan berhasil dihapus.");
  };

  const handleToggleBankStatus = (id: string) => {
    const target = (bankPencairans || []).find(b => b.id === id);
    if (!target) return;
    const newStatus = target.status === "Aktif" ? "Non-Aktif" : "Aktif";

    const updated = (bankPencairans || []).map((b) => {
      if (b.id === id) {
        return { ...b, status: newStatus as any };
      }
      return b;
    });

    onUpdateBankPencairans?.(updated);
    onAddAudit?.("UBAH_STATUS_BANK_PENCARIAN", `Mengubah status Bank Pencairan ${target.nama_bank} menjadi ${newStatus}`);
    triggerToast(`Status Bank Pencairan ${target.nama_bank} diubah menjadi ${newStatus}.`);
  };

  // ==========================================
  // BULK ACTIONS GENERAL OPERATIONS
  // ==========================================
  const handleBulkDeleteUsers = () => {
    if (selectedUserIds.length === 0) return;
    const updated = users.filter(u => !selectedUserIds.includes(u.id));
    onUpdateUsers(updated);
    onAddAudit?.("HAPUS_MASSAL_USER", `Menghapus ${selectedUserIds.length} akun pengguna sekaligus`);
    setSelectedUserIds([]);
    triggerToast(`Berhasil menghapus secara massal ${selectedUserIds.length} akun pengguna.`);
  };

  const handleBulkToggleUsersStatus = () => {
    if (selectedUserIds.length === 0) return;
    const first = users.find(u => u.id === selectedUserIds[0]);
    if (!first) return;
    const targetStatus = !first.is_active;

    const updated = users.map(u => {
      if (selectedUserIds.includes(u.id)) {
        return { ...u, is_active: targetStatus };
      }
      return u;
    });

    onUpdateUsers(updated);
    onAddAudit?.("UBAH_STATUS_MASSAL_USER", `Mengubah status ${selectedUserIds.length} akun pengguna menjadi ${targetStatus ? "Aktif" : "Non-Aktif"}`);
    setSelectedUserIds([]);
    triggerToast(`Berhasil mengubah status ${selectedUserIds.length} akun pengguna menjadi ${targetStatus ? "Aktif" : "Non-Aktif"}.`);
  };

  const handleBulkDeletePejabats = () => {
    if (selectedPejabatIds.length === 0) return;
    const updated = pejabats.filter(p => !selectedPejabatIds.includes(p.id));
    onUpdatePejabat(updated);
    onAddAudit?.("HAPUS_MASSAL_PEJABAT", `Menghapus massal ${selectedPejabatIds.length} pejabat`);
    setSelectedPejabatIds([]);
    triggerToast(`Berhasil menghapus secara massal ${selectedPejabatIds.length} pejabat.`);
  };

  const handleBulkTogglePejabatsStatus = () => {
    if (selectedPejabatIds.length === 0) return;
    const first = pejabats.find(p => p.id === selectedPejabatIds[0]);
    if (!first) return;
    const targetStatus = !first.is_aktif;

    const updated = pejabats.map(p => {
      if (selectedPejabatIds.includes(p.id)) {
        return { ...p, is_aktif: targetStatus };
      }
      return p;
    });

    onUpdatePejabat(updated);
    onAddAudit?.("UBAH_STATUS_MASSAL_PEJABAT", `Mengubah status massal ${selectedPejabatIds.length} pejabat menjadi ${targetStatus ? "Aktif" : "Non-Aktif"}`);
    setSelectedPejabatIds([]);
    triggerToast(`Berhasil mengubah status ${selectedPejabatIds.length} pejabat menjadi ${targetStatus ? "Aktif" : "Non-Aktif"}.`);
  };

  const handleBulkDeleteKategori = () => {
    if (selectedKategoriIds.length === 0) return;
    const updated = kategoriSpms.filter(k => !selectedKategoriIds.includes(k.id));
    onUpdateKategoriSpms?.(updated);
    onAddAudit?.("HAPUS_MASSAL_KATEGORI_SPM", `Menghapus massal ${selectedKategoriIds.length} Kategori SPM`);
    setSelectedKategoriIds([]);
    triggerToast(`Berhasil menghapus massal ${selectedKategoriIds.length} Kategori SPM.`);
  };

  const handleBulkToggleKategoriStatus = () => {
    if (selectedKategoriIds.length === 0) return;
    const first = kategoriSpms.find(k => k.id === selectedKategoriIds[0]);
    if (!first) return;
    const targetStatus = first.status === "Aktif" ? "Non-Aktif" : "Aktif";

    const updated = kategoriSpms.map(k => {
      if (selectedKategoriIds.includes(k.id)) {
        return { ...k, status: targetStatus };
      }
      return k;
    });

    onUpdateKategoriSpms?.(updated);
    onAddAudit?.("UBAH_STATUS_MASSAL_KATEGORI_SPM", `Mengubah status massal ${selectedKategoriIds.length} Kategori SPM menjadi ${targetStatus}`);
    setSelectedKategoriIds([]);
    triggerToast(`Berhasil mengubah status ${selectedKategoriIds.length} Kategori SPM menjadi ${targetStatus}.`);
  };

  const handleBulkDeleteSumber = () => {
    if (selectedSumberIds.length === 0) return;
    const updated = sumberDanas.filter(s => !selectedSumberIds.includes(s.id));
    onUpdateSumberDanas?.(updated);
    onAddAudit?.("HAPUS_MASSAL_SUMBER_DANA", `Menghapus massal ${selectedSumberIds.length} Sumber Pembiayaan`);
    setSelectedSumberIds([]);
    triggerToast(`Berhasil menghapus massal ${selectedSumberIds.length} Sumber Pembiayaan.`);
  };

  const handleBulkToggleSumberStatus = () => {
    if (selectedSumberIds.length === 0) return;
    const first = sumberDanas.find(s => s.id === selectedSumberIds[0]);
    if (!first) return;
    const targetStatus = first.status === "Aktif" ? "Non-Aktif" : "Aktif";

    const updated = sumberDanas.map(s => {
      if (selectedSumberIds.includes(s.id)) {
        return { ...s, status: targetStatus };
      }
      return s;
    });

    onUpdateSumberDanas?.(updated);
    onAddAudit?.("UBAH_STATUS_MASSAL_SUMBER_DANA", `Mengubah status massal ${selectedSumberIds.length} Sumber Pembiayaan Dana menjadi ${targetStatus}`);
    setSelectedSumberIds([]);
    triggerToast(`Berhasil mengubah status ${selectedSumberIds.length} Sumber Pembiayaan menjadi ${targetStatus}.`);
  };

  const handleBulkDeleteDokumen = () => {
    if (selectedDokumenIds.length === 0) return;
    const updated = jenisDokumens.filter(d => !selectedDokumenIds.includes(d.id));
    onUpdateJenisDokumens?.(updated);
    onAddAudit?.("HAPUS_MASSAL_JENIS_DOKUMEN", `Menghapus massal ${selectedDokumenIds.length} Jenis Dokumen Persyaratan`);
    setSelectedDokumenIds([]);
    triggerToast(`Berhasil menghapus massal ${selectedDokumenIds.length} Jenis Dokumen Persyaratan.`);
  };

  const handleBulkToggleDokumenStatus = () => {
    if (selectedDokumenIds.length === 0) return;
    const first = jenisDokumens.find(d => d.id === selectedDokumenIds[0]);
    if (!first) return;
    const targetStatus = first.status === "Aktif" ? "Non-Aktif" : "Aktif";

    const updated = jenisDokumens.map(d => {
      if (selectedDokumenIds.includes(d.id)) {
        return { ...d, status: targetStatus };
      }
      return d;
    });

    onUpdateJenisDokumens?.(updated);
    onAddAudit?.("UBAH_STATUS_MASSAL_JENIS_DOKUMEN", `Mengubah status massal ${selectedDokumenIds.length} Jenis Dokumen Persyaratan menjadi ${targetStatus}`);
    setSelectedDokumenIds([]);
    triggerToast(`Berhasil mengubah status ${selectedDokumenIds.length} Jenis Dokumen Persyaratan menjadi ${targetStatus}.`);
  };

  const handleBulkDeleteBanks = () => {
    if (selectedBankIds.length === 0) return;
    const updated = (bankPencairans || []).filter(b => !selectedBankIds.includes(b.id));
    onUpdateBankPencairans?.(updated);
    onAddAudit?.("HAPUS_MASSAL_BANK_PENCAIRAN", `Menghapus massal ${selectedBankIds.length} Bank Pencairan`);
    setSelectedBankIds([]);
    triggerToast(`Berhasil menghapus massal ${selectedBankIds.length} Bank Pencairan.`);
  };

  const handleBulkToggleBanksStatus = () => {
    if (selectedBankIds.length === 0) return;
    const first = (bankPencairans || []).find(b => b.id === selectedBankIds[0]);
    if (!first) return;
    const targetStatus = first.status === "Aktif" ? "Non-Aktif" : "Aktif";

    const updated = (bankPencairans || []).map(b => {
      if (selectedBankIds.includes(b.id)) {
        return { ...b, status: targetStatus };
      }
      return b;
    });

    onUpdateBankPencairans?.(updated);
    onAddAudit?.("UBAH_STATUS_MASSAL_BANK_PENCAIRAN", `Mengubah status massal ${selectedBankIds.length} Bank Pencairan menjadi ${targetStatus}`);
    setSelectedBankIds([]);
    triggerToast(`Berhasil mengubah status ${selectedBankIds.length} Bank Pencairan menjadi ${targetStatus}.`);
  };

  // ==========================================
  // HANDLERS FOR KATEGORI SPM
  // ==========================================
  const handleCreateKategori = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKategoriNama || !newKategoriKode) {
      triggerToast("Mohon isi nama kategori dan kode kategori.", true);
      return;
    }
    const exists = kategoriSpms.some(k => k.nama_kategori.toLowerCase() === newKategoriNama.trim().toLowerCase() || k.kode_kategori.toLowerCase() === newKategoriKode.trim().toLowerCase());
    if (exists) {
      triggerToast("Kategori dengan nama atau kode tersebut sudah terdaftar.", true);
      return;
    }

    const newItem: KategoriSpmItem = {
      id: `KAT-${Date.now()}`,
      kode_kategori: newKategoriKode.trim(),
      nama_kategori: newKategoriNama.trim(),
      deskripsi: newKategoriDeskripsi.trim() || "-",
      status: "Aktif"
    };

    const updated = [...kategoriSpms, newItem];
    onUpdateKategoriSpms?.(updated);
    onAddAudit?.("TAMBAH_KATEGORI_SPM", `Menambahkan Kategori SPM baru: ${newItem.nama_kategori} (${newItem.kode_kategori})`);

    // Reset form
    setNewKategoriNama("");
    setNewKategoriKode("");
    setNewKategoriDeskripsi("");
    triggerToast("Kategori SPM baru berhasil ditambahkan.");
  };

  const handleStartEditKategori = (item: KategoriSpmItem) => {
    setEditingKategori(item);
    setEditKategoriNama(item.nama_kategori);
    setEditKategoriKode(item.kode_kategori);
    setEditKategoriDeskripsi(item.deskripsi || "");
    setEditKategoriStatus(item.status);
  };

  const handleSaveEditKategori = () => {
    if (!editingKategori) return;
    if (!editKategoriNama || !editKategoriKode) {
      triggerToast("Nama kategori dan kode kategori tidak boleh kosong.", true);
      return;
    }

    // Cascade update to spms if name changed
    const oldName = editingKategori.nama_kategori;
    const newName = editKategoriNama.trim();

    const updated = kategoriSpms.map((k) => {
      if (k.id === editingKategori.id) {
        return {
          ...k,
          nama_kategori: newName,
          kode_kategori: editKategoriKode.trim(),
          deskripsi: editKategoriDeskripsi.trim(),
          status: editKategoriStatus
        };
      }
      return k;
    });

    onUpdateKategoriSpms?.(updated);

    if (oldName !== newName && spms && onUpdateSpms) {
      const updatedSpms = spms.map(s => {
        if (s.kategori === oldName) {
          return { ...s, kategori: newName };
        }
        return s;
      });
      onUpdateSpms(updatedSpms);
    }

    onAddAudit?.("EDIT_KATEGORI_SPM", `Mengubah Kategori SPM dari ${oldName} menjadi ${newName}`);
    setEditingKategori(null);
    triggerToast("Data Kategori SPM berhasil diperbarui.");
  };

  const handlePrepareDeleteKategori = (id: string) => {
    setDeletingKategoriId(id);
    setConfirmDeleteKategoriText("");
  };

  const handleDeleteKategoriCommit = () => {
    if (!deletingKategoriId) return;
    const target = kategoriSpms.find(k => k.id === deletingKategoriId);
    if (!target) return;

    const updated = kategoriSpms.filter((k) => k.id !== deletingKategoriId);
    onUpdateKategoriSpms?.(updated);

    onAddAudit?.("HAPUS_KATEGORI_SPM", `Menghapus Kategori SPM: ${target.nama_kategori}`);
    setDeletingKategoriId(null);
    triggerToast("Kategori SPM berhasil dihapus.");
  };

  // ==========================================
  // HANDLERS FOR SUMBER PEMBIAYAAAN DANA
  // ==========================================
  const handleCreateSumberDana = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSumberNama || !newSumberKode) {
      triggerToast("Mohon isi nama sumber dan kode sumber.", true);
      return;
    }
    const exists = sumberDanas.some(s => s.nama_sumber.toLowerCase() === newSumberNama.trim().toLowerCase() || s.kode_sumber.toLowerCase() === newSumberKode.trim().toLowerCase());
    if (exists) {
      triggerToast("Sumber pembiayaan dengan nama atau kode tersebut sudah terdaftar.", true);
      return;
    }

    const newItem: SumberPembiayaanItem = {
      id: `SMB-${Date.now()}`,
      kode_sumber: newSumberKode.trim(),
      nama_sumber: newSumberNama.trim(),
      deskripsi: newSumberDeskripsi.trim() || "-",
      status: "Aktif"
    };

    const updated = [...sumberDanas, newItem];
    onUpdateSumberDanas?.(updated);
    onAddAudit?.("TAMBAH_SUMBER_DANA", `Menambahkan Sumber Pembiayaan baru: ${newItem.nama_sumber} (${newItem.kode_sumber})`);

    setNewSumberNama("");
    setNewSumberKode("");
    setNewSumberDeskripsi("");
    triggerToast("Sumber pembiayaan baru berhasil ditambahkan.");
  };

  const handleStartEditSumberDana = (item: SumberPembiayaanItem) => {
    setEditingSumber(item);
    setEditSumberNama(item.nama_sumber);
    setEditSumberKode(item.kode_sumber);
    setEditSumberDeskripsi(item.deskripsi || "");
    setEditSumberStatus(item.status);
  };

  const handleSaveEditSumberDana = () => {
    if (!editingSumber) return;
    if (!editSumberNama || !editSumberKode) {
      triggerToast("Nama sumber dan kode sumber tidak boleh kosong.", true);
      return;
    }

    const oldName = editingSumber.nama_sumber;
    const newName = editSumberNama.trim();

    const updated = sumberDanas.map((s) => {
      if (s.id === editingSumber.id) {
        return {
          ...s,
          nama_sumber: newName,
          kode_sumber: editSumberKode.trim(),
          deskripsi: editSumberDeskripsi.trim(),
          status: editSumberStatus
        };
      }
      return s;
    });

    onUpdateSumberDanas?.(updated);

    if (oldName !== newName && spms && onUpdateSpms) {
      const updatedSpms = spms.map(s => {
        if (s.sumber_dana === oldName) {
          return { ...s, sumber_dana: newName };
        }
        return s;
      });
      onUpdateSpms(updatedSpms);
    }

    onAddAudit?.("EDIT_SUMBER_DANA", `Mengubah Sumber Pembiayaan Dana dari ${oldName} menjadi ${newName}`);
    setEditingSumber(null);
    triggerToast("Data Sumber Pembiayaan berhasil diperbarui.");
  };

  const handlePrepareDeleteSumberDana = (id: string) => {
    setDeletingSumberId(id);
    setConfirmDeleteSumberText("");
  };

  const handleDeleteSumberDanaCommit = () => {
    if (!deletingSumberId) return;
    const target = sumberDanas.find(s => s.id === deletingSumberId);
    if (!target) return;

    const updated = sumberDanas.filter((s) => s.id !== deletingSumberId);
    onUpdateSumberDanas?.(updated);

    onAddAudit?.("HAPUS_SUMBER_DANA", `Menghapus Sumber Pembiayaan Dana: ${target.nama_sumber}`);
    setDeletingSumberId(null);
    triggerToast("Sumber Pembiayaan Dana berhasil dihapus.");
  };

  // ==========================================
  // HANDLERS FOR JENIS DOKUMEN PERSYARATAN
  // ==========================================
  const handleCreateJenisDokumen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDokumenNama || !newDokumenKode) {
      triggerToast("Mohon isi nama dokumen dan kode dokumen.", true);
      return;
    }
    const exists = jenisDokumens.some(d => d.nama_dokumen.toLowerCase() === newDokumenNama.trim().toLowerCase() || d.kode_dokumen.toLowerCase() === newDokumenKode.trim().toLowerCase());
    if (exists) {
      triggerToast("Jenis dokumen dengan nama atau kode tersebut sudah terdaftar.", true);
      return;
    }

    const newItem: JenisDokumenItem = {
      id: `DOC-${Date.now()}`,
      kode_dokumen: newDokumenKode.trim(),
      nama_dokumen: newDokumenNama.trim(),
      deskripsi: newDokumenDeskripsi.trim() || "-",
      required: newDokumenRequired,
      status: "Aktif"
    };

    const updated = [...jenisDokumens, newItem];
    onUpdateJenisDokumens?.(updated);
    onAddAudit?.("TAMBAH_JENIS_DOKUMEN", `Menambahkan Jenis Dokumen Persyaratan baru: ${newItem.nama_dokumen} (${newItem.kode_dokumen})`);

    setNewDokumenNama("");
    setNewDokumenKode("");
    setNewDokumenDeskripsi("");
    setNewDokumenRequired(true);
    triggerToast("Jenis Dokumen Persyaratan baru berhasil ditambahkan.");
  };

  const handleStartEditJenisDokumen = (item: JenisDokumenItem) => {
    setEditingDokumen(item);
    setEditDokumenNama(item.nama_dokumen);
    setEditDokumenKode(item.kode_dokumen);
    setEditDokumenDeskripsi(item.deskripsi || "");
    setEditDokumenRequired(item.required);
    setEditDokumenStatus(item.status);
  };

  const handleSaveEditJenisDokumen = () => {
    if (!editingDokumen) return;
    if (!editDokumenNama || !editDokumenKode) {
      triggerToast("Nama dokumen dan kode dokumen tidak boleh kosong.", true);
      return;
    }

    const oldName = editingDokumen.nama_dokumen;
    const newName = editDokumenNama.trim();

    const updated = jenisDokumens.map((d) => {
      if (d.id === editingDokumen.id) {
        return {
          ...d,
          nama_dokumen: newName,
          kode_dokumen: editDokumenKode.trim(),
          deskripsi: editDokumenDeskripsi.trim(),
          required: editDokumenRequired,
          status: editDokumenStatus
        };
      }
      return d;
    });

    onUpdateJenisDokumens?.(updated);

    // Cascade update to spms is_dokumen list nama_dokumen
    if (oldName !== newName && spms && onUpdateSpms) {
      const updatedSpms = spms.map(s => {
        if (s.dokumen) {
          const mappedDocs = s.dokumen.map(doc => {
            if (doc.nama_dokumen === oldName) {
              return { ...doc, nama_dokumen: newName };
            }
            return doc;
          });
          return { ...s, dokumen: mappedDocs };
        }
        return s;
      });
      onUpdateSpms(updatedSpms);
    }

    onAddAudit?.("EDIT_JENIS_DOKUMEN", `Mengubah Jenis Dokumen Persyaratan dari ${oldName} menjadi ${newName}`);
    setEditingDokumen(null);
    triggerToast("Data Jenis Dokumen Persyaratan berhasil diperbarui.");
  };

  const handlePrepareDeleteJenisDokumen = (id: string) => {
    setDeletingDokumenId(id);
    setConfirmDeleteDokumenText("");
  };

  const handleDeleteJenisDokumenCommit = () => {
    if (!deletingDokumenId) return;
    const target = jenisDokumens.find(d => d.id === deletingDokumenId);
    if (!target) return;

    const updated = jenisDokumens.filter((d) => d.id !== deletingDokumenId);
    onUpdateJenisDokumens?.(updated);

    onAddAudit?.("HAPUS_JENIS_DOKUMEN", `Menghapus Jenis Dokumen Persyaratan: ${target.nama_dokumen}`);
    setDeletingDokumenId(null);
    triggerToast("Jenis Dokumen Persyaratan berhasil dihapus.");
  };

  // Settings save
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedSettings: SystemSettings = {
      nama_aplikasi: sysAppName,
      tahun_anggaran: sysFiscalYear,
      pemerintah_daerah: sysPemda,
      logo_url: sysLogoUrl,
      maintenance_mode: sysMaint,
      login_layout: sysLoginLayout as any,
      login_effect: sysLoginEffect as any,
      login_animations_enabled: sysLoginAnim,
      login_background_url: sysLoginBg,
      theme_color_primary: sysThemePrimary,
      theme_color_secondary: sysThemeSecondary,
      theme_color_sidebar: sysThemeSidebar,
      theme_color_header: sysThemeHeader,
      theme_color_login_btn: sysThemeLoginBtn
    };

    onUpdateSettings(updatedSettings);
    triggerToast("Pengaturan Konfigurasi Sistem Berhasil Disimpan!");
  };

  // Filters & Pagination for SKPD
  const filteredSKPD = (skpds || []).filter(s => {
    const matchesSearch = s.nama_skpd.toLowerCase().includes(skpdSearch.toLowerCase()) || 
                          s.kode_skpd.toLowerCase().includes(skpdSearch.toLowerCase()) ||
                          s.alamat.toLowerCase().includes(skpdSearch.toLowerCase()) ||
                          s.pimpinan.toLowerCase().includes(skpdSearch.toLowerCase());
    
    if (skpdFilterStatus === "Semua") return matchesSearch;
    return matchesSearch && s.status === skpdFilterStatus;
  });

  const totalSkpdItems = filteredSKPD.length;
  const totalSkpdPages = Math.ceil(totalSkpdItems / 10) || 1;
  const currentSkpdPage = Math.min(skpdPage, totalSkpdPages);
  const startSkpdIdx = (currentSkpdPage - 1) * 10;
  const pagedSkpds = filteredSKPD.slice(startSkpdIdx, startSkpdIdx + 10);

  // Filters & Pagination for User Accounts
  const filteredUsers = (users || []).filter(u => {
    const skpdName = skpds.find(s => s.id === u.skpd_id)?.nama_skpd || "";
    const matchesSearch = u.nama_lengkap.toLowerCase().includes(userSearch.toLowerCase()) || 
                          u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
                          u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                          u.role_id.toLowerCase().includes(userSearch.toLowerCase()) ||
                          skpdName.toLowerCase().includes(userSearch.toLowerCase());
    
    const statusText = u.is_active ? "Aktif" : "Non-Aktif";
    if (userFilterStatus === "Semua") return matchesSearch;
    return matchesSearch && statusText === userFilterStatus;
  });

  const totalUserItems = filteredUsers.length;
  const totalUserPages = Math.ceil(totalUserItems / 10) || 1;
  const currentUserPage = Math.min(userPage, totalUserPages);
  const startUserIdx = (currentUserPage - 1) * 10;
  const pagedUsers = filteredUsers.slice(startUserIdx, startUserIdx + 10);

  // Filters & Pagination for Pejabat Otoritas
  const filteredPejabats = (pejabats || []).filter(p => {
    const skpdName = skpds.find(s => s.id === p.skpd_id)?.nama_skpd || "";
    const matchesSearch = p.nama.toLowerCase().includes(pejabatSearch.toLowerCase()) || 
                          p.nip.toLowerCase().includes(pejabatSearch.toLowerCase()) ||
                          p.jabatan.toLowerCase().includes(pejabatSearch.toLowerCase()) ||
                          skpdName.toLowerCase().includes(pejabatSearch.toLowerCase());
    
    const statusText = p.is_aktif ? "Aktif" : "Non-Aktif";
    if (pejabatFilterStatus === "Semua") return matchesSearch;
    return matchesSearch && statusText === pejabatFilterStatus;
  });

  const totalPejabatItems = filteredPejabats.length;
  const totalPejabatPages = Math.ceil(totalPejabatItems / 10) || 1;
  const currentPejabatPage = Math.min(pejabatPage, totalPejabatPages);
  const startPejabatIdx = (currentPejabatPage - 1) * 10;
  const pagedPejabats = filteredPejabats.slice(startPejabatIdx, startPejabatIdx + 10);

  // Filters & Pagination for Bank Pencairan
  const filteredBanks = (bankPencairans || []).filter(b => {
    const matchesSearch = b.nama_bank.toLowerCase().includes(bankSearch.toLowerCase()) || 
                          b.kode_bank.toLowerCase().includes(bankSearch.toLowerCase()) ||
                          (b.keterangan && b.keterangan.toLowerCase().includes(bankSearch.toLowerCase())) ||
                          (b.jenis_bank && b.jenis_bank.toLowerCase().includes(bankSearch.toLowerCase()));
    
    if (bankFilterStatus === "Semua") return matchesSearch;
    return matchesSearch && b.status === bankFilterStatus;
  });

  const totalBankItems = filteredBanks.length;
  const totalBankPages = Math.ceil(totalBankItems / 10) || 1;
  const currentBankPage = Math.min(bankPage, totalBankPages);
  const startBankIdx = (currentBankPage - 1) * 10;
  const pagedBanks = filteredBanks.slice(startBankIdx, startBankIdx + 10);

  // Filters & Pagination for Kategori SPM
  const filteredKategori = (kategoriSpms || []).filter(k => {
    const matchesSearch = k.nama_kategori.toLowerCase().includes(kategoriSearch.toLowerCase()) || 
                          k.kode_kategori.toLowerCase().includes(kategoriSearch.toLowerCase()) ||
                          (k.deskripsi && k.deskripsi.toLowerCase().includes(kategoriSearch.toLowerCase()));
    
    if (kategoriFilterStatus === "Semua") return matchesSearch;
    return matchesSearch && k.status === kategoriFilterStatus;
  });

  const totalKategoriItems = filteredKategori.length;
  const totalKategoriPages = Math.ceil(totalKategoriItems / 10) || 1;
  const currentKategoriPage = Math.min(kategoriPage, totalKategoriPages);
  const startKategoriIdx = (currentKategoriPage - 1) * 10;
  const pagedKategori = filteredKategori.slice(startKategoriIdx, startKategoriIdx + 10);

  // Filters & Pagination for Sumber Pembiayaan
  const filteredSumber = (sumberDanas || []).filter(s => {
    const matchesSearch = s.nama_sumber.toLowerCase().includes(sumberSearch.toLowerCase()) || 
                          s.kode_sumber.toLowerCase().includes(sumberSearch.toLowerCase()) ||
                          (s.deskripsi && s.deskripsi.toLowerCase().includes(sumberSearch.toLowerCase()));
    
    if (sumberFilterStatus === "Semua") return matchesSearch;
    return matchesSearch && s.status === sumberFilterStatus;
  });

  const totalSumberItems = filteredSumber.length;
  const totalSumberPages = Math.ceil(totalSumberItems / 10) || 1;
  const currentSumberPage = Math.min(sumberPage, totalSumberPages);
  const startSumberIdx = (currentSumberPage - 1) * 10;
  const pagedSumber = filteredSumber.slice(startSumberIdx, startSumberIdx + 10);

  // Filters & Pagination for Jenis Dokumen
  const filteredDokumen = (jenisDokumens || []).filter(d => {
    const matchesSearch = d.nama_dokumen.toLowerCase().includes(dokumenSearch.toLowerCase()) || 
                          d.kode_dokumen.toLowerCase().includes(dokumenSearch.toLowerCase()) ||
                          (d.deskripsi && d.deskripsi.toLowerCase().includes(dokumenSearch.toLowerCase()));
    
    if (dokumenFilterStatus === "Semua") return matchesSearch;
    return matchesSearch && d.status === dokumenFilterStatus;
  });

  const totalDokumenItems = filteredDokumen.length;
  const totalDokumenPages = Math.ceil(totalDokumenItems / 10) || 1;
  const currentDokumenPage = Math.min(dokumenPage, totalDokumenPages);
  const startDokumenIdx = (currentDokumenPage - 1) * 10;
  const pagedDokumen = filteredDokumen.slice(startDokumenIdx, startDokumenIdx + 10);

  return (
    <div id="master-data-container" className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">Kelola Master Data & Konfigurasi Sistem</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Hanya diakses Administrator. Mengubah pemetaan SKPD instansi, wewenang akun pengguna, pejabat penandatangan, serta setelan platform.
        </p>
      </div>

      {successText && (
        <div id="toast-success" className="p-4 bg-emerald-50 text-emerald-700 text-xs font-semibold border-l-4 border-emerald-500 rounded animate-fade-in flex items-center gap-2">
          <ShieldCheck className="h-4 w-4" />
          <span>{successText}</span>
        </div>
      )}

      {errorText && (
        <div id="toast-error" className="p-4 bg-red-50 text-red-700 text-xs font-semibold border-l-4 border-red-500 rounded">
          ⚠️ {errorText}
        </div>
      )}

      {/* Grid Layout: Left Tabs Sidebar, Right Content panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* SIDEBAR TABS */}
        <div className="space-y-2">
          <button
            id="tab-skpd"
            onClick={() => setActiveTab("skpd")}
            className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "skpd"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white dark:bg-slate-900  text-slate-700 dark:text-slate-200  border-slate-200 dark:border-slate-800  hover:bg-slate-50 dark:hover:bg-slate-800 "
            }`}
          >
            <Landmark className="h-4 w-4" />
            <span>Instansi SKPD ({skpds.length})</span>
          </button>

          <button
            id="tab-users"
            onClick={() => setActiveTab("users")}
            className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "users"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white dark:bg-slate-900  text-slate-700 dark:text-slate-200  border-slate-200 dark:border-slate-800  hover:bg-slate-50 dark:hover:bg-slate-800 "
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Akun Pengguna ({users.length})</span>
          </button>

          <button
            id="tab-pejabat"
            onClick={() => setActiveTab("pejabat")}
            className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "pejabat"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white dark:bg-slate-900  text-slate-700 dark:text-slate-200  border-slate-200 dark:border-slate-800  hover:bg-slate-50 dark:hover:bg-slate-800 "
            }`}
          >
            <ClipboardSignature className="h-4 w-4" />
            <span>Pejabat Otoritas ({pejabats.length})</span>
          </button>

          <button
            id="tab-kategori"
            onClick={() => setActiveTab("kategori")}
            className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "kategori"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white dark:bg-slate-900  text-slate-700 dark:text-slate-200  border-slate-200 dark:border-slate-800  hover:bg-slate-50 dark:hover:bg-slate-800 "
            }`}
          >
            <Tag className="h-4 w-4" />
            <span>Kategori SPM ({kategoriSpms.length})</span>
          </button>

          <button
            id="tab-sumber-dana"
            onClick={() => setActiveTab("sumber_dana")}
            className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "sumber_dana"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white dark:bg-slate-900  text-slate-700 dark:text-slate-200  border-slate-200 dark:border-slate-800  hover:bg-slate-50 dark:hover:bg-slate-800 "
            }`}
          >
            <Coins className="h-4 w-4" />
            <span>Sumber Pembiayaan ({sumberDanas.length})</span>
          </button>

          <button
            id="tab-jenis-dokumen"
            onClick={() => setActiveTab("jenis_dokumen")}
            className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "jenis_dokumen"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white dark:bg-slate-900  text-slate-700 dark:text-slate-200  border-slate-200 dark:border-slate-800  hover:bg-slate-50 dark:hover:bg-slate-800 "
            }`}
          >
            <FileStack className="h-4 w-4" />
            <span>Dokumen Persyaratan ({jenisDokumens.length})</span>
          </button>

          <button
            id="tab-bank"
            onClick={() => setActiveTab("bank")}
            className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "bank"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white dark:bg-slate-900  text-slate-700 dark:text-slate-200  border-slate-200 dark:border-slate-800  hover:bg-slate-50 dark:hover:bg-slate-800 "
            }`}
          >
            <Landmark className="h-4 w-4" />
            <span>Bank Pencairan ({bankPencairans.length})</span>
          </button>

          <button
            id="tab-settings"
            onClick={() => setActiveTab("settings")}
            className={`w-full text-left p-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              activeTab === "settings"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-white dark:bg-slate-900  text-slate-700 dark:text-slate-200  border-slate-200 dark:border-slate-800  hover:bg-slate-50 dark:hover:bg-slate-800  animate-pulse-subtle"
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>Pengaturan Sistem</span>
          </button>
        </div>

        {/* RIGHT PANEL CONTENT */}
        <div className="md:col-span-3 space-y-6">
                 {/* TAB 1: SKPD */}
          {activeTab === "skpd" && (
            <div id="skpd-management-view" className="space-y-6 animate-fade-in">
              {/* Creator Form */}
              <form onSubmit={handleCreateSKPD} className="bg-white dark:bg-slate-900  p-5 rounded-xl border border-slate-200 dark:border-slate-800  shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100  flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  <span>Daftarkan Satuan Kerja Perangkat Daerah (SKPD) Baru</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                  <div>
                    <label className="block text-slate-650  mb-1 font-semibold">Nama SKPD</label>
                    <input
                      id="new-skpd-nama"
                      type="text"
                      placeholder="mis: Dinas Ketahanan Pangan"
                      value={newSkpdNama}
                      onChange={(e) => setNewSkpdNama(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">Kode SKPD Pemda</label>
                    <input
                      id="new-skpd-kode"
                      type="text"
                      placeholder="mis: 1.05.0.00.0.00.01.0000"
                      value={newSkpdKode}
                      onChange={(e) => setNewSkpdKode(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">Nama Kepala SKPD (Pimpinan)</label>
                    <input
                      id="new-skpd-pimpinan"
                      type="text"
                      placeholder="mis: Dr. Robert Sulaeman, M.Si"
                      value={newSkpdPimpinan}
                      onChange={(e) => setNewSkpdPimpinan(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">Email Instansi</label>
                    <input
                      id="new-skpd-email"
                      type="email"
                      placeholder="mis: ketahananpangan@pemda.go.id"
                      value={newSkpdEmail}
                      onChange={(e) => setNewSkpdEmail(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    id="btn-save-skpd"
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:shadow cursor-pointer flex items-center gap-1.5 transition hover:shadow-md"
                  >
                    <Save className="h-4 w-4" />
                    <span>Daftarkan SKPD</span>
                  </button>
                </div>
              </form>

              {/* Table List card */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs space-y-4 animate-fade-in">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/75 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="text-left font-sans">
                    <span className="font-bold text-slate-800 dark:text-slate-100 text-xs block">Daftar Instansi Terdaftar ({filteredSKPD.length})</span>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Kelola data dinas serta pimpinan pengambil otoritas yang berhak menandatangani dokumen kas daerah.</span>
                  </div>
                  
                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                    <input
                      type="text"
                      placeholder="Cari SKPD..."
                      value={skpdSearch}
                      onChange={(e) => { setSkpdSearch(e.target.value); setSkpdPage(1); }}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 min-w-[180px]"
                    />
                    <select
                      value={skpdFilterStatus}
                      onChange={(e) => { setSkpdFilterStatus(e.target.value as any); setSkpdPage(1); }}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Non-Aktif">Non-Aktif</option>
                    </select>
                  </div>
                </div>

                {/* Bulk Actions overlay */}
                {selectedSkpdIds.length > 0 && (
                  <div className="mx-4 p-3 bg-emerald-50/60 border border-emerald-250 rounded-lg flex justify-between items-center animate-fade-in text-xs font-sans">
                    <div className="font-semibold text-emerald-800">
                      Terpilih: <span className="font-bold">{selectedSkpdIds.length}</span> Instansi SKPD
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const bulkItems = skpds.filter(s => selectedSkpdIds.includes(s.id));
                          setPreviewBulkSkpds(bulkItems);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Pratinjau Massal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const ids = [...selectedSkpdIds];
                          handlePrepareDeleteSKPD(ids);
                        }}
                        className="bg-rose-600  text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus Massal (Sinkron)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedSkpdIds([])}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 dark:text-slate-200 font-bold text-[10px] px-2 py-1 rounded transition cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[650px] border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-550 font-bold border-b border-slate-100 select-none">
                        <th className="p-3 w-10 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedSkpdIds.length === filteredSKPD.length) {
                                setSelectedSkpdIds([]);
                              } else {
                                setSelectedSkpdIds(filteredSKPD.map((s) => s.id));
                              }
                            }}
                            className="text-slate-400 hover:text-slate-650 cursor-pointer inline-flex items-center"
                          >
                            {selectedSkpdIds.length === filteredSKPD.length && filteredSKPD.length > 0 ? (
                              <CheckSquare className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </th>
                        <th className="p-3 text-left font-semibold">Kode &amp; Nama SKPD</th>
                        <th className="p-3 text-left font-semibold">Kepala Dinas / PA</th>
                        <th className="p-3 text-left font-semibold">Email Kontak</th>
                        <th className="p-3 w-24 text-center font-semibold">Status</th>
                        <th className="p-3 w-36 text-center font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100  text-slate-700 dark:text-slate-200  font-sans">
                      {pagedSkpds.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-slate-400 text-xs font-semibold  border-none">
                            Ada 0 SKPD terdaftar yang cocok dengan pencarian Anda.
                          </td>
                        </tr>
                      ) : (
                        pagedSkpds.map((s) => {
                          const isChecked = selectedSkpdIds.includes(s.id);
                          return (
                            <tr key={s.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50  transition-colors ${isChecked ? "bg-emerald-50/10 " : ""}`}>
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isChecked) {
                                      setSelectedSkpdIds((prev) => prev.filter((id) => id !== s.id));
                                    } else {
                                      setSelectedSkpdIds((prev) => [...prev, s.id]);
                                    }
                                  }}
                                  className="text-slate-400 hover:text-slate-650 cursor-pointer inline-flex items-center"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                                  ) : (
                                    <Square className="h-4 w-4" />
                                  )}
                                </button>
                              </td>
                              <td className="p-3 text-left">
                                <span className="font-semibold text-slate-800 dark:text-slate-100  block text-xs">{s.nama_skpd}</span>
                                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Kode: {s.kode_skpd}</span>
                              </td>
                              <td className="p-3 text-slate-705  font-medium text-left">
                                {s.pimpinan}
                              </td>
                              <td className="p-3 text-slate-500 dark:text-slate-400  font-mono text-left">
                                {s.email}
                              </td>
                              <td className="p-3 text-center">
                                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                  s.status === "Aktif"
                                    ? "bg-emerald-55 border border-emerald-250 text-emerald-700"
                                    : "bg-slate-100 dark:bg-slate-800/80  border border-slate-200 dark:border-slate-800  text-slate-550"
                                }`}>
                                  {s.status}
                                </span>
                              </td>
                              <td className="p-3 text-center pr-4">
                                <div className="flex justify-center items-center gap-1.5 font-sans">
                                  {/* Preview Row */}
                                  <button
                                    type="button"
                                    onClick={() => setPreviewSkpd(s)}
                                    className="p-1 px-1.5 bg-slate-100 dark:bg-slate-800/80  text-slate-605  hover:bg-slate-200  rounded transition cursor-pointer"
                                    title="Pratinjau Detail Instansi"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>

                                  {/* Edit Row */}
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditSKPD(s)}
                                    className="p-1 px-1.5 bg-blue-50  hover:bg-blue-105  text-blue-600  rounded transition cursor-pointer"
                                    title="Edit Atribut SKPD"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>

                                  {/* Individual Delete Button */}
                                  <button
                                    type="button"
                                    onClick={() => handlePrepareDeleteSKPD([s.id])}
                                    className="p-1 px-1.5 bg-rose-50  text-rose-600  rounded"
                                    title="Hapus Satuan Kerja"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalSkpdItems > 0 && (
                  <div className="p-4 border-t border-slate-150  flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300 ">
                    <div>
                      Menampilkan <span className="font-extrabold text-slate-805 ">{startSkpdIdx + 1}–{Math.min(startSkpdIdx + 10, totalSkpdItems)}</span> dari <span className="font-extrabold text-slate-850 ">{totalSkpdItems}</span> data
                    </div>
                    <div className="flex items-center gap-1 select-none font-sans">
                      <button
                        type="button"
                        disabled={currentSkpdPage === 1}
                        onClick={() => setSkpdPage(1)}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        First
                      </button>
                      <button
                        type="button"
                        disabled={currentSkpdPage === 1}
                        onClick={() => setSkpdPage(prev => Math.max(1, prev - 1))}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        Previous
                      </button>
                      <span className="px-3 text-slate-500 dark:text-slate-400  font-semibold text-[11px]">
                        Halaman <span className="text-slate-805 ">{currentSkpdPage}</span> dari <span className="text-slate-805 ">{totalSkpdPages}</span>
                      </span>
                      <button
                        type="button"
                        disabled={currentSkpdPage === totalSkpdPages}
                        onClick={() => setSkpdPage(prev => Math.min(totalSkpdPages, prev + 1))}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        Next
                      </button>
                      <button
                        type="button"
                        disabled={currentSkpdPage === totalSkpdPages}
                        onClick={() => setSkpdPage(totalSkpdPages)}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        Last
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
                  {/* TAB 2: USERS */}
          {activeTab === "users" && (
            <div id="users-management-view" className="space-y-6 animate-fade-in">
              {/* Creator Form */}
              <form onSubmit={handleCreateUser} className="bg-white dark:bg-slate-900  p-5 rounded-xl border border-slate-200 dark:border-slate-800  shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100  flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  <span>Daftarkan Akun Aparatur Otoritas e-SPM Baru</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-sans">
                  <div>
                    <label className="block text-slate-650  mb-1 font-semibold">Username Unik</label>
                    <input
                      id="new-user-username"
                      type="text"
                      placeholder="mis: bendahara_baru"
                      value={newUsrName}
                      onChange={(e) => setNewUsrName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">Nama Lengkap &amp; NIP</label>
                    <input
                      id="new-user-fullname"
                      type="text"
                      placeholder="mis: Dr. Sulastri, M.Si"
                      value={newUsrFullName}
                      onChange={(e) => setNewUsrFullName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">Email Kantor</label>
                    <input
                      id="new-user-email"
                      type="email"
                      placeholder="mis: sulastri@pemda.go.id"
                      value={newUsrEmail}
                      onChange={(e) => setNewUsrEmail(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">Otoritas Peran (Role)</label>
                    <select
                      id="new-user-role-select"
                      value={newUsrRole}
                      onChange={(e) => setNewUsrRole(e.target.value as UserRole)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold"
                    >
                      <option value={UserRole.BENDAHARA}>BENDAHARA (Bendahara Pengeluaran)</option>
                      <option value={UserRole.PPK}>PPK SKPD (Dokumen Verifikator)</option>
                      <option value={UserRole.BUD}>BUD BPKAD (Bendahara Umum Daerah)</option>
                      <option value={UserRole.ADMIN}>ADMIN (Sistem Administrator)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">Instansi SKPD Terkait</label>
                    <select
                      id="new-user-skpd-select"
                      value={newUsrSkpdId}
                      onChange={(e) => setNewUsrSkpdId(e.target.value)}
                      disabled={newUsrRole === UserRole.ADMIN}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-100 dark:bg-slate-800/80  font-medium text-xs"
                    >
                      {skpds.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nama_skpd}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    id="btn-save-user"
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:shadow cursor-pointer flex items-center gap-1.5 transition hover:shadow-md"
                  >
                    <Save className="h-4 w-4" />
                    <span>Daftarkan Akun</span>
                  </button>
                </div>
              </form>

              {/* Table List card */}
              <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  overflow-hidden shadow-xs space-y-4 animate-fade-in">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/75  border-b border-slate-200 dark:border-slate-800  flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="text-left font-sans">
                    <span className="font-bold text-slate-800 dark:text-slate-100  text-xs block">Daftar Aparatur Keuangan Berwenang ({filteredUsers.length})</span>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Kelola otentikasi akun, kewenangan peran (role), dan penugasan SKPD instansi.</span>
                  </div>

                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                    <input
                      type="text"
                      placeholder="Cari akun..."
                      value={userSearch}
                      onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100  focus:outline-none focus:ring-1 focus:ring-emerald-500 min-w-[180px]"
                    />
                    <select
                      value={userFilterStatus}
                      onChange={(e) => { setUserFilterStatus(e.target.value as any); setUserPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Non-Aktif">Non-Aktif</option>
                    </select>
                  </div>
                </div>

                {/* Bulk Actions overlay */}
                {selectedUserIds.length > 0 && (
                  <div className="mx-4 p-3 bg-emerald-50/60  border border-emerald-250  rounded-lg flex justify-between items-center animate-fade-in text-xs font-sans">
                    <div className="font-semibold text-emerald-800 ">
                      Terpilih: <span className="font-bold">{selectedUserIds.length}</span> Akun Pengguna
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const bulkItems = users.filter(u => selectedUserIds.includes(u.id));
                          setPreviewBulkUsers(bulkItems);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Pratinjau Massal</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkToggleUsersStatus}
                        className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Balik Status (Aktif/Non)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkDeleteUsers}
                        className="bg-rose-600  text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus Massal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedUserIds([])}
                        className="bg-slate-200  hover:bg-slate-300  text-slate-700 dark:text-slate-200 font-bold text-[10px] px-2 py-1 rounded transition"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[700px] border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50  text-slate-550  font-bold border-b border-slate-100  select-none">
                        <th className="p-3 w-10 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedUserIds.length === filteredUsers.length) {
                                setSelectedUserIds([]);
                              } else {
                                setSelectedUserIds(filteredUsers.map(u => u.id));
                              }
                            }}
                            className="text-slate-400 hover:text-slate-650 cursor-pointer inline-flex items-center"
                          >
                            {selectedUserIds.length === filteredUsers.length && filteredUsers.length > 0 ? (
                              <CheckSquare className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </th>
                        <th className="p-3 font-semibold text-left">Nama Lengkap &amp; Akun</th>
                        <th className="p-3 font-semibold text-left">Kontak Email</th>
                        <th className="p-3 font-semibold text-left">Wewenang Role</th>
                        <th className="p-3 font-semibold text-left">SKPD Penugasan</th>
                        <th className="p-3 w-24 text-center font-semibold">Status</th>
                        <th className="p-3 w-36 text-center font-semibold">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100  text-slate-700 dark:text-slate-200  font-sans">
                      {pagedUsers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-12 text-center text-slate-400 text-xs font-semibold  border-none">
                            Ada 0 akun pengguna terdaftar yang cocok dengan pencarian Anda.
                          </td>
                        </tr>
                      ) : (
                        pagedUsers.map((u) => {
                          const isChecked = selectedUserIds.includes(u.id);
                          const userSKPD = skpds.find((s) => s.id === u.skpd_id);
                          
                          let roleBadge = "bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200  ";
                          if (u.role_id === UserRole.ADMIN) roleBadge = "bg-red-50 text-red-700 border border-red-200   ";
                          if (u.role_id === UserRole.BUD) roleBadge = "bg-purple-50 text-purple-700 border border-purple-200   ";
                          if (u.role_id === UserRole.PPK) roleBadge = "bg-amber-50 text-amber-700 border border-amber-200   ";
                          if (u.role_id === UserRole.BENDAHARA) roleBadge = "bg-blue-50 text-blue-700 border border-blue-200   ";

                          return (
                            <tr key={u.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50  transition-colors ${isChecked ? "bg-emerald-50/10 " : ""}`}>
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isChecked) {
                                      setSelectedUserIds(prev => prev.filter((id) => id !== u.id));
                                    } else {
                                      setSelectedUserIds(prev => [...prev, u.id]);
                                    }
                                  }}
                                  className="text-slate-400 hover:text-slate-650 cursor-pointer inline-flex items-center"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                                  ) : (
                                    <Square className="h-4 w-4" />
                                  )}
                                </button>
                              </td>
                              <td className="p-3 text-left">
                                <span className="font-semibold text-slate-850  block text-xs">{u.nama_lengkap}</span>
                                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Username: @{u.username}</span>
                              </td>
                              <td className="p-3 text-slate-550  font-mono text-left">
                                {u.email}
                              </td>
                              <td className="p-3 text-left">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${roleBadge}`}>
                                  {u.role_id}
                                </span>
                              </td>
                              <td className="p-3 text-slate-550  font-medium text-left">
                                {u.role_id === UserRole.ADMIN ? "Akses Universal" : userSKPD?.nama_skpd || "Sistem"}
                              </td>
                              <td className="p-3 text-center">
                                <span
                                  className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    u.is_active
                                      ? "bg-emerald-55 border border-emerald-250 text-emerald-700"
                                      : "bg-rose-55 border border-rose-250 text-rose-700"
                                  }`}
                                >
                                  {u.is_active ? "Aktif" : "Nonaktif"}
                                </span>
                              </td>
                              <td className="p-3 text-center pr-4">
                                <div className="flex justify-center items-center gap-1.5 font-sans">
                                  {/* Preview Account */}
                                  <button
                                    type="button"
                                    onClick={() => setPreviewUser(u)}
                                    className="p-1 px-1.5 bg-slate-100 dark:bg-slate-800/80  hover:bg-slate-200  text-slate-605  rounded transition cursor-pointer"
                                    title="Pratinjau Profil User"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>

                                  {/* Edit Account */}
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditUser(u)}
                                    className="p-1 px-1.5 bg-blue-50  hover:bg-blue-105  text-blue-600  rounded transition cursor-pointer"
                                    title="Edit Profil User"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>

                                  {/* Delete Account */}
                                  <button
                                    type="button"
                                    onClick={() => handlePrepareDeleteUser(u.id)}
                                    className="p-1 px-1.5 bg-rose-50    text-rose-600  rounded transition cursor-pointer"
                                    title="Hapus Akun Pengguna"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalUserItems > 0 && (
                  <div className="p-4 border-t border-slate-150  flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300 ">
                    <div>
                      Menampilkan <span className="font-extrabold text-slate-805 ">{startUserIdx + 1}–{Math.min(startUserIdx + 10, totalUserItems)}</span> dari <span className="font-extrabold text-slate-850 ">{totalUserItems}</span> data
                    </div>
                    <div className="flex items-center gap-1 select-none font-sans">
                      <button
                        type="button"
                        disabled={currentUserPage === 1}
                        onClick={() => setUserPage(1)}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        First
                      </button>
                      <button
                        type="button"
                        disabled={currentUserPage === 1}
                        onClick={() => setUserPage(prev => Math.max(1, prev - 1))}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        Previous
                      </button>
                      <span className="px-3 text-slate-500 dark:text-slate-400  font-semibold text-[11px]">
                        Halaman <span className="text-slate-805 ">{currentUserPage}</span> dari <span className="text-slate-805 ">{totalUserPages}</span>
                      </span>
                      <button
                        type="button"
                        disabled={currentUserPage === totalUserPages}
                        onClick={() => setUserPage(prev => Math.min(totalUserPages, prev + 1))}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        Next
                      </button>
                      <button
                        type="button"
                        disabled={currentUserPage === totalUserPages}
                        onClick={() => setUserPage(totalUserPages)}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        Last
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
                {/* TAB 3: AUTHORITY OFFICIALS */}
          {activeTab === "pejabat" && (
            <div id="pejabat-management-view" className="space-y-6 animate-fade-in">
              {/* Creator Form */}
              <form onSubmit={handleCreatePejabat} className="bg-white dark:bg-slate-900  p-5 rounded-xl border border-slate-200 dark:border-slate-800  shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-805  flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  <span>Daftarkan Pejabat Otoritas / Kuasa PA Penandatangan Baru</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                  <div>
                    <label className="block text-slate-650  mb-1 font-semibold">Nama Pejabat (lengkap titel)</label>
                    <input
                      id="new-pej-name"
                      type="text"
                      placeholder="mis: H. Sunarmin, S.H., M.M."
                      value={newPejNama}
                      onChange={(e) => setNewPejNama(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">NIP Pejabat Sipil (PNS)</label>
                    <input
                      id="new-pej-nip"
                      type="text"
                      placeholder="mis: 197410051996031004"
                      value={newPejNip}
                      onChange={(e) => setNewPejNip(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">Jabatan Administratif</label>
                    <input
                      id="new-pej-jabatan"
                      type="text"
                      placeholder="mis: Pengguna Anggaran (PA) Dinas Pendidikan"
                      value={newPejJabatan}
                      onChange={(e) => setNewPejJabatan(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-semibold">Penugasan SKPD</label>
                    <select
                      id="new-pej-skpd-select"
                      value={newPejSkpdId}
                      onChange={(e) => setNewPejSkpdId(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-805  focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-semibold"
                    >
                      {skpds.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nama_skpd}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    id="btn-save-pejabat"
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:shadow cursor-pointer flex items-center gap-1.5 transition hover:shadow-md"
                  >
                    <Save className="h-4 w-4" />
                    <span>Daftarkan Pejabat</span>
                  </button>
                </div>
              </form>

              {/* Table List card */}
              <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  overflow-hidden shadow-xs space-y-4 animate-fade-in">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/75  border-b border-slate-200 dark:border-slate-800  flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="text-left font-sans">
                    <span className="font-bold text-slate-800 dark:text-slate-100  text-xs block">Daftar Pengguna / Penandatangan Berwenang ({filteredPejabats.length})</span>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Kelola identitas pejabat berwenang tanda tangan dokumen kas daerah &amp; pengesahan.</span>
                  </div>

                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                    <input
                      type="text"
                      placeholder="Cari pejabat..."
                      value={pejabatSearch}
                      onChange={(e) => { setPejabatSearch(e.target.value); setPejabatPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100  focus:outline-none focus:ring-1 focus:ring-emerald-500 min-w-[180px]"
                    />
                    <select
                      value={pejabatFilterStatus}
                      onChange={(e) => { setPejabatFilterStatus(e.target.value as any); setPejabatPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200  focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Non-Aktif">Non-Aktif</option>
                    </select>
                  </div>
                </div>

                {/* Bulk Actions overlay */}
                {selectedPejabatIds.length > 0 && (
                  <div className="mx-4 p-3 bg-emerald-50/60  border border-emerald-250  rounded-lg flex justify-between items-center animate-fade-in text-xs font-sans">
                    <div className="font-semibold text-emerald-800 ">
                      Terpilih: <span className="font-bold">{selectedPejabatIds.length}</span> Pejabat Kuasa
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const bulkItems = pejabats.filter(p => selectedPejabatIds.includes(p.id));
                          setPreviewBulkPejabats(bulkItems);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Pratinjau Massal</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkTogglePejabatsStatus}
                        className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Balik Status (Aktif/Non)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkDeletePejabats}
                        className="bg-rose-600  text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus Massal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPejabatIds([])}
                        className="bg-slate-200  hover:bg-slate-300  text-slate-700 dark:text-slate-200 font-bold text-[10px] px-2 py-1 rounded transition"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[650px] border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50  text-slate-550  font-bold border-b border-slate-100  select-none">
                        <th className="p-3 w-10 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedPejabatIds.length === filteredPejabats.length) {
                                setSelectedPejabatIds([]);
                              } else {
                                setSelectedPejabatIds(filteredPejabats.map(p => p.id));
                              }
                            }}
                            className="text-slate-400 hover:text-slate-655 cursor-pointer inline-flex items-center"
                          >
                            {selectedPejabatIds.length === filteredPejabats.length && filteredPejabats.length > 0 ? (
                              <CheckSquare className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </th>
                        <th className="p-3 font-semibold text-left">Nama Pejabat &amp; NIP</th>
                        <th className="p-3 font-semibold text-left">Urusan Jabatan Otoritas</th>
                        <th className="p-3 font-semibold text-left">SKPD Penugasan</th>
                        <th className="p-3 w-24 text-center font-semibold">Status</th>
                        <th className="p-3 w-36 text-center font-semibold">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100  text-slate-700 dark:text-slate-200  font-sans">
                      {pagedPejabats.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-slate-400 text-xs font-semibold  border-none">
                            Ada 0 pejabat penandatangan berwenang yang cocok dengan pencarian Anda.
                          </td>
                        </tr>
                      ) : (
                        pagedPejabats.map((p) => {
                          const isChecked = selectedPejabatIds.includes(p.id);
                          const pejabatSKPD = skpds.find((s) => s.id === p.skpd_id);
                          return (
                            <tr key={p.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50  transition-colors ${isChecked ? "bg-emerald-50/10 " : ""}`}>
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isChecked) {
                                      setSelectedPejabatIds(prev => prev.filter((id) => id !== p.id));
                                    } else {
                                      setSelectedPejabatIds(prev => [...prev, p.id]);
                                    }
                                  }}
                                  className="text-slate-400 hover:text-slate-655 cursor-pointer inline-flex items-center"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                                  ) : (
                                    <Square className="h-4 w-4" />
                                  )}
                                </button>
                              </td>
                              <td className="p-3 text-left">
                                <span className="font-semibold text-slate-850  block text-xs">{p.nama}</span>
                                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block font-medium">NIP: {p.nip}</span>
                              </td>
                              <td className="p-3 text-slate-705  font-medium text-left">
                                {p.jabatan}
                              </td>
                              <td className="p-3 text-slate-500 dark:text-slate-400  text-left">
                                {pejabatSKPD?.nama_skpd || "Universal / Setda"}
                              </td>
                              <td className="p-3 text-center">
                                <span
                                  className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    p.is_aktif
                                      ? "bg-emerald-50 border border-emerald-250 text-emerald-700"
                                      : "bg-slate-100 dark:bg-slate-800/80 border border-slate-205 text-slate-550"
                                  }`}
                                >
                                  {p.is_aktif ? "Aktif" : "Nonaktif"}
                                </span>
                              </td>
                              <td className="p-3 text-center pr-4">
                                <div className="flex justify-center items-center gap-1.5 font-sans">
                                  {/* Preview Official */}
                                  <button
                                    type="button"
                                    onClick={() => setPreviewPejabat(p)}
                                    className="p-1 px-1.5 bg-slate-100 dark:bg-slate-800/80  hover:bg-slate-205  text-slate-605  rounded transition cursor-pointer"
                                    title="Pratinjau Pejabat"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>

                                  {/* Edit Official */}
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditPejabat(p)}
                                    className="p-1 px-1.5 bg-blue-50  hover:bg-blue-105  text-blue-600  rounded transition cursor-pointer"
                                    title="Edit Atribut Pejabat"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>

                                  {/* Delete Official */}
                                  <button
                                    type="button"
                                    onClick={() => handlePrepareDeletePejabat(p.id)}
                                    className="p-1 px-1.5 bg-rose-50    text-rose-650  rounded transition cursor-pointer"
                                    title="Hapus Pejabat"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPejabatItems > 0 && (
                  <div className="p-4 border-t border-slate-150  flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-slate-600 dark:text-slate-300  font-sans">
                    <div>
                      Menampilkan <span className="font-extrabold text-slate-805 ">{startPejabatIdx + 1}–{Math.min(startPejabatIdx + 10, totalPejabatItems)}</span> dari <span className="font-extrabold text-slate-850 ">{totalPejabatItems}</span> data
                    </div>
                    <div className="flex items-center gap-1 select-none">
                      <button
                        type="button"
                        disabled={currentPejabatPage === 1}
                        onClick={() => setPejabatPage(1)}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        First
                      </button>
                      <button
                        type="button"
                        disabled={currentPejabatPage === 1}
                        onClick={() => setPejabatPage(prev => Math.max(1, prev - 1))}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        Previous
                      </button>
                      <span className="px-3 text-slate-500 dark:text-slate-400  font-semibold text-[11px]">
                        Halaman <span className="text-slate-850 ">{currentPejabatPage}</span> dari <span className="text-slate-850 ">{totalPejabatPages}</span>
                      </span>
                      <button
                        type="button"
                        disabled={currentPejabatPage === totalPejabatPages}
                        onClick={() => setPejabatPage(prev => Math.min(totalPejabatPages, prev + 1))}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        Next
                      </button>
                      <button
                        type="button"
                        disabled={currentPejabatPage === totalPejabatPages}
                        onClick={() => setPejabatPage(totalPejabatPages)}
                        className="px-2.5 py-1.5 border border-slate-250  bg-white dark:bg-slate-900  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  text-slate-750  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none font-bold text-[10px]"
                      >
                        Last
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: KATEGORI SPM MANAGEMENT */}
          {activeTab === "kategori" && (
            <div id="kategori-management-view" className="space-y-6 animate-fade-in">
              {/* Creator Form */}
              <form onSubmit={handleCreateKategori} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  <span>Tambah Kategori Surat Perintah Membayar (SPM) Baru</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Kode Kategori*</label>
                    <input
                      id="new-kategori-kode"
                      type="text"
                      placeholder="mis: LS-BJ, UP, GU"
                      value={newKategoriKode}
                      onChange={(e) => setNewKategoriKode(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Nama Kategori SPM*</label>
                    <input
                      id="new-kategori-nama"
                      type="text"
                      placeholder="mis: LS Barang dan Jasa"
                      value={newKategoriNama}
                      onChange={(e) => setNewKategoriNama(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Keterangan / Deskripsi</label>
                    <input
                      id="new-kategori-deskripsi"
                      type="text"
                      placeholder="mis: Pengadaan langsung barang/jasa ketiga"
                      value={newKategoriDeskripsi}
                      onChange={(e) => setNewKategoriDeskripsi(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    id="btn-save-kategori"
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition hover:shadow-md"
                  >
                    <Save className="h-4 w-4" />
                    <span>Simpan Kategori</span>
                  </button>
                </div>
              </form>

              {/* Table List */}
              <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  overflow-hidden shadow-xs space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/75  border-b border-slate-200 dark:border-slate-800  flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="text-left">
                    <span className="font-bold text-slate-800 dark:text-slate-100  text-xs block">Daftar Kategori SPM ({filteredKategori.length})</span>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Daftar kategori pengajuan anggaran kas daerah terverifikasi.</span>
                  </div>
                  
                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                    <input
                      type="text"
                      placeholder="Cari kategori..."
                      value={kategoriSearch}
                      onChange={(e) => { setKategoriSearch(e.target.value); setKategoriPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100  focus:outline-none focus:ring-1 focus:ring-emerald-500 min-w-[180px]"
                    />
                    <select
                      value={kategoriFilterStatus}
                      onChange={(e) => { setKategoriFilterStatus(e.target.value as any); setKategoriPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200  focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Non-Aktif">Non-Aktif</option>
                    </select>
                  </div>
                </div>

                {/* Bulk Actions overlay */}
                {selectedKategoriIds.length > 0 && (
                  <div className="mx-4 p-3 bg-emerald-50/60  border border-emerald-200  rounded-lg flex justify-between items-center animate-fade-in text-xs font-sans">
                    <div className="font-semibold text-emerald-800 ">
                      Terpilih: <span className="font-bold">{selectedKategoriIds.length}</span> kategori SPM
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const bulkItems = filteredKategori.filter(k => selectedKategoriIds.includes(k.id));
                          setPreviewBulkKategoris(bulkItems);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Pratinjau Masal</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkToggleKategoriStatus}
                        className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Balik Status (Aktif/Non)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkDeleteKategori}
                        className="bg-rose-600  text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus Masal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedKategoriIds([])}
                        className="bg-slate-200  hover:bg-slate-300  text-slate-705 font-bold text-[10px] px-2 py-1 rounded transition cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50  text-slate-500 dark:text-slate-400  font-bold border-b border-slate-100  select-none">
                        <th className="p-3 w-10 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedKategoriIds.length === filteredKategori.length) {
                                setSelectedKategoriIds([]);
                              } else {
                                setSelectedKategoriIds(filteredKategori.map(k => k.id));
                              }
                            }}
                            className="text-slate-400 hover:text-slate-600 dark:text-slate-300 cursor-pointer inline-flex items-center"
                          >
                            {selectedKategoriIds.length === filteredKategori.length && filteredKategori.length > 0 ? (
                              <CheckSquare className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </th>
                        <th className="p-3 w-28 font-semibold">Kode</th>
                        <th className="p-3 font-semibold">Nama Kategori SPM</th>
                        <th className="p-3 font-semibold">Keterangan / Deskripsi</th>
                        <th className="p-3 w-24 text-center font-semibold">Status</th>
                        <th className="p-3 w-40 text-center font-semibold">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 ">
                      {pagedKategori.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-slate-400  text-xs font-semibold  border-none">
                            Tidak ada data kategori SPM ditemukan.
                          </td>
                        </tr>
                      ) : (
                        pagedKategori.map((k) => {
                          const isChecked = selectedKategoriIds.includes(k.id);
                          return (
                            <tr key={k.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50  transition ${isChecked ? "bg-emerald-50/10 " : ""}`}>
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isChecked) {
                                      setSelectedKategoriIds(prev => prev.filter(id => id !== k.id));
                                    } else {
                                      setSelectedKategoriIds(prev => [...prev, k.id]);
                                    }
                                  }}
                                  className="text-slate-400 hover:text-slate-600 dark:text-slate-300 cursor-pointer inline-flex items-center"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                                  ) : (
                                    <Square className="h-4 w-4" />
                                  )}
                                </button>
                              </td>
                              <td className="p-3 font-mono font-bold text-slate-700 dark:text-slate-200  uppercase">{k.kode_kategori}</td>
                              <td className="p-3 font-semibold text-slate-800 dark:text-slate-100 ">{k.nama_kategori}</td>
                              <td className="p-3 text-slate-500 dark:text-slate-400  max-w-sm truncate">{k.deskripsi}</td>
                              <td className="p-3 text-center">
                                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  k.status === "Aktif" ? "bg-emerald-55 border border-emerald-250 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  border border-slate-200 dark:border-slate-800  text-slate-500 dark:text-slate-400"
                                }`}>
                                  {k.status}
                                </span>
                              </td>
                              <td className="p-3">
                                <div className="flex justify-center items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewKategori(k)}
                                    className="p-1.5 bg-slate-100 dark:bg-slate-800/80  hover:bg-slate-200  text-slate-600 dark:text-slate-300  rounded-lg transition cursor-pointer"
                                    title="Pratinjau Data"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditKategori(k)}
                                    className="p-1.5 bg-sky-50  hover:bg-sky-100  text-sky-700  rounded-lg transition cursor-pointer"
                                    title="Ubah Data / Status"
                                  >
                                    <Edit3 className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handlePrepareDeleteKategori(k.id)}
                                    className="p-1.5 bg-rose-50    text-rose-700  rounded-lg transition cursor-pointer"
                                    title="Hapus Data (Soft Delete)"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalKategoriItems > 0 && (
                  <div className="p-4 border-t border-slate-150  flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 ">
                    <div>
                      Menampilkan <span className="font-extrabold text-slate-805 ">{startKategoriIdx + 1}</span> - <span className="font-extrabold text-slate-805 ">{Math.min(startKategoriIdx + 10, totalKategoriItems)}</span> dari <span className="font-extrabold text-slate-805 ">{totalKategoriItems}</span> data
                    </div>
                    <div className="flex items-center gap-1 select-none">
                      <button
                        type="button"
                        disabled={currentKategoriPage === 1}
                        onClick={() => setKategoriPage(1)}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Awal
                      </button>
                      <button
                        type="button"
                        disabled={currentKategoriPage === 1}
                        onClick={() => setKategoriPage(prev => Math.max(1, prev - 1))}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Kembali
                      </button>
                      <span className="px-4 text-slate-500 dark:text-slate-400  font-semibold">
                        Halaman <span className="text-slate-800 dark:text-slate-100 ">{currentKategoriPage}</span> dari <span className="text-slate-800 dark:text-slate-100 ">{totalKategoriPages}</span>
                      </span>
                      <button
                        type="button"
                        disabled={currentKategoriPage === totalKategoriPages}
                        onClick={() => setKategoriPage(prev => Math.min(totalKategoriPages, prev + 1))}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Lanjut
                      </button>
                      <button
                        type="button"
                        disabled={currentKategoriPage === totalKategoriPages}
                        onClick={() => setKategoriPage(totalKategoriPages)}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Akhir
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: SUMBER PEMBIAYAAN */}
          {activeTab === "sumber_dana" && (
            <div id="sumber-dana-management-view" className="space-y-6 animate-fade-in">
              {/* Creator Form */}
              <form onSubmit={handleCreateSumberDana} className="bg-white dark:bg-slate-900  p-5 rounded-xl border border-slate-200 dark:border-slate-800  shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100  flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  <span>Tambah Sumber Pembiayaan Dana Kas Daerah Baru</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300  mb-1 font-medium">Kode Sumber*</label>
                    <input
                      id="new-sumber-kode"
                      type="text"
                      placeholder="mis: APBD, DAK, DAU"
                      value={newSumberKode}
                      onChange={(e) => setNewSumberKode(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono uppercase font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300  mb-1 font-medium font-sans">Nama Sumber Pembiayaan*</label>
                    <input
                      id="new-sumber-nama"
                      type="text"
                      placeholder="mis: Dana Alokasi Khusus (DAK)"
                      value={newSumberNama}
                      onChange={(e) => setNewSumberNama(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300  mb-1 font-medium font-sans">Keterangan / Deskripsi</label>
                    <input
                      id="new-sumber-deskripsi"
                      type="text"
                      placeholder="mis: Dana transfer bersumber anggaran negara"
                      value={newSumberDeskripsi}
                      onChange={(e) => setNewSumberDeskripsi(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    id="btn-save-sumber"
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition hover:shadow-md"
                  >
                    <Save className="h-4 w-4" />
                    <span>Simpan Sumber</span>
                  </button>
                </div>
              </form>

              {/* Table List */}
              <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  overflow-hidden shadow-xs space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/75  border-b border-slate-200 dark:border-slate-800  flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="text-left">
                    <span className="font-bold text-slate-800 dark:text-slate-100  text-xs block">Daftar Sumber Pembiayaan Terdaftar ({filteredSumber.length})</span>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Daftar kanal dana pembiayaan penyusunan kas daerah pembangunan.</span>
                  </div>
                  
                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                    <input
                      type="text"
                      placeholder="Cari sumber..."
                      value={sumberSearch}
                      onChange={(e) => { setSumberSearch(e.target.value); setSumberPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100  focus:outline-none focus:ring-1 focus:ring-emerald-500 min-w-[180px]"
                    />
                    <select
                      value={sumberFilterStatus}
                      onChange={(e) => { setSumberFilterStatus(e.target.value as any); setSumberPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200  focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Non-Aktif">Non-Aktif</option>
                    </select>
                  </div>
                </div>

                {/* Bulk Actions overlay */}
                {selectedSumberIds.length > 0 && (
                  <div className="mx-4 p-3 bg-emerald-50/60  border border-emerald-200  rounded-lg flex justify-between items-center animate-fade-in text-xs font-sans">
                    <div className="font-semibold text-emerald-800 ">
                      Terpilih: <span className="font-bold">{selectedSumberIds.length}</span> Sumber Pembiayaan
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const bulkItems = filteredSumber.filter(s => selectedSumberIds.includes(s.id));
                          setPreviewBulkSumbers(bulkItems);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Pratinjau Masal</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkToggleSumberStatus}
                        className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Balik Status (Aktif/Non)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkDeleteSumber}
                        className="bg-rose-600  text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus Masal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedSumberIds([])}
                        className="bg-slate-200  hover:bg-slate-300  text-slate-705 font-bold text-[10px] px-2 py-1 rounded transition cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50  text-slate-500 dark:text-slate-400  font-bold border-b border-slate-100  select-none">
                        <th className="p-3 w-10 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedSumberIds.length === filteredSumber.length) {
                                setSelectedSumberIds([]);
                              } else {
                                setSelectedSumberIds(filteredSumber.map(s => s.id));
                              }
                            }}
                            className="text-slate-400 hover:text-slate-600 dark:text-slate-300 cursor-pointer inline-flex items-center"
                          >
                            {selectedSumberIds.length === filteredSumber.length && filteredSumber.length > 0 ? (
                              <CheckSquare className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </th>
                        <th className="p-3 w-28 font-semibold">Kode</th>
                        <th className="p-3 font-semibold">Nama Sumber Pembiayaan</th>
                        <th className="p-3 font-semibold">Keterangan / Deskripsi</th>
                        <th className="p-3 w-24 text-center font-semibold">Status</th>
                        <th className="p-3 w-40 text-center font-semibold">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 ">
                      {pagedSumber.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-slate-400  text-xs font-semibold  border-none">
                            Tidak ada data sumber pembiayaan ditemukan.
                          </td>
                        </tr>
                      ) : (
                        pagedSumber.map((s) => {
                          const isChecked = selectedSumberIds.includes(s.id);
                          return (
                            <tr key={s.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50  transition ${isChecked ? "bg-emerald-50/10 " : ""}`}>
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isChecked) {
                                      setSelectedSumberIds(prev => prev.filter(id => id !== s.id));
                                    } else {
                                      setSelectedSumberIds(prev => [...prev, s.id]);
                                    }
                                  }}
                                  className="text-slate-400 hover:text-slate-600 dark:text-slate-300 cursor-pointer inline-flex items-center"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                                  ) : (
                                    <Square className="h-4 w-4" />
                                  )}
                                </button>
                              </td>
                              <td className="p-3 font-mono font-bold text-slate-700 dark:text-slate-200  uppercase">{s.kode_sumber}</td>
                              <td className="p-3 font-semibold text-slate-800 dark:text-slate-100 ">{s.nama_sumber}</td>
                              <td className="p-3 text-slate-500 dark:text-slate-400  max-w-sm truncate">{s.deskripsi}</td>
                              <td className="p-3 text-center">
                                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  s.status === "Aktif" ? "bg-emerald-55 border border-emerald-250 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  border border-slate-200 dark:border-slate-800  text-slate-500 dark:text-slate-400"
                                }`}>
                                  {s.status}
                                </span>
                              </td>
                              <td className="p-3">
                                <div className="flex justify-center items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewSumber(s)}
                                    className="p-1.5 bg-slate-100 dark:bg-slate-800/80  hover:bg-slate-200  text-slate-600 dark:text-slate-300  rounded-lg transition cursor-pointer"
                                    title="Pratinjau Data"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditSumberDana(s)}
                                    className="p-1.5 bg-sky-50  hover:bg-sky-100  text-sky-700  rounded-lg transition cursor-pointer"
                                    title="Ubah Data / Status"
                                  >
                                    <Edit3 className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handlePrepareDeleteSumberDana(s.id)}
                                    className="p-1.5 bg-rose-50    text-rose-700  rounded-lg transition cursor-pointer"
                                    title="Hapus Data (Soft Delete)"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalSumberItems > 0 && (
                  <div className="p-4 border-t border-slate-150  flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 ">
                    <div>
                      Menampilkan <span className="font-extrabold text-slate-805 ">{startSumberIdx + 1}</span> - <span className="font-extrabold text-slate-805 ">{Math.min(startSumberIdx + 10, totalSumberItems)}</span> dari <span className="font-extrabold text-slate-805 ">{totalSumberItems}</span> data
                    </div>
                    <div className="flex items-center gap-1 select-none">
                      <button
                        type="button"
                        disabled={currentSumberPage === 1}
                        onClick={() => setSumberPage(1)}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Awal
                      </button>
                      <button
                        type="button"
                        disabled={currentSumberPage === 1}
                        onClick={() => setSumberPage(prev => Math.max(1, prev - 1))}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Kembali
                      </button>
                      <span className="px-4 text-slate-500 dark:text-slate-400  font-semibold">
                        Halaman <span className="text-slate-800 dark:text-slate-100 ">{currentSumberPage}</span> dari <span className="text-slate-800 dark:text-slate-100 ">{totalSumberPages}</span>
                      </span>
                      <button
                        type="button"
                        disabled={currentSumberPage === totalSumberPages}
                        onClick={() => setSumberPage(prev => Math.min(totalSumberPages, prev + 1))}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Lanjut
                      </button>
                      <button
                        type="button"
                        disabled={currentSumberPage === totalSumberPages}
                        onClick={() => setSumberPage(totalSumberPages)}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Akhir
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
              {/* TAB 6: DOKUMEN PERSYARATAN */}
          {activeTab === "jenis_dokumen" && (
            <div id="jenis-dokumen-management-view" className="space-y-6 animate-fade-in">
              {/* Creator Form */}
              <form onSubmit={handleCreateJenisDokumen} className="bg-white dark:bg-slate-900  p-5 rounded-xl border border-slate-200 dark:border-slate-800  shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100  flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  <span>Daftarkan Standar Dokumen Persyaratan SPM Baru</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300  mb-1 font-medium">Kode Dokumen / Aturan*</label>
                    <input
                      id="new-dokumen-kode"
                      type="text"
                      placeholder="mis: SPTJM, SPP, SPM"
                      value={newDokumenKode}
                      onChange={(e) => setNewDokumenKode(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono uppercase font-medium"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-slate-600 dark:text-slate-300  mb-1 font-medium">Nama Dokumen Persyaratan*</label>
                    <input
                      id="new-dokumen-nama"
                      type="text"
                      placeholder="mis: Surat Pernyataan Tanggung Jawab Mutlak (SPTJM)"
                      value={newDokumenNama}
                      onChange={(e) => setNewDokumenNama(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-300  mb-1 font-medium">Sifat Persyaratan</label>
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setNewDokumenRequired(!newDokumenRequired)}
                        className="text-emerald-600 hover:text-emerald-700 focus:outline-none transition cursor-pointer"
                      >
                        {newDokumenRequired ? (
                          <span className="flex items-center gap-1 text-[10px] bg-red-55 border border-red-200 text-red-700 px-2 py-0.5 rounded font-extrabold">
                            <CheckSquare className="h-3 w-3" /> WAJIB (REQUIRED)
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[10px] bg-slate-100 dark:bg-slate-800/80  border border-slate-200 dark:border-slate-800  text-slate-500 dark:text-slate-400  px-2 py-0.5 rounded font-medium">
                            <Square className="h-3 w-3" /> OPSIONAL (OPTIONAL)
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="text-xs">
                  <label className="block text-slate-600 dark:text-slate-300  mb-1 font-medium font-sans">Keterangan Aturan Atas Dokumen Persyaratan</label>
                  <textarea
                    id="new-dokumen-deskripsi"
                    rows={2}
                    placeholder="Wajib ditandatangani oleh Pengguna Anggaran atau pihak ketiga penyedia barang/jasa..."
                    value={newDokumenDeskripsi}
                    onChange={(e) => setNewDokumenDeskripsi(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    id="btn-save-dokumen"
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition hover:shadow-md"
                  >
                    <Save className="h-4 w-4" />
                    <span>Daftarkan Dokumen</span>
                  </button>
                </div>
              </form>

              {/* Table List */}
              <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  overflow-hidden shadow-xs space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/75  border-b border-slate-200 dark:border-slate-800  flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="text-left">
                    <span className="font-bold text-slate-800 dark:text-slate-100  text-xs block">Standar Checklist Kelengkapan Dokumen ({filteredDokumen.length})</span>
                    <span className="text-[10px] text-slate-400  font-medium block mt-0.5">Aturan checklist kelengkapan dokumen pendukung wajib untuk terbit draf SPM.</span>
                  </div>
                  
                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                    <input
                      type="text"
                      placeholder="Cari jenis dokumen..."
                      value={dokumenSearch}
                      onChange={(e) => { setDokumenSearch(e.target.value); setDokumenPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100  focus:outline-none focus:ring-1 focus:ring-emerald-500 min-w-[180px]"
                    />
                    <select
                      value={dokumenFilterStatus}
                      onChange={(e) => { setDokumenFilterStatus(e.target.value as any); setDokumenPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200  focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Non-Aktif">Non-Aktif</option>
                    </select>
                  </div>
                </div>

                {/* Bulk Actions overlay */}
                {selectedDokumenIds.length > 0 && (
                  <div className="mx-4 p-3 bg-emerald-50/60  border border-emerald-200  rounded-lg flex justify-between items-center animate-fade-in text-xs font-sans">
                    <div className="font-semibold text-emerald-800 ">
                      Terpilih: <span className="font-bold">{selectedDokumenIds.length}</span> jenis dokumen
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const bulkItems = filteredDokumen.filter(d => selectedDokumenIds.includes(d.id));
                          setPreviewBulkDokumens(bulkItems);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Pratinjau Masal</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkToggleDokumenStatus}
                        className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Balik Status (Aktif/Non)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkDeleteDokumen}
                        className="bg-rose-600  text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus Masal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedDokumenIds([])}
                        className="bg-slate-200  hover:bg-slate-300  text-slate-705 font-bold text-[10px] px-2 py-1 rounded transition cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50  text-slate-500 dark:text-slate-400  font-bold border-b border-slate-100  select-none">
                        <th className="p-3 w-10 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedDokumenIds.length === filteredDokumen.length) {
                                setSelectedDokumenIds([]);
                              } else {
                                setSelectedDokumenIds(filteredDokumen.map(d => d.id));
                              }
                            }}
                            className="text-slate-400 hover:text-slate-600 dark:text-slate-300 cursor-pointer inline-flex items-center"
                          >
                            {selectedDokumenIds.length === filteredDokumen.length && filteredDokumen.length > 0 ? (
                              <CheckSquare className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </th>
                        <th className="p-3 w-28 font-semibold">Kode</th>
                        <th className="p-3 font-semibold">Nama Dokumen Persyaratan</th>
                        <th className="p-3 font-semibold">Sifat Deskripsi</th>
                        <th className="p-3 w-24 text-center font-semibold">Sifat</th>
                        <th className="p-3 w-24 text-center font-semibold">Status</th>
                        <th className="p-3 w-40 text-center font-semibold">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100  text-slate-700 dark:text-slate-200 ">
                      {pagedDokumen.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-12 text-center text-slate-400  text-xs font-semibold  border-none">
                            Ada 0 standar dokumen dokumen pendukung ditemukan.
                          </td>
                        </tr>
                      ) : (
                        pagedDokumen.map((d) => {
                          const isChecked = selectedDokumenIds.includes(d.id);
                          return (
                            <tr key={d.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50  transition-colors ${isChecked ? "bg-emerald-55/10 " : ""}`}>
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isChecked) {
                                      setSelectedDokumenIds(prev => prev.filter(id => id !== d.id));
                                    } else {
                                      setSelectedDokumenIds(prev => [...prev, d.id]);
                                    }
                                  }}
                                  className="text-slate-400 hover:text-slate-600 dark:text-slate-300 cursor-pointer inline-flex items-center"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                                  ) : (
                                    <Square className="h-4 w-4" />
                                  )}
                                </button>
                              </td>
                              <td className="p-3 font-mono font-bold text-slate-705  uppercase">{d.kode_dokumen}</td>
                              <td className="p-3 font-semibold text-slate-800 dark:text-slate-100 ">{d.nama_dokumen}</td>
                              <td className="p-3 text-slate-500 dark:text-slate-400  max-w-xs truncate">{d.deskripsi}</td>
                              <td className="p-3 text-center">
                                {d.required ? (
                                  <span className="inline-flex px-2 py-0.5 rounded text-[9px] font-extrabold bg-red-50 border border-red-250 text-red-650">
                                    Wajib
                                  </span>
                                ) : (
                                  <span className="inline-flex px-2 py-0.5 rounded text-[9px] font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400   ">
                                    Opsional
                                  </span>
                                )}
                              </td>
                              <td className="p-3 text-center">
                                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  d.status === "Aktif" ? "bg-emerald-55 border border-emerald-250 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  border border-slate-200 dark:border-slate-800  text-slate-500 dark:text-slate-400"
                                }`}>
                                  {d.status}
                                </span>
                              </td>
                              <td className="p-3">
                                <div className="flex justify-center items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewDokumen(d)}
                                    className="p-1.5 bg-slate-100 dark:bg-slate-800/80  hover:bg-slate-200  text-slate-600 dark:text-slate-300  rounded-lg transition cursor-pointer"
                                    title="Pratinjau Data"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditJenisDokumen(d)}
                                    className="p-1.5 bg-sky-50  hover:bg-sky-100  text-sky-700  rounded-lg transition cursor-pointer"
                                    title="Ubah Data / Status"
                                  >
                                    <Edit3 className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handlePrepareDeleteJenisDokumen(d.id)}
                                    className="p-1.5 bg-rose-50    text-rose-700  rounded-lg transition cursor-pointer"
                                    title="Hapus Data (Soft Delete)"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalDokumenItems > 0 && (
                  <div className="p-4 border-t border-slate-150  flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 ">
                    <div>
                      Menampilkan <span className="font-extrabold text-slate-805 ">{startDokumenIdx + 1}</span> - <span className="font-extrabold text-slate-805 ">{Math.min(startDokumenIdx + 10, totalDokumenItems)}</span> dari <span className="font-extrabold text-slate-850 ">{totalDokumenItems}</span> data
                    </div>
                    <div className="flex items-center gap-1 select-none">
                      <button
                        type="button"
                        disabled={currentDokumenPage === 1}
                        onClick={() => setDokumenPage(1)}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Awal
                      </button>
                      <button
                        type="button"
                        disabled={currentDokumenPage === 1}
                        onClick={() => setDokumenPage(prev => Math.max(1, prev - 1))}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Sebelumnya
                      </button>
                      <span className="px-4 text-slate-500 dark:text-slate-400  font-semibold">
                        Halaman <span className="text-slate-800 dark:text-slate-100 ">{currentDokumenPage}</span> dari <span className="text-slate-800 dark:text-slate-100 ">{totalDokumenPages}</span>
                      </span>
                      <button
                        type="button"
                        disabled={currentDokumenPage === totalDokumenPages}
                        onClick={() => setDokumenPage(prev => Math.min(totalDokumenPages, prev + 1))}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Selanjutnya
                      </button>
                      <button
                        type="button"
                        disabled={currentDokumenPage === totalDokumenPages}
                        onClick={() => setDokumenPage(totalDokumenPages)}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Akhir
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: GENERAL APP SETTINGS */}
          {activeTab === "settings" && (
            <form onSubmit={handleSaveSettings} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 border-b border-slate-100 pb-3">
                <Settings className="h-4 w-4 text-emerald-600" />
                <span>Pengaturan Umum Aplikasi & Kebijakan Kas Daerah</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Nama Aplikasi Platform</label>
                  <input
                    id="sys-app-name"
                    type="text"
                    required
                    value={sysAppName}
                    onChange={(e) => setSysAppName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Tahun Anggaran Berjalan</label>
                  <input
                    id="sys-fiscal-year"
                    type="number"
                    required
                    value={sysFiscalYear}
                    onChange={(e) => setSysFiscalYear(parseInt(e.target.value) || 2026)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Nama Instansi Pemerintah Daerah</label>
                  <input
                    id="sys-pemda"
                    type="text"
                    required
                    value={sysPemda}
                    onChange={(e) => setSysPemda(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                {/* LOGO UPLOAD & IDENTITY SECTION */}
                <div id="sys-logo-upload-section" className="sm:col-span-2 border-t border-slate-100 pt-4 mt-2">
                  <span className="font-bold text-slate-700 dark:text-slate-200 block text-xs mb-2">Lambang / Logo Instansi Resmi</span>
                  
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                    {/* Preview Area */}
                    <div className="relative group w-20 h-20 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
                      {sysLogoUrl ? (
                        <>
                          <img src={sysLogoUrl} alt="Logo Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button
                            type="button"
                            onClick={() => setSysLogoUrl("")}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity text-[10px] font-bold cursor-pointer"
                            title="Hapus Logo"
                          >
                            Hapus
                          </button>
                        </>
                      ) : (
                        <div className="text-slate-400 flex flex-col items-center justify-center p-2">
                          <Landmark className="h-7 w-7 text-slate-350" />
                          <span className="text-[8px] font-bold text-slate-400 mt-1 uppercase">Landmark</span>
                        </div>
                      )}
                    </div>

                    {/* Inputs & Actions */}
                    <div className="flex-1 space-y-3 w-full">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                        Pilih file citra logo dari perangkat Anda (PNG, JPG, SVG, maks. 1MB) atau masukkan URL gambar secara langsung. Logo ini akan menggantikan ikon default di bilah atas aplikasi.
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5">
                        {/* Real Drag Drop file selection */}
                        <label className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-250 text-emerald-800 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1.5 transition select-none shrink-0 justify-center">
                          <Upload className="h-4 w-4 text-emerald-600" />
                          <span>Pilih File Citra</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (file.size > 1024 * 1024) {
                                  triggerToast("Ukuran logo maksimal adalah 1MB.", true);
                                  return;
                                }
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  if (typeof reader.result === "string") {
                                    setSysLogoUrl(reader.result);
                                    triggerToast("Citra logo daerah berhasil dimuat ke memori!");
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>

                        {/* Text URL alternative */}
                        <div className="flex-1 relative">
                          <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 font-mono text-[9px] uppercase font-bold">
                            URL:
                          </span>
                          <input
                            type="url"
                            placeholder="Tautkan URL eksternal atau biarkan kosong..."
                            value={sysLogoUrl.startsWith("data:") ? "" : sysLogoUrl}
                            onChange={(e) => setSysLogoUrl(e.target.value)}
                            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg pl-10 pr-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 pt-2">
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <div>
                      <span className="font-bold text-slate-700 dark:text-slate-200 block">Aktifkan Modul Perawatan (Maintenance Mode)</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Mengunci seluruh transaksi baru untuk SKPD demi rekapitulasi tahunan.</span>
                    </div>
                    <button
                      id="btn-toggle-maint"
                      type="button"
                      onClick={() => setSysMaint(!sysMaint)}
                      className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100 cursor-pointer transition-all"
                    >
                      {sysMaint ? (
                        <ToggleRight className="h-9 w-9 text-red-600" />
                      ) : (
                        <ToggleLeft className="h-9 w-9 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 border-b border-slate-100 pb-3 mb-4">
                  <Image className="h-4 w-4 text-emerald-600" />
                  <span>Pengaturan Tampilan Login & Visual (Branding Management)</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Layout Login</label>
                      <select
                        value={sysLoginLayout}
                        onChange={(e) => setSysLoginLayout(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        <option value="hero_card">Hero + Card Layout</option>
                        <option value="split_panel">Split Panel Layout</option>
                        <option value="glassmorphism">Glassmorphism Layout</option>
                        <option value="modern_government">Modern Government Layout</option>
                        <option value="enterprise">Enterprise Dashboard Style</option>
                        <option value="minimal">Minimal Clean Layout</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Efek Visual Login</label>
                      <select
                        value={sysLoginEffect}
                        onChange={(e) => setSysLoginEffect(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        <option value="none">No Effect</option>
                        <option value="rain">Hujan (Rain Effect)</option>
                        <option value="snow">Salju (Snow Effect)</option>
                        <option value="particles">Partikel Cahaya (Particles)</option>
                        <option value="floating">Floating Shapes</option>
                        <option value="gradient">Animated Gradient</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div>
                        <span className="block font-bold text-slate-800 dark:text-slate-100 text-xs">Aktifkan Efek Animasi</span>
                        <span className="block text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Animasi CSS dan Partikel interaktif.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSysLoginAnim(!sysLoginAnim)}
                        className="focus:outline-none"
                      >
                        {sysLoginAnim ? (
                          <ToggleRight className="h-8 w-8 text-emerald-500" />
                        ) : (
                          <ToggleLeft className="h-8 w-8 text-slate-400" />
                        )}
                      </button>
                    </div>

                    <div>
                      <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Background Image Login (URL)</label>
                      <input
                        type="text"
                        value={sysLoginBg}
                        onChange={(e) => setSysLoginBg(e.target.value)}
                        placeholder="https://..."
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                      <button type="button" onClick={() => setSysLoginBg("")} className="text-[10px] text-rose-500 mt-1 hover:underline">Reset ke Default</button>
                    </div>
                  </div>

                  <div className="space-y-4">
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Warna Utama (Primary)</label>
                          <div className="flex items-center gap-2">
                            <input type="color" value={sysThemePrimary} onChange={(e) => setSysThemePrimary(e.target.value)} className="w-8 h-8 rounded border-none cursor-pointer p-0" />
                            <input type="text" value={sysThemePrimary} onChange={(e) => setSysThemePrimary(e.target.value)} className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-100 font-mono text-[10px]" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Warna Sekunder</label>
                          <div className="flex items-center gap-2">
                            <input type="color" value={sysThemeSecondary} onChange={(e) => setSysThemeSecondary(e.target.value)} className="w-8 h-8 rounded border-none cursor-pointer p-0" />
                            <input type="text" value={sysThemeSecondary} onChange={(e) => setSysThemeSecondary(e.target.value)} className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-100 font-mono text-[10px]" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Sidebar Color</label>
                          <div className="flex items-center gap-2">
                            <input type="color" value={sysThemeSidebar} onChange={(e) => setSysThemeSidebar(e.target.value)} className="w-8 h-8 rounded border-none cursor-pointer p-0" />
                            <input type="text" value={sysThemeSidebar} onChange={(e) => setSysThemeSidebar(e.target.value)} className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-100 font-mono text-[10px]" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Header Color</label>
                          <div className="flex items-center gap-2">
                            <input type="color" value={sysThemeHeader} onChange={(e) => setSysThemeHeader(e.target.value)} className="w-8 h-8 rounded border-none cursor-pointer p-0" />
                            <input type="text" value={sysThemeHeader} onChange={(e) => setSysThemeHeader(e.target.value)} className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-100 font-mono text-[10px]" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-slate-600 dark:text-slate-300 mb-1 font-medium">Login Button</label>
                          <div className="flex items-center gap-2">
                            <input type="color" value={sysThemeLoginBtn} onChange={(e) => setSysThemeLoginBtn(e.target.value)} className="w-8 h-8 rounded border-none cursor-pointer p-0" />
                            <input type="text" value={sysThemeLoginBtn} onChange={(e) => setSysThemeLoginBtn(e.target.value)} className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-100 font-mono text-[10px]" />
                          </div>
                        </div>
                     </div>
                  </div>
                </div>
                
                {/* Live Preview Panel Summary */}
                <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl relative overflow-hidden">
                   <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 font-bold uppercase tracking-wider">Live Preview Simulation</div>
                   <div className="flex border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm overflow-hidden h-32" style={{ backgroundColor: sysThemeSidebar }}>
                      <div className="w-1/4 max-w-[100px] border-r border-slate-700 p-2 flex flex-col items-center justify-center gap-2 relative">
                         {sysLogoUrl ? <img src={sysLogoUrl} alt="Logo" className="h-6 w-6 object-contain" /> : <div className="h-6 w-6 rounded bg-slate-600" />}
                         <div className="h-2 bg-slate-600 w-full rounded"></div>
                         <div className="h-2 bg-slate-600 w-3/4 rounded"></div>
                         
                         <div className="absolute inset-0 bg-black/20 pointer-events-none"></div>
                         <span className="absolute bottom-1 right-1 text-[8px] text-white/50">{sysThemeSidebar}</span>
                      </div>
                      <div className="flex-1" style={{ backgroundColor: '#f8fafc' }}>
                         <div className="h-8 border-b flex items-center px-2" style={{ backgroundColor: sysThemeHeader }}>
                             <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100">{sysAppName}</span>
                         </div>
                         <div className="p-3">
                             <div className="h-4 w-24 rounded mb-2" style={{ backgroundColor: sysThemePrimary }}></div>
                             <div className="h-10 w-full rounded" style={{ backgroundColor: 'white', border: '1px solid #e2e8f0' }}></div>
                         </div>
                      </div>
                   </div>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  id="btn-save-settings"
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg text-xs font-semibold hover:shadow cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="h-4 w-4" />
                  <span>Simpan Perubahan Sistem</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 7: BANK PENCAIRAN */}
          {activeTab === "bank" && (
            <div id="bank-pencairan-view" className="space-y-6">
              {/* Creator Form */}
              <form onSubmit={handleCreateBank} className="bg-white dark:bg-slate-900  p-5 rounded-xl border border-slate-200 dark:border-slate-800  shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100  flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  <span>Tambah Bank Pengganti / Bank Pencairan Baru</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                  <div>
                    <label className="block text-slate-650  mb-1 font-medium">Nama Bank</label>
                    <input
                      type="text"
                      placeholder="mis: Bank Jatim (BPD)"
                      value={newBankNama}
                      onChange={(e) => setNewBankNama(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-650  mb-1 font-medium">Kode Bank / Kliring</label>
                    <input
                      type="text"
                      placeholder="mis: 114"
                      value={newBankKode}
                      onChange={(e) => setNewBankKode(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-medium">Jenis Bank</label>
                    <select
                      value={newBankJenis}
                      onChange={(e) => setNewBankJenis(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  focus:outline-none font-medium text-xs"
                    >
                      <option value="Bank BUMN">Bank BUMN / Negara</option>
                      <option value="Bank Pembangunan Daerah (BPD)">Bank Pembangunan Daerah (BPD)</option>
                      <option value="Bank Syariah">Bank Syariah</option>
                      <option value="Bank Swasta Nasional">Bank Swasta Nasional</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-655  mb-1 font-medium">Keterangan Tambahan/Catatan</label>
                    <input
                      type="text"
                      placeholder="mis: Rekening kas umum daerah utama"
                      value={newBankKeterangan}
                      onChange={(e) => setNewBankKeterangan(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition hover:shadow-md"
                  >
                    <Save className="h-4 w-4" />
                    <span>Daftarkan Bank</span>
                  </button>
                </div>
              </form>

              {/* Table List card */}
              <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  overflow-hidden shadow-xs space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/75  border-b border-slate-200 dark:border-slate-800  flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="text-left font-sans">
                    <span className="font-bold text-slate-800 dark:text-slate-100  text-xs block">Daftar Bank Pengganti / Bank Pencairan Terdaftar ({(bankPencairans || []).length})</span>
                    <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Daftar institusi keuangan perbankan berlisensi untuk transfer SP2D dan pencairan dana kas daerah.</span>
                  </div>

                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                    <input
                      type="text"
                      placeholder="Cari bank..."
                      value={bankSearch}
                      onChange={(e) => { setBankSearch(e.target.value); setBankPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100  focus:outline-none focus:ring-1 focus:ring-emerald-500 min-w-[180px]"
                    />
                    <select
                      value={bankFilterStatus}
                      onChange={(e) => { setBankFilterStatus(e.target.value as any); setBankPage(1); }}
                      className="bg-white dark:bg-slate-900  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200  focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Non-Aktif">Non-Aktif</option>
                    </select>
                  </div>
                </div>

                {/* Bulk Actions overlay */}
                {selectedBankIds.length > 0 && (
                  <div className="mx-4 p-3 bg-emerald-50/60  border border-emerald-200  rounded-lg flex justify-between items-center animate-fade-in text-xs font-sans">
                    <div className="font-semibold text-emerald-800 ">
                      Terpilih: <span className="font-bold">{selectedBankIds.length}</span> bank pencairan
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const bulkItems = (bankPencairans || []).filter(b => selectedBankIds.includes(b.id));
                          setPreviewBulkBanks(bulkItems);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Pratinjau Masal</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkToggleBanksStatus}
                        className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Balik Status (Aktif/Non)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkDeleteBanks}
                        className="bg-rose-600  text-white font-bold text-[10px] px-2.5 py-1 rounded transition cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus Masal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedBankIds([])}
                        className="bg-slate-200  hover:bg-slate-300  text-slate-700 dark:text-slate-200 font-bold text-[10px] px-2 py-1 rounded transition cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50  text-slate-550  font-bold border-b border-slate-100  select-none">
                        <th className="p-3 w-10 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedBankIds.length === filteredBanks.length) {
                                setSelectedBankIds([]);
                              } else {
                                setSelectedBankIds(filteredBanks.map(b => b.id));
                              }
                            }}
                            className="text-slate-400 hover:text-slate-600 dark:text-slate-300 cursor-pointer inline-flex items-center"
                          >
                            {selectedBankIds.length === filteredBanks.length && filteredBanks.length > 0 ? (
                              <CheckSquare className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </button>
                        </th>
                        <th className="p-3 w-28 font-semibold">Kode Bank</th>
                        <th className="p-3 font-semibold">Nama Institusi Bank</th>
                        <th className="p-3 font-semibold">Klasifikasi Jenis</th>
                        <th className="p-3 font-semibold">Keterangan</th>
                        <th className="p-3 w-24 text-center font-semibold">Status</th>
                        <th className="p-3 w-36 text-center font-semibold">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100  text-slate-700 dark:text-slate-200  font-sans">
                      {pagedBanks.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-12 text-center text-slate-400 text-xs font-semibold  border-none">
                            Ada 0 Bank Pencairan terdaftar yang cocok dengan pencarian Anda.
                          </td>
                        </tr>
                      ) : (
                        pagedBanks.map((b) => {
                          const isChecked = selectedBankIds.includes(b.id);
                          return (
                            <tr key={b.id} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50  transition-colors ${isChecked ? "bg-emerald-50/10 " : ""}`}>
                              <td className="p-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isChecked) {
                                      setSelectedBankIds(prev => prev.filter(id => id !== b.id));
                                    } else {
                                      setSelectedBankIds(prev => [...prev, b.id]);
                                    }
                                  }}
                                  className="text-slate-400 hover:text-slate-600 dark:text-slate-300 cursor-pointer inline-flex items-center"
                                >
                                  {isChecked ? (
                                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                                  ) : (
                                    <Square className="h-4 w-4" />
                                  )}
                                </button>
                              </td>
                              <td className="p-3 font-mono font-bold text-slate-700 dark:text-slate-200  uppercase">{b.kode_bank}</td>
                              <td className="p-3 font-semibold text-slate-855 ">{b.nama_bank}</td>
                              <td className="p-3 text-slate-600 dark:text-slate-300 ">
                                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800/80  rounded font-bold text-[10px]">{b.jenis_bank}</span>
                              </td>
                              <td className="p-3 text-slate-500 dark:text-slate-400  max-w-xs truncate">{b.keterangan || "-"}</td>
                              <td className="p-3 text-center">
                                <span
                                  className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    b.status === "Aktif" ? "bg-emerald-55 border border-emerald-250 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 text-slate-550"
                                  }`}
                                >
                                  {b.status}
                                </span>
                              </td>
                              <td className="p-3 text-center pr-4">
                                <div className="flex justify-center items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewBank(b)}
                                    className="p-1 px-1.5 bg-slate-100 dark:bg-slate-800/80  hover:bg-slate-200  text-slate-650  rounded transition cursor-pointer"
                                    title="Pratinjau Data"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditBank(b)}
                                    className="p-1 px-1.5 bg-blue-50  hover:bg-blue-100  text-blue-600  rounded transition cursor-pointer"
                                    title="Ubah Data"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handlePrepareDeleteBank(b.id)}
                                    className="p-1 px-1.5 bg-rose-50    text-rose-600  rounded transition cursor-pointer"
                                    title="Hapus Data (Soft Delete)"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalBankItems > 0 && (
                  <div className="p-4 border-t border-slate-150  flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 ">
                    <div>
                      Menampilkan <span className="font-extrabold text-slate-805 ">{startBankIdx + 1}</span> - <span className="font-extrabold text-slate-805 ">{Math.min(startBankIdx + 10, totalBankItems)}</span> dari <span className="font-extrabold text-slate-850 ">{totalBankItems}</span> data
                    </div>
                    <div className="flex items-center gap-1 select-none">
                      <button
                        type="button"
                        disabled={currentBankPage === 1}
                        onClick={() => setBankPage(1)}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Awal
                      </button>
                      <button
                        type="button"
                        disabled={currentBankPage === 1}
                        onClick={() => setBankPage(prev => Math.max(1, prev - 1))}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Kembali
                      </button>
                      <span className="px-4 text-slate-500 dark:text-slate-400  font-semibold">
                        Halaman <span className="text-slate-800 dark:text-slate-100 ">{currentBankPage}</span> dari <span className="text-slate-800 dark:text-slate-100 ">{totalBankPages}</span>
                      </span>
                      <button
                        type="button"
                        disabled={currentBankPage === totalBankPages}
                        onClick={() => setBankPage(prev => Math.min(totalBankPages, prev + 1))}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Lanjut
                      </button>
                      <button
                        type="button"
                        disabled={currentBankPage === totalBankPages}
                        onClick={() => setBankPage(totalBankPages)}
                        className="p-2 border border-slate-200 dark:border-slate-800  rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800  transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                      >
                        Akhir
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ----------------------------------------------------
         MODAL 1: EDIT SKPD ATRIBUT DETAILS
         ---------------------------------------------------- */}
      {editingSkpd && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center text-left">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Modifikasi Detail SKPD Instansi</span>
              <button
                type="button"
                onClick={() => setEditingSkpd(null)}
                className="text-slate-400 hover:text-slate-650 cursor-pointer text-sm font-bold"
              >
                &times;
              </button>
            </div>
            
            <div className="p-5 space-y-4 text-left">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Nama Satuan Kerja (SKPD)</label>
                  <input
                    type="text"
                    value={editSkpdNama}
                    onChange={(e) => setEditSkpdNama(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Kode SKPD Pemda</label>
                  <input
                    type="text"
                    value={editSkpdKode}
                    onChange={(e) => setEditSkpdKode(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-850 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Status Operasional</label>
                  <select
                    value={editSkpdStatus}
                    onChange={(e) => setEditSkpdStatus(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  >
                    <option value="Aktif">Aktif / Terbuka</option>
                    <option value="Non-Aktif">Non-Aktif / Beku</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Nama Kepala SKPD / Pengguna Anggaran</label>
                  <input
                    type="text"
                    value={editSkpdPimpinan}
                    onChange={(e) => setEditSkpdPimpinan(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Email Instansi</label>
                  <input
                    type="email"
                    value={editSkpdEmail}
                    onChange={(e) => setEditSkpdEmail(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">No. Telepon Kontak</label>
                  <input
                    type="text"
                    value={editSkpdTelepon}
                    onChange={(e) => setEditSkpdTelepon(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Alamat Gedung Kantor</label>
                  <textarea
                    rows={2}
                    value={editSkpdAlamat}
                    onChange={(e) => setEditSkpdAlamat(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingSkpd(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditSKPD}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold shadow-xs cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
         MODAL 2: DEPENDENCY INVENTARISASI & SAFE DELETE DIALOG
         ---------------------------------------------------- */}
      {deletingSkpdIds.length > 0 && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-rose-200 w-full max-w-lg shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-rose-50 border-b border-rose-100 flex items-center gap-2 text-rose-800 font-extrabold text-sm">
              <AlertTriangle className="h-5 w-5 text-rose-650 animate-bounce" />
              <span>Peringatan Ketergantungan Data (Dependency Check)</span>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-slate-600 dark:text-slate-300 font-medium">
                Sistem mendeteksi bahwa Anda sedang menghapus <span className="font-extrabold text-rose-700">{deletingSkpdIds.length} Instansi SKPD</span>. Tindakan ini berdampak langsung pada data terkait di bawah ini:
              </p>

              {/* Dependency checklist mapping */}
              <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2.5">
                {deletingSkpdIds.map((skpdId) => {
                  const skpdObj = skpds.find((s) => s.id === skpdId);
                  const relUsers = users.filter((u) => u.skpd_id === skpdId);
                  const relPejabats = pejabats.filter((p) => p.skpd_id === skpdId);
                  const relSpms = spms.filter((s) => s.skpd_id === skpdId);

                  return (
                    <div key={skpdId} className="border-b border-slate-200 dark:border-slate-800/60 pb-2.5 last:border-b-0 last:pb-0">
                      <span className="font-bold text-slate-800 dark:text-slate-100 block text-xs">
                        🏢 {skpdObj?.nama_skpd || "Instansi Tidak Dikenal"} ({skpdObj?.kode_skpd})
                      </span>
                      <div className="grid grid-cols-3 gap-2 mt-1.5 font-mono text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                        <span className={relUsers.length > 0 ? "text-rose-600 font-bold" : "text-emerald-700"}>
                          👤 {relUsers.length} User Akun
                        </span>
                        <span className={relPejabats.length > 0 ? "text-rose-600 font-bold" : "text-emerald-700"}>
                          🖋️ {relPejabats.length} Pejabat Otoritas
                        </span>
                        <span className={relSpms.length > 0 ? "text-rose-600 font-bold" : "text-emerald-700"}>
                          📄 {relSpms.length} Berkas SPM (Draft/Cair)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-amber-50 border border-amber-250 p-3 rounded-lg text-[11px] text-slate-700 dark:text-slate-200 flex items-start gap-2 leading-relaxed">
                <RefreshCw className="h-4 w-4 text-amber-500 shrink-0 mt-0.5 animate-spin" />
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-100 block">Mekanisme Real-time Synchronization (Aman):</span>
                  Untuk menjaga integritas database, penghapusan ini akan otomatis:
                  <ul className="list-disc list-inside mt-1 space-y-1 font-medium">
                    <li>Mencopot penugasan dinas akun pengguna terkait &amp; menonaktifkan akun tersebut secara real-time.</li>
                    <li>Menonaktifkan status penandatangan pejabat dari instansi yang dihapus ini.</li>
                    <li>Berkas SPM terkait akan tetap ada dalam sistem sebagai arsip historis.</li>
                  </ul>
                </div>
              </div>

              {/* Confirm form input */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <label className="block text-slate-655 font-bold">
                  Selesaikan verifikasi dengan mengetik <span className="text-rose-650 font-extrabold uppercase">"HAPUS"</span> di bawah ini:
                </label>
                <input
                  type="text"
                  value={confirmDeleteText}
                  onChange={(e) => setConfirmDeleteText(e.target.value)}
                  placeholder="Ketik HAPUS untuk melanjutkan..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-slate-350 focus:border-rose-550 focus:bg-white dark:bg-slate-900 rounded-lg px-3 py-2 font-mono font-bold text-center text-slate-805 placeholder-slate-400 focus:outline-none transition-colors"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingSkpdIds([])}
                  className="bg-slate-150 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batalkan
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSKPDsCommit}
                  disabled={confirmDeleteText !== "HAPUS"}
                  className={`px-4 py-2 rounded-lg font-bold shadow-sm transition flex items-center gap-1.5 ${
                    confirmDeleteText === "HAPUS"
                      ? "bg-rose-600  text-white cursor-pointer"
                      : "bg-slate-100 dark:bg-slate-800/80 text-slate-400 cursor-not-allowed border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Eksekusi Hapus &amp; Sinkronisasi</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
         MODAL 3: SINGLE SKPD PREVIEW OVERLAY
         ---------------------------------------------------- */}
      {previewSkpd && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center bg-slate-55">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Pratinjau Profil SKPD</span>
              <button
                type="button"
                onClick={() => setPreviewSkpd(null)}
                className="text-slate-400 hover:text-slate-650 cursor-pointer text-sm font-bold"
              >
                &times;
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <Landmark className="h-8 w-8 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white block text-sm">{previewSkpd.nama_skpd}</span>
                  <span className="text-[10px] text-slate-450 font-mono">ID: {previewSkpd.id} | Kode: {previewSkpd.kode_skpd}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Kepala Dinas:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-bold">{previewSkpd.pimpinan}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Email Resmi:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-mono font-semibold">{previewSkpd.email}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">No. Telepon:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-mono">{previewSkpd.telepon || "(021) 8800000"}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Alamat Gedung:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 leading-relaxed">{previewSkpd.alamat || "Gedung Kompleks Pemkab, Gd. B Lt. 3"}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Status Sistem:</span>
                  <span className="col-span-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${previewSkpd.status === "Aktif" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                      {previewSkpd.status}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPreviewSkpd(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-1.5 rounded-lg font-bold cursor-pointer"
                >
                  Tutup Profil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
         MODAL 4: BULK SKPD PREVIEW SUMMARY
         ---------------------------------------------------- */}
      {previewBulkSkpds && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center">
              <span className="font-bold text-slate-855 text-sm">Pratinjau Ringkasan Instansi Dinas ({previewBulkSkpds.length})</span>
              <button
                type="button"
                onClick={() => setPreviewBulkSkpds(null)}
                className="text-slate-400 hover:text-slate-655 cursor-pointer text-sm font-bold"
              >
                &times;
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-slate-500 dark:text-slate-400 font-medium">Berikut adalah profil singkat dinas satuan kerja daerah terpilih:</p>
              
              <div className="max-h-[350px] overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                {previewBulkSkpds.map((skpd) => (
                  <div key={skpd.id} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl p-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-left">
                    <div className="md:border-r border-slate-200 dark:border-slate-800/60 md:pr-3 text-left">
                      <span className="font-extrabold text-slate-850 block">{skpd.nama_skpd}</span>
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Kode: {skpd.kode_skpd}</span>
                    </div>
                    <div className="md:pl-1.5 leading-relaxed font-semibold text-slate-600 dark:text-slate-300 text-left">
                      <div>PA/Kepala Dinas: <span className="font-bold text-slate-850">{skpd.pimpinan}</span></div>
                      <div>Kontak Email: <span className="font-mono text-slate-600 dark:text-slate-300">{skpd.email}</span></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPreviewBulkSkpds(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-5 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Selesai Pratinjau
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
         MODAL 5: EDIT USER ATRIBUT DETAILS
         ---------------------------------------------------- */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center text-left">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Modifikasi Detail Akun Pengguna</span>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-655 cursor-pointer text-sm font-bold"
              >
                &times;
              </button>
            </div>
            
            <div className="p-5 space-y-4 text-left">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Nama Lengkap &amp; Gelar</label>
                  <input
                    type="text"
                    value={editUsrFullName}
                    onChange={(e) => setEditUsrFullName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Username Akun</label>
                  <input
                    type="text"
                    value={editUsrName}
                    onChange={(e) => setEditUsrName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-850 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Status Keaktifan</label>
                  <select
                    value={editUsrActive ? "Aktif" : "Non-Aktif"}
                    onChange={(e) => setEditUsrActive(e.target.value === "Aktif")}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Non-Aktif">Non-Aktif / Beku</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Email Kantor</label>
                  <input
                    type="email"
                    value={editUsrEmail}
                    onChange={(e) => setEditUsrEmail(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">No. Telepon / WhatsApp</label>
                  <input
                    type="text"
                    value={editUsrPhone}
                    onChange={(e) => setEditUsrPhone(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Hak Akses (Role)</label>
                  <select
                    value={editUsrRole}
                    onChange={(e) => setEditUsrRole(e.target.value as UserRole)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-850"
                  >
                    <option value={UserRole.BENDAHARA}>BENDAHARA</option>
                    <option value={UserRole.PPK}>PPK SKPD</option>
                    <option value={UserRole.BUD}>BUD BPKAD</option>
                    <option value={UserRole.ADMIN}>ADMIN</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Instansi Dinas (SKPD)</label>
                  <select
                    value={editUsrSkpdId}
                    onChange={(e) => setEditUsrSkpdId(e.target.value)}
                    disabled={editUsrRole === UserRole.ADMIN}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 disabled:bg-slate-100 dark:bg-slate-800/80"
                  >
                    {skpds.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama_skpd}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditUser}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold shadow-xs cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
         MODAL 6: CONFIRM DELETE USER DIALOG
         ---------------------------------------------------- */}
      {deletingUserId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-rose-250 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-rose-50 border-b border-rose-100 flex items-center gap-2 text-rose-800 font-extrabold text-sm">
              <AlertTriangle className="h-5 w-5 text-rose-650 animate-bounce" />
              <span>Konfirmasi Hapus Akun Pengguna</span>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-slate-600 dark:text-slate-300 font-medium">
                Apakah Anda yakin ingin menghapus akun pengguna <span className="font-extrabold text-rose-700">
                  {users.find(u => u.id === deletingUserId)?.nama_lengkap} (@{users.find(u => u.id === deletingUserId)?.username})
                </span>? Tindakan ini tidak dapat dibatalkan, dan akun bersangkutan tidak akan bisa masuk ke dalam sistem.
              </p>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeletingUserId(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDeleteUserCommit}
                  className="bg-rose-600  text-white px-4 py-2 rounded-lg font-bold shadow-sm cursor-pointer"
                >
                  Hapus Permanen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
         MODAL 7: SINGLE USER PREVIEW OVERLAY
         ---------------------------------------------------- */}
      {previewUser && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center bg-slate-55">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Pratinjau Akun Aparatur Keuangan</span>
              <button
                type="button"
                onClick={() => setPreviewUser(null)}
                className="text-slate-400 hover:text-slate-655 cursor-pointer text-sm font-bold"
              >
                &times;
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <Users className="h-8 w-8 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white block text-sm">{previewUser.nama_lengkap}</span>
                  <span className="text-[10px] text-slate-450 font-mono">Username: @{previewUser.username} | ID: {previewUser.id}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Hak Peran (Role):</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-bold">{previewUser.role_id}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Email Dinas:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-mono font-semibold">{previewUser.email}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">No. HP / Kontak:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-mono">{previewUser.no_hp || "081200000000"}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Dinas SKPD:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 leading-relaxed font-semibold">
                    {previewUser.role_id === UserRole.ADMIN ? "Akses Universal Pemda" : skpds.find(s => s.id === previewUser.skpd_id)?.nama_skpd || "Sistem / Belum Terpetakan"}
                  </span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Status Akun:</span>
                  <span className="col-span-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${previewUser.is_active ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                      {previewUser.is_active ? "Aktif" : "Dinonaktifkan / Dibekukan"}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPreviewUser(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-1.5 rounded-lg font-bold cursor-pointer"
                >
                  Tutup Rincian
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
         MODAL 8: EDIT PEJABAT ATRIBUT DETAILS
         ---------------------------------------------------- */}
      {editingPejabat && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center text-left">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Modifikasi Detail Pejabat Otoritas</span>
              <button
                type="button"
                onClick={() => setEditingPejabat(null)}
                className="text-slate-400 hover:text-slate-655 cursor-pointer text-sm font-bold"
              >
                &times;
              </button>
            </div>
            
            <div className="p-5 space-y-4 text-left">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Nama Pejabat (Lengkap Gelar)</label>
                  <input
                    type="text"
                    value={editPejNama}
                    onChange={(e) => setEditPejNama(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">NIP Pejabat Sipil</label>
                  <input
                    type="text"
                    value={editPejNip}
                    onChange={(e) => setEditPejNip(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-850 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Status Otoritas</label>
                  <select
                    value={editPejAktif ? "Aktif" : "Non-Aktif"}
                    onChange={(e) => setEditPejAktif(e.target.value === "Aktif")}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  >
                    <option value="Aktif">Aktif (Sah)</option>
                    <option value="Non-Aktif">Non-Aktif (Mundur/Pensiun)</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Jabatan Otoritas Keuangan</label>
                  <input
                    type="text"
                    value={editPejJabatan}
                    onChange={(e) => setEditPejJabatan(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Instansi Penugasan (SKPD)</label>
                  <select
                    value={editPejSkpdId}
                    onChange={(e) => setEditPejSkpdId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                  >
                    {skpds.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama_skpd}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingPejabat(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditPejabat}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold shadow-xs cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
         MODAL 9: CONFIRM DELETE PEJABAT DIALOG
         ---------------------------------------------------- */}
      {deletingPejabatId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-rose-250 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-rose-50 border-b border-rose-100 flex items-center gap-2 text-rose-800 font-extrabold text-sm">
              <AlertTriangle className="h-5 w-5 text-rose-650 animate-bounce" />
              <span>Konfirmasi Hapus Pejabat Otoritas</span>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-slate-600 dark:text-slate-300 font-medium">
                Apakah Anda yakin ingin menghapus data pejabat penandatangan <span className="font-extrabold text-rose-700">
                  {pejabats.find(p => p.id === deletingPejabatId)?.nama} (NIP: {pejabats.find(p => p.id === deletingPejabatId)?.nip})
                </span>? Setelah dihapus, nama ini tidak akan muncul lagi di daftar pilihan penandatangan / pengesah dokumen SPM baru.
              </p>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeletingPejabatId(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDeletePejabatCommit}
                  className="bg-rose-600  text-white px-4 py-2 rounded-lg font-bold shadow-sm cursor-pointer"
                >
                  Hapus Permanen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
         MODAL 10: SINGLE PEJABAT PREVIEW OVERLAY
         ---------------------------------------------------- */}
      {previewPejabat && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center bg-slate-55">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Pratinjau Pejabat Sipil Negara</span>
              <button
                type="button"
                onClick={() => setPreviewPejabat(null)}
                className="text-slate-400 hover:text-slate-655 cursor-pointer text-sm font-bold"
              >
                &times;
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <ClipboardSignature className="h-8 w-8 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white block text-sm">{previewPejabat.nama}</span>
                  <span className="text-[10px] text-slate-450 font-mono">NIP: {previewPejabat.nip} | ID: {previewPejabat.id}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Tugas Jabatan:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-bold">{previewPejabat.jabatan}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Instansi Dinas (SKPD):</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 leading-relaxed font-semibold">
                    {skpds.find(s => s.id === previewPejabat.skpd_id)?.nama_skpd || "Sistem / Universal"}
                  </span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Kewenangan Doc:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 leading-relaxed">
                    Menandatangani, mensahkan, dan mengeluarkan dokumen SPM &amp; SP2D daerah terkait.
                  </span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Status Hukum:</span>
                  <span className="col-span-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${previewPejabat.is_aktif ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-100 text-red-800"}`}>
                      {previewPejabat.is_aktif ? "SAH & Aktif Berwenang" : "Non-aktif (Tidak Sah)"}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPreviewPejabat(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-1.5 rounded-lg font-bold cursor-pointer"
                >
                  Tutup Profil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
         MODALS FOR KATEGORI SPM
         ==================================================== */}
      {/* 1. Preview Kategori */}
      {previewKategori && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Pratinjau Kategori SPM</span>
              <button
                type="button"
                onClick={() => setPreviewKategori(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300 font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <Tag className="h-6 w-6 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white block text-sm">{previewKategori.nama_kategori}</span>
                  <span className="text-[10px] text-slate-450 font-mono">Kode Kategori: {previewKategori.kode_kategori}</span>
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Deskripsi:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-medium leading-relaxed">{previewKategori.deskripsi || "-"}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Status Kategori:</span>
                  <span className="col-span-2">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                      previewKategori.status === "Aktif" ? "bg-emerald-55 border border-emerald-250 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400"
                    }`}>
                      {previewKategori.status}
                    </span>
                  </span>
                </div>
              </div>
              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPreviewKategori(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-1.5 rounded-lg font-bold cursor-pointer"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Edit Kategori */}
      {editingKategori && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Ubah Data &amp; Status Kategori SPM</span>
              <button
                type="button"
                onClick={() => setEditingKategori(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300 font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Kode Kategori SPM</label>
                <input
                  type="text"
                  value={editKategoriKode}
                  onChange={(e) => setEditKategoriKode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Nama Kategori SPM</label>
                <input
                  type="text"
                  value={editKategoriNama}
                  onChange={(e) => setEditKategoriNama(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Deskripsi / Keterangan</label>
                <textarea
                  rows={2}
                  value={editKategoriDeskripsi}
                  onChange={(e) => setEditKategoriDeskripsi(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Status Kategori</label>
                <select
                  value={editKategoriStatus}
                  onChange={(e) => setEditKategoriStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Non-Aktif">Non-Aktif</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingKategori(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditKategori}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Delete Kategori Double Confirmation */}
      {deletingKategoriId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-rose-250 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-rose-50 border-b border-rose-100 flex items-center gap-2 text-rose-800 font-extrabold text-sm">
              <AlertTriangle className="h-5 w-5 text-rose-600 animate-bounce" />
              <span>Konfirmasi Hapus Kategori SPM</span>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-slate-600 dark:text-slate-300 font-medium">
                Apakah Anda yakin ingin menghapus Kategori SPM <span className="font-extrabold text-rose-700">
                  {kategoriSpms.find(k => k.id === deletingKategoriId)?.nama_kategori}
                </span>? Tindakan ini bersifat permanen.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-[11px] text-amber-800 space-y-1">
                <p className="font-extrabold">🚨 Dampak Signifikan:</p>
                <p>Data transaksi SPM yang mereferensikan kategori ini tidak akan kehilangan tautan sejarah (histori data aman), tetapi pembuatan atau draf SPM baru dengan kategori ini akan dibatasi.</p>
              </div>
              <div className="space-y-1.5">
                <label className="block text-slate-600 dark:text-slate-300 font-bold">Harap ketik <span className="text-rose-700 font-mono font-black">HAPUS</span> untuk mengkonfirmasi:</label>
                <input
                  type="text"
                  placeholder="Ketik HAPUS di sini..."
                  value={confirmDeleteKategoriText}
                  onChange={(e) => setConfirmDeleteKategoriText(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono font-bold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeletingKategoriId(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={confirmDeleteKategoriText !== "HAPUS"}
                  onClick={handleDeleteKategoriCommit}
                  className="bg-rose-600  text-white px-4 py-2 rounded-lg font-bold shadow-sm cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                >
                  Hapus Permanen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
         MODALS FOR SUMBER PEMBIAYAAAN DANA
         ==================================================== */}
      {/* 1. Preview Sumber */}
      {previewSumber && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Pratinjau Sumber Pembiayaan</span>
              <button
                type="button"
                onClick={() => setPreviewSumber(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300 font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <Coins className="h-6 w-6 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white block text-sm">{previewSumber.nama_sumber}</span>
                  <span className="text-[10px] text-slate-450 font-mono">Kode Sumber: {previewSumber.kode_sumber}</span>
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Deskripsi:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-medium leading-relaxed">{previewSumber.deskripsi || "-"}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Status Sumber:</span>
                  <span className="col-span-2">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                      previewSumber.status === "Aktif" ? "bg-emerald-55 border border-emerald-250 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400"
                    }`}>
                      {previewSumber.status}
                    </span>
                  </span>
                </div>
              </div>
              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPreviewSumber(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-1.5 rounded-lg font-bold cursor-pointer"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Edit Sumber */}
      {editingSumber && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Ubah Data &amp; Status Sumber Dana</span>
              <button
                type="button"
                onClick={() => setEditingSumber(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300 font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Kode Sumber Pembiayaan</label>
                <input
                  type="text"
                  value={editSumberKode}
                  onChange={(e) => setEditSumberKode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Nama Sumber Dana</label>
                <input
                  type="text"
                  value={editSumberNama}
                  onChange={(e) => setEditSumberNama(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Deskripsi</label>
                <textarea
                  rows={2}
                  value={editSumberDeskripsi}
                  onChange={(e) => setEditSumberDeskripsi(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Status Sumber</label>
                <select
                  value={editSumberStatus}
                  onChange={(e) => setEditSumberStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Non-Aktif">Non-Aktif</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingSumber(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditSumberDana}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Delete Sumber Double Confirmation */}
      {deletingSumberId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-rose-250 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-rose-50 border-b border-rose-100 flex items-center gap-2 text-rose-800 font-extrabold text-sm">
              <AlertTriangle className="h-5 w-5 text-rose-600 animate-bounce" />
              <span>Konfirmasi Hapus Sumber Pembiayaan</span>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-slate-600 dark:text-slate-300 font-medium">
                Apakah Anda yakin ingin menghapus Sumber Pembiayaan Dana <span className="font-extrabold text-rose-700">
                  {sumberDanas.find(s => s.id === deletingSumberId)?.nama_sumber}
                </span>? Tindakan ini bersifat permanen.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-[11px] text-amber-800 space-y-1">
                <p className="font-extrabold">🚨 Dampak Signifikan:</p>
                <p>Data penyediaan dana transaksi histori tidak akan hilang, namun Anda tidak akan bisa melakukan pengisian anggaran SPM baru dengan sumber pembiayaan ini.</p>
              </div>
              <div className="space-y-1.5">
                <label className="block text-slate-600 dark:text-slate-300 font-bold">Harap ketik <span className="text-rose-700 font-mono font-black">HAPUS</span> untuk mengkonfirmasi:</label>
                <input
                  type="text"
                  placeholder="Ketik HAPUS di sini..."
                  value={confirmDeleteSumberText}
                  onChange={(e) => setConfirmDeleteSumberText(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono font-bold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeletingSumberId(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={confirmDeleteSumberText !== "HAPUS"}
                  onClick={handleDeleteSumberDanaCommit}
                  className="bg-rose-600  text-white px-4 py-2 rounded-lg font-bold shadow-sm cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                >
                  Hapus Permanen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
         MODALS FOR JENIS DOKUMEN PERSYARATAN
         ==================================================== */}
      {/* 1. Preview Dokumen */}
      {previewDokumen && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center bg-slate-55">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Pratinjau Checklist Syarat Dokumen</span>
              <button
                type="button"
                onClick={() => setPreviewDokumen(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300 font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <FileStack className="h-6 w-6 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white block text-sm">{previewDokumen.nama_dokumen}</span>
                  <span className="text-[10px] text-slate-450 font-mono">Kode Dokumen: {previewDokumen.kode_dokumen}</span>
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Keterangan Aturan:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100 font-medium leading-relaxed">{previewDokumen.deskripsi || "-"}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Tipe Aturan:</span>
                  <span className="col-span-2 font-bold text-slate-800 dark:text-slate-100">
                    {previewDokumen.required ? (
                      <span className="text-red-700">Wajib Diserahkan (Required)</span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">Opsional, Sebagai Lampiran Tambahan (Optional)</span>
                    )}
                  </span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Status Checklist:</span>
                  <span className="col-span-2">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                      previewDokumen.status === "Aktif" ? "bg-emerald-55 border border-emerald-250 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400"
                    }`}>
                      {previewDokumen.status}
                    </span>
                  </span>
                </div>
              </div>
              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPreviewDokumen(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-1.5 rounded-lg font-bold cursor-pointer"
                >
                  Tutup Rincian
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Edit Dokumen */}
      {editingDokumen && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 flex justify-between items-center">
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">Ubah Standar Checklist Dokumen</span>
              <button
                type="button"
                onClick={() => setEditingDokumen(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300 font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Kode Jenis Dokumen</label>
                <input
                  type="text"
                  value={editDokumenKode}
                  onChange={(e) => setEditDokumenKode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Nama Jenis Dokumen</label>
                <input
                  type="text"
                  value={editDokumenNama}
                  onChange={(e) => setEditDokumenNama(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Keterangan / Regulasi</label>
                <textarea
                  rows={2}
                  value={editDokumenDeskripsi}
                  onChange={(e) => setEditDokumenDeskripsi(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Sifat Checklist</label>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setEditDokumenRequired(!editDokumenRequired)}
                    className="text-emerald-600 focus:outline-none transition font-semibold flex items-center gap-1.5"
                  >
                    {editDokumenRequired ? (
                      <span className="inline-flex items-center gap-1 text-[10px] bg-red-55 border border-red-200 text-red-700 px-2.5 py-1 rounded font-extrabold">
                        <CheckSquare className="h-3.5 w-3.5" /> Checklist Bersifat Wajib (Required)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 px-2.5 py-1 rounded font-semibold">
                        <Square className="h-3.5 w-3.5" /> Checklist Bersifat Opsional (Optional)
                      </span>
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">Status Aturan</label>
                <select
                  value={editDokumenStatus}
                  onChange={(e) => setEditDokumenStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Non-Aktif">Non-Aktif</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingDokumen(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditJenisDokumen}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Delete Dokumen Double Confirmation */}
      {deletingDokumenId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-rose-250 w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-rose-50 border-b border-rose-100 flex items-center gap-2 text-rose-800 font-extrabold text-sm">
              <AlertTriangle className="h-5 w-5 text-rose-600 animate-bounce" />
              <span>Konfirmasi Hapus Standar Dokumen</span>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-slate-600 dark:text-slate-300 font-medium">
                Apakah Anda yakin ingin menghapus Standar Dokumen Persyaratan <span className="font-extrabold text-rose-700">
                  {jenisDokumens.find(d => d.id === deletingDokumenId)?.nama_dokumen}
                </span>? Tindakan ini bersifat permanen.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-[11px] text-amber-800 space-y-1">
                <p className="font-extrabold">🚨 Dampak Signifikan:</p>
                <p>Aplikasi tidak akan merender ceklis syarat kelengkapan untuk dokumen ini dalam pembuatan form SPM baru. Log histori dokumen transaksi yang lampau tetap aman.</p>
              </div>
              <div className="space-y-1.5">
                <label className="block text-slate-600 dark:text-slate-300 font-bold">Harap ketik <span className="text-rose-700 font-mono font-black">HAPUS</span> untuk mengkonfirmasi:</label>
                <input
                  type="text"
                  placeholder="Ketik HAPUS di sini..."
                  value={confirmDeleteDokumenText}
                  onChange={(e) => setConfirmDeleteDokumenText(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100 font-mono font-bold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeletingDokumenId(null)}
                  className="bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={confirmDeleteDokumenText !== "HAPUS"}
                  onClick={handleDeleteJenisDokumenCommit}
                  className="bg-rose-600  text-white px-4 py-2 rounded-lg font-bold shadow-sm cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                >
                  Hapus Permanen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================
         MODALS FOR BANK PENCAIRAN
         ==================================================== */}
      {/* 1. Preview Bank */}
      {previewBank && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print">
          <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-b border-slate-100  flex justify-between items-center text-left">
              <span className="font-bold text-slate-800 dark:text-slate-100  text-sm">Pratinjau Bank Pencairan</span>
              <button
                type="button"
                onClick={() => setPreviewBank(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300  font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4 font-sans text-slate-705 ">
              <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800  border border-slate-200 dark:border-slate-800  rounded-lg p-3 text-left">
                <Landmark className="h-6 w-6 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white  block text-sm">{previewBank.nama_bank}</span>
                  <span className="text-[10px] text-slate-450  font-mono">Kode Transfer/Kliring: {previewBank.kode_bank}</span>
                </div>
              </div>
              <div className="space-y-2.5 text-left">
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100 ">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Klasifikasi Jenis:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100  font-bold">{previewBank.jenis_bank}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100 ">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Catatan Keterangan:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100  font-medium leading-relaxed">{previewBank.keterangan || "-"}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100 ">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Dibuat Pada:</span>
                  <span className="col-span-2 text-slate-800 dark:text-slate-100  font-mono">{previewBank.createdAt || "03/06/2026"}</span>
                </div>
                <div className="grid grid-cols-3 py-1.5 border-b border-slate-100 ">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Status Operasional:</span>
                  <span className="col-span-2">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                      previewBank.status === "Aktif" ? "bg-emerald-55 border border-emerald-250 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  border border-slate-200 dark:border-slate-800  text-slate-500 dark:text-slate-400"
                    }`}>
                      {previewBank.status}
                    </span>
                  </span>
                </div>
              </div>
              <div className="flex justify-end pt-3 border-t border-slate-100 ">
                <button
                  type="button"
                  onClick={() => setPreviewBank(null)}
                  className="bg-slate-100 dark:bg-slate-800/80  hover:bg-slate-200  text-slate-700 dark:text-slate-200  px-4 py-1.5 rounded-lg font-bold cursor-pointer font-sans text-xs"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Edit Bank */}
      {editingBank && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print text-left">
          <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-b border-slate-100  flex justify-between items-center text-left">
              <span className="font-bold text-slate-800 dark:text-slate-100  text-sm">Ubah Berkas Bank Pencairan</span>
              <button
                type="button"
                onClick={() => setEditingBank(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300  font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4 text-slate-700 dark:text-slate-200  font-sans text-left">
              <div>
                <label className="block text-slate-600 dark:text-slate-300  mb-1 font-semibold">Nama Bank</label>
                <input
                  type="text"
                  value={editBankNama}
                  onChange={(e) => setEditBankNama(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  font-medium focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300  mb-1 font-semibold">Kode Bank / Kliring</label>
                <input
                  type="text"
                  value={editBankKode}
                  onChange={(e) => setEditBankKode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  font-mono font-bold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300  mb-1 font-semibold">Jenis Klasifikasi Bank</label>
                <select
                  value={editBankJenis}
                  onChange={(e) => setEditBankJenis(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  focus:outline-none font-sans text-xs"
                >
                  <option value="Bank BUMN">Bank BUMN / Negara</option>
                  <option value="Bank Pembangunan Daerah (BPD)">Bank Pembangunan Daerah (BPD)</option>
                  <option value="Bank Syariah">Bank Syariah</option>
                  <option value="Bank Swasta Nasional">Bank Swasta Nasional</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300  mb-1 font-semibold">Catatan Keterangan</label>
                <textarea
                  rows={2}
                  value={editBankKeterangan}
                  onChange={(e) => setEditBankKeterangan(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  font-medium focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-slate-300  mb-1 font-semibold">Status Keberlangsungan</label>
                <select
                  value={editBankStatus}
                  onChange={(e) => setEditBankStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  focus:outline-none font-bold font-sans text-xs"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Non-Aktif">Non-Aktif</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 ">
                <button
                  type="button"
                  onClick={() => setEditingBank(null)}
                  className="bg-slate-100 dark:bg-slate-800/80  hover:bg-slate-200  text-slate-700 dark:text-slate-200  px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditBank}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Delete Bank Double Confirmation */}
      {deletingBankId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print text-left">
          <div className="bg-white dark:bg-slate-900  rounded-xl border border-rose-250  w-full max-w-md shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-rose-50  border-b border-rose-100  flex items-center gap-2 text-rose-800  font-extrabold text-sm text-left">
              <AlertTriangle className="h-5 w-5 text-rose-600 animate-bounce" />
              <span>Konfirmasi Penghapusan Bank Pencairan</span>
            </div>
            <div className="p-5 space-y-4 font-sans text-slate-700 dark:text-slate-200  text-left">
              <p className="font-medium text-left">
                Apakah Anda benar-benar ingin melikuidasi / menghapus dari master data Bank Pencairan <span className="font-extrabold text-rose-700 ">
                  {bankPencairans.find(b => b.id === deletingBankId)?.nama_bank}
                </span>? Tindakan penghapusan ini bersifat permanen.
              </p>
              <div className="bg-amber-50  border border-amber-200  rounded-lg p-3 text-[11px] text-amber-800  space-y-1 text-left">
                <p className="font-extrabold">🚨 Dampak Operasional:</p>
                <p>Transfer kas daerah ataupun pengisian formulir SPM baru tidak akan bisa lagi diarahkan ke rekening bank ini secara dinamis.</p>
              </div>
              <div className="space-y-1.5 text-left">
                <label className="block text-slate-650  font-bold">Harap ketik kata kunci <span className="text-rose-700  font-mono font-black">HAPUS</span> untuk melanjutkan:</label>
                <input
                  type="text"
                  placeholder="Ketik HAPUS..."
                  value={confirmDeleteBankText}
                  onChange={(e) => setConfirmDeleteBankText(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800  border border-slate-300 dark:border-slate-600  rounded-lg px-3 py-2 text-slate-800 dark:text-slate-100  font-mono font-bold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 ">
                <button
                  type="button"
                  onClick={() => setDeletingBankId(null)}
                  className="bg-slate-100 dark:bg-slate-800/80  hover:bg-slate-200  text-slate-700 dark:text-slate-200  px-4 py-2 rounded-lg font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={confirmDeleteBankText !== "HAPUS"}
                  onClick={handleDeleteBankCommit}
                  className="bg-rose-600  text-white px-4 py-2 rounded-lg font-bold shadow-sm cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                >
                  Hapus Selamanya
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Preview Bulk Banks */}
      {previewBulkBanks && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print text-left">
          <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  w-full max-w-lg shadow-2xl overflow-hidden text-left font-sans">
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-b border-slate-100  flex justify-between items-center text-left">
              <span className="font-bold text-slate-800 dark:text-slate-100  text-sm">Pratinjau Multi-Pilih Bank Pencairan ({previewBulkBanks.length})</span>
              <button
                type="button"
                onClick={() => setPreviewBulkBanks(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300  font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 max-h-[350px] overflow-y-auto space-y-3 font-sans text-left">
              {previewBulkBanks.map((b) => (
                <div key={b.id} className="p-3 bg-slate-50 dark:bg-slate-800  border border-slate-200 dark:border-slate-800  rounded-xl flex justify-between items-center text-left">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-100  block">{b.nama_bank}</span>
                    <span className="text-[10px] text-slate-450  font-mono">Kode Bank: {b.kode_bank} | Klasifikasi: {b.jenis_bank}</span>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${b.status === "Aktif" ? "bg-emerald-55 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  text-slate-400"}`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-t border-slate-100  flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewBulkBanks(null)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer font-sans"
              >
                Tutup List Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Preview Bulk Users */}
      {previewBulkUsers && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print text-left">
          <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  w-full max-w-lg shadow-2xl overflow-hidden text-left font-sans">
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-b border-slate-100  flex justify-between items-center text-left">
              <span className="font-bold text-slate-800 dark:text-slate-100  text-sm">Pratinjau Multi-Pilih Akun Pengguna ({previewBulkUsers.length})</span>
              <button
                type="button"
                onClick={() => setPreviewBulkUsers(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300  font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 max-h-[350px] overflow-y-auto space-y-3 font-sans text-left">
              {previewBulkUsers.map((u) => (
                <div key={u.id} className="p-3 bg-slate-50 dark:bg-slate-800  border border-slate-200 dark:border-slate-800  rounded-xl flex justify-between items-center text-left">
                  <div>
                    <span className="font-bold text-slate-805  block">{u.fullname}</span>
                    <span className="text-[10px] text-slate-450  font-mono">Email: {u.email} | NIP: {u.nip || "-"} | Hak: {u.role}</span>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${u.is_active ? "bg-emerald-55 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  text-slate-400"}`}>
                    {u.is_active ? "Aktif" : "Non-Aktif"}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-t border-slate-100  flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewBulkUsers(null)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer font-sans"
              >
                Tutup List Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Preview Bulk Pejabats */}
      {previewBulkPejabats && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print text-left">
          <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  w-full max-w-lg shadow-2xl overflow-hidden text-left font-sans">
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-b border-slate-100  flex justify-between items-center text-left">
              <span className="font-bold text-slate-805  text-sm">Pratinjau Multi-Pilih Pejabat Berwenang ({previewBulkPejabats.length})</span>
              <button
                type="button"
                onClick={() => setPreviewBulkPejabats(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300  font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 max-h-[350px] overflow-y-auto space-y-3 font-sans text-left">
              {previewBulkPejabats.map((p) => {
                const pSKPD = skpds.find(s => s.id === p.skpd_id);
                return (
                  <div key={p.id} className="p-3 bg-slate-50 dark:bg-slate-800  border border-slate-200 dark:border-slate-800  rounded-xl flex justify-between items-center text-left">
                    <div>
                      <span className="font-bold text-slate-805  block">{p.nama}</span>
                      <span className="text-[10px] text-slate-450  font-mono">NIP: {p.nip} | Wewenang: {p.jabatan} | Instansi: {pSKPD?.nama_skpd || "Setda / Universal"}</span>
                    </div>
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${p.is_aktif ? "bg-emerald-55 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  text-slate-400"}`}>
                      {p.is_aktif ? "Aktif" : "Non-Aktif"}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-t border-slate-100  flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewBulkPejabats(null)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer font-sans"
              >
                Tutup List Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Preview Bulk Kategoris */}
      {previewBulkKategoris && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print text-left font-sans">
          <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  w-full max-w-lg shadow-2xl overflow-hidden text-left">
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-b border-slate-100  flex justify-between items-center text-left">
              <span className="font-bold text-slate-800 dark:text-slate-100  text-sm">Pratinjau Multi-Pilih Kategori SPM ({previewBulkKategoris.length})</span>
              <button
                type="button"
                onClick={() => setPreviewBulkKategoris(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300  font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 max-h-[350px] overflow-y-auto space-y-3 font-sans text-left font-sans">
              {previewBulkKategoris.map((k) => (
                <div key={k.id} className="p-3 bg-slate-50 dark:bg-slate-800  border border-slate-200 dark:border-slate-800  rounded-xl flex justify-between items-center text-left">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-100  block">{k.nama_kategori}</span>
                    <span className="text-[10px] text-slate-450  font-mono">Kode Kategori: {k.kode_kategori} | Deskripsi: {k.deskripsi || "-"}</span>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${k.status === "Aktif" ? "bg-emerald-55 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  text-slate-400"}`}>
                    {k.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-t border-slate-100  flex justify-end font-sans">
              <button
                type="button"
                onClick={() => setPreviewBulkKategoris(null)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold cursor-pointer font-sans"
              >
                Tutup List Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. Preview Bulk Sumbers */}
      {previewBulkSumbers && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print text-left font-sans">
          <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  w-full max-w-lg shadow-2xl overflow-hidden text-left font-sans">
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-b border-slate-100  flex justify-between items-center text-left">
              <span className="font-bold text-slate-800 dark:text-slate-100  text-sm">Pratinjau Multi-Pilih Sumber Pembiayaan ({previewBulkSumbers.length})</span>
              <button
                type="button"
                onClick={() => setPreviewBulkSumbers(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300  font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>
            <div className="p-5 max-h-[350px] overflow-y-auto space-y-3 font-sans text-left">
              {previewBulkSumbers.map((s) => (
                <div key={s.id} className="p-3 bg-slate-50 dark:bg-slate-800  border border-slate-200 dark:border-slate-800  rounded-xl flex justify-between items-center text-left">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-100  block">{s.nama_sumber}</span>
                    <span className="text-[10px] text-slate-450  font-mono font-sans">Kode Sumber: {s.kode_sumber} | Deskripsi: {s.deskripsi || "-"}</span>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${s.status === "Aktif" ? "bg-emerald-55 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  text-slate-400"}`}>
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-t border-slate-100  flex justify-end font-sans">
              <button
                type="button"
                onClick={() => setPreviewBulkSumbers(null)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold shadow-sm cursor-pointer"
              >
                Tutup List Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. Preview Bulk Dokumens */}
      {previewBulkDokumens && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs no-print text-left font-sans">
          <div className="bg-white dark:bg-slate-900  rounded-xl border border-slate-200 dark:border-slate-800  w-full max-w-lg shadow-2xl overflow-hidden text-left font-sans">
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-b border-slate-100  flex justify-between items-center text-left font-sans">
              <span className="font-bold text-slate-800 dark:text-slate-100  text-sm">Pratinjau Multi-Pilih Dokumen Persyaratan ({previewBulkDokumens.length})</span>
              <button
                type="button"
                onClick={() => setPreviewBulkDokumens(null)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-300  font-bold text-lg cursor-pointer animate-pulse"
              >
                &times;
              </button>
            </div>
            <div className="p-5 max-h-[350px] overflow-y-auto space-y-3 font-sans text-left">
              {previewBulkDokumens.map((d) => (
                <div key={d.id} className="p-3 bg-slate-50 dark:bg-slate-800  border border-slate-200 dark:border-slate-800  rounded-xl flex justify-between items-center text-left">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-100  block">{d.nama_dokumen}</span>
                    <span className="text-[10px] text-slate-450  font-mono block">Kode Dokumen: {d.kode_dokumen} | Keterangan: {d.deskripsi}</span>
                    <span className="inline-block mt-1">
                      {d.required ? (
                        <span className="px-1.5 py-0.5 bg-red-100  text-red-700  rounded text-[9px] font-black">Wajib</span>
                      ) : (
                        <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800/80  text-slate-500 dark:text-slate-400 rounded text-[9px] font-medium">Opsional</span>
                      )}
                    </span>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${d.status === "Aktif" ? "bg-emerald-55 text-emerald-700" : "bg-slate-100 dark:bg-slate-800/80  text-slate-400"}`}>
                    {d.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800  border-t border-slate-100  flex justify-end font-sans">
              <button
                type="button"
                onClick={() => setPreviewBulkDokumens(null)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold shadow-sm cursor-pointer"
              >
                Tutup List Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
