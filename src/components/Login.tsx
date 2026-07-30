import React, { useState, useEffect } from "react";
import { Landmark, User, Lock, Eye, EyeOff, ShieldCheck, Mail, ArrowRight, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { SystemSettings } from "../types";

interface LoginProps {
  onLogin: (username: string) => void;
  systemName: string;
  theme: "light" | "dark";
  settings: SystemSettings;
}

export function Login({ onLogin, systemName, theme, settings }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("spm-remember-me");
    if (savedUser) {
      setUsername(savedUser);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!username || !password) {
      setError("Username dan Password wajib diisi.");
      return;
    }

    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
      // In development, require admin / admin123
      if (username === "admin" && password === "admin123") {
        if (rememberMe) {
          localStorage.setItem("spm-remember-me", username);
        } else {
          localStorage.removeItem("spm-remember-me");
        }
        setSuccess(true);
        setTimeout(() => {
          onLogin(username);
        }, 800);
      } else {
        setError("Username atau Password yang Anda masukkan tidak valid. Silakan periksa kembali informasi login Anda.");
        setIsLoading(false);
      }
    }, 1200);
  };

  const {
    nama_aplikasi = "e-SPM",
    pemerintah_daerah = "Pemerintah Daerah",
    logo_url,
    login_layout = "split_panel",
    login_effect = "none",
    login_animations_enabled = true,
    login_background_url = "",
    theme_color_primary = "#059669",
    theme_color_login_btn = "#059669"
  } = settings || {};

  const renderVisualEffect = () => {
    if (!login_animations_enabled || login_effect === "none") return null;
    
    // Simplistic visual effects rendering based on effect selection to give immediate visual feedback.
    switch (login_effect) {
      case "rain":
        return <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjIwIj48bGluZSB4MT0iMiIgeTE9IjAiIHgyPSIyIiB5Mj0iMjAiIHN0cm9rZT0icmdiYSgyNTUsIDI1NSwgMjU1LCAwLjEpIiBzdHJva2Utd2lkdGg9IjEiLz48L3N2Zz4=')] opacity-50 pointer-events-none" style={{ backgroundSize: '10px 40px', animation: 'rain 0.5s linear infinite' }}/>
      case "snow":
        return <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPjxjaXJjbGUgY3g9IjIuNSIgY3k9IjIuNSIgcj0iMSIgZmlsbD0icmdiYSgyNTUsIDI1NSwgMjU1LCAwLjUpIi8+PC9zdmc+')] opacity-50 pointer-events-none" style={{ backgroundSize: '30px 30px', animation: 'snow 3s linear infinite' }}/>
      case "particles":
      case "floating":
        return (
          <>
            <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-white/10 rounded-full mix-blend-screen opacity-50 animate-pulse transition-all duration-300"></div>
            <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-white/10 rounded-full mix-blend-screen opacity-40 animate-pulse transition-all duration-500 delay-200"></div>
            <div className="absolute top-1/2 right-1/3 w-20 h-20 bg-white/10 rounded-full mix-blend-screen opacity-60 animate-pulse transition-all duration-700 delay-100"></div>
          </>
        );
      case "gradient":
        return <div className="absolute inset-0 bg-gradient-to-br from-black/0 via-white/10 to-black/20 pointer-events-none animate-pulse-subtle"></div>;
      default: return null;
    }
  };

  const isDark = theme === "dark";
  const bgStyle = login_background_url ? { backgroundImage: `url(${login_background_url})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: theme_color_primary } : { backgroundColor: theme_color_primary };

  // Layout selection logic
  const isSplitPanel = login_layout === "split_panel" || login_layout === "modern_government";
  const isFullBg = login_layout === "hero_card" || login_layout === "glassmorphism" || login_layout === "enterprise";
  const isMinimal = login_layout === "minimal";

  return (
    <div className={`min-h-screen flex flex-col md:flex-row font-sans ${isDark ? "dark bg-slate-900" : "bg-slate-50 dark:bg-slate-800"} text-slate-800 dark:text-slate-200 transition-colors duration-300 relative`}>
      
      {/* Full Background Mode Layer */}
      {isFullBg && (
        <div className="absolute inset-0 z-0" style={bgStyle}>
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"></div>
           {renderVisualEffect()}
        </div>
      )}

      {/* Left Panel - Hero/Info (Visible in non-minimal mode when split) */}
      {!isMinimal && (
        <div className={`hidden md:flex w-full md:w-1/2 lg:w-3/5 p-8 md:p-12 lg:p-20 flex-col justify-between relative overflow-hidden text-white z-10 
          ${isSplitPanel ? "" : "md:bg-transparent"}
        `}
        style={isSplitPanel ? bgStyle : {}}
        >
          {isSplitPanel && (
            <>
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" /></pattern></defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
              </div>
              <div className="absolute inset-0 bg-black/10 mix-blend-multiply"></div>
              {renderVisualEffect()}
            </>
          )}

          <div className="relative z-10 w-full max-w-xl mx-auto md:mx-0">
            <div className={`flex items-center gap-3 mb-10 ${!isSplitPanel ? "justify-center md:justify-start" : ""}`}>
              <div className="flex items-center justify-center">
                {logo_url ? (
                  <img src={logo_url} alt="Logo" className="h-14 w-14 object-contain drop-shadow" />
                ) : (
                  <Landmark className="h-14 w-14 text-white drop-shadow" />
                )}
              </div>
              <div>
                <h1 className="font-bold text-xl md:text-2xl tracking-tight text-white mb-0.5 drop-shadow">{nama_aplikasi}</h1>
                <span className="font-semibold text-[10px] uppercase tracking-widest text-emerald-100/90 drop-shadow">{pemerintah_daerah}</span>
              </div>
            </div>

            <div className={`space-y-6 ${!isSplitPanel ? "text-center md:text-left" : ""}`}>
              <h2 className={`text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight drop-shadow-lg`}>
                Sistem Informasi <br/> Surat Perintah Membayar
              </h2>
              <p className="text-white/90 text-sm md:text-base leading-relaxed max-w-lg font-medium drop-shadow">
                Platform Digital Pengelolaan, Verifikasi, dan Monitoring Surat Perintah Membayar. Menyederhanakan tata kelola keuangan daerah dengan transparansi, kecepatan, dan akurasi tinggi.
              </p>

              <div className={`flex flex-wrap gap-4 pt-6 ${!isSplitPanel ? "justify-center md:justify-start" : ""}`}>
                <div className="bg-white/10 border border-white/20 backdrop-blur-md px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-lg">
                  <ShieldCheck className="h-5 w-5 text-white" />
                  <span className="text-xs font-semibold text-white drop-shadow">Keamanan Berlapis</span>
                </div>
                <div className="bg-white/10 border border-white/20 backdrop-blur-md px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-lg">
                  <Landmark className="h-5 w-5 text-white" />
                  <span className="text-xs font-semibold text-white drop-shadow">Terintegrasi Keuangan</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-12 md:mt-0 font-medium text-xs text-white/50 hidden md:block">
            Inovasi Digitalisasi Tata Kelola Anggaran © 2026 {pemerintah_daerah}
          </div>
        </div>
      )}

      {/* Right Panel - Login Form (Or Centered) */}
      <div className={`w-full ${isMinimal ? "md:w-full" : "md:w-1/2 lg:w-2/5"} min-h-screen md:min-h-full flex flex-col justify-center items-center p-4 sm:p-12 md:p-16 relative z-10
        ${isSplitPanel ? "bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800" : "bg-transparent"}
      `}>
        
        <div className={`w-full max-w-[420px] ${!isSplitPanel ? (login_layout === "glassmorphism" ? "bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-slate-700/50" : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]") : ""} rounded-2xl ${!isSplitPanel ? "p-8" : ""} transition-all duration-300`}>
          
          <div className="text-center mb-8">
            {/* Mobile-only Header */}
            <div className="md:hidden flex flex-col items-center justify-center gap-2 mb-8 pb-6 border-b border-slate-100 dark:border-slate-800">
                 {logo_url ? (
                  <img src={logo_url} alt="Logo" className="h-12 w-12 object-contain drop-shadow" />
                ) : (
                  <Landmark className="h-12 w-12 drop-shadow" style={{ color: theme_color_primary }} />
                )}
                <div className="text-center mt-2">
                  <h1 className="font-bold text-xl tracking-tight text-slate-800 dark:text-white leading-tight">{nama_aplikasi}</h1>
                  <span className="font-semibold text-[10px] uppercase tracking-widest leading-none mt-1 block" style={{ color: theme_color_primary }}>{pemerintah_daerah}</span>
                </div>
            </div>

            <div className="inline-flex items-center justify-center p-3.5 rounded-2xl mb-4 shadow-sm border border-emerald-200/50 dark:border-emerald-800/50" style={isSplitPanel ? { backgroundColor: theme_color_login_btn + '15', color: theme_color_login_btn } : { backgroundColor: theme_color_login_btn, color: 'white' }}>
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white">Selamat Datang</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Silakan masuk menggunakan akun aktif Anda
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-400 p-3.5 rounded-xl text-xs font-semibold flex items-start gap-2.5 animate-fade-in shadow-sm">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{error}</p>
              </div>
            )}
            
            {success && (
              <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 animate-fade-in shadow-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <p>Autentikasi berhasil, mengarahkan ke Dashboard...</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5" htmlFor="username">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500 dark:text-slate-400">
                    <User className="h-4.5 w-4.5" />
                  </div>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username Anda"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 dark:focus:border-emerald-500 transition-all shadow-sm"
                    disabled={isLoading || success}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500 dark:text-slate-400">
                    <Lock className="h-4.5 w-4.5" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password Anda"
                    className="w-full pl-10 pr-11 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 dark:focus:border-emerald-500 transition-all shadow-sm"
                    disabled={isLoading || success}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:text-slate-400 dark:hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="h-4 w-4 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 peer-checked:bg-emerald-600 peer-checked:border-emerald-600 transition-colors"></div>
                  <svg className="absolute w-3 h-3 left-0.5 pointer-events-none text-white opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 14 14" fill="none">
                    <path d="M3 8L6 11L11 3.5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
                  </svg>
                </div>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-slate-800 dark:text-slate-100 dark:group-hover:text-slate-300 transition-colors">
                  Ingat Saya
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading || success}
              style={{ backgroundColor: theme_color_login_btn }}
              className="w-full text-white font-bold py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-75 disabled:pointer-events-none disabled:transform-none flex items-center justify-center gap-2 mt-4 cursor-pointer hover:brightness-110"
            >
              {isLoading || success ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <span>Masuk Sistem</span>
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>
          </form>

        </div>
        
        {/* Footer Info on Mobile & Login Side */}
        <div className={`mt-8 w-full text-center text-[10px] ${!isSplitPanel ? "text-slate-500 dark:text-slate-400" : "text-slate-400 dark:text-slate-500"} px-6 max-w-md pb-4`}>
          <p className={`mb-1 font-semibold ${!isSplitPanel ? "text-slate-600 dark:text-slate-300" : "text-slate-500 dark:text-slate-400"}`}>© 2026 {nama_aplikasi} {pemerintah_daerah}</p>
          <div className="flex items-center justify-center gap-3 mb-2 font-medium">
            <span>Versi Sistem: v1.0.0</span>
            <span className="w-1 h-1 bg-slate-400 dark:bg-slate-500 rounded-full"></span>
            <span className="flex items-center gap-1 font-bold" style={{ color: theme_color_primary }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: theme_color_primary }}></span>
              Online
            </span>
          </div>
          <p className="leading-relaxed opacity-80">Dilindungi dengan autentikasi berlapis dan audit trail untuk menjaga keamanan data keuangan daerah.</p>
        </div>
      </div>
    </div>
  );
}
