"use client";

import React, { useState, useEffect } from "react";

interface ResultRow {
  id: number;
  status: string;
  department_id: number | null;
  period: { id: number; name: string; status: string };
  evaluator: { id: number; name: string; username: string };
  evaluatee: { id: number; name: string; username: string };
  results_count: number;
  submitted_count: number;
  results: {
    id: number;
    status: string;
    score: number | null;
    is_yes: boolean | null;
    submitted_at: string | null;
    indicator: { id: number; name: string; type: string; weight: number };
  }[];
}

const statusBadge: Record<string, string> = {
  SUBMITTED: "bg-emerald-100 text-emerald-700",
  DRAFT: "bg-amber-100 text-amber-700",
  PENDING: "bg-slate-100 text-slate-600",
};

const periodStatusBadge: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-700",
  CLOSED: "bg-slate-100 text-slate-500",
  INACTIVE: "bg-slate-100 text-slate-400",
};

export default function AdminResultsPage() {
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterPeriod, setFilterPeriod] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/admin/results")
      .then((r) => r.json())
      .then((j) => { setRows(j.data ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const periods = Array.from(new Map(rows.map((r) => [r.period.id, r.period])).values());

  const filtered = rows.filter((row) => {
    const q = search.toLowerCase();
    const matchSearch =
      row.evaluator.name.toLowerCase().includes(q) ||
      row.evaluatee.name.toLowerCase().includes(q) ||
      row.evaluator.username.toLowerCase().includes(q) ||
      row.evaluatee.username.toLowerCase().includes(q);
    const matchPeriod = filterPeriod === "ALL" || row.period.id === Number(filterPeriod);
    const allSub = row.submitted_count === row.results_count && row.results_count > 0;
    const hasAny = row.results_count > 0;
    const matchStatus =
      filterStatus === "ALL" ||
      (filterStatus === "SUBMITTED" && allSub) ||
      (filterStatus === "DRAFT" && hasAny && !allSub) ||
      (filterStatus === "PENDING" && row.results_count === 0);
    return matchSearch && matchPeriod && matchStatus;
  });

  const getAssignmentStatus = (row: ResultRow) => {
    if (row.results_count === 0) return "PENDING";
    if (row.submitted_count === row.results_count) return "SUBMITTED";
    return "DRAFT";
  };

  const submittedAll = rows.filter((r) => r.submitted_count > 0 && r.submitted_count === r.results_count).length;
  const inDraft = rows.filter((r) => r.results_count > 0 && r.submitted_count < r.results_count).length;
  const pending = rows.filter((r) => r.results_count === 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">ผลการประเมิน</h1>
        <p className="text-sm text-slate-500 mt-0.5">ผลการประเมินทั้งหมดในระบบ สามารถดูรายการแต่ละ assignment ได้</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Assignments ทั้งหมด", value: rows.length, color: "bg-slate-50 border-slate-200" },
          { label: "Submitted ครบแล้ว", value: submittedAll, color: "bg-emerald-50 border-emerald-200" },
          { label: "In Progress", value: inDraft, color: "bg-amber-50 border-amber-200" },
          { label: "รอประเมิน", value: pending, color: "bg-slate-50 border-slate-200" },
        ].map((s) => (
          <div key={s.label} className={`border rounded-xl p-4 ${s.color}`}>
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="ค้นหาชื่อผู้ประเมิน / ผู้ถูกประเมิน..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        />
        <div className="relative">
          <select
            value={filterPeriod}
            onChange={(e) => setFilterPeriod(e.target.value)}
            className="appearance-none pl-3.5 pr-8 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer text-slate-700"
          >
            <option value="ALL">ทุก Period</option>
            {periods.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        <div className="relative">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="appearance-none pl-3.5 pr-8 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer text-slate-700"
          >
            <option value="ALL">ทุกสถานะ</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="DRAFT">In Progress</option>
            <option value="PENDING">Pending</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">กำลังโหลด...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400 text-sm">ไม่พบข้อมูล</div>
      ) : (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide w-10">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Period</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ผู้ประเมิน</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ผู้ถูกประเมิน</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ความคืบหน้า</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">สถานะ</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">รายละเอียด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => {
                const st = getAssignmentStatus(row);
                const pct = row.results_count > 0 ? Math.round((row.submitted_count / row.results_count) * 100) : 0;
                const isExpanded = expanded === row.id;
                return (
                  <React.Fragment key={row.id}>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs">{row.id}</td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-700">{row.period.name}</span>
                        <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded font-medium ${periodStatusBadge[row.period.status] ?? "bg-slate-100 text-slate-500"}`}>
                          {row.period.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">{row.evaluator.name}</p>
                        <p className="text-xs text-slate-400">@{row.evaluator.username}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">{row.evaluatee.name}</p>
                        <p className="text-xs text-slate-400">@{row.evaluatee.username}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden w-20">
                            <div
                              className={`h-full rounded-full transition-all ${pct === 100 ? "bg-emerald-500" : pct > 0 ? "bg-amber-400" : "bg-slate-300"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-500 w-16">{row.submitted_count}/{row.results_count}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${statusBadge[st] ?? "bg-slate-100 text-slate-500"}`}>
                          {st === "SUBMITTED" ? "Submitted" : st === "DRAFT" ? "In Progress" : "Pending"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {row.results_count > 0 && (
                          <button
                            onClick={() => setExpanded(isExpanded ? null : row.id)}
                            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                          >
                            {isExpanded ? "ซ่อน" : "ดูข้อมูล"}
                          </button>
                        )}
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={7} className="px-4 pb-4 bg-slate-50">
                          <div className="border border-slate-200 rounded-lg overflow-hidden mt-2">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="bg-white border-b border-slate-100">
                                  <th className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">ตัวชี้วัด</th>
                                  <th className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">ประเภท</th>
                                  <th className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">ผล</th>
                                  <th className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">สถานะ</th>
                                  <th className="text-left px-3 py-2 text-slate-500 font-semibold uppercase tracking-wide">วันที่ส่ง</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50">
                                {row.results.map((r) => (
                                  <tr key={r.id} className="hover:bg-white">
                                    <td className="px-3 py-2 text-slate-700">{r.indicator.name}</td>
                                    <td className="px-3 py-2">
                                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${r.indicator.type === "SCORE_1_4" ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"}`}>
                                        {r.indicator.type === "SCORE_1_4" ? "1–4" : "Y/N"}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2 font-medium text-slate-800">
                                      {r.indicator.type === "SCORE_1_4"
                                        ? r.score !== null ? `${r.score} / 4` : "—"
                                        : r.is_yes !== null ? (r.is_yes ? "Yes" : "No") : "—"}
                                    </td>
                                    <td className="px-3 py-2">
                                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${statusBadge[r.status] ?? "bg-slate-100 text-slate-500"}`}>
                                        {r.status}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2 text-slate-400">
                                      {r.submitted_at ? new Date(r.submitted_at).toLocaleDateString("th-TH") : "—"}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
