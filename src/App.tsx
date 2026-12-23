/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { getStoredData, saveStoredData } from "./data/initialData";
import { SKPD, User, UserRole, SPM, SPMStatus, AuditTrail, Notification, Pejabat, SystemSettings, KategoriSpmItem, SumberPembiayaanItem, JenisDokumenItem, BankPencairanItem } from "./types";
import { RoleSwitcher } from "./components/RoleSwitcher";
import { Dashboard } from "./components/Dashboard";
import { SPMList } from "./components/SPMList";
import { SPMForm } from "./components/SPMForm";
import { SPMDetail } from "./components/SPMDetail";
import { AdminMasterData } from "./components/AdminMasterData";
import { AuditTrailView } from "./components/AuditTrailView";
import { LaporanView } from "./components/LaporanView";
import { Login } from "./components/Login";
import { LandingPage } from "./components/LandingPage";

import { LayoutDashboard, FileText, Landmark, ShieldCheck, FileBarChart, Bell, LogOut, Menu, X, LandmarkIcon } from "lucide-react";

type ActiveView = "dashboard" | "spm_list" | "spm_form" | "spm_detail" | "master_data" | "audit_trail" | "laporan";

// Allowed sequential SPM -> SP2D status transitions
const ALLOWED_STATUS_TRANSITIONS: Record<SPMStatus, SPMStatus[]> = {
  [SPMStatus.DRAFT]: [SPMStatus.DRAFT, SPMStatus.MENUNGGU_UPLOAD, SPMStatus.MENUNGGU_VERIFIKASI_PPK],
  [SPMStatus.MENUNGGU_UPLOAD]: [SPMStatus.MENUNGGU_UPLOAD, SPMStatus.MENUNGGU_VERIFIKASI_PPK],
  [SPMStatus.MENUNGGU_VERIFIKASI_PPK]: [SPMStatus.MENUNGGU_VERIFIKASI_PPK, SPMStatus.DISETUJUI_PPK, SPMStatus.MENUNGGU_VERIFIKASI_BUD, SPMStatus.REVISI_PPK],
  [SPMStatus.DISETUJUI_PPK]: [SPMStatus.MENUNGGU_VERIFIKASI_BUD],
  [SPMStatus.REVISI_PPK]: [SPMStatus.REVISI_PPK, SPMStatus.MENUNGGU_UPLOAD, SPMStatus.MENUNGGU_VERIFIKASI_PPK],
  [SPMStatus.MENUNGGU_VERIFIKASI_BUD]: [SPMStatus.MENUNGGU_VERIFIKASI_BUD, SPMStatus.DITERIMA_BUD, SPMStatus.DITOLAK_BUD],
  [SPMStatus.DITOLAK_BUD]: [SPMStatus.DITOLAK_BUD, SPMStatus.MENUNGGU_UPLOAD, SPMStatus.MENUNGGU_VERIFIKASI_PPK],
  [SPMStatus.DITERIMA_BUD]: [SPMStatus.DITERIMA_BUD, SPMStatus.SP2D_TERBIT],
  [SPMStatus.SP2D_TERBIT]: [SPMStatus.SP2D_TERBIT, SPMStatus.SELESAI],
  [SPMStatus.SELESAI]: [SPMStatus.SELESAI]
};

