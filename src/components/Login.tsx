/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Landmark,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Shield,
  FileCheck2,
  Clock,
} from "lucide-react";
import { signInWithPopup, User as FirebaseUser } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";
import { SystemSettings, User as AppUser } from "../types";

interface LoginProps {
  onLogin: (username: string) => { ok: boolean; message?: string } | void;
  onGoogleLogin?: (fbUser: FirebaseUser) => Promise<{ ok: boolean; message?: string }>;
  systemName: string;
  settings: SystemSettings;
  users?: AppUser[];
  onBackToHome?: () => void;
}

const PREVIEW_STAGES = [
  { code: "01", label: "Pengajuan SPM", status: "Terstruktur" },
  { code: "02", label: "Verifikasi PPK", status: "Berjenjang" },
  { code: "03", label: "Validasi BUD", status: "Terdokumentasi" },
  { code: "04", label: "Penerbitan SP2D", status: "Siap Arsip" },
];

export function Login({ onLogin, onGoogleLogin, settings, users = [], onBackToHome }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});
  const [success, setSuccess] = useState(false);

  const handleGoogleSignIn = async () => {
    if (isLoading || isGoogleLoading || success || !onGoogleLogin) return;
    setError("");
    setFieldErrors({});
    setIsGoogleLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const result = await onGoogleLogin(cred.user);
      if (!result.ok) {
        setError(result.message || "Gagal masuk dengan akun Google.");
        setIsGoogleLoading(false);
        return;
      }
      setSuccess(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("popup-closed-by-user") || msg.includes("cancelled-popup-request")) {
        setError("Jendela masuk Google ditutup sebelum proses selesai.");
      } else {
        setError("Gagal menghubungkan akun Google ke Firebase. Silakan coba kembali.");
      }
      setIsGoogleLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();

  const {
    nama_aplikasi = "e-SPM",
    pemerintah_daerah = "Pemerintah Daerah",
    tahun_anggaran = currentYear,
    logo_url,
  } = settings || {};

  useEffect(() => {
    const savedUser = localStorage.getItem("spm-remember-me");
    if (savedUser) {
      setUsername(savedUser);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || success) return;

    setError("");
    const nextFieldErrors: { username?: string; password?: string } = {};
    const trimmedUsername = username.trim().toLowerCase();

    if (!trimmedUsername) {
      nextFieldErrors.username = "Identitas pengguna wajib diisi.";
    }
    if (!password.trim()) {
      nextFieldErrors.password = "Kata sandi wajib diisi.";
    }

    if (nextFieldErrors.username || nextFieldErrors.password) {
      setFieldErrors(nextFieldErrors);
      setError("Mohon lengkapi identitas pengguna dan kata sandi terlebih dahulu.");
      return;
    }

    setFieldErrors({});
    setIsLoading(true);

    setTimeout(() => {
      // Simulation authentication: verify user exists and is active.
      // Production deployment must delegate credential verification to Supabase Auth.
      const matchedUser = users.find((u) => u.username.toLowerCase() === trimmedUsername);

      if (trimmedUsername === "admin" && password === "admin123") {
        if (matchedUser && !matchedUser.is_active) {
          setError("Akun administrator ini sedang dinonaktifkan. Silakan hubungi pengelola sistem.");
          setIsLoading(false);
          return;
        }
        if (rememberMe) {
          localStorage.setItem("spm-remember-me", trimmedUsername);
        } else {
          localStorage.removeItem("spm-remember-me");
        }
        setSuccess(true);
        setTimeout(() => {
          const result = onLogin(trimmedUsername);
          if (result && result.ok === false) {
            setSuccess(false);
            setError(result.message || "Gagal masuk ke sistem. Silakan coba kembali.");
            setIsLoading(false);
          }
        }, 450);
        return;
      }

      if (matchedUser && password.trim().length >= 4) {
        if (!matchedUser.is_active) {
          setError("Akun Anda sedang dinonaktifkan oleh Administrator. Silakan hubungi unit BPKAD.");
          setIsLoading(false);
          return;
        }
        if (rememberMe) {
          localStorage.setItem("spm-remember-me", trimmedUsername);
        } else {
          localStorage.removeItem("spm-remember-me");
        }
        setSuccess(true);
        setTimeout(() => {
          const result = onLogin(matchedUser.username);
          if (result && result.ok === false) {
            setSuccess(false);
            setError(result.message || "Gagal masuk ke sistem. Silakan coba kembali.");
            setIsLoading(false);
          }
        }, 450);
        return;
      }

      setError(
        "Identitas pengguna atau kata sandi tidak sesuai. Periksa kembali data yang Anda masukkan."
      );
      setIsLoading(false);
    }, 550);
  };

  return (
    <div
      className="min-h-[100dvh] w-full max-w-full overflow-x-hidden grid grid-cols-1 lg:grid-cols-12 bg-[#F7F8FA] text-[#0B1F3A] antialiased selection:bg-[#1D4ED8] selection:text-white"
      style={{ fontFamily: "var(--font-gov)" }}
    >
      {/* LEFT COLUMN — Institutional Branding & System Information (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative flex-col justify-between bg-[#0B1F3A] text-white p-10 xl:p-14 overflow-hidden">
        {/* Subtle architectural line grid */}
        <div className="absolute inset-0 opacity-[0.045] pointer-events-none" aria-hidden="true">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="gov-login-grid" width="48" height="48" patternUnits="userSpaceOnUse">
                <path d="M 48 0 L 0 0 0 48" fill="none" stroke="white" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#gov-login-grid)" />
          </svg>
        </div>

        {/* Top Brand Lockup */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 overflow-hidden">
              {logo_url ? (
                <img
                  src={logo_url}
                  alt={`Logo ${nama_aplikasi}`}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Landmark className="h-5 w-5 text-[#C59B52]" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-base font-bold tracking-tight text-white truncate">
                Sistem Informasi SPM &amp; SP2D
              </p>
              <p className="text-xs text-slate-300 truncate">
                {pemerintah_daerah} · Tahun Anggaran {tahun_anggaran}
              </p>
            </div>
          </div>
        </div>

        {/* Center Editorial Copy + Restrained Document Flow Preview */}
        <div className="relative z-10 max-w-xl my-auto py-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#C59B52]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                Portal Layanan Keuangan Daerah
              </span>
            </div>
            <h1 className="text-3xl xl:text-[2.65rem] font-bold tracking-[-0.025em] leading-[1.14] text-white [text-wrap:balance]">
              Layanan Keuangan Daerah dalam Satu Sistem Terintegrasi
            </h1>
            <p className="text-[15px] text-slate-300 leading-[1.7] max-w-lg">
              Mendukung pengelolaan pengajuan, pemeriksaan kelengkapan, verifikasi, validasi, dan pencairan Surat Perintah Membayar (SPM) hingga penerbitan SP2D secara tertib dan terdokumentasi.
            </p>
          </div>

          {/* Clean Illustrative Administrative Document Card (Dummy Data Only) */}
          <div className="rounded-lg border border-white/15 bg-[#10294A] overflow-hidden">
            <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-white">
                <FileCheck2 className="h-4 w-4 text-[#C59B52]" aria-hidden="true" />
                Ringkasan Alur Dokumen
              </span>
              <span className="text-[11px] text-slate-400">Ilustrasi · Data Contoh</span>
            </div>
            <div className="divide-y divide-white/10">
              {PREVIEW_STAGES.map((stage) => (
                <div
                  key={stage.code}
                  className="px-5 py-3 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono font-semibold text-[#C59B52] tabular-nums shrink-0">
                      {stage.code}
                    </span>
                    <span className="font-medium text-slate-100 truncate">{stage.label}</span>
                  </div>
                  <span className="text-slate-400 shrink-0">{stage.status}</span>
                </div>
              ))}
            </div>
            <div className="px-5 py-2.5 bg-white/[0.03] border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Nomor contoh: CONTOH/SPM/{tahun_anggaran}
              </span>
              <span className="font-mono tabular-nums">BPKAD</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed max-w-lg">
            <Shield className="h-4 w-4 text-[#C59B52] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Sistem ini diperuntukkan khusus bagi pengguna yang memiliki akun aktif dan hak akses resmi di lingkungan {pemerintah_daerah}.
            </p>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="relative z-10 text-xs text-slate-400 flex items-center justify-between gap-4 border-t border-white/10 pt-5 tabular-nums">
          <span>© {currentYear} Sistem Informasi SPM &amp; SP2D · {pemerintah_daerah}</span>
          <span className="text-slate-500">Portal Resmi</span>
        </div>
      </aside>

      {/* RIGHT COLUMN — Login Form Surface */}
      <main className="lg:col-span-6 xl:col-span-5 min-w-0 flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-10 lg:px-12 lg:py-10 bg-white lg:border-l lg:border-slate-200">
        {/* Top Utility Row */}
        <div className="w-full max-w-[420px] mx-auto flex items-center justify-between gap-2 min-h-[36px]">
          {onBackToHome ? (
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 min-h-[40px] -ml-2 px-2 rounded-md text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </button>
          ) : (
            <span />
          )}
          <span className="text-[11px] font-medium text-slate-400 tabular-nums">
            TA {tahun_anggaran}
          </span>
        </div>

        {/* Center Form Block */}
        <div className="w-full max-w-[420px] mx-auto my-auto py-8 sm:py-10">
          {/* Compact Mobile-Only Branding */}
          <div className="lg:hidden flex items-center gap-3 pb-6 mb-6 border-b border-slate-200">
            <div className="h-10 w-10 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center shrink-0 overflow-hidden">
              {logo_url ? (
                <img
                  src={logo_url}
                  alt={`Logo ${nama_aplikasi}`}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Landmark className="h-5 w-5 text-[#C59B52]" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-[#0B1F3A] truncate">
                Sistem Informasi SPM &amp; SP2D
              </p>
              <p className="text-xs text-slate-500 truncate">{pemerintah_daerah}</p>
            </div>
          </div>

          {/* Form Header */}
          <div className="space-y-2 mb-7">
            <h2 className="text-2xl sm:text-[1.75rem] font-bold tracking-[-0.02em] text-[#0B1F3A]">
              Selamat Datang Kembali
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Silakan masuk menggunakan akun yang telah terdaftar untuk melanjutkan.
            </p>
          </div>

          {/* Google Sign-In (Connected to Cloud Firestore) */}
          {onGoogleLogin && (
            <div className="mb-6 space-y-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isLoading || isGoogleLoading || success}
                className="w-full min-h-[48px] px-5 py-3 rounded-md bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#16335B] active:translate-y-px transition-all duration-150 disabled:opacity-70 disabled:pointer-events-none flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
              >
                {isGoogleLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Menghubungkan ke Firestore...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#FFFFFF"
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                      />
                    </svg>
                    <span>Masuk dengan Google (Firestore)</span>
                  </>
                )}
              </button>
              <div className="relative flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="shrink-0 px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Atau Simulasi Lokal
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Alert Messages */}
            {error && (
              <div
                role="alert"
                className="rounded-md border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs sm:text-[13px] font-medium text-rose-800 flex items-start gap-2.5 gov-panel-switch"
              >
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">{error}</p>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-md border border-blue-200 bg-blue-50 px-3.5 py-3 text-xs sm:text-[13px] font-medium text-[#0B1F3A] flex items-center gap-2.5 gov-panel-switch"
              >
                <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                <p>Berhasil masuk. Mengarahkan ke ruang kerja Anda...</p>
              </div>
            )}

            {/* Username / Identity Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-username"
                className="block text-[13px] font-semibold text-[#0B1F3A]"
              >
                Identitas Pengguna (Username)
              </label>
              <div className="relative">
                <span
                  className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400"
                  aria-hidden="true"
                >
                  <User className="h-4 w-4" />
                </span>
                <input
                  id="login-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (fieldErrors.username) {
                      setFieldErrors((prev) => ({ ...prev, username: undefined }));
                    }
                  }}
                  placeholder="Masukkan username terdaftar"
                  aria-invalid={Boolean(fieldErrors.username)}
                  aria-describedby={fieldErrors.username ? "login-username-error" : undefined}
                  disabled={isLoading || success}
                  className={`w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-md bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 border transition-colors duration-150 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                    fieldErrors.username
                      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 hover:border-slate-400 focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15"
                  }`}
                />
              </div>
              {fieldErrors.username && (
                <p id="login-username-error" className="text-xs font-medium text-rose-700">
                  {fieldErrors.username}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-[13px] font-semibold text-[#0B1F3A]"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <span
                  className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400"
                  aria-hidden="true"
                >
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder="Masukkan kata sandi"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
                  disabled={isLoading || success}
                  className={`w-full min-h-[46px] pl-10 pr-12 py-2.5 rounded-md bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 border transition-colors duration-150 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                    fieldErrors.password
                      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 hover:border-slate-400 focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15"
                  }`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  aria-pressed={showPassword}
                  disabled={isLoading || success}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-slate-400 hover:text-[#0B1F3A] transition-colors cursor-pointer disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-r-md"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="login-password-error" className="text-xs font-medium text-rose-700">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[36px]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isLoading || success}
                  className="h-4 w-4 rounded border-slate-300 text-[#1D4ED8] accent-[#1D4ED8] cursor-pointer focus:ring-2 focus:ring-[#1D4ED8]/30"
                />
                <span className="text-[13px] font-medium text-slate-700">
                  Ingat Saya
                </span>
              </label>
            </div>

            {/* Primary Submit Button */}
            <button
              type="submit"
              disabled={isLoading || success}
              className="w-full min-h-[48px] px-5 py-3 rounded-md bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] active:translate-y-px transition-all duration-150 disabled:opacity-70 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
            >
              {isLoading || success ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{success ? "Mengalihkan..." : "Memverifikasi..."}</span>
                </>
              ) : (
                <>
                  <span>Masuk ke Sistem</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Support & Simulation Guidance */}
          <div className="mt-7 pt-5 border-t border-slate-200 space-y-3 text-xs text-slate-500 leading-relaxed">
            <p>
              Lupa kata sandi atau membutuhkan aktivasi akun? Hubungi Administrator Sistem pada unit BPKAD {pemerintah_daerah}.
            </p>
            <p className="rounded-md bg-[#F7F8FA] border border-slate-200 px-3.5 py-2.5 text-[11px] text-slate-600">
              Mode simulasi lokal: gunakan{" "}
              <strong className="font-mono font-semibold text-[#0B1F3A]">admin</strong> /{" "}
              <strong className="font-mono font-semibold text-[#0B1F3A]">admin123</strong>{" "}
              atau akun pengguna aktif yang terdaftar.
            </p>
          </div>
        </div>

        {/* Compact Footer */}
        <footer className="w-full max-w-[420px] mx-auto pt-4 text-center lg:text-left text-[11px] text-slate-500">
          <p className="lg:hidden tabular-nums">
            © {currentYear} Sistem Informasi SPM &amp; SP2D · {pemerintah_daerah}
          </p>
          <p className="hidden lg:block text-slate-400">
            Akses terbatas · Dilengkapi pencatatan riwayat aktivitas pengguna.
          </p>
        </footer>
      </main>
    </div>
  );
}
