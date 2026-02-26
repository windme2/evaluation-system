"use client";

import { useState, useEffect, useCallback } from "react";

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

export default function AdminAssignmentsPage() {
  const [evaluatorId, setEvaluatorId] = useState("");
  const [evaluateeId, setEvaluateeId] = useState("");
  const [periodId, setPeriodId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [sortOrder, setSortOrder] = useState("desc");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchAssignments = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/assignments?sort=${sortOrder}&page=${page}&pageSize=5`,
      );
      if (res.ok) {
        const json = await res.json();

        const filteredData: Assignment[] = statusFilter
          ? json.data.filter((job: Assignment) => job.status === statusFilter)
          : json.data;

        setAssignments(filteredData);
        setTotalPages(json.meta.totalPages || 1);
      }
    } catch {
      console.error("Failed to fetch assignments");
    }
  }, [sortOrder, page, statusFilter]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          evaluator_id: parseInt(evaluatorId),
          evaluatee_id: parseInt(evaluateeId),
          period_id: parseInt(periodId),
          department_id: parseInt(departmentId),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409) {
          setError(
            "❌ มอบหมายงานซ้ำ! กรรมการคนนี้ประเมินครูคนนี้ในรอบนี้ไปแล้ว",
          );
        } else {
          setError(`เกิดข้อผิดพลาด: ${data.error || "ไม่สามารถบันทึกได้"}`);
        }
      } else {
        setSuccess("✅ มอบหมายงานสำเร็จ!");
        setEvaluatorId("");
        setEvaluateeId("");
        setPeriodId("");
        setDepartmentId("");
        fetchAssignments();
      }
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">มอบหมายงานการประเมิน</h1>

      {/* Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="font-semibold text-slate-800 mb-4">มอบหมายงานใหม่</h2>
        {error && <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5 mb-4">{error}</div>}
        {success && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 mb-4">{success}</div>}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: "Evaluator ID (ผู้ประเมิน)", value: evaluatorId, setter: setEvaluatorId },
            { label: "Evaluatee ID (ผู้ถูกประเมิน)", value: evaluateeId, setter: setEvaluateeId },
            { label: "Period ID (รอบการประเมิน)", value: periodId, setter: setPeriodId },
            { label: "Department ID (แผนก)", value: departmentId, setter: setDepartmentId },
          ].map((f) => (
            <div key={f.label} className="space-y-1">
              <label className="text-sm font-medium text-slate-700">{f.label}</label>
              <input
                type="number"
                value={f.value}
                onChange={(e) => f.setter(e.target.value)}
                required
                disabled={loading}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          ))}
          <div className="col-span-full flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading || !(evaluatorId && evaluateeId && periodId && departmentId)}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {loading ? "กำลังบันทึก..." : "บันทึกการมอบหมาย"}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-semibold text-slate-800">รายการมอบหมายงานทั้งหมด</h2>
          <div className="flex gap-2">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-slate-700"
              >
                <option value="">ทุกสถานะ</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7"/></svg>
              </div>
            </div>
            <div className="relative">
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-slate-700"
              >
                <option value="desc">ใหม่ไปเก่า</option>
                <option value="asc">เก่าไปใหม่</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7"/></svg>
              </div>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {["ID", "กรรมการผู้ประเมิน", "ผู้ถูกประเมิน", "Period", "แผนก", "สถานะ"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-slate-400 py-10">ไม่พบข้อมูล</td></tr>
              ) : (
                assignments.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{job.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{job.evaluator?.name ?? `ID: ${job.evaluator_id}`}</td>
                    <td className="px-4 py-3 text-slate-600">{job.evaluatee?.name ?? `ID: ${job.evaluatee_id}`}</td>
                    <td className="px-4 py-3 text-slate-500">{job.period_id}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">แผนก {job.department_id}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${job.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        {job.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-400">หน้า {page} จาก {totalPages}</span>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 text-xs border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors"
            >ย้อนกลับ</button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 text-xs border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-colors"
            >ถัดไป</button>
          </div>
        </div>
      </div>
    </div>
  );
}
