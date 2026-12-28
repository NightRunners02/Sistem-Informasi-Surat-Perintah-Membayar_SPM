/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public declare props: Readonly<ErrorBoundaryProps>;
  public state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = error.message || "Terjadi kesalahan pada aplikasi.";
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === "string") {
        message = parsed.error.includes("Quota exceeded")
          ? "Kuota harian Firestore telah tercapai. Kuota akan direset besok (tengah malam Pacific)."
          : `Gagal memproses data Firestore (${parsed.operationType || "write"} ${parsed.path || ""}): ${parsed.error}`;
      }
    } catch {
      // Keep raw message when not a JSON Firestore error
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error) {
    console.error("App ErrorBoundary caught:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F8FA] text-[#0B1F3A] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <div className="h-11 w-11 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-[#0B1F3A]">Terjadi Gangguan Sistem</h2>
              <p className="text-sm text-slate-600 leading-relaxed break-words">
                {this.state.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-md bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#16335B] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
