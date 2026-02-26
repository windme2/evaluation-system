"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

interface Assignment {
  id: number;
  evaluator_id: number;
  evaluatee_id: number;
  period_id: number;
  department_id: number;
  status: string;
  evaluator?: { name: string; email: string };
  evaluatee?: { name: string; email: string };
}

export default function EvaluatorAssignmentsPage() {
  const { data: session } = useSession();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (session === undefined) return;
    const fetchAssignments = async () => {
      try {
        const res = await fetch("/api/assignments");
        if (!res.ok) { setError("ไม่สามารถโหลดข้อมูลได้"); return; }
        const json = await res.json();
        const userId = session?.user?.id ? Number(session.user.id) : null;
        setAssignments(
          userId ? json.data.filter((a: Assignment) => a.evaluator_id === userId) : json.data
        );
      } catch { setError("เกิดข้อผิดพลาดในการโหลดข้อมูล"); }
      finally { setLoading(false); }
    };
    fetchAssignments();
  }, [session]);

  const statusColor: Record<string, string> = {
    ACTIVE: "bg-emerald-100 text-emerald-700",
    CLOSED: "bg-slate-100 text-slate-500",
    PENDING: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">งานที่ต้องประเมิน</h1>
        {session && (
          <p className="text-sm text-slate-500 mt-0.5">ผู้ประเมิน: {session.user.name}</p>
        )}
      </div>

      {error && (
        <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5">{error}</div>
      )}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
          กำลังโหลด...
        </div>
      ) : assignments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
          ยังไม่มีงานที่ต้องประเมิน
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => (
            <div key={a.id} className="bg-white border border-slate-200 rounded-xl p-5 flex justify-between items-center hover:shadow-sm transition-shadow">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-mono">#{a.id}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[a.status] ?? "bg-slate-100 text-slate-600"}`}>
                    {a.status}
                  </span>
                </div>
                <p className="font-semibold text-slate-800 text-sm">
                  ผู้รับการประเมิน: {a.evaluatee?.name ?? `ID ${a.evaluatee_id}`}
                  {a.evaluatee?.email && (
                    <span className="ml-2 text-slate-400 font-normal text-xs">({a.evaluatee.email})</span>
                  )}
                </p>
                <p className="text-xs text-slate-400">
                  แผนก {a.department_id} · Period #{a.period_id}
                </p>
              </div>
              {a.status === "ACTIVE" ? (
                <Link href={`/evaluator/assignments/${a.id}`}
                  className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors">
                  ให้คะแนน →
                </Link>
              ) : (
                <span className="px-4 py-2 text-sm text-slate-400 bg-slate-100 rounded-lg cursor-not-allowed">
                  ปิดแล้ว
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

