/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Landmark,
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  ClipboardCheck,
  Activity,
  GitBranch,
  Banknote,
  FileCheck2,
  History,
  Archive,
  Check,
  CheckCircle2,
  Clock,
  Shield,
  FileSpreadsheet,
} from "lucide-react";
import { SystemSettings } from "../types";
import { LandingCursor } from "./LandingCursor";

interface LandingPageProps {
  settings: SystemSettings;
  onEnterLogin: () => void;
}

const NAV_LINKS = [
  { id: "beranda", label: "Beranda" },
  { id: "tentang", label: "Tentang" },
  { id: "alur", label: "Alur Proses" },
  { id: "fitur", label: "Fitur" },
  { id: "bantuan", label: "Bantuan" },
];

const ABOUT_SCOPES = [
  "Pengajuan SPM",
  "Verifikasi dan validasi",
  "Persetujuan",
  "Pemantauan pencairan",
  "Penerbitan SP2D",
  "Pengarsipan dokumen",
];

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Pengajuan SPM",
    detail: "Penyusunan data pengajuan belanja beserta rincian nominal dan tujuan pembayaran.",
  },
  {
    number: "02",
    title: "Pemeriksaan Kelengkapan",
    detail: "Pengecekan seluruh dokumen persyaratan wajib sebelum berkas diteruskan.",
  },
  {
    number: "03",
    title: "Verifikasi",
    detail: "Pemeriksaan kesesuaian nilai pengajuan dan kelengkapan lampiran oleh PPK.",
  },
  {
    number: "04",
    title: "Validasi",
    detail: "Peninjauan administrasi perbendaharaan pada tingkat BUD sebelum disetujui.",
  },
  {
    number: "05",
    title: "Persetujuan",
    detail: "Penetapan persetujuan berjenjang atas berkas yang telah memenuhi ketentuan.",
  },
  {
    number: "06",
    title: "Proses Pencairan",
    detail: "Persiapan instruksi penyaluran dana sesuai bank pencairan yang dipilih.",
  },
  {
    number: "07",
    title: "Penerbitan SP2D",
    detail: "Pencatatan nomor, tanggal, dan dokumen resmi SP2D sebagai dasar pencairan.",
  },
  {
    number: "08",
    title: "Pengarsipan",
    detail: "Penyimpanan seluruh dokumen dan jejak proses secara rapi untuk pelaporan.",
  },
];

const CORE_FEATURES_SECONDARY = [
  {
    icon: Activity,
    title: "Monitoring Status",
    description:
      "Pelacakan posisi setiap berkas dari draf pengajuan, antrean verifikasi, hingga status selesai dicairkan secara terpusat.",
  },
  {
    icon: GitBranch,
    title: "Persetujuan Berjenjang",
    description:
      "Pembagian kewenangan yang jelas antara Bendahara, PPK SKPD, Kuasa BUD, dan Administrator dalam satu alur berurutan.",
  },
  {
    icon: Banknote,
    title: "Pencairan Dana",
    description:
      "Pencatatan informasi bank pencairan, potongan, dan nilai bersih yang siap disalurkan ke rekening penerima.",
  },
  {
    icon: FileCheck2,
    title: "Penerbitan SP2D",
    description:
      "Dokumentasi nomor dan tanggal terbit SP2D setelah seluruh tahapan verifikasi dan validasi dinyatakan lengkap.",
  },
  {
    icon: History,
    title: "Riwayat Aktivitas",
    description:
      "Perekaman kronologis setiap perubahan status, catatan revisi, dan tindakan pengguna untuk mendukung penelusuran.",
  },
  {
    icon: Archive,
    title: "Laporan dan Arsip",
    description:
      "Penyusunan rekapitulasi realisasi dan penyimpanan berkas yang telah selesai agar tertib dan mudah dicetak.",
  },
];

const ADVANTAGES = [
  {
    title: "Proses administrasi lebih terstruktur",
    description: "Alur pengajuan hingga pengarsipan mengikuti urutan tahapan baku sehingga meminimalkan kesalahan prosedur.",
  },
  {
    title: "Pemantauan status terpusat",
    description: "Seluruh pihak berwenang dapat melihat perkembangan berkas pada satu ruang kerja yang seragam.",
  },
  {
    title: "Pengelolaan dokumen terintegrasi",
    description: "Lampiran persyaratan, catatan pemeriksaan, dan arsip SP2D terhubung langsung dengan nomor pengajuan.",
  },
  {
    title: "Hak akses berdasarkan kewenangan",
    description: "Tampilan menu, tindakan persetujuan, dan cakupan data dibatasi sesuai peran serta unit kerja pengguna.",
  },
  {
    title: "Riwayat proses yang dapat ditelusuri",
    description: "Perubahan data dan keputusan verifikasi tercatat rapi sebagai bahan pengawasan internal.",
  },
  {
    title: "Akses melalui berbagai perangkat",
    description: "Antarmuka responsif dirancang agar tetap nyaman digunakan pada desktop, tablet, maupun ponsel.",
  },
];

const FAQ_ITEMS = [
  {
    question: "Siapa saja yang berwenang mengakses sistem ini?",
    answer:
      "Akses diberikan kepada petugas dan pejabat keuangan daerah sesuai peran masing-masing, yaitu Bendahara Pengeluaran, PPK SKPD, Kuasa BUD, dan Administrator Sistem.",
  },
  {
    question: "Bagaimana prosedur permintaan akun atau pemulihan akses?",
    answer:
      "Pengaturan akun aktif, penambahan pengguna baru, dan penyesuaian hak akses dikelola oleh Administrator Sistem pada unit kerja BPKAD di lingkungan Pemerintah Daerah terkait.",
  },
  {
    question: "Apakah pengunjung publik dapat melihat dokumen atau data SPM?",
    answer:
      "Tidak. Halaman ini hanya memuat informasi umum mengenai layanan dan alur sistem. Seluruh data pengajuan, nominal, lampiran, dan dokumen SP2D hanya tersedia setelah pengguna masuk sesuai kewenangan.",
  },
  {
    question: "Apakah seluruh data pada tampilan pratinjau halaman utama merupakan data asli?",
    answer:
      "Bukan. Pratinjau dokumen SPM, alur verifikasi, dan draf SP2D pada bagian pembuka halaman ini menggunakan data contoh fiktif semata sebagai ilustrasi antarmuka aplikasi.",
  },
];

