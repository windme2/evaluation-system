"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface AssignmentUser {
  name: string;
  email: string;
}
interface Assignment {
  id: number;
  evaluator_id: number;
  evaluatee_id: number;
  period_id: number;
  department_id: number;
  status: string;
  evaluator?: AssignmentUser;
  evaluatee?: AssignmentUser;
}

export default function EvaluateeDashboardPage() {
  const { data: session } = useSession();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/assignments");
      if (res.ok) {
        const json = await res.json();
        const uid = session?.user?.id ? Number(session.user.id) : null;
        const mine: Assignment[] = uid
          ? json.data.filter((a: Assignment) => a.evaluatee_id === uid)
          : json.data;
        setAssignments(mine);
      }
      setLoading(false);
    };
    if (session !== undefined) fetchData();
  }, [session]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">แผงควบคุม</h1>
        {session && (
          <p className="text-sm text-slate-500 mt-0.5">สวัสดี, {session.user.name}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Link href="/evaluatee/evidence"
          className="bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-400 hover:bg-indigo-50 hover:shadow-sm transition-all">
          <h3 className="font-semibold text-slate-800 text-sm">อัปโหลดหลักฐาน</h3>
          <p className="text-xs text-slate-500 mt-1">แนบไฟล์ประกอบการประเมิน</p>
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">
            การประเมินที่เกี่ยวข้อง ({assignments.length})
          </h2>
        </div>
        {loading ? (
          <div className="p-10 text-center text-slate-400 text-sm">กำลังโหลด...</div>
        ) : assignments.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">ยังไม่มีการประเมินที่เกี่ยวข้อง</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {["ID", "ผู้ประเมิน", "Period", "สถานะ"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-slate-400">#{a.id}</td>
                  <td className="px-5 py-3 text-slate-700">{a.evaluator?.name ?? `ID ${a.evaluator_id}`}</td>
                  <td className="px-5 py-3 text-slate-500">#{a.period_id}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${a.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
