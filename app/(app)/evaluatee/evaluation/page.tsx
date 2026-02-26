"use client";

import { useState } from "react";

interface EvalResult {
  id: number;
  indicator_id: number;
  score: number | null;
  is_yes: boolean | null;
  note: string | null;
  status: string;
}

export default function EvaluateeEvaluationPage() {
  const [assignmentId, setAssignmentId] = useState("");
  const [userId, setUserId] = useState("");
  const [results, setResults] = useState<EvalResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchResults = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResults([]);

    try {
      const res = await fetch(
        `/api/evaluation-results?assignment_id=${assignmentId}&user_id=${userId}`,
      );
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403) {
          setError("❌ ไม่มีสิทธิ์ดูข้อมูลนี้ (403 Forbidden)");
        } else {
          setError(`เกิดข้อผิดพลาด: ${data.error}`);
        }
      } else {
        setResults(data.data || []);
        if ((data.data || []).length === 0)
          setError("ไม่พบผลการประเมินในรายการนี้");
      }
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (s: string) => {
    const cls: Record<string, string> = {
      SUBMITTED: "bg-green-100 text-green-700",
      DRAFT: "bg-yellow-100 text-yellow-700",
      LOCKED: "bg-gray-200 text-gray-600",
    };
    return (
      <span
        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cls[s] || "bg-gray-100"}`}
      >
        {s}
      </span>
    );
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-gray-800">
          📊 ดูผลการประเมินของฉัน
        </h1>

        <div className="bg-white p-5 rounded-lg shadow border border-gray-200">
          <h2 className="font-semibold mb-4 text-blue-600">
            🔍 ค้นหาผลการประเมิน
          </h2>
          <form
            onSubmit={fetchResults}
            className="flex gap-4 flex-wrap items-end"
          >
            <div>
              <label className="block text-sm font-medium mb-1">
                Assignment ID
              </label>
              <input
                type="number"
                value={assignmentId}
                onChange={(e) => setAssignmentId(e.target.value)}
                className="p-2 border rounded w-36"
                required
                min="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                User ID ของฉัน
              </label>
              <input
                type="number"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="p-2 border rounded w-36"
                required
                min="1"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 font-medium"
            >
              {loading ? "กำลังค้นหา..." : "ค้นหา"}
            </button>
          </form>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded border border-red-200 font-medium">
            {error}
          </div>
        )}

        {results.length > 0 && (
          <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="p-4 bg-blue-50 border-b">
              <h2 className="font-semibold text-blue-800">
                ผลการประเมิน ({results.length} รายการ)
              </h2>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="p-3 text-left">Result ID</th>
                  <th className="p-3 text-left">Indicator ID</th>
                  <th className="p-3 text-left">คะแนน</th>
                  <th className="p-3 text-left">ใช่/ไม่ใช่</th>
                  <th className="p-3 text-left">หมายเหตุ</th>
                  <th className="p-3 text-left">สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} className="border-t hover:bg-gray-50">
                    <td className="p-3 font-mono text-gray-500">#{r.id}</td>
                    <td className="p-3">{r.indicator_id}</td>
                    <td className="p-3 font-semibold">{r.score ?? "-"}</td>
                    <td className="p-3">
                      {r.is_yes !== null && r.is_yes !== undefined ? (
                        r.is_yes ? (
                          <span className="text-green-600">✓ ใช่</span>
                        ) : (
                          <span className="text-red-600">✗ ไม่ใช่</span>
                        )
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="p-3 text-gray-600">{r.note ?? "-"}</td>
                    <td className="p-3">{statusBadge(r.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
