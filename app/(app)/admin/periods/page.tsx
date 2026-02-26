"use client";
import { useState, useEffect } from "react";

interface PeriodRecord {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  status: string;
}

export default function ManagePeriodsPage() {
  const [periods, setPeriods] = useState<PeriodRecord[]>([]);
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/periods")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => { if (active && json) setPeriods(json.data ?? []); });
    return () => { active = false; };
  }, [refreshKey]);

  const refresh = () => setRefreshKey((k) => k + 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/periods", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, start_date: startDate, end_date: endDate }),
    });
    if (res.ok) { setName(""); setStartDate(""); setEndDate(""); refresh(); }
    else setError("เกิดข้อผิดพลาดในการบันทึก");
  };

  const handleClose = async (id: number) => {
    if (!confirm("ยืนยันการปิดรอบการประเมินนี้?")) return;
    const res = await fetch("/api/periods", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "CLOSED" }),
    });
    if (res.ok) refresh();
    else alert("เกิดข้อผิดพลาด");
  };

  const statusColor: Record<string, string> = {
    ACTIVE: "bg-emerald-100 text-emerald-700",
    CLOSED: "bg-slate-100 text-slate-500",
    INACTIVE: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">รอบการประเมิน</h1>
        <p className="text-sm text-slate-500 mt-0.5">สร้างและจัดการรอบการประเมินบุคลากร</p>
      </div>

      {/* Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">เพิ่มรอบการประเมินใหม่</h2>
        {error && (
          <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5 mb-4">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">ชื่อรอบ<span className="text-rose-500">*</span></label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น Q1/2569"
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44 placeholder:text-slate-400"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">วันที่เริ่มต้น<span className="text-rose-500">*</span></label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-40"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">วันที่สิ้นสุด<span className="text-rose-500">*</span></label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-40"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
          >
            เพิ่มรอบใหม่
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">รอบการประเมินทั้งหมด</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {["ID", "ชื่อรอบ", "ช่วงเวลา", "สถานะ", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {periods.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-slate-400 py-10">ยังไม่มีรอบการประเมิน</td></tr>
              ) : (
                periods.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{p.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {new Date(p.start_date).toLocaleDateString("en-GB")} — {new Date(p.end_date).toLocaleDateString("en-GB")}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[p.status] ?? "bg-slate-100 text-slate-600"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.status === "ACTIVE" && (
                        <button
                          onClick={() => handleClose(p.id)}
                          className="text-xs px-3 py-1 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          ปิดรอบ
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

