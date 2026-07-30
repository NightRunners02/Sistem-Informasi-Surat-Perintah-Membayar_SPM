/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { User, UserRole } from "../types";
import { Shield, Eye, Users, CheckCircle, FileCheck, Layers } from "lucide-react";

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
  return (
    <div id="role-switcher-container" className="bg-slate-900 text-slate-100 border-b border-slate-700 text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <div className="bg-emerald-600 text-white rounded-full p-1 font-bold flex items-center justify-center animate-pulse">
          <Layers className="h-3 w-3" />
        </div>
        <div>
          <span className="font-semibold text-emerald-400">INFO: PANEL SIMULASI MULTI-ROLE e-SPM</span>
          <span className="text-slate-400 ml-2 hidden md:inline">| Klik nama pengguna untuk beralih peran dalam alur verifikasi (Bendahara → PPK → BUD)</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-slate-400 font-medium">Beralih Sebagai:</span>
        <div className="flex items-center gap-1.5 overflow-x-auto bg-slate-800 p-1 rounded-md border border-slate-700">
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
                onClick={() => onUserChange(u)}
                className={`px-2.5 py-1 rounded transition-all duration-200 flex items-center gap-1 font-medium cursor-pointer ${roleColor}`}
                title={`${u.nama_lengkap} (${u.role_id})`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{u.username.split("_")[0].toUpperCase()}</span>
                <span className="text-[10px] opacity-75 hidden lg:inline">({u.role_id})</span>
              </button>
            );
          })}
        </div>

        <button
          id="btn-reset-simulation"
          onClick={() => {
            if (confirm("Reset ulang basis data simulasi e-SPM ke data awal bawaan?")) {
              onResetData();
            }
          }}
          className="bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white px-2 py-1 rounded border border-slate-600 font-medium transition cursor-pointer"
        >
          Reset Data
        </button>
      </div>
    </div>
  );
};