type PreviewTab = "spm" | "alur" | "sp2d";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function LandingPage({ settings, onEnterLogin }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("beranda");
  const [isScrolled, setIsScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewTab, setPreviewTab] = useState<PreviewTab>("spm");
  const [previewAutoPlay, setPreviewAutoPlay] = useState(true);

  useEffect(() => {
    if (!previewAutoPlay) return;
    const order: PreviewTab[] = ["spm", "alur", "sp2d"];
    const timer = window.setInterval(() => {
      setPreviewTab((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [previewAutoPlay]);

  const pageRef = useRef<HTMLDivElement>(null);
  const progressBarFillRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const heroBtnRowRef = useRef<HTMLDivElement>(null);
  const heroVisualRef = useRef<HTMLDivElement>(null);
  const heroPlateARef = useRef<HTMLDivElement>(null);
  const heroPlateBRef = useRef<HTMLDivElement>(null);
  const desktopTimelineRef = useRef<HTMLDivElement>(null);
  const desktopFillRow1Ref = useRef<HTMLDivElement>(null);
  const desktopFillRow2Ref = useRef<HTMLDivElement>(null);
  const mobileTimelineRef = useRef<HTMLDivElement>(null);
  const mobileFillRef = useRef<HTMLDivElement>(null);
  const ctaBlockRef = useRef<HTMLDivElement>(null);
  const ctaDecoLeftRef = useRef<HTMLDivElement>(null);
  const ctaDecoRightRef = useRef<HTMLDivElement>(null);

  const pemerintahDaerah = settings?.pemerintah_daerah || "Pemerintah Daerah";
  const namaAplikasi = settings?.nama_aplikasi || "e-SPM";
  const tahunAnggaran = settings?.tahun_anggaran || new Date().getFullYear();
  const currentYear = new Date().getFullYear();

  // Spring-smoothed, pure-transform, reversible scroll-driven animation engine (NO Fade In/Out, NO warnings)
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const motionElements: HTMLElement[] = Array.from(
      root.querySelectorAll("[data-motion]")
    );
    const desktopBadges: HTMLElement[] = Array.from(
      root.querySelectorAll("[data-desktop-step]")
    );
    const mobileBadges: HTMLElement[] = Array.from(
      root.querySelectorAll("[data-mobile-step]")
    );
    const featureIcons: HTMLElement[] = Array.from(
      root.querySelectorAll("[data-icon-spin]")
    );

    let rafId = 0;
    let smoothScrollY = window.scrollY || window.pageYOffset || 0;
    let targetScrollY = smoothScrollY;

    const renderAtScroll = (scrollY: number) => {
      const vh = window.innerHeight || 800;
      const vw = window.innerWidth || 1280;
      const docHeight = document.documentElement.scrollHeight;
      const maxScroll = Math.max(docHeight - vh, 1);
      const pageProgress = clamp01(scrollY / maxScroll);
      const isMobile = vw < 768;
      const sx = isMobile ? 0.42 : 1; // horizontal displacement scale for mobile
      const sy = isMobile ? 0.65 : 1; // vertical displacement scale for mobile

      // 1. Scroll progress bar (4px fixed top, real-time 0% -> 100%)
      if (progressBarFillRef.current) {
        progressBarFillRef.current.style.transform = `scaleX(${pageProgress.toFixed(4)})`;
      }

      // 2. Smooth navbar solid/shadow toggle
      setIsScrolled((prev) => {
        const next = scrollY > 14;
        return prev === next ? prev : next;
      });

      if (reducedMotion) return;

      // 3. HERO — Layered Depth Parallax (pure transform, crisp opacity: 1)
      const hp = clamp01(scrollY / Math.max(vh * 0.9, 460));

      if (heroBgRef.current) {
        heroBgRef.current.style.transform = `translate3d(0, ${(hp * 74 * sy).toFixed(1)}px, 0) rotate(${(hp * 1.4).toFixed(2)}deg) scale(${(1 + hp * 0.04).toFixed(4)})`;
      }
      if (heroCopyRef.current) {
        heroCopyRef.current.style.transform = `translate3d(${(-hp * 26 * sx).toFixed(1)}px, ${(-hp * 36 * sy).toFixed(1)}px, 0)`;
      }
      if (heroBtnRowRef.current) {
        heroBtnRowRef.current.style.transform = `translate3d(${(-hp * 14 * sx).toFixed(1)}px, ${(-hp * 18 * sy).toFixed(1)}px, 0)`;
      }
      if (heroVisualRef.current) {
        heroVisualRef.current.style.transform = `translate3d(${(hp * 18 * sx).toFixed(1)}px, ${(-hp * 62 * sy).toFixed(1)}px, 0) scale(${(1 - hp * 0.065).toFixed(4)}) rotate(${(-hp * 1.4).toFixed(2)}deg)`;
      }
      if (heroPlateARef.current) {
        heroPlateARef.current.style.transform = `translate3d(${(-14 - hp * 30 * sx).toFixed(1)}px, ${(-14 - hp * 84 * sy).toFixed(1)}px, 0) rotate(${(-2.5 - hp * 3.5).toFixed(2)}deg)`;
      }
      if (heroPlateBRef.current) {
        heroPlateBRef.current.style.transform = `translate3d(${(14 + hp * 32 * sx).toFixed(1)}px, ${(14 + hp * 52 * sy).toFixed(1)}px, 0) rotate(${(2.0 + hp * 4.0).toFixed(2)}deg)`;
      }

      // 4. Desktop Horizontal Two-Rail Timeline (scroll-driven lines + scale/rotate badges)
      if (desktopTimelineRef.current) {
        const rect = desktopTimelineRef.current.getBoundingClientRect();
        const overall = clamp01((vh * 0.8 - rect.top) / Math.max(rect.height + vh * 0.16, 1));
        const row1 = clamp01(overall / 0.5);
        const row2 = clamp01((overall - 0.42) / 0.5);

        if (desktopFillRow1Ref.current) {
          desktopFillRow1Ref.current.style.transform = `scaleX(${row1.toFixed(4)})`;
        }
        if (desktopFillRow2Ref.current) {
          desktopFillRow2Ref.current.style.transform = `scaleX(${row2.toFixed(4)})`;
        }

        desktopBadges.forEach((badge) => {
          const stepIndex = Number(badge.dataset.desktopStep || 0);
          const threshold =
            stepIndex < 4 ? stepIndex * 0.14 + 0.04 : 0.42 + (stepIndex - 4) * 0.14 + 0.04;
          const reached = overall >= threshold;
          badge.classList.toggle("is-reached", reached);
          const localP = clamp01((overall - (threshold - 0.22)) / 0.26);
          const scale = lerp(0.76, reached ? 1.06 : 1.0, easeOutCubic(localP));
          const rot = lerp(-32, 0, easeOutCubic(localP));
          badge.style.transform = `scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
        });
      }

      // 5. Mobile Vertical Timeline (scroll-driven line + scale/rotate badges)
      if (mobileTimelineRef.current && mobileFillRef.current) {
        const rect = mobileTimelineRef.current.getBoundingClientRect();
        const vProgress = clamp01((vh * 0.8 - rect.top) / Math.max(rect.height, 1));
        mobileFillRef.current.style.transform = `scaleY(${vProgress.toFixed(4)})`;

        mobileBadges.forEach((badge) => {
          const stepIndex = Number(badge.dataset.mobileStep || 0);
          const threshold = stepIndex / Math.max(PROCESS_STEPS.length - 0.5, 1);
          const reached = vProgress >= threshold;
          badge.classList.toggle("is-reached", reached);
          const localP = clamp01((vProgress - (threshold - 0.18)) / 0.22);
          const scale = lerp(0.78, reached ? 1.05 : 1.0, easeOutCubic(localP));
          const rot = lerp(-28, 0, easeOutCubic(localP));
          badge.style.transform = `scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
        });
      }

      // 6. CTA Closing Section (zoom-in on focus + counter-rotating parallax geometry)
      if (ctaBlockRef.current) {
        const rect = ctaBlockRef.current.getBoundingClientRect();
        const t = clamp01((vh - rect.top) / Math.max(vh + rect.height, 1));
        const settle = easeOutCubic(clamp01(t / 0.44));
        const scale = lerp(0.84, 1.0, settle);
        const y = lerp(46 * sy, 0, settle);
        ctaBlockRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;

        if (ctaDecoLeftRef.current) {
          ctaDecoLeftRef.current.style.transform = `translate3d(${lerp(-40 * sx, 28 * sx, t).toFixed(1)}px, ${lerp(56 * sy, -48 * sy, t).toFixed(1)}px, 0) rotate(${lerp(-14, 10, t).toFixed(1)}deg)`;
        }
        if (ctaDecoRightRef.current) {
          ctaDecoRightRef.current.style.transform = `translate3d(${lerp(40 * sx, -28 * sx, t).toFixed(1)}px, ${lerp(-52 * sy, 52 * sy, t).toFixed(1)}px, 0) rotate(${lerp(12, -12, t).toFixed(1)}deg)`;
        }
      }

      // 7. Rotating Feature Icons linked to scroll
      for (let i = 0; i < featureIcons.length; i++) {
        const icon = featureIcons[i];
        const rect = icon.getBoundingClientRect();
        const t = clamp01((vh - rect.top) / Math.max(vh + rect.height, 1));
        const dir = i % 2 === 0 ? -1 : 1;
        const deg = lerp(dir * 24, dir * -8, t);
        const sc = 0.88 + Math.sin(t * Math.PI) * 0.16;
        icon.style.transform = `rotate(${deg.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      }

      // 8. Generic Scroll-Driven Objects (pure translateX, translateY, scale, rotate — NO opacity fades!)
      const distFromBottom = Math.max(maxScroll - scrollY, 0);

      for (let i = 0; i < motionElements.length; i++) {
        const el = motionElements[i];
        const mode = el.dataset.motion || "up";
        const offset = Number(el.dataset.motionOffset || 0);

        // Footer items settle precisely to (0,0) at 100% scroll
        if (mode === "footer-left" || mode === "footer-right" || mode === "footer-up") {
          const footerSpan = isMobile ? 440 : 360;
          const p = easeOutCubic(clamp01(1 - distFromBottom / footerSpan - offset));
          const x =
            mode === "footer-left"
              ? lerp(-40 * sx, 0, p)
              : mode === "footer-right"
                ? lerp(40 * sx, 0, p)
                : 0;
          const y = lerp(42 * sy, 0, p);
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          continue;
        }

        const rect = el.getBoundingClientRect();
        // t: 0 when just below viewport bottom -> 0.5 at viewport center -> 1 when above viewport top
        const rawT = clamp01((vh - rect.top) / Math.max(vh + rect.height, 1));
        const t = clamp01(rawT - offset);
        // enter goes 0 -> 1 smoothly as element approaches viewport middle
        const enter = easeOutCubic(clamp01(t / 0.42));
        // drift goes -1 -> 0 -> +1 continuously across the entire viewport travel
        const drift = (t - 0.5) * 2;

        let tx = 0;
        let ty = 0;
        let scale = 1;
        let rot = 0;

        switch (mode) {
          case "from-left":
            tx = lerp(-76 * sx, 0, enter) + drift * 12 * sx;
            ty = -drift * 14 * sy;
            rot = lerp(-1.4, 0, enter);
            break;
          case "from-right":
            tx = lerp(76 * sx, 0, enter) - drift * 12 * sx;
            ty = -drift * 14 * sy;
            rot = lerp(1.4, 0, enter);
            break;
          case "card-left":
            tx = lerp(-68 * sx, 0, enter);
            ty = lerp(34 * sy, -12 * sy, t);
            scale = lerp(0.9, 1.0, enter);
            rot = lerp(-2.0, 0, enter);
            break;
          case "card-right":
            tx = lerp(68 * sx, 0, enter);
            ty = lerp(34 * sy, -12 * sy, t);
            scale = lerp(0.9, 1.0, enter);
            rot = lerp(2.0, 0, enter);
            break;
          case "card-up":
            ty = lerp(64 * sy, -16 * sy, t);
            scale = lerp(0.89, 1.0, enter);
            break;
          case "down":
            ty = lerp(-44 * sy, 18 * sy, t);
            scale = lerp(0.95, 1.0, enter);
            break;
          case "parallax":
            ty = -drift * 48 * sy;
            scale = 0.96 + (1 - Math.abs(drift)) * 0.04;
            break;
          case "scale-left":
            tx = lerp(-56 * sx, 0, enter);
            scale = lerp(0.91, 1.0, enter);
            break;
          case "scale-right":
            tx = lerp(56 * sx, 0, enter);
            scale = lerp(0.91, 1.0, enter);
            break;
          case "up":
          default:
            ty = lerp(52 * sy, -16 * sy, t);
            scale = lerp(0.94, 1.0, enter);
            break;
        }

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      }
    };

    const tick = () => {
      const delta = targetScrollY - smoothScrollY;
      // Critically damped spring-like smoothing (~useSpring feel)
      if (reducedMotion || Math.abs(delta) < 0.25) {
        smoothScrollY = targetScrollY;
        renderAtScroll(smoothScrollY);
        rafId = 0;
        return;
      }
      smoothScrollY += delta * 0.16;
      renderAtScroll(smoothScrollY);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScrollOrResize = () => {
      targetScrollY = window.scrollY || window.pageYOffset || 0;
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    renderAtScroll(smoothScrollY);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Track active navbar section via IntersectionObserver
  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F7F8FA] text-[#0B1F3A] antialiased selection:bg-[#1D4ED8] selection:text-white"
      style={{ fontFamily: "var(--font-gov)" }}
    >
      {/* CUSTOM CURSOR & MOUSE INTERACTION (Active only on fine pointers) */}
      <LandingCursor containerRef={pageRef} />

      {/* FIXED TOP SCROLL PROGRESS BAR (4px, 0% -> 100%, bidirectional) */}
      <div className="gov-scroll-progress" aria-hidden="true">
        <div ref={progressBarFillRef} className="gov-scroll-progress-fill" />
      </div>

      {/* 1. NAVBAR */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 border-b ${
          isScrolled
            ? "bg-white/98 backdrop-blur-[2px] border-slate-200 shadow-[0_6px_22px_-12px_rgba(11,31,58,0.18)]"
            : "bg-white border-slate-200/80 shadow-none"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Brand Zone */}
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("beranda");
            }}
            className="flex items-center gap-2.5 min-w-0 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-md"
          >
            <div className="h-9 w-9 rounded-md bg-[#0B1F3A] text-white flex items-center justify-center shrink-0 overflow-hidden">
              {settings?.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={`Logo ${namaAplikasi}`}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Landmark className="h-4.5 w-4.5 text-[#C59B52]" aria-hidden="true" />
              )}
            </div>
            <span className="text-sm sm:text-[15px] font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap truncate max-w-[190px] sm:max-w-none">
              <span className="sm:hidden">{namaAplikasi} &amp; SP2D</span>
              <span className="hidden sm:inline">Sistem Informasi SPM &amp; SP2D</span>
            </span>
          </a>

          {/* Nav Links (desktop) */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-slate-600"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.id);
                  }}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-sm ${
                    isActive ? "text-[#0B1F3A] font-semibold" : "hover:text-[#0B1F3A]"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#1D4ED8] origin-left transition-transform duration-200 ${
                      isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </nav>

          {/* Primary Action + Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEnterLogin}
              data-magnetic="5"
              data-cursor="button"
              className="gov-magnetic hidden sm:inline-flex items-center justify-center min-h-[38px] px-5 py-2 rounded-md bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#16335B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
            >
              Masuk
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-md text-[#0B1F3A] hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white gov-panel-switch">
            <div className="px-4 py-4 space-y-1">
              <nav aria-label="Navigasi mobile" className="flex flex-col">
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <a
                      key={link.id}
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(link.id);
                      }}
                      className={`min-h-[44px] flex items-center justify-between px-3 rounded-md text-sm transition-colors ${
                        isActive
                          ? "bg-slate-100 text-[#0B1F3A] font-semibold"
                          : "text-slate-700 font-medium hover:bg-slate-50"
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" aria-hidden="true" />
                      )}
                    </a>
                  );
                })}
              </nav>
              <div className="pt-3 mt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onEnterLogin();
                  }}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-md bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#16335B] transition-colors cursor-pointer"
                >
                  <span>Masuk</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="w-full max-w-full overflow-x-clip">
        {/* 2. HERO SECTION (Layered depth parallax, zero fade-in/out) */}
        <section
          id="beranda"
          className="relative w-full bg-white border-b border-slate-200 scroll-mt-16 overflow-x-clip overflow-y-hidden"
        >
          {/* Decorative architectural parallax grid */}
          <div
            ref={heroBgRef}
            className="absolute inset-0 pointer-events-none opacity-[0.42] will-change-transform"
            aria-hidden="true"
          >
            <div data-mouse-parallax="8" className="w-full h-full will-change-transform">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="landing-hero-grid" width="56" height="56" patternUnits="userSpaceOnUse">
                    <path d="M 56 0 L 0 0 0 56" fill="none" stroke="#E2E8F0" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#landing-hero-grid)" />
              </svg>
            </div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Editorial Column */}
              <div className="lg:col-span-5 space-y-6 min-w-0">
                <div ref={heroCopyRef} className="space-y-6 will-change-transform">
                  <div className="flex items-center gap-3 gov-hero-rise" style={{ animationDelay: "40ms" }}>
                    <span className="h-[1px] w-7 bg-[#A67C37] gov-line-draw" aria-hidden="true" />
                    <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-slate-600">
                      Sistem Informasi Keuangan Daerah
                    </span>
                  </div>

                  <h1
                    className="text-[clamp(2.15rem,3.8vw,3.35rem)] font-bold tracking-[-0.025em] text-[#0B1F3A] leading-[1.1] [text-wrap:balance] gov-hero-rise"
                    style={{ animationDelay: "120ms" }}
                  >
                    Digitalisasi Pengajuan dan Pencairan SPM hingga SP2D.
                  </h1>

                  <p
                    className="text-[15px] sm:text-base text-slate-600 leading-[1.7] max-w-lg gov-hero-rise"
                    style={{ animationDelay: "200ms" }}
                  >
                    Layanan digital {pemerintahDaerah} untuk menyusun pengajuan, memeriksa kelengkapan berkas, menjalankan verifikasi dan validasi berjenjang, serta mencatat penerbitan SP2D secara tertib dan terdokumentasi.
                  </p>
                </div>

                <div ref={heroBtnRowRef} className="space-y-5 will-change-transform">
                  <div
                    className="flex flex-col sm:flex-row sm:items-center gap-3 gov-hero-rise"
                    style={{ animationDelay: "280ms" }}
                  >
                    <button
                      type="button"
                      onClick={onEnterLogin}
                      data-magnetic="6"
                      data-cursor="button"
                      className="gov-magnetic gov-btn-shimmer w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                    >
                      <span>Masuk ke Sistem</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection("tentang")}
                      data-magnetic="5"
                      data-cursor="button"
                      className="gov-magnetic w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-md border border-slate-300 bg-white text-[#0B1F3A] text-sm font-semibold hover:bg-slate-50 hover:border-slate-400 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                    >
                      Pelajari Sistem
                    </button>
                  </div>

                  <p
                    className="pt-4 border-t border-slate-200/70 text-xs text-slate-500 flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums gov-hero-rise"
                    style={{ animationDelay: "360ms" }}
                  >
                    <span>{pemerintahDaerah}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>Tahun Anggaran {tahunAnggaran}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>BPKAD</span>
                  </p>
                </div>
              </div>

              {/* Right Realistic Administrative Dashboard Preview with Layered Depth Plates */}
              <div className="lg:col-span-7 min-w-0 relative py-3 px-2 sm:p-5">
                {/* Background geometric document plate A */}
                <div
                  ref={heroPlateARef}
                  aria-hidden="true"
                  className="hidden sm:block absolute top-0 left-0 w-2/3 h-4/5 will-change-transform"
                  style={{ transform: "translate3d(-14px, -14px, 0) rotate(-2.5deg)" }}
                >
                  <div
                    data-mouse-parallax="-14"
                    className="w-full h-full will-change-transform"
                  >
                    <div className="w-full h-full rounded-xl border border-slate-200 bg-[#F1F5F9] gov-float-slow" />
                  </div>
                </div>
                {/* Background geometric document plate B */}
                <div
                  ref={heroPlateBRef}
                  aria-hidden="true"
                  className="hidden sm:block absolute bottom-0 right-0 w-3/5 h-3/5 will-change-transform"
                  style={{ transform: "translate3d(14px, 14px, 0) rotate(2deg)" }}
                >
                  <div
                    data-mouse-parallax="16"
                    className="w-full h-full will-change-transform"
                  >
                    <div className="w-full h-full rounded-xl border border-[#C59B52]/35 bg-[#0B1F3A]/[0.04] gov-float-reverse" />
                  </div>
                </div>

                <div
                  ref={heroVisualRef}
                  className="relative z-10 will-change-transform"
                >
                  <div
                    data-mouse-parallax="5"
                    className="will-change-transform gov-hero-card-in"
                  >
                    <div
                      data-cursor="visual"
                      data-tilt-max="1.8"
                      className="gov-tilt-card rounded-xl border border-slate-200 bg-white shadow-[0_18px_46px_-18px_rgba(11,31,58,0.2)] overflow-hidden"
                    >
                  {/* Mock Workspace Top Chrome */}
                  <div data-cursor-theme="dark" className="bg-[#0B1F3A] text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Landmark className="h-4 w-4 text-[#C59B52] shrink-0" aria-hidden="true" />
                      <span className="text-xs font-semibold tracking-tight truncate">
                        Ruang Kerja Administrasi · {namaAplikasi}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 whitespace-nowrap shrink-0">
                      <span className="h-2 w-2 rounded-full bg-[#60A5FA] gov-pulse-dot" aria-hidden="true" />
                      Ilustrasi Antarmuka
                    </span>
                  </div>

                  {/* Interactive Preview Tabs */}
                  <div
                    role="tablist"
                    aria-label="Pratinjau antarmuka sistem"
                    className="px-4 sm:px-5 pt-3 bg-[#F7F8FA] border-b border-slate-200 flex items-center gap-5 overflow-x-auto"
                  >
                    {[
                      { id: "spm" as PreviewTab, label: "Dokumen SPM" },
                      { id: "alur" as PreviewTab, label: "Alur Verifikasi" },
                      { id: "sp2d" as PreviewTab, label: "Draf SP2D" },
                    ].map((tab) => {
                      const active = previewTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          role="tab"
                          type="button"
                          aria-selected={active}
                          onClick={() => {
                            setPreviewAutoPlay(false);
                            setPreviewTab(tab.id);
                          }}
                          className={`relative pb-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            active ? "text-[#0B1F3A]" : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {tab.label}
                          <span
                            key={active && previewAutoPlay ? `${tab.id}-progress` : `${tab.id}-static`}
                            className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#1D4ED8] origin-left transition-transform duration-200 ${
                              active
                                ? previewAutoPlay
                                  ? "gov-tab-progress"
                                  : "scale-x-100"
                                : "scale-x-0"
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Preview Body */}
                  <div className="p-4 sm:p-6 min-h-[300px] sm:min-h-[316px] flex flex-col justify-between bg-white">
                    {previewTab === "spm" && (
                      <div key="preview-spm" className="space-y-5 gov-panel-switch">
                        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-slate-500">
                              Nomor Registrasi Contoh
                            </p>
                            <p className="text-sm sm:text-base font-bold font-mono text-[#0B1F3A] tabular-nums mt-0.5">
                              CONTOH/SPM-LS/001/{tahunAnggaran}
                            </p>
                          </div>
                          <div className="text-left sm:text-right">
                            <p className="text-[11px] font-medium text-slate-500">Tahap Saat Ini</p>
                            <p className="text-xs font-semibold text-[#1D4ED8] mt-0.5 inline-flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              Menunggu Validasi BUD
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-slate-100">
                          <div>
                            <p className="text-[11px] text-slate-500">Kategori</p>
                            <p className="text-sm font-semibold text-[#0B1F3A] mt-0.5">
                              Belanja Barang &amp; Jasa
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-500">Kelengkapan Berkas</p>
                            <p className="text-sm font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                              5 / 5 Dokumen Wajib
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-500">Unit Pengaju</p>
                            <p className="text-sm font-semibold text-[#0B1F3A] mt-0.5">
                              SKPD Contoh (Ilustrasi)
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Ringkasan Pemeriksaan Dokumen
                          </p>
                          {[
                            "Surat Pengantar & SPP Lengkap",
                            "Dokumen SPM Terverifikasi PPK",
                            "Surat Pernyataan Tanggung Jawab Mutlak",
                          ].map((doc) => (
                            <div
                              key={doc}
                              className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-b-0 text-xs sm:text-sm"
                            >
                              <span className="text-slate-700 truncate">{doc}</span>
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0B1F3A] shrink-0">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                                Sesuai
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {previewTab === "alur" && (
                      <div key="preview-alur" className="space-y-4 gov-panel-switch">
                        <div className="pb-3 border-b border-slate-200 flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-[#0B1F3A]">
                            Progres Verifikasi Berjenjang
                          </p>
                          <span className="text-xs font-mono text-slate-500 tabular-nums">
                            Tahap 4 dari 8
                          </span>
                        </div>

                        <div className="space-y-3">
                          {[
                            { step: "01", label: "Pengajuan SPM oleh Bendahara", state: "Selesai" },
                            { step: "02", label: "Pemeriksaan Kelengkapan Berkas", state: "Selesai" },
                            { step: "03", label: "Verifikasi Administrasi PPK SKPD", state: "Selesai" },
                            { step: "04", label: "Validasi Perbendaharaan BUD", state: "Proses" },
                            { step: "05", label: "Persetujuan & Penerbitan SP2D", state: "Menunggu" },
                          ].map((row) => (
                            <div
                              key={row.step}
                              className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-b-0"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums shrink-0">
                                  {row.step}
                                </span>
                                <span className="text-xs sm:text-sm font-medium text-[#0B1F3A] truncate">
                                  {row.label}
                                </span>
                              </div>
                              <span
                                className={`text-xs font-semibold shrink-0 ${
                                  row.state === "Selesai"
                                    ? "text-[#0B1F3A]"
                                    : row.state === "Proses"
                                      ? "text-[#1D4ED8]"
                                      : "text-slate-400"
                                }`}
                              >
                                {row.state}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {previewTab === "sp2d" && (
                      <div key="preview-sp2d" className="space-y-4 gov-panel-switch">
                        <div className="rounded-lg border border-slate-200 bg-[#F7F8FA] p-4 sm:p-5 space-y-4">
                          <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-200">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                                Surat Perintah Pencairan Dana (Contoh)
                              </p>
                              <p className="text-sm font-bold font-mono text-[#0B1F3A] tabular-nums mt-0.5">
                                CONTOH/SP2D/001/{tahunAnggaran}
                              </p>
                            </div>
                            <span className="text-[11px] font-semibold text-[#A67C37] uppercase tracking-wider">
                              Ilustrasi
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <p className="text-slate-500">Dasar Dokumen</p>
                              <p className="font-semibold text-[#0B1F3A] mt-0.5">
                                SPM Tervalidasi BUD
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-500">Rekening Penyaluran</p>
                              <p className="font-semibold text-[#0B1F3A] mt-0.5">
                                Bank Kas Daerah (Contoh)
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-500">Status Arsip</p>
                              <p className="font-semibold text-[#0B1F3A] mt-0.5">
                                Siap Diarsipkan
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-500">Nominal Bersih</p>
                              <p className="font-semibold text-[#0B1F3A] font-mono tabular-nums mt-0.5">
                                Rp XX.XXX.XXX (Contoh)
                              </p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                            <span>Diterbitkan secara berjenjang</span>
                            <span className="inline-flex items-center gap-1 font-medium text-[#0B1F3A]">
                              <FileCheck2 className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                              Format Resmi
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Explicit Illustration Notice */}
                    <div className="mt-5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Shield className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        Data contoh untuk ilustrasi tampilan — bukan transaksi sebenarnya.
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums">TA {tahunAnggaran}</span>
                    </div>
                  </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. TENTANG SISTEM (Left-Right converging motion) */}
        <section
          id="tentang"
          className="w-full bg-[#F7F8FA] border-b border-slate-200 scroll-mt-16 overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div
                className="lg:col-span-5 space-y-5 min-w-0"
                data-motion="from-left"
                data-motion-offset="0"
              >
                <div className="h-[2px] w-10 bg-[#A67C37]" aria-hidden="true" />
                <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0B1F3A] leading-[1.15] [text-wrap:balance]">
                  Satu Alur Administrasi Keuangan yang Tertib dan Dapat Ditelusuri
                </h2>
              </div>

              <div className="lg:col-span-7 space-y-8 min-w-0">
                <p
                  className="text-base sm:text-lg text-slate-600 leading-[1.75] max-w-2xl"
                  data-motion="from-right"
                  data-motion-offset="0"
                >
                  Sistem Informasi SPM dan SP2D {pemerintahDaerah} dikembangkan untuk membantu perangkat daerah dan pengelola perbendaharaan melaksanakan proses belanja daerah secara teratur, terdokumentasi, dan selaras dengan pembagian kewenangan masing-masing unit kerja.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0 border-t border-slate-200">
                  {ABOUT_SCOPES.map((item, idx) => (
                    <div
                      key={item}
                      data-motion={idx % 2 === 0 ? "scale-left" : "scale-right"}
                      data-motion-offset={(idx * 0.022).toFixed(3)}
                      data-cursor="card"
                      className="gov-spotlight-row py-4 border-b border-slate-200 flex items-center gap-3 min-w-0"
                    >
                      <span className="text-xs font-mono font-semibold text-[#A67C37] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm sm:text-[15px] font-semibold text-[#0B1F3A]">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. TIMELINE ALUR PROSES (Progress line + rotating/scaling badges + staggered slides) */}
        <section
          id="alur"
          className="w-full bg-white border-b border-slate-200 scroll-mt-16 overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div
              className="max-w-2xl space-y-3 mb-14"
              data-motion="from-left"
              data-motion-offset="0"
            >
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-7 bg-[#A67C37]" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Alur Proses
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0B1F3A] leading-tight [text-wrap:balance]">
                Delapan Tahapan dari Pengajuan hingga Pengarsipan
              </h2>
              <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
                Setiap berkas bergerak secara berurutan guna memastikan kelengkapan dokumen dan persetujuan berjenjang sebelum dana disalurkan.
              </p>
            </div>

            {/* Desktop Horizontal Two-Rail Timeline */}
            <div ref={desktopTimelineRef} className="hidden lg:block space-y-14">
              {[
                { steps: PROCESS_STEPS.slice(0, 4), ref: desktopFillRow1Ref, rowIdx: 0 },
                { steps: PROCESS_STEPS.slice(4, 8), ref: desktopFillRow2Ref, rowIdx: 1 },
              ].map(({ steps, ref, rowIdx }) => (
                <div key={rowIdx} className="relative">
                  <div
                    className="absolute left-0 right-0 top-[19px] h-[2px] bg-slate-200"
                    aria-hidden="true"
                  />
                  <div
                    ref={ref}
                    className="absolute left-0 right-0 top-[19px] h-[2px] bg-[#1D4ED8] gov-timeline-fill-x"
                    aria-hidden="true"
                  />

                  <div className="relative grid grid-cols-4 gap-8">
                    {steps.map((step, stepIdx) => {
                      const globalIdx = rowIdx * 4 + stepIdx;
                      const stepMotion =
                        stepIdx % 2 === 0 ? "up" : "down";
                      return (
                        <div key={step.number} className="space-y-4 min-w-0">
                          <div className="flex items-center">
                            <span
                              data-desktop-step={globalIdx}
                              className="h-10 w-10 rounded-full bg-white border-2 border-[#0B1F3A] text-[#0B1F3A] font-mono text-xs font-bold tabular-nums flex items-center justify-center relative z-10 gov-step-badge"
                            >
                              {step.number}
                            </span>
                          </div>
                          <div
                            className="space-y-1.5 pr-2"
                            data-motion={stepMotion}
                            data-motion-offset={(stepIdx * 0.028).toFixed(3)}
                          >
                            <h3 className="text-base font-bold text-[#0B1F3A] leading-snug">
                              {step.title}
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {step.detail}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile & Tablet Vertical Timeline */}
            <div ref={mobileTimelineRef} className="lg:hidden relative pl-1">
              <div
                className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-slate-200"
                aria-hidden="true"
              />
              <div
                ref={mobileFillRef}
                className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-[#1D4ED8] gov-timeline-fill-y"
                aria-hidden="true"
              />

              <ol className="space-y-7 relative">
                {PROCESS_STEPS.map((step, idx) => (
                  <li key={step.number} className="flex items-start gap-5 min-w-0">
                    <span
                      data-mobile-step={idx}
                      className="h-10 w-10 rounded-full bg-white border-2 border-[#0B1F3A] text-[#0B1F3A] font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0 relative z-10 gov-step-badge"
                    >
                      {step.number}
                    </span>
                    <div
                      className="pt-1.5 space-y-1 min-w-0"
                      data-motion={idx % 2 === 0 ? "from-right" : "up"}
                      data-motion-offset="0"
                    >
                      <h3 className="text-base font-bold text-[#0B1F3A] leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 5. FITUR UTAMA (Multi-directional stagger: left, right, bottom + icon rotation) */}
        <section
          id="fitur"
          className="w-full bg-[#F7F8FA] border-b border-slate-200 scroll-mt-16 overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div
              className="max-w-2xl space-y-3 mb-12"
              data-motion="from-right"
              data-motion-offset="0"
            >
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-7 bg-[#A67C37]" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Fitur Utama
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0B1F3A] leading-tight [text-wrap:balance]">
                Modul Pendukung Administrasi Belanja Daerah
              </h2>
            </div>

            {/* Top Asymmetric Spotlight Pair (opposing left/right depth slides + inner 3D tilt) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
              <div
                data-motion="card-left"
                data-motion-offset="0"
                className="lg:col-span-7 min-w-0"
              >
                <article
                  data-cursor="card"
                  data-tilt-max="2.8"
                  className="gov-tilt-card h-full bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-8 hover:shadow-[0_12px_30px_-14px_rgba(11,31,58,0.16)] transition-shadow duration-200"
                >
                  <div className="space-y-4">
                    <div
                      data-icon-spin
                      className="h-10 w-10 rounded-md bg-[#0B1F3A] text-white flex items-center justify-center will-change-transform"
                    >
                      <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#0B1F3A] tracking-tight">
                      Pengajuan SPM Digital
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
                      Penyusunan data pengajuan SPM dilakukan secara terstruktur mencakup kategori belanja, sumber dana, rekening penerima, potongan, dan perhitungan nilai bersih sebelum diajukan beserta lampiran wajib.
                    </p>
                  </div>
                  <div className="pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-slate-400">Komponen</p>
                      <p className="font-semibold text-[#0B1F3A] mt-0.5">Identitas &amp; Kategori SPM</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Perhitungan</p>
                      <p className="font-semibold text-[#0B1F3A] mt-0.5">Bruto, Potongan, Netto</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Lampiran</p>
                      <p className="font-semibold text-[#0B1F3A] mt-0.5">Persyaratan Terkelompok</p>
                    </div>
                  </div>
                </article>
              </div>

              <div
                data-motion="card-right"
                data-motion-offset="0.03"
                className="lg:col-span-5 min-w-0"
              >
                <article
                  data-cursor="card"
                  data-cursor-theme="dark"
                  data-tilt-max="3.2"
                  className="gov-tilt-card h-full bg-[#0B1F3A] text-white rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-8 hover:shadow-[0_14px_34px_-14px_rgba(11,31,58,0.38)] transition-shadow duration-200"
                >
                  <div className="space-y-4">
                    <div
                      data-icon-spin
                      className="h-10 w-10 rounded-md bg-white/10 text-[#C59B52] flex items-center justify-center will-change-transform"
                    >
                      <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                      Verifikasi dan Validasi
                    </h3>
                    <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                      Setiap dokumen persyaratan diperiksa satu per satu pada tahap PPK dan BUD. Jika terdapat kekurangan, catatan revisi dikirim kembali secara jelas untuk diperbaiki.
                    </p>
                  </div>
                  <div className="pt-5 border-t border-white/15 space-y-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#C59B52] shrink-0" aria-hidden="true" />
                      <span>Pemeriksaan kelengkapan dokumen wajib</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#C59B52] shrink-0" aria-hidden="true" />
                      <span>Pencatatan keputusan disetujui atau revisi</span>
                    </div>
                  </div>
                </article>
              </div>
            </div>

            {/* Clean Hairline Grid for Remaining 6 Features (left, bottom, right directions + inner tilt/spotlight) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-0 border-t border-slate-200">
              {CORE_FEATURES_SECONDARY.map((feat, idx) => {
                const Icon = feat.icon;
                const colMode =
                  idx % 3 === 0 ? "card-left" : idx % 3 === 1 ? "card-up" : "card-right";
                return (
                  <div
                    key={feat.title}
                    data-motion={colMode}
                    data-motion-offset={((idx % 3) * 0.03).toFixed(3)}
                    className="border-b border-slate-200 min-w-0"
                  >
                    <article
                      data-cursor="card"
                      data-tilt-max="2.4"
                      className="gov-tilt-card h-full py-7 px-3 -mx-3 rounded-lg space-y-3 group"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span data-icon-spin className="inline-flex will-change-transform">
                          <Icon className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {String(idx + 3).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#0B1F3A]">{feat.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{feat.description}</p>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. KEUNGGULAN SISTEM (Parallax heading + alternating scale/translate rows) */}
        <section
          id="keunggulan"
          className="w-full bg-white border-b border-slate-200 scroll-mt-16 overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <div
                className="lg:col-span-4 space-y-3 min-w-0"
                data-motion="parallax"
                data-motion-offset="0"
              >
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-7 bg-[#A67C37]" aria-hidden="true" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Keunggulan
                  </span>
                </div>
                <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#0B1F3A] leading-tight [text-wrap:balance]">
                  Dirancang untuk Ketertiban Operasional
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  Mengutamakan kejelasan prosedur, keteraturan arsip, dan kemudahan pemantauan lintas perangkat.
                </p>
              </div>

              <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200 min-w-0">
                {ADVANTAGES.map((item, idx) => (
                  <div
                    key={item.title}
                    data-motion={idx % 2 === 0 ? "scale-left" : "scale-right"}
                    data-motion-offset={(idx * 0.02).toFixed(3)}
                    data-cursor="card"
                    className="gov-spotlight-row py-5 flex items-start gap-4 min-w-0"
                  >
                    <Check
                      className="h-4.5 w-4.5 text-[#1D4ED8] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-base font-semibold text-[#0B1F3A]">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. BANTUAN (Opposing horizontal glide) */}
        <section
          id="bantuan"
          className="w-full bg-[#F7F8FA] border-b border-slate-200 scroll-mt-16 overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <div
                className="lg:col-span-5 space-y-4 min-w-0"
                data-motion="from-left"
                data-motion-offset="0"
              >
                <div className="flex items-center gap-3">
                  <span className="h-[1px] w-7 bg-[#A67C37]" aria-hidden="true" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Bantuan &amp; Informasi
                  </span>
                </div>
                <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#0B1F3A] leading-tight [text-wrap:balance]">
                  Pertanyaan Umum Seputar Akses Layanan
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  Untuk pengelolaan akun, perubahan peran, atau kendala teknis penggunaan {namaAplikasi}, silakan berkoordinasi dengan Administrator Sistem pada BPKAD {pemerintahDaerah}.
                </p>
              </div>

              <div
                data-motion="card-right"
                data-motion-offset="0.02"
                className="lg:col-span-7 min-w-0"
              >
                <div
                  data-tilt-max="1.2"
                  className="gov-tilt-card divide-y divide-slate-200 border-y border-slate-200 bg-white px-5 sm:px-7 rounded-lg"
                >
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full min-h-[58px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-sm"
                      >
                        <span className="text-sm sm:text-[15px] font-semibold text-[#0B1F3A]">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#1D4ED8]" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="gov-panel-switch">
                          <p className="pb-5 pr-6 text-sm text-slate-600 leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. CLOSING SECTION (Navy Band with scale focus & rotating parallax frames) */}
        <section
          id="mulai"
          data-cursor-theme="dark"
          className="relative w-full bg-[#0B1F3A] text-white overflow-hidden"
        >
          {/* Subtle rotating architectural parallax frames */}
          <div
            ref={ctaDecoLeftRef}
            aria-hidden="true"
            className="hidden sm:block absolute -left-16 top-1/2 -mt-28 h-56 w-56 pointer-events-none will-change-transform"
          >
            <div
              data-mouse-parallax="-12"
              className="w-full h-full rounded-2xl border border-white/10 will-change-transform"
            />
          </div>
          <div
            ref={ctaDecoRightRef}
            aria-hidden="true"
            className="hidden sm:block absolute -right-14 top-1/2 -mt-24 h-48 w-48 pointer-events-none will-change-transform"
          >
            <div
              data-mouse-parallax="14"
              className="w-full h-full rounded-2xl border border-[#C59B52]/25 will-change-transform"
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div
              ref={ctaBlockRef}
              className="max-w-3xl mx-auto text-center space-y-6 will-change-transform"
            >
              <div className="h-[2px] w-12 bg-[#C59B52] mx-auto" aria-hidden="true" />
              <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-[-0.025em] text-white leading-[1.15] [text-wrap:balance]">
                Kelola Proses SPM dan SP2D dalam Satu Sistem Terintegrasi.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mx-auto">
                Masuk menggunakan akun aktif untuk mengakses pengajuan, verifikasi, validasi, dan pemantauan pencairan dana daerah secara terstruktur.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onEnterLogin}
                  data-magnetic="6"
                  data-cursor="button"
                  className="gov-magnetic w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-md bg-white text-[#0B1F3A] text-sm font-bold hover:bg-slate-100 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F3A]"
                >
                  <span>Masuk ke Sistem</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9. MINIMALIST FOOTER (Slide-in settling cleanly at 100% scroll) */}
      <footer data-cursor-theme="dark" className="w-full bg-[#071529] text-slate-400 border-t border-white/10 overflow-x-clip overflow-y-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
            <div
              className="md:col-span-6 space-y-3 min-w-0"
              data-motion="footer-left"
              data-motion-offset="0"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-md bg-white/5 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                  {settings?.logo_url ? (
                    <img
                      src={settings.logo_url}
                      alt={`Logo ${namaAplikasi}`}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Landmark className="h-4 w-4 text-[#C59B52]" aria-hidden="true" />
                  )}
                </div>
                <span className="text-sm font-bold text-white">
                  Sistem Informasi SPM &amp; SP2D {pemerintahDaerah}
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                Layanan digital pengelolaan administrasi Surat Perintah Membayar (SPM) hingga penerbitan Surat Perintah Pencairan Dana (SP2D).
              </p>
            </div>

            <div
              className="md:col-span-3 space-y-2.5 min-w-0"
              data-motion="footer-up"
              data-motion-offset="0.06"
            >
              <p className="text-xs font-semibold text-white">Navigasi</p>
              <ul className="space-y-2 text-sm">
                {NAV_LINKS.map((link) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(link.id);
                      }}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="md:col-span-3 space-y-2.5 min-w-0"
              data-motion="footer-right"
              data-motion-offset="0.12"
            >
              <p className="text-xs font-semibold text-white">Pengelola Resmi</p>
              <p className="text-sm text-slate-400 leading-relaxed">
                BPKAD · {pemerintahDaerah}
              </p>
            </div>
          </div>

          <div
            className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500"
            data-motion="footer-up"
            data-motion-offset="0.16"
          >
            <p className="tabular-nums">
              © {currentYear} Sistem Informasi SPM &amp; SP2D · {pemerintahDaerah}. Hak cipta dilindungi.
            </p>
            <p>Portal Layanan Publik</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
