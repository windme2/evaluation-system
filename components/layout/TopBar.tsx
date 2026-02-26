"use client";

import { signOut } from "next-auth/react";

interface TopBarProps {
  name: string;
  initials: string;
  roleLabel: string;
}

export default function TopBar({ name, initials, roleLabel }: TopBarProps) {
  return (
    <header className="shrink-0 h-14 border-b border-slate-100 bg-white px-6 flex items-center justify-end z-30">
      {/* RIGHT — user info + logout */}
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-xs font-semibold text-slate-800 leading-tight">{name}</p>
          <p className="text-[10px] text-slate-400">{roleLabel}</p>
        </div>
        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
          {initials}
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          title="ออกจากระบบ"
          className="text-slate-400 hover:text-rose-500 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </header>
  );
}
