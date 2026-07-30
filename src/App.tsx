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

import { LayoutDashboard, FileText, Landmark, ShieldCheck, FileBarChart, Bell, LogOut, ChevronRight, Menu, X, LandmarkIcon, Sun, Moon } from "lucide-react";

type ActiveView = "dashboard" | "spm_list" | "spm_form" | "spm_detail" | "master_data" | "audit_trail" | "laporan";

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

  // Layout View States
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedSPMStatusFilter, setSelectedSPMStatusFilter] = useState<SPMStatus | "ALL">("ALL");
  const [editingSPM, setEditingSPM] = useState<SPM | null>(null);
  const [selectedSPM, setSelectedSPM] = useState<SPM | null>(null);
  
  // Theme state (persistent)
  const [theme, setTheme] = useState<"light" | "dark">(
    () => (localStorage.getItem("spm-theme") as "light" | "dark") || "light"
  );

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("spm-theme", nextTheme);
  };
  
  // Notification bells
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  // Sync currentUser with users database in real time
  useEffect(() => {
    if (currentUser && users.length > 0) {
      const freshUser = users.find((u) => u.id === currentUser.id);
      if (freshUser) {
        if (freshUser.is_active !== currentUser.is_active || freshUser.role_id !== currentUser.role_id || freshUser.nama_lengkap !== currentUser.nama_lengkap) {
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
    
    // Auto-navigate to dashboard upon switching roles
    setActiveView("dashboard"); setIsMobileMenuOpen(false);
    setSelectedSPM(null);
    setEditingSPM(null);

    // Append Audit Trail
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

  // Reset entire mock dataset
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
    
    // Reload
    window.location.reload();
  };

  // Save/Create SPM (Transaction Handler)
  const handleSaveSPM = (savedSPM: SPM) => {
    const exists = spms.some((s) => s.id === savedSPM.id);
    let updatedSPMsList: SPM[] = [];
    let logDetail = "";

    if (exists) {
      updatedSPMsList = spms.map((s) => (s.id === savedSPM.id ? savedSPM : s));
      logDetail = `Pembaruan data draf pengajuan SPM nomor: ${savedSPM.nomor_spm}`;
    } else {
      updatedSPMsList = [savedSPM, ...spms];
      logDetail = `Membuat draf pengajuan SPM baru nomor: ${savedSPM.nomor_spm}`;
    }

    // Append audit log
    const newAudit: AuditTrail = {
      id: `A-TRX-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user_id: currentUser?.id || "SYS",
      user_nama: currentUser?.nama_lengkap || "System",
      role_nama: currentUser?.role_id || "ADMIN",
      action: exists ? "Edit Data" : "Tambah Data",
      details: logDetail
    };

    // Append notification if submittable status or draft
    const newNotif: Notification[] = [];
    if (!exists) {
      newNotif.push({
        id: `N-NEW-${Date.now()}`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
        title: "Draf SPM Ditambahkan",
        message: `Draf SPM ${savedSPM.nomor_spm} berhasil ditambahkan oleh ${currentUser?.nama_lengkap}.`,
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

    // Close screen
    setEditingSPM(null);
    setActiveView("spm_list"); setIsMobileMenuOpen(false);
  };

  // Update of SPM From Detail Actions (Approve/Reject File Verify/SP2D print)
  const handleUpdateSPMDetailActions = (updatedSpm: SPM, actionLogMessage: string) => {
    const updatedSPMsList = spms.map((s) => (s.id === updatedSpm.id ? updatedSpm : s));

    // Audit logs entry
    const isApprovalType = actionLogMessage.toLowerCase().includes("setuju") || actionLogMessage.toLowerCase().includes("sahkan");
    const isRejectionType = actionLogMessage.toLowerCase().includes("tolak") || actionLogMessage.toLowerCase().includes("revisi");

    const newAudit: AuditTrail = {
      id: `A-V-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user_id: currentUser?.id || "SYS",
      user_nama: currentUser?.nama_lengkap || "System",
      role_nama: currentUser?.role_id || "SYSTEM",
      action: isApprovalType ? "Approval" : isRejectionType ? "Revisi/Penolakan" : "Edit Data",
      details: `${actionLogMessage} pada berkas SPM ${updatedSpm.nomor_spm}`
    };

    // Construct trigger-based real notifications
    const newNotifications: Notification[] = [];
    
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
        message: `Pihak Kuasa BUD mengembalikan berkas SPM No ${updatedSpm.nomor_spm}: Periksa kelengkapan dinas.`,
        read: false,
        type: "error",
        skpd_id: updatedSpm.skpd_id,
        role_target: UserRole.BENDAHARA
      });
    } else if (updatedSpm.status === SPMStatus.SELESAI || updatedSpm.status === SPMStatus.SP2D_TERBIT) {
      newNotifications.push({
        id: `N-V-${Date.now()}`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
        title: "SP2D Dana Terbit & Cair!",
        message: `Lunas! Lembar SP2D No ${updatedSpm.nomor_sp2d} ditandatangani, dana cair ke penerima.`,
        read: false,
        type: "success"
      });
    }

    updateDatabase({
      spms: updatedSPMsList,
      audits: [newAudit, ...audits],
      notifications: newNotifications.length > 0 ? [...newNotifications, ...notifications] : notifications
    });

    // Sync selected SPM reference
    setSelectedSPM(updatedSpm);
  };

  // Delete draft/all SPM (Bendahara & Administrator Action - uses soft delete)
  const handleDeleteSPM = (id: string) => {
    const target = spms.find((s) => s.id === id);
    if (!target) return;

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
      user_id: currentUser?.id || "SYS",
      user_nama: currentUser?.nama_lengkap || "System",
      role_nama: currentUser?.role_id || "ADMIN",
      action: "Hapus Data",
      details: `Menghapus Transaksi SPM nomor: ${target.nomor_spm} senilai ${formatRupiah(target.nominal)} (Status: ${target.status}) dari SKPD ${skpds.find(s=>s.id === target.skpd_id)?.nama_skpd || "Dinas Pemda"} secara Soft Delete.`
    };

    // Save
    updateDatabase({
      spms: updatedSPMsList,
      audits: [newAudit, ...audits]
    });
  };

  const handleSaveAudit = (action: AuditTrail["action"], details: string) => {
    const newAudit: AuditTrail = {
      id: `A-OP-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user_id: currentUser?.id || "SYS",
      user_nama: currentUser?.nama_lengkap || "System",
      role_nama: currentUser?.role_id || "ADMIN",
      action: action,
      details: details
    };
    updateDatabase({ audits: [newAudit, ...audits] });
  };

  // Nav helper from dashboard card clicks
  const handleNavigateToSPMListFiltered = (statusToFilter?: SPMStatus) => {
    setSelectedSPMStatusFilter(statusToFilter || "ALL");
    setActiveView("spm_list"); setIsMobileMenuOpen(false);
  };

  // Quick read notifications
  const handleMarkNotificationsRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    updateDatabase({ notifications: updated });
  };

  const handleLogin = (username: string) => {
    let user = users.find(u => u.username === username);
    if (!user && username === 'admin') {
       user = users.find(u => u.role_id === UserRole.ADMIN) || users[0];
    }
    
    if (user) {
      setCurrentUser(user);
      setIsLoggedIn(true);

      const newAudit: AuditTrail = {
        id: `A-LOG-${Date.now()}`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
        user_id: user.id,
        user_nama: user.nama_lengkap,
        role_nama: user.role_id,
        action: "Login",
        details: `Sukses masuk ke sistem.`
      };
      updateDatabase({ audits: [newAudit, ...audits] });
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setActiveView("dashboard"); setIsMobileMenuOpen(false);
  };

  if (!settings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-800">
        <div className="text-center space-y-3">
          <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Memuat Sistem e-SPM Pemerintah Daerah...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn || !currentUser) {
    return <Login onLogin={handleLogin} systemName={settings.nama_aplikasi} theme={theme} settings={settings} />;
  }

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div id="app-wrapper" className="min-h-screen flex flex-col font-sans text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-950 antialiased selection:bg-emerald-500 selection:text-white"
        
      >
      
      {/* 1. STATE EMBOSS TOP BAR */}
      <header id="state-emboss-navbar" className="relative z-30 bg-slate-900 dark:bg-black border-b border-slate-900 dark:border-slate-800 text-white py-2.5 md:py-3.5 px-3 md:px-6 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2 md:gap-3">
          <div className="bg-emerald-700/80 rounded-lg border border-emerald-500/30 text-white flex items-center justify-center shadow-inner w-7 h-7 md:w-9 md:h-9 overflow-hidden shrink-0">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <LandmarkIcon className="h-4 w-4 md:h-5 md:w-5" />
            )}
          </div>
          <div>
            <h1 className="text-xs md:text-sm font-extrabold text-white uppercase tracking-tight sm:text-base leading-tight">
              {settings.pemerintah_daerah}
            </h1>
            <p className="text-[8px] md:text-[10px] text-emerald-400 font-bold uppercase tracking-wider mt-0 md:mt-0.5 max-w-[150px] sm:max-w-[250px] md:max-w-none truncate md:whitespace-normal">
              Badan Pengelolaan Keuangan dan Aset Daerah (BPKAD) • {settings.nama_aplikasi}
            </p>
          </div>
        </div>

        {/* Notif, User metadata and dropdown panel */}
        <div className="flex items-center gap-3 text-xs">
          <button className="md:hidden p-2 text-slate-300 hover:text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          
          {/* Notifications Center Bell */}
          <div className="relative">
            <button
              id="btn-notif-bell"
              onClick={() => {
                setShowNotificationDropdown(!showNotificationDropdown);
                if (!showNotificationDropdown) {
                  // auto-mark as read
                  handleMarkNotificationsRead();
                }
              }}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-350 hover:text-white transition relative flex items-center cursor-pointer"
              title="Notifikasi Masuk"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-650 bg-red-650 bg-red-600 text-white rounded-full text-[9px] font-extrabold px-1 min-w-[15px] text-center border-2 border-slate-900 leading-tight">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {/* Dropdown panel */}
            {showNotificationDropdown && (
              <div id="notif-dropdown-list" className="absolute right-0 mt-2.5 w-80 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50 text-xs text-slate-850 animate-fade-in divide-y divide-slate-100">
                <div className="p-3 font-extrabold text-slate-700 dark:text-slate-200 uppercase tracking-wider select-none text-[10px] flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                  <span>Pesan Log Notifikasi ({notifications.length})</span>
                  <button onClick={() => setShowNotificationDropdown(false)} className="text-slate-400 hover:text-slate-600 dark:text-slate-300"><X className="h-3.5 w-3.5" /></button>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 italic">
                      Tidak ada pemberitahuan baru
                    </div>
                  ) : (
                    notifications.map((n) => {
                      let tagColor = "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300";
                      if (n.type === "success") tagColor = "bg-emerald-50 text-emerald-800";
                      if (n.type === "warning") tagColor = "bg-amber-50 text-amber-800";
                      if (n.type === "error") tagColor = "bg-red-50 text-red-800";

                      return (
                        <div key={n.id} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition flex flex-col gap-1">
                          <div className="flex justify-between items-start">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${tagColor}`}>
                              {n.type.toUpperCase()}
                            </span>
                            <span className="text-[9px] text-slate-400">{n.timestamp}</span>
                          </div>
                          <h5 className="font-bold text-slate-800 dark:text-slate-100 mt-1">{n.title}</h5>
                          <p className="text-slate-550 leading-relaxed text-[11px] font-normal">{n.message}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggler Button */}
          <button
            id="btn-theme-toggle"
            onClick={toggleTheme}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-350 hover:text-white transition flex items-center cursor-pointer"
            title={theme === "light" ? "Mode Malam" : "Mode Terang"}
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="p-1.5 hover:bg-rose-500/20 rounded-lg text-slate-350 hover:text-rose-400 transition flex items-center cursor-pointer"
            title="Keluar"
          >
            <LogOut className="h-4 w-4" />
          </button>

          <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">|</span>

          {/* Current simulation user info */}
          <div className="hidden sm:flex flex-col text-right">
            <span className="font-bold text-slate-200 leading-none">{currentUser.nama_lengkap.split(" (")[0]}</span>
            <span className="text-[10px] text-emerald-400 font-semibold mt-0.5">{currentUser.role_id} • {skpds.find(s => s.id === currentUser.skpd_id)?.nama_skpd.split("Dinas ")[1] || "Administrator"}</span>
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
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Navigation Rail / Sidebar */}
        {isMobileMenuOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>}
        <nav id="app-sidebar-nav" className={`w-[280px] md:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-6 flex-col gap-1 md:h-auto md:shrink-0 transition-all z-50 ${isMobileMenuOpen ? "flex fixed inset-y-0 left-0 shadow-2xl md:relative md:shadow-none" : "hidden md:flex"}`}>
          
          
          <div className="md:hidden flex justify-between items-center px-3 mb-4 mt-2">
            <span className="font-bold text-slate-800 dark:text-white">Menu Navigasi</span>
            <button className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors cursor-pointer" onClick={() => setIsMobileMenuOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2 block select-none">
            Menu Utama Aplikasi
          </span>

          <button
            id="nav-dashboard"
            onClick={() => { setActiveView("dashboard"); setIsMobileMenuOpen(false); setSelectedSPM(null); setEditingSPM(null); }}
            className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
              activeView === "dashboard"
                ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white border border-transparent"
            }`}
          >
            <LayoutDashboard className="h-4.5 w-4.5 shrink-0" />
            <span>Dashboard Otoritas</span>
          </button>

          <button
            id="nav-spm-list"
            onClick={() => { setActiveView("spm_list"); setIsMobileMenuOpen(false); setSelectedSPM(null); setEditingSPM(null); setSelectedSPMStatusFilter("ALL"); }}
            className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
              activeView === "spm_list" || activeView === "spm_form" || activeView === "spm_detail"
                ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white border border-transparent"
            }`}
          >
            <FileText className="h-4.5 w-4.5 shrink-0" />
            <span>Dokumen Transaksi SPM</span>
          </button>

          <button
            id="nav-laporan"
            onClick={() => { setActiveView("laporan"); setIsMobileMenuOpen(false); setSelectedSPM(null); setEditingSPM(null); }}
            className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
              activeView === "laporan"
                ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white border border-transparent"
            }`}
          >
            <FileBarChart className="h-4.5 w-4.5 shrink-0" />
            <span>Cetak Rekap Laporan</span>
          </button>

          {/* ADMIN-ONLY NAVIGATION RAILS */}
          {(currentUser.role_id === UserRole.ADMIN || currentUser.role_id === UserRole.BUD) && (
            <>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3 mt-6 mb-2 block select-none">
                Pengawasan & Master Data
              </span>

              {currentUser.role_id === UserRole.ADMIN && (
                <button
                  id="nav-master-data"
                  onClick={() => { setActiveView("master_data"); setIsMobileMenuOpen(false); setSelectedSPM(null); setEditingSPM(null); }}
                  className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
                    activeView === "master_data"
                      ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white border border-transparent"
                  }`}
                >
                  <Landmark className="h-4.5 w-4.5 shrink-0" />
                  <span>Master Data System</span>
                </button>
              )}

              <button
                id="nav-audit-trail"
                onClick={() => { setActiveView("audit_trail"); setIsMobileMenuOpen(false); setSelectedSPM(null); setEditingSPM(null); }}
                className={`w-full py-2.5 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer text-left ${
                  activeView === "audit_trail"
                    ? "bg-emerald-50 text-emerald-700 shadow-xs border border-emerald-100"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white border border-transparent"
                }`}
              >
                <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
                <span>Audit Trail Keamanan</span>
              </button>
            </>
          )}

          {/* Logout Indicator */}
          <div className="mt-auto pt-6 border-t border-slate-100 text-xs text-slate-400 p-2.5 flex justify-between items-center">
            <div>
              <span>Simulasi Mode</span>
              <span className="text-[10px] font-bold block text-emerald-600">e-SPM Persisten</span>
            </div>
          </div>
        </nav>

        {/* 4. MAIN DYNAMIC WORKSPACE PANEL */}
        <main id="app-workspace-panel" className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full transition-all duration-300">
          
          {/* Dashboard View */}
          {activeView === "dashboard" && (
            <Dashboard
              currentUser={currentUser}
              skpds={skpds}
              spms={spms.filter((s) => !s.is_deleted)}
              onNavigateToSPMList={handleNavigateToSPMListFiltered}
            />
          )}

          {/* SPM LIST VIEW */}
          {activeView === "spm_list" && (
            <SPMList
              currentUser={currentUser}
              skpds={skpds}
              spms={spms.filter((s) => !s.is_deleted)}
              onAddNewSPM={() => { setEditingSPM(null); setActiveView("spm_form"); }}
              onEditSPM={(s) => { setEditingSPM(s); setActiveView("spm_form"); }}
              onDeleteSPM={handleDeleteSPM}
              onSelectSPMDetail={(s) => { setSelectedSPM(s); setActiveView("spm_detail"); }}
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
              onCancel={() => { setActiveView("spm_list"); setIsMobileMenuOpen(false); }}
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
              onBack={() => { setActiveView("spm_list"); setIsMobileMenuOpen(false); }}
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
          {activeView === "audit_trail" && (currentUser.role_id === UserRole.ADMIN || currentUser.role_id === UserRole.BUD) && (
            <AuditTrailView audits={audits} />
          )}

          {/* REPORTS PRINT VIEWS */}
          {activeView === "laporan" && (
            <LaporanView spms={spms.filter((s) => !s.is_deleted)} skpds={skpds} settings={settings} />
          )}

        </main>
      </div>

      {/* 5. FOOTER */}
      <footer id="app-system-footer" className="bg-slate-900 text-slate-400 border-t border-slate-800 text-[11px] py-4 px-6 text-center sm:flex sm:justify-between sm:items-center">
        <span>© 2026 {settings.nama_aplikasi} {settings.pemerintah_daerah} • Dinas Keuangan & Kas Umum Daerah. Seluruh hak cipta dilindungi.</span>
        <span className="mt-1 sm:mt-0 block text-[10px] text-slate-500 dark:text-slate-400 font-mono">
          Handled by Cloud Run Infrastructure Secure Client • Version 4.1.2-DigitalGov
        </span>
      </footer>

      </div>
    </div>
  );
}
