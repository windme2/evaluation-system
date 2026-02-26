"use client";

import { useState, useEffect } from "react";

interface Period {
  id: number;
  name: string;
  status: string;
}

interface ProgressRow {
  evaluatee_id: number;
  evaluatee_name: string;
  department_id: number;
  total: number;
  submitted: number;
  pct: number;
}

export default function ProgressPage() {
  const [periods, setPeriods] = useState<Period[]>([]);
  const [periodId, setPeriodId] = useState("");
  const [data, setData] = useState<ProgressRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  useEffect(() => {
    fetch("/api/periods")
      .then((r) => r.json())
      .then((j) => {
        const ps: Period[] = j.data ?? [];
        setPeriods(ps);
        const active = ps.find((p) => p.status === "ACTIVE");
        if (active) setPeriodId(String(active.id));
      });
  }, []);

  const fetchData = async () => {
    if (!periodId) return;
    setLoading(true);
    setFetched(false);
    const res = await fetch(`/api/reports/progress?period_id=${periodId}`);
    if (res.ok) setData(await res.json());
    setLoading(false);
    setFetched(true);
  };

  const done = data.filter((r) => r.pct >= 100).length;
  const inProgress = data.filter((r) => r.pct > 0 && r.pct < 100).length;
  const notStarted = data.filter((r) => r.pct === 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">ความคืบหน้า</h1>
        <p className="text-sm text-slate-500 mt-0.5">ความคืบหน้าการประเมินรายบุคคลแยกตาม Period</p>
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative">
          <select
            value={periodId}
            onChange={(e) => setPeriodId(e.target.value)}
            className="appearance-none pl-3.5 pr-8 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer text-slate-700"
          >
            <option value="">เลือก Period</option>
            {periods.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.status})</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        <button
          onClick={fetchData}
          disabled={!periodId || loading}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {loading ? "กำลังโหลด..." : "ดูรายงาน"}
        </button>
      </div>

      {/* Stats */}
      {fetched && data.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "ส่งครบแล้ว", value: done, color: "bg-emerald-50 border-emerald-200" },
            { label: "กำลังดำเนินการ", value: inProgress, color: "bg-amber-50 border-amber-200" },
            { label: "ยังไม่เริ่ม", value: notStarted, color: "bg-slate-50 border-slate-200" },
          ].map((s) => (
            <div key={s.label} className={`border rounded-xl p-4 ${s.color}`}>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Results */}
      {loading && (
        <div className="text-center py-16 text-slate-400 text-sm">กำลังโหลด...</div>
      )}
      {fetched && !loading && data.length === 0 && (
        <div className="text-center py-16 text-slate-400 text-sm">ไม่มีข้อมูลใน Period นี้</div>
      )}
      {fetched && !loading && data.length > 0 && (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ชื่อ (ผู้ถูกประเมิน)</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">แผนก</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ความคืบหน้า</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((row, idx) => (
                <tr key={`${row.evaluatee_id}-${idx}`} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800">{row.evaluatee_name}</td>
                  <td className="px-4 py-3 text-slate-500">Dept {row.department_id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden max-w-32">
                        <div
                          className={`h-full rounded-full transition-all ${row.pct >= 100 ? "bg-emerald-500" : row.pct > 0 ? "bg-amber-400" : "bg-slate-300"}`}
                          style={{ width: `${Math.min(row.pct, 100)}%` }}
                        />
                      </div>
                      <span className="text-slate-600 text-xs">{row.submitted}/{row.total}</span>
                      <span className="text-slate-500 text-xs">{row.pct}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${row.pct >= 100 ? "bg-emerald-100 text-emerald-700" : row.pct > 0 ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"}`}>
                      {row.pct >= 100 ? "ครบแล้ว" : row.pct > 0 ? "กำลังดำเนินการ" : "ยังไม่เริ่ม"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