export default function App() {
  // Database States
  const [skpds, setSkpds] = useState<SKPD[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [pejabats, setPejabats] = useState<Pejabat[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [spms, setSpms] = useState<SPM[]>([]);
  const [audits, setAudits] = useState<AuditTrail[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [kategoriSpms, setKategoriSpms] = useState<KategoriSpmItem[]>([]);
  const [sumberDanas, setSumberDanas] = useState<SumberPembiayaanItem[]>([]);
  const [jenisDokumens, setJenisDokumens] = useState<JenisDokumenItem[]>([]);
  const [bankPencairans, setBankPencairans] = useState<BankPencairanItem[]>([]);

  // Simulation Session Roles
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginPage, setShowLoginPage] = useState(false);

  // Layout View States
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedSPMStatusFilter, setSelectedSPMStatusFilter] = useState<SPMStatus | "ALL">("ALL");
  const [editingSPM, setEditingSPM] = useState<SPM | null>(null);
  const [selectedSPM, setSelectedSPM] = useState<SPM | null>(null);

  // Notifications
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);

  // Load persistent database on mount
  useEffect(() => {
    const data = getStoredData();
    setSkpds(data.skpds);
    setUsers(data.users);
    setPejabats(data.pejabats);
    setSettings(data.settings);
    setSpms(data.spms);
    setAudits(data.audits);
    setNotifications(data.notifications);
    setKategoriSpms(data.kategoriSpms || []);
    setSumberDanas(data.sumberDanas || []);
    setJenisDokumens(data.jenisDokumens || []);
    setBankPencairans(data.bankPencairans || []);
  }, []);

  useEffect(() => {
    if (settings) {
      document.title = `${settings.nama_aplikasi} - ${settings.pemerintah_daerah}`;
    }
  }, [settings]);

  // Ensure light mode class is never stuck on root element
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    localStorage.removeItem("spm-theme");
  }, []);

  // Sync currentUser with users database in real time
  useEffect(() => {
    if (currentUser && users.length > 0) {
      const freshUser = users.find((u) => u.id === currentUser.id);
      if (freshUser) {
        if (
          freshUser.is_active !== currentUser.is_active ||
          freshUser.role_id !== currentUser.role_id ||
          freshUser.nama_lengkap !== currentUser.nama_lengkap ||
          freshUser.skpd_id !== currentUser.skpd_id
        ) {
          setCurrentUser(freshUser);
        }
      }
    }
  }, [users, currentUser]);

  // Save changes wrapper
  const updateDatabase = (updates: {
    skpds?: SKPD[];
    users?: User[];
    pejabats?: Pejabat[];
    settings?: SystemSettings;
    spms?: SPM[];
    audits?: AuditTrail[];
    notifications?: Notification[];
    kategoriSpms?: KategoriSpmItem[];
    sumberDanas?: SumberPembiayaanItem[];
    jenisDokumens?: JenisDokumenItem[];
    bankPencairans?: BankPencairanItem[];
  }) => {
    if (updates.skpds) setSkpds(updates.skpds);
    if (updates.users) setUsers(updates.users);
    if (updates.pejabats) setPejabats(updates.pejabats);
    if (updates.settings) setSettings(updates.settings);
    if (updates.spms) setSpms(updates.spms);
    if (updates.audits) setAudits(updates.audits);
    if (updates.notifications) setNotifications(updates.notifications);
    if (updates.kategoriSpms) setKategoriSpms(updates.kategoriSpms);
    if (updates.sumberDanas) setSumberDanas(updates.sumberDanas);
    if (updates.jenisDokumens) setJenisDokumens(updates.jenisDokumens);
    if (updates.bankPencairans) setBankPencairans(updates.bankPencairans);

    saveStoredData(updates);
  };

  // Switch Active User / Simulator role
  const handleUserSessionChange = (user: User) => {
    setCurrentUser(user);
    setActiveView("dashboard");
    setIsMobileMenuOpen(false);
    setShowNotificationDropdown(false);
    setSelectedSPM(null);
    setEditingSPM(null);

    const newAudit: AuditTrail = {
      id: `A-LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user_id: user.id,
      user_nama: user.nama_lengkap,
      role_nama: user.role_id,
      action: "Login",
      details: `Sukses beralih simulasi peran sebagai ${user.nama_lengkap} (${user.role_id})`
    };

    updateDatabase({ audits: [newAudit, ...audits] });
  };

  // Reset entire simulation dataset
  const handleResetSimulationData = () => {
    localStorage.removeItem("spm_skpds");
    localStorage.removeItem("spm_users");
    localStorage.removeItem("spm_pejabats");
    localStorage.removeItem("spm_settings");
    localStorage.removeItem("spm_spms");
    localStorage.removeItem("spm_audits");
    localStorage.removeItem("spm_notifications");
    localStorage.removeItem("spm_kategori_spms");
    localStorage.removeItem("spm_sumber_danas");
    localStorage.removeItem("spm_jenis_dokumens");
    localStorage.removeItem("spm_bank_pencairans");

    window.location.reload();
  };

  // Helper: check write access
  const canWrite = (user: User | null) => {
    if (!user || !user.is_active) return false;
    if (settings?.maintenance_mode && user.role_id !== UserRole.ADMIN) return false;
    return true;
  };

  // Save/Create SPM (Transaction Handler with authorization check)
  const handleSaveSPM = (savedSPM: SPM) => {
    if (!canWrite(currentUser)) return;
    if (!currentUser) return;

    const exists = spms.some((s) => s.id === savedSPM.id);
    if (currentUser.role_id !== UserRole.ADMIN && currentUser.role_id !== UserRole.BENDAHARA) {
      return;
    }
    if (currentUser.role_id === UserRole.BENDAHARA && savedSPM.skpd_id !== currentUser.skpd_id) {
      return;
    }
    if (exists) {
      const existing = spms.find((s) => s.id === savedSPM.id);
      if (
        existing &&
        currentUser.role_id !== UserRole.ADMIN &&
        existing.skpd_id !== currentUser.skpd_id
      ) {
        return;
      }
    }

    let updatedSPMsList: SPM[] = [];
    let logDetail = "";

    if (exists) {
      updatedSPMsList = spms.map((s) => (s.id === savedSPM.id ? savedSPM : s));
      logDetail = `Pembaruan data draf pengajuan SPM nomor: ${savedSPM.nomor_spm}`;
    } else {
      updatedSPMsList = [savedSPM, ...spms];
      logDetail = `Membuat draf pengajuan SPM baru nomor: ${savedSPM.nomor_spm}`;
    }

    const newAudit: AuditTrail = {
      id: `A-TRX-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user_id: currentUser.id,
      user_nama: currentUser.nama_lengkap,
      role_nama: currentUser.role_id,
      action: exists ? "Edit Data" : "Tambah Data",
      details: logDetail
    };

    const newNotif: Notification[] = [];
    if (!exists) {
      newNotif.push({
        id: `N-NEW-${Date.now()}`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
        title: "Draf SPM Ditambahkan",
        message: `Draf SPM ${savedSPM.nomor_spm} berhasil ditambahkan oleh ${currentUser.nama_lengkap}.`,
        read: false,
        type: "info",
        skpd_id: savedSPM.skpd_id,
        role_target: UserRole.BENDAHARA
      });
    }

    updateDatabase({
      spms: updatedSPMsList,
      audits: [newAudit, ...audits],
      notifications: newNotif.length > 0 ? [...newNotif, ...notifications] : notifications
    });

    setEditingSPM(null);
    setActiveView("spm_list");
    setIsMobileMenuOpen(false);
  };

  // Update of SPM From Detail Actions (Approve/Reject File Verify/SP2D/Archive)
  const handleUpdateSPMDetailActions = (updatedSpm: SPM, actionLogMessage: string) => {
    if (!canWrite(currentUser) || !currentUser) return;

    const existing = spms.find((s) => s.id === updatedSpm.id);
    if (!existing) return;

    // Enforce valid sequential transition
    const allowedNext = ALLOWED_STATUS_TRANSITIONS[existing.status] || [];
    if (!allowedNext.includes(updatedSpm.status)) {
      return;
    }

    // Enforce role authorization on status change
    if (updatedSpm.status !== existing.status) {
      const isOwningBendahara = currentUser.role_id === UserRole.BENDAHARA && currentUser.skpd_id === existing.skpd_id;
      const isOwningPPK = currentUser.role_id === UserRole.PPK && currentUser.skpd_id === existing.skpd_id;
      const isBUD = currentUser.role_id === UserRole.BUD;

      if (
        updatedSpm.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK &&
        !isOwningBendahara
      ) {
        return;
      }
      if (
        (updatedSpm.status === SPMStatus.DISETUJUI_PPK ||
          updatedSpm.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD ||
          updatedSpm.status === SPMStatus.REVISI_PPK) &&
        !isOwningPPK
      ) {
        return;
      }
      if (
        (updatedSpm.status === SPMStatus.DITERIMA_BUD ||
          updatedSpm.status === SPMStatus.DITOLAK_BUD ||
          updatedSpm.status === SPMStatus.SP2D_TERBIT ||
          updatedSpm.status === SPMStatus.SELESAI) &&
        !isBUD
      ) {
        return;
      }
    }

    // Enforce required documents completeness before advancing past upload stage
    if (
      updatedSpm.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK ||
      updatedSpm.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD ||
      updatedSpm.status === SPMStatus.DITERIMA_BUD ||
      updatedSpm.status === SPMStatus.SP2D_TERBIT
    ) {
      const hasIncomplete = updatedSpm.dokumen.some(
        (d) => d.required && d.status !== "Lengkap" && d.status !== "Disetujui"
      );
      if (hasIncomplete) return;
    }

    const updatedSPMsList = spms.map((s) => (s.id === updatedSpm.id ? updatedSpm : s));

    const lowerMsg = actionLogMessage.toLowerCase();
    const isApprovalType = lowerMsg.includes("setuju") || lowerMsg.includes("sahkan") || lowerMsg.includes("menerbitkan") || lowerMsg.includes("menyelesaikan");
    const isRejectionType = lowerMsg.includes("tolak") || lowerMsg.includes("revisi");
    const isUploadType = lowerMsg.includes("unggah");

    const newAudit: AuditTrail = {
      id: `A-V-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user_id: currentUser.id,
      user_nama: currentUser.nama_lengkap,
      role_nama: currentUser.role_id,
      action: isApprovalType ? "Approval" : isRejectionType ? "Revisi/Penolakan" : isUploadType ? "Upload File" : "Edit Data",
      details: `${actionLogMessage} pada berkas SPM ${updatedSpm.nomor_spm}`
    };

    const newNotifications: Notification[] = [];
    if (updatedSpm.status !== existing.status) {
      if (updatedSpm.status === SPMStatus.MENUNGGU_VERIFIKASI_PPK) {
        newNotifications.push({
          id: `N-V-${Date.now()}`,
          timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
          title: "Verifikasi SPM Baru",
          message: `Berkas SPM ${updatedSpm.nomor_spm} diajukan oleh Bendahara untuk diverifikasi PPK SKPD.`,
          read: false,
          type: "warning",
          skpd_id: updatedSpm.skpd_id,
          role_target: UserRole.PPK
        });
      } else if (updatedSpm.status === SPMStatus.REVISI_PPK) {
        newNotifications.push({
          id: `N-V-${Date.now()}`,
          timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
          title: "Perlu Revisi Dokumen",
          message: `PPK meminta revisi pada berkas persyaratan SPM No ${updatedSpm.nomor_spm}.`,
          read: false,
          type: "error",
          skpd_id: updatedSpm.skpd_id,
          role_target: UserRole.BENDAHARA
        });
      } else if (updatedSpm.status === SPMStatus.MENUNGGU_VERIFIKASI_BUD) {
        newNotifications.push({
          id: `N-V-${Date.now()}`,
          timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
          title: "Antrean Verifikasi BUD",
          message: `SPM No ${updatedSpm.nomor_spm} telah disetujui PPK dan masuk antrean BUD BPKAD.`,
          read: false,
          type: "info",
          role_target: UserRole.BUD
        });
      } else if (updatedSpm.status === SPMStatus.DITOLAK_BUD) {
        newNotifications.push({
          id: `N-V-${Date.now()}`,
          timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
          title: "Pengajuan SPM Ditolak BUD",
          message: `Kuasa BUD mengembalikan berkas SPM No ${updatedSpm.nomor_spm} untuk perbaikan.`,
          read: false,
          type: "error",
          skpd_id: updatedSpm.skpd_id,
          role_target: UserRole.BENDAHARA
        });
      } else if (updatedSpm.status === SPMStatus.SP2D_TERBIT) {
        newNotifications.push({
          id: `N-V-${Date.now()}`,
          timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
          title: "SP2D Dana Terbit",
          message: `Lembar SP2D No ${updatedSpm.nomor_sp2d} diterbitkan dan diproses pencairan ke penerima.`,
          read: false,
          type: "success",
          skpd_id: updatedSpm.skpd_id
        });
      } else if (updatedSpm.status === SPMStatus.SELESAI) {
        newNotifications.push({
          id: `N-V-${Date.now()}`,
          timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
          title: "Pencairan Selesai & Diarsipkan",
          message: `SP2D No ${updatedSpm.nomor_sp2d || updatedSpm.nomor_spm} telah selesai dan tersimpan dalam arsip.`,
          read: false,
          type: "success",
          skpd_id: updatedSpm.skpd_id
        });
      }
    }

    updateDatabase({
      spms: updatedSPMsList,
      audits: [newAudit, ...audits],
      notifications: newNotifications.length > 0 ? [...newNotifications, ...notifications] : notifications
    });

    setSelectedSPM(updatedSpm);
  };

  // Delete draft/editable SPM (soft delete with role check)
  const handleDeleteSPM = (id: string) => {
    if (!canWrite(currentUser) || !currentUser) return;
    const target = spms.find((s) => s.id === id);
    if (!target) return;

    const isAdmin = currentUser.role_id === UserRole.ADMIN;
    const isOwningBendahara =
      currentUser.role_id === UserRole.BENDAHARA &&
      currentUser.skpd_id === target.skpd_id &&
      (target.status === SPMStatus.DRAFT ||
        target.status === SPMStatus.MENUNGGU_UPLOAD ||
        target.status === SPMStatus.REVISI_PPK);

    if (!isAdmin && !isOwningBendahara) return;

    const updatedSPMsList = spms.map((s) =>
      s.id === id ? { ...s, is_deleted: true, deleted_at: new Date().toISOString() } : s
    );

    const formatRupiah = (val: number) => {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
      }).format(val);
    };

    const newAudit: AuditTrail = {
      id: `A-DEL-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user_id: currentUser.id,
      user_nama: currentUser.nama_lengkap,
      role_nama: currentUser.role_id,
      action: "Hapus Data",
      details: `Menghapus Transaksi SPM nomor: ${target.nomor_spm} senilai ${formatRupiah(target.nominal)} (Status: ${target.status}) dari SKPD ${skpds.find((s) => s.id === target.skpd_id)?.nama_skpd || "Dinas Pemda"} secara Soft Delete.`
    };

    updateDatabase({
      spms: updatedSPMsList,
      audits: [newAudit, ...audits]
    });
  };

  const handleSaveAudit = (action: string, details: string) => {
    const validActions: AuditTrail["action"][] = [
      "Login",
      "Logout",
      "Tambah Data",
      "Edit Data",
      "Hapus Data",
      "Upload File",
      "Download File",
      "Approval",
      "Revisi/Penolakan"
    ];
    const mappedAction: AuditTrail["action"] = validActions.includes(action as AuditTrail["action"])
      ? (action as AuditTrail["action"])
      : action.includes("HAPUS")
        ? "Hapus Data"
        : action.includes("TAMBAH")
          ? "Tambah Data"
          : "Edit Data";

    const newAudit: AuditTrail = {
      id: `A-OP-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user_id: currentUser?.id || "SYS",
      user_nama: currentUser?.nama_lengkap || "System",
      role_nama: currentUser?.role_id || "ADMIN",
      action: mappedAction,
      details: details
    };
    updateDatabase({ audits: [newAudit, ...audits] });
  };

  const handleNavigateToSPMListFiltered = (statusToFilter?: SPMStatus) => {
    setSelectedSPMStatusFilter(statusToFilter || "ALL");
    setActiveView("spm_list");
    setIsMobileMenuOpen(false);
  };

  // Scope notifications to current user role & SKPD
  const visibleNotifications = currentUser
    ? notifications.filter((n) => {
        if (currentUser.role_id === UserRole.ADMIN) return true;
        if (n.role_target && n.role_target !== currentUser.role_id) return false;
        if (n.skpd_id && currentUser.role_id !== UserRole.BUD && n.skpd_id !== currentUser.skpd_id) {
          return false;
        }
        return true;
      })
    : [];

  const handleMarkVisibleNotificationsRead = () => {
    const visibleIds = new Set(visibleNotifications.map((n) => n.id));
    const updated = notifications.map((n) => (visibleIds.has(n.id) ? { ...n, read: true } : n));
    updateDatabase({ notifications: updated });
  };

  const handleLogin = (username: string) => {
    const lowerUsername = username.toLowerCase();
    let user = users.find((u) => u.username.toLowerCase() === lowerUsername);
    if (!user && lowerUsername === "admin") {
      user = users.find((u) => u.role_id === UserRole.ADMIN) || users[0];
    }

    if (!user) {
      return { ok: false, message: "Akun pengguna tidak ditemukan." };
    }
    if (!user.is_active) {
      return { ok: false, message: "Akun Anda sedang dinonaktifkan oleh Administrator." };
    }

    setCurrentUser(user);
    setIsLoggedIn(true);
    setShowLoginPage(false);
    setActiveView("dashboard");

    const newAudit: AuditTrail = {
      id: `A-LOG-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user_id: user.id,
      user_nama: user.nama_lengkap,
      role_nama: user.role_id,
      action: "Login",
      details: "Sukses masuk ke sistem."
    };
    updateDatabase({ audits: [newAudit, ...audits] });
    return { ok: true };
  };

  const handleLogout = () => {
    if (currentUser) {
      const logoutAudit: AuditTrail = {
        id: `A-OUT-${Date.now()}`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        user_id: currentUser.id,
        user_nama: currentUser.nama_lengkap,
        role_nama: currentUser.role_id,
        action: "Logout",
        details: "Keluar dari sesi sistem."
      };
      updateDatabase({ audits: [logoutAudit, ...audits] });
    }
    setIsLoggedIn(false);
    setShowLoginPage(false);
    setCurrentUser(null);
    setSelectedSPM(null);
    setEditingSPM(null);
    setShowNotificationDropdown(false);
    setActiveView("dashboard");
    setIsMobileMenuOpen(false);
  };

  if (!settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3 p-4">
          <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-semibold text-slate-600">Memuat Sistem e-SPM Pemerintah Daerah...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn || !currentUser) {
    if (!showLoginPage) {
      return (
        <LandingPage
          settings={settings}
          onEnterLogin={() => {
            setShowLoginPage(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      );
    }
    return (
      <Login
        onLogin={handleLogin}
        systemName={settings.nama_aplikasi}
        settings={settings}
        users={users}
        onBackToHome={() => {
          setShowLoginPage(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  const unreadNotifCount = visibleNotifications.filter((n) => !n.read).length;
  const activeSPMs = spms.filter((s) => !s.is_deleted);
  const scopedReportSPMs =
    currentUser.role_id === UserRole.ADMIN || currentUser.role_id === UserRole.BUD
      ? activeSPMs
      : activeSPMs.filter((s) => s.skpd_id === currentUser.skpd_id);

  return (
    <div
      id="app-wrapper"
      className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col font-sans text-slate-800 bg-slate-50 antialiased selection:bg-emerald-500 selection:text-white"
    >
      {/* 1. STATE EMBOSS TOP BAR */}
      <header
        id="state-emboss-navbar"
        className="relative z-30 w-full max-w-full bg-slate-900 border-b border-slate-800 text-white py-2.5 md:py-3.5 px-3 md:px-6 flex items-center justify-between gap-2 shadow-md"
      >
        <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
          <button
            type="button"
            aria-label="Buka menu navigasi"
            className="md:hidden p-2 -ml-1 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800 hover:text-white transition shrink-0 cursor-pointer"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="bg-emerald-700/90 rounded-lg border border-emerald-500/30 text-white flex items-center justify-center shadow-inner w-8 h-8 md:w-9 md:h-9 overflow-hidden shrink-0">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <LandmarkIcon className="h-4 w-4 md:h-5 md:w-5" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-xs sm:text-sm md:text-base font-extrabold text-white uppercase tracking-tight leading-tight truncate">
              {settings.pemerintah_daerah}
            </h1>
            <p className="text-[9px] md:text-[10px] text-emerald-400 font-bold uppercase tracking-wider truncate">
              BPKAD • {settings.nama_aplikasi}
            </p>
          </div>
        </div>

        {/* Notifications, Logout & User metadata */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 text-xs shrink-0">
          {/* Notifications Center Bell */}
          <div className="relative">
            <button
              id="btn-notif-bell"
              type="button"
              aria-label="Notifikasi Masuk"
              onClick={() => {
                setShowNotificationDropdown(!showNotificationDropdown);
                if (!showNotificationDropdown) {
                  handleMarkVisibleNotificationsRead();
                }
              }}
              className="p-2 min-h-[38px] min-w-[38px] hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition relative flex items-center justify-center cursor-pointer"
              title="Notifikasi Masuk"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full text-[9px] font-extrabold px-1 min-w-[16px] text-center border-2 border-slate-900 leading-tight">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {/* Dropdown panel — responsive on 360px screens */}
            {showNotificationDropdown && (
              <div
                id="notif-dropdown-list"
                className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-14 sm:top-full sm:mt-2 sm:w-80 bg-white rounded-xl border border-slate-200 shadow-xl py-1 z-50 text-xs text-slate-800 animate-fade-in divide-y divide-slate-100"
              >
                <div className="p-3 font-extrabold text-slate-700 uppercase tracking-wider select-none text-[10px] flex justify-between items-center bg-slate-50 rounded-t-xl">
                  <span>Pesan Log Notifikasi ({visibleNotifications.length})</span>
                  <button
                    type="button"
                    aria-label="Tutup notifikasi"
                    onClick={() => setShowNotificationDropdown(false)}
                    className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {visibleNotifications.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 italic">
                      Tidak ada pemberitahuan baru
                    </div>
                  ) : (
                    visibleNotifications.map((n) => {
                      let tagColor = "bg-slate-100 text-slate-600";
                      if (n.type === "success") tagColor = "bg-emerald-50 text-emerald-800";
                      if (n.type === "warning") tagColor = "bg-amber-50 text-amber-800";
                      if (n.type === "error") tagColor = "bg-red-50 text-red-800";

                      return (
                        <div key={n.id} className="p-3 hover:bg-slate-50 transition flex flex-col gap-1">
                          <div className="flex justify-between items-start gap-2">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${tagColor}`}>
                              {n.type.toUpperCase()}
                            </span>
                            <span className="text-[9px] text-slate-400 whitespace-nowrap">{n.timestamp}</span>
                          </div>
                          <h5 className="font-bold text-slate-800 mt-0.5">{n.title}</h5>
                          <p className="text-slate-600 leading-relaxed text-[11px] font-normal">{n.message}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Logout Button */}
          <button
            id="btn-logout-header"
            type="button"
            onClick={handleLogout}
            className="p-2 min-h-[38px] min-w-[38px] hover:bg-rose-500/20 rounded-lg text-slate-300 hover:text-rose-400 transition flex items-center justify-center cursor-pointer"
            title="Keluar"
            aria-label="Keluar dari sistem"
          >
            <LogOut className="h-4 w-4" />
          </button>

          <span className="text-slate-600 hidden sm:inline">|</span>

          {/* Current user info */}
          <div className="hidden sm:flex flex-col text-right min-w-0 max-w-[180px]">
            <span className="font-bold text-slate-100 leading-none truncate">
              {currentUser.nama_lengkap.split(" (")[0]}
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold mt-0.5 truncate">
              {currentUser.role_id} • {skpds.find((s) => s.id === currentUser.skpd_id)?.nama_skpd.replace(/^Dinas\s+/i, "") || "Administrator"}
            </span>
          </div>
        </div>
      </header>

      {/* 2. PERSISTENT INTERACTIVE SIMULATOR MULTI-ROLE SWITCHER */}
      <RoleSwitcher
        currentUser={currentUser}
        onUserChange={handleUserSessionChange}
        users={users}
        onResetData={handleResetSimulationData}
      />

      {/* 3. APP VIEW LAYOUT SHELL WITH SIDEBAR */}
      <div className="flex-1 flex flex-col md:flex-row min-w-0 w-full max-w-full">
        {/* Mobile drawer backdrop */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
        )}

        {/* Navigation Rail / Mobile Drawer */}
        <nav
          id="app-sidebar-nav"
          className={`w-[280px] max-w-[85vw] md:w-64 border-r border-slate-200 bg-white px-4 py-6 flex-col gap-1 md:h-auto md:shrink-0 transition-all z-50 ${
            isMobileMenuOpen ? "flex fixed inset-y-0 left-0 shadow-2xl overflow-y-auto md:relative md:shadow-none" : "hidden md:flex"
          }`}
        >
          <div className="md:hidden flex justify-between items-center px-2 mb-4 pb-3 border-b border-slate-100">
            <div className="min-w-0">
              <span className="font-bold text-sm text-slate-800 block truncate">Menu Navigasi</span>
              <span className="text-[10px] text-emerald-600 font-semibold block truncate">
                {currentUser.nama_lengkap.split(" (")[0]} ({currentUser.role_id})
              </span>
            </div>
            <button
              type="button"
              aria-label="Tutup menu navigasi"
              className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center bg-slate-100 text-slate-600 hover:text-slate-900 rounded-lg transition-colors cursor-pointer shrink-0"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2 block select-none">
            Menu Utama Aplikasi
          </span>

          <button
            id="nav-dashboard"
            type="button"
            onClick={() => {
              setActiveView("dashboard");
              setIsMobileMenuOpen(false);
              setSelectedSPM(null);
              setEditingSPM(null);
            }}
            className={`w-full min-h-[42px] py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
              activeView === "dashboard"
                ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            <span>Dashboard Otoritas</span>
          </button>

          <button
            id="nav-spm-list"
            type="button"
            onClick={() => {
              setActiveView("spm_list");
              setIsMobileMenuOpen(false);
              setSelectedSPM(null);
              setEditingSPM(null);
              setSelectedSPMStatusFilter("ALL");
            }}
            className={`w-full min-h-[42px] py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
              activeView === "spm_list" || activeView === "spm_form" || activeView === "spm_detail"
                ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
            }`}
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span>Dokumen Transaksi SPM</span>
          </button>

          <button
            id="nav-laporan"
            type="button"
            onClick={() => {
              setActiveView("laporan");
              setIsMobileMenuOpen(false);
              setSelectedSPM(null);
              setEditingSPM(null);
            }}
            className={`w-full min-h-[42px] py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
              activeView === "laporan"
                ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
            }`}
          >
            <FileBarChart className="h-4 w-4 shrink-0" />
            <span>Cetak Rekap Laporan</span>
          </button>

          {/* ADMIN & BUD NAVIGATION */}
          {(currentUser.role_id === UserRole.ADMIN || currentUser.role_id === UserRole.BUD) && (
            <>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3 mt-6 mb-2 block select-none">
                Pengawasan &amp; Master Data
              </span>

              {currentUser.role_id === UserRole.ADMIN && (
                <button
                  id="nav-master-data"
                  type="button"
                  onClick={() => {
                    setActiveView("master_data");
                    setIsMobileMenuOpen(false);
                    setSelectedSPM(null);
                    setEditingSPM(null);
                  }}
                  className={`w-full min-h-[42px] py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
                    activeView === "master_data"
                      ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                  }`}
                >
                  <Landmark className="h-4 w-4 shrink-0" />
                  <span>Master Data System</span>
                </button>
              )}

              <button
                id="nav-audit-trail"
                type="button"
                onClick={() => {
                  setActiveView("audit_trail");
                  setIsMobileMenuOpen(false);
                  setSelectedSPM(null);
                  setEditingSPM(null);
                }}
                className={`w-full min-h-[42px] py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
                  activeView === "audit_trail"
                    ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                }`}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Audit Trail Keamanan</span>
              </button>
            </>
          )}

          {/* Mode indicator */}
          <div className="mt-auto pt-6 border-t border-slate-100 text-xs text-slate-400 p-2.5 flex justify-between items-center">
            <div>
              <span>Mode Penyimpanan</span>
              <span className="text-[10px] font-bold block text-emerald-600">Simulasi Lokal (Siap Supabase)</span>
            </div>
          </div>
        </nav>

        {/* 4. MAIN DYNAMIC WORKSPACE PANEL */}
        <main
          id="app-workspace-panel"
          className="flex-1 min-w-0 w-full max-w-7xl mx-auto p-3 sm:p-5 md:p-6 lg:p-8 overflow-x-hidden transition-all duration-300"
        >
          {/* Dashboard View */}
          {activeView === "dashboard" && (
            <Dashboard
              currentUser={currentUser}
              skpds={skpds}
              spms={activeSPMs}
              onNavigateToSPMList={handleNavigateToSPMListFiltered}
            />
          )}

          {/* SPM LIST VIEW */}
          {activeView === "spm_list" && (
            <SPMList
              currentUser={currentUser}
              skpds={skpds}
              spms={activeSPMs}
              onAddNewSPM={() => {
                setEditingSPM(null);
                setActiveView("spm_form");
              }}
              onEditSPM={(s) => {
                setEditingSPM(s);
                setActiveView("spm_form");
              }}
              onDeleteSPM={handleDeleteSPM}
              onSelectSPMDetail={(s) => {
                setSelectedSPM(s);
                setActiveView("spm_detail");
              }}
              initialStatusFilter={selectedSPMStatusFilter}
              settings={settings}
              kategoriSpms={kategoriSpms}
            />
          )}

          {/* SPM FORM VIEW (Add / Edit) */}
          {activeView === "spm_form" && (
            <SPMForm
              currentUser={currentUser}
              skpds={skpds}
              editingSPM={editingSPM}
              onSave={handleSaveSPM}
              onCancel={() => {
                setActiveView("spm_list");
                setIsMobileMenuOpen(false);
              }}
              settings={settings}
              kategoriSpms={kategoriSpms}
              sumberDanas={sumberDanas}
              jenisDokumens={jenisDokumens}
              bankPencairans={bankPencairans}
            />
          )}

          {/* SPM DETAIL VIEW & ACTIVE EVALUATION PIPELINE */}
          {activeView === "spm_detail" && selectedSPM && (
            <SPMDetail
              currentUser={currentUser}
              skpds={skpds}
              spm={selectedSPM}
              onUpdateSPM={handleUpdateSPMDetailActions}
              onBack={() => {
                setActiveView("spm_list");
                setIsMobileMenuOpen(false);
              }}
              settings={settings}
            />
          )}

          {/* MASTER DATA MANAGEMENT VIEW */}
          {activeView === "master_data" && currentUser.role_id === UserRole.ADMIN && (
            <AdminMasterData
              skpds={skpds}
              users={users}
              pejabats={pejabats}
              settings={settings}
              spms={spms}
              onUpdateSKPD={(updatedSKPDs) => updateDatabase({ skpds: updatedSKPDs })}
              onUpdateUsers={(updatedUsers) => updateDatabase({ users: updatedUsers })}
              onUpdatePejabat={(updatedPejabat) => updateDatabase({ pejabats: updatedPejabat })}
              onUpdateSettings={(updatedSettings) => updateDatabase({ settings: updatedSettings })}
              onUpdateSpms={(updatedSpms) => updateDatabase({ spms: updatedSpms })}
              onAddAudit={handleSaveAudit}
              kategoriSpms={kategoriSpms}
              sumberDanas={sumberDanas}
              jenisDokumens={jenisDokumens}
              bankPencairans={bankPencairans}
              onUpdateKategoriSpms={(updated) => updateDatabase({ kategoriSpms: updated })}
              onUpdateSumberDanas={(updated) => updateDatabase({ sumberDanas: updated })}
              onUpdateJenisDokumens={(updated) => updateDatabase({ jenisDokumens: updated })}
              onUpdateBankPencairans={(updated) => updateDatabase({ bankPencairans: updated })}
            />
          )}

          {/* AUDIT TRAIL FORENSIC VIEW */}
          {activeView === "audit_trail" &&
            (currentUser.role_id === UserRole.ADMIN || currentUser.role_id === UserRole.BUD) && (
              <AuditTrailView audits={audits} />
            )}

          {/* REPORTS PRINT VIEWS */}
          {activeView === "laporan" && (
            <LaporanView spms={scopedReportSPMs} skpds={skpds} settings={settings} />
          )}
        </main>
      </div>

      {/* 5. FOOTER */}
      <footer
        id="app-system-footer"
        className="w-full bg-slate-900 text-slate-400 border-t border-slate-800 text-[11px] py-4 px-4 sm:px-6 text-center flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5"
      >
        <span>
          © 2026 {settings.nama_aplikasi} {settings.pemerintah_daerah} • BPKAD. Seluruh hak cipta dilindungi.
        </span>
        <span className="text-[10px] text-slate-500 font-mono">
          Version 4.2.0-DigitalGov
        </span>
      </footer>
    </div>
  );
}
