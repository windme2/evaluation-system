"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";


const roleBadge: Record<string, string> = {
  ADMIN: "bg-rose-100 text-rose-700",
  EVALUATOR: "bg-indigo-100 text-indigo-700",
  EVALUATEE: "bg-emerald-100 text-emerald-700",
};

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const isHome = pathname === "/";

  if (!session) return null;

  const role = session.user.role as string;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Left: back + brand */}
        <div className="flex items-center gap-3">
          {!isHome && (
            <Link
              href="/"
              className="flex items-center gap-1 text-slate-500 hover:text-slate-900 text-sm transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              หน้าหลัก
            </Link>
          )}
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900 text-sm">
            <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
            </div>
            ระบบประเมินบุคลากร
          </Link>
        </div>

        {/* Right: user info + signout */}
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleBadge[role] ?? "bg-slate-100 text-slate-600"}`}>
          </span>
          <span className="text-sm text-slate-700 font-medium">{session.user.name}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-xs text-slate-500 hover:text-rose-600 transition-colors border border-slate-200 hover:border-rose-300 rounded-md px-2.5 py-1"
          >
            ออกจากระบบ
          </button>
        </div>
      </div>
    </header>
  );
}
