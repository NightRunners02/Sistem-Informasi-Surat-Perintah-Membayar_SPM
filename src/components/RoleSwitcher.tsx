/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, UserRole } from "../types";
import { Shield, Eye, Users, CheckCircle, FileCheck, Layers, RotateCcw } from "lucide-react";

interface RoleSwitcherProps {
  currentUser: User;
  onUserChange: (user: User) => void;
  users: User[];
  onResetData: () => void;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({
  currentUser,
  onUserChange,
  users,
  onResetData,
}) => {
  const [showResetModal, setShowResetModal] = useState(false);

  return (
    <>
      <div
        id="role-switcher-container"
        className="w-full max-w-full overflow-x-hidden bg-slate-900 text-slate-100 border-b border-slate-700 text-xs px-3 sm:px-4 py-2 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="bg-emerald-600 text-white rounded-full p-1 font-bold flex items-center justify-center shrink-0">
            <Layers className="h-3 w-3" />
          </div>
          <div className="min-w-0">
            <span className="font-semibold text-emerald-400 text-[11px] sm:text-xs">
              PANEL SIMULASI MULTI-ROLE e-SPM
            </span>
            <span className="text-slate-400 ml-2 hidden xl:inline">
              | Klik pengguna untuk beralih peran (Bendahara → PPK → BUD)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 min-w-0 w-full lg:w-auto">
          <span className="text-slate-400 font-medium text-[11px] shrink-0 hidden sm:inline">
            Beralih Sebagai:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full min-w-0 flex-1 lg:flex-initial bg-slate-800 p-1 rounded-md border border-slate-700 table-scroll-container">
            {users.map((u) => {
              const isActive = u.id === currentUser.id;
              let roleColor = "bg-slate-700 text-slate-300";
              let Icon = Users;

              if (u.role_id === UserRole.ADMIN) {
                roleColor = isActive ? "bg-red-600 text-white" : "hover:bg-red-900/30 text-red-300";
                Icon = Shield;
              } else if (u.role_id === UserRole.BUD) {
                roleColor = isActive ? "bg-purple-600 text-white" : "hover:bg-purple-900/30 text-purple-300";
                Icon = FileCheck;
              } else if (u.role_id === UserRole.PPK) {
                roleColor = isActive ? "bg-amber-600 text-white" : "hover:bg-amber-900/30 text-amber-300";
                Icon = CheckCircle;
              } else if (u.role_id === UserRole.BENDAHARA) {
                roleColor = isActive ? "bg-blue-600 text-white" : "hover:bg-blue-900/30 text-blue-300";
                Icon = Eye;
              }

              return (
                <button
                  key={u.id}
                  id={`btn-role-${u.username}`}
                  type="button"
                  onClick={() => onUserChange(u)}
                  className={`px-2.5 py-1.5 min-h-[32px] rounded transition-all duration-200 flex items-center gap-1 font-medium cursor-pointer shrink-0 whitespace-nowrap ${roleColor} ${
                    !u.is_active ? "opacity-60 line-through" : ""
                  }`}
                  title={`${u.nama_lengkap} (${u.role_id})${!u.is_active ? " - Nonaktif" : ""}`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{u.username.split("_")[0].toUpperCase()}</span>
                  <span className="text-[10px] opacity-75 hidden xl:inline">({u.role_id})</span>
                </button>
              );
            })}
          </div>

          <button
            id="btn-reset-simulation"
            type="button"
            onClick={() => setShowResetModal(true)}
            className="bg-slate-700 hover:bg-slate-600 text-slate-200 hover:text-white px-2.5 py-1.5 min-h-[32px] rounded border border-slate-600 font-medium transition cursor-pointer shrink-0 whitespace-nowrap flex items-center gap-1"
          >
            <RotateCcw className="h-3 w-3 shrink-0" />
            <span>Reset Data</span>
          </button>
        </div>
      </div>

      {showResetModal && (
        <div
          id="modal-reset-simulation"
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-sm w-full max-h-[90vh] overflow-y-auto p-5 shadow-2xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Reset Data Simulasi?</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Seluruh data SPM, audit trail, notifikasi, dan master data simulasi di browser akan dikembalikan ke data awal bawaan.
              </p>
            </div>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetModal(false);
                  onResetData();
                }}
                className="px-4 py-2 min-h-[40px] rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
