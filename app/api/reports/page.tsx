"use client";
import { useState } from "react";

export default function AdminReportsPage() {
  const [periodId, setPeriodId] = useState("1");
  const [reportData, setReportData] = useState<any[]>([]);

  const fetchProgress = async () => {
    const res = await fetch(`/api/reports/progress?period_id=${periodId}`);
    if (res.ok) setReportData(await res.json());
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4 text-blue-600">
        📊 รายงานความคืบหน้าการประเมิน
      </h1>
      <div className="flex gap-2 mb-6">
        <input
          type="number"
          value={periodId}
          onChange={(e) => setPeriodId(e.target.value)}
          className="border p-2 rounded w-32"
          placeholder="Period ID"
        />
        <button
          onClick={fetchProgress}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          ดึงข้อมูลสรุป
        </button>
      </div>
      <table className="w-full border-collapse border border-gray-200 shadow-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-3 text-left">แผนก (Dept ID)</th>
            <th className="border p-3 text-center">ส่งแล้ว (Submitted)</th>
            <th className="border p-3 text-center">ทั้งหมด (Total)</th>
            <th className="border p-3 text-right">ความคืบหน้า (%)</th>
          </tr>
        </thead>
        <tbody>
          {reportData.map((row) => (
            <tr key={row.department} className="hover:bg-gray-50">
              <td className="border p-3 font-medium">
                แผนกที่ {row.department}
              </td>
              <td className="border p-3 text-center">{row.submitted}</td>
              <td className="border p-3 text-center">{row.total}</td>
              <td className="border p-3 text-right font-bold text-green-600">
                {row.percent}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
