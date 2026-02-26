"use client";

import { useState } from "react";

interface ProgressRow {
  department: string;
  submitted: number;
  total: number;
  percent: string;
}

interface NormalizedResult {
  id: number;
  score: number | null;
  is_yes: boolean | null;
  indicator?: { name: string; topic?: { name: string } };
}

interface NormalizedData {
  evaluatee?: { name: string };
  results?: NormalizedResult[];
}

const inp = "px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400 w-28";

export default function AdminReportsPage() {
  const [periodId, setPeriodId] = useState("1");
  const [progressData, setProgressData] = useState<ProgressRow[]>([]);
  const [normalizedData, setNormalizedData] = useState<NormalizedData | null>(null);
  const [evaluateeId, setEvaluateeId] = useState("1");
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [loadingNorm, setLoadingNorm] = useState(false);
  const [error, setError] = useState("");

  const fetchProgress = async () => {
    setLoadingProgress(true); setError("");
    const res = await fetch(`/api/reports/progress?period_id=${periodId}`);
    if (res.ok) setProgressData(await res.json());
    else setError("ไม่พบข้อมูล หรือต้องการสิทธิ์ Admin");
    setLoadingProgress(false);
  };

  const fetchNormalized = async () => {
    setLoadingNorm(true); setError("");
    const res = await fetch(`/api/reports/normalized?period_id=${periodId}&evaluatee_id=${evaluateeId}`);
    if (res.ok) setNormalizedData(await res.json());
    else setError("ไม่พบข้อมูล");
    setLoadingNorm(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">รายงานสรุปการประเมิน</h1>
        <p className="text-sm text-slate-500 mt-0.5">ตรวจสอบความคืบหน้าและคะแนน Normalized</p>
      </div>

      {error && (
        <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5">{error}</div>
      )}

      {/* Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">ตัวกรองรายงาน</h2>
        <div className="flex flex-wrap gap-4 items-end">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Period ID</label>
            <input type="number" value={periodId} min="1"
              onChange={(e) => setPeriodId(e.target.value)} className={inp} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Evaluatee ID</label>
            <input type="number" value={evaluateeId} min="1"
              onChange={(e) => setEvaluateeId(e.target.value)} className={inp} />
          </div>
          <div className="flex gap-2">
            <button onClick={fetchProgress} disabled={loadingProgress}
              className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg transition-colors">
              {loadingProgress ? "กำลังโหลด..." : "ความคืบหน้าแผนก"}
            </button>
            <button onClick={fetchNormalized} disabled={loadingNorm}
              className="px-4 py-2 text-sm font-medium bg-violet-600 hover:bg-violet-700 disabled:bg-slate-300 text-white rounded-lg transition-colors">
              {loadingNorm ? "กำลังโหลด..." : "คะแนน Normalized"}
            </button>
          </div>
        </div>
      </div>

      {/* Progress */}
      {progressData.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">ความคืบหน้าการประเมิน — รอบ #{periodId}</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {["แผนก", "ส่งแล้ว", "ทั้งหมด", "ความคืบหน้า"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {progressData.map((row) => (
                <tr key={row.department} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-slate-800">แผนก {row.department}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">{row.submitted}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{row.total}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-200 rounded-full h-1.5 w-24">
                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${row.percent}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-indigo-700">{row.percent}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Normalized */}
      {normalizedData && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-baseline">
            <h2 className="text-sm font-semibold text-slate-700">
              คะแนน Normalized — {normalizedData.evaluatee?.name} (รอบ #{periodId})
            </h2>
            <span className="text-xs text-slate-400">สูตร: r = (score − 1) / 3</span>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {["หัวข้อ", "ตัวชี้วัด", "คะแนนดิบ", "Normalized"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {normalizedData.results?.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 text-slate-500 text-xs">{r.indicator?.topic?.name ?? "—"}</td>
                  <td className="px-5 py-3 font-medium text-slate-800">{r.indicator?.name ?? "—"}</td>
                  <td className="px-5 py-3 text-slate-600">{r.score ?? (r.is_yes ? "ใช่" : "ไม่ใช่")}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium font-mono">
                      {r.score != null ? ((r.score - 1) / 3).toFixed(4) : "—"}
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

