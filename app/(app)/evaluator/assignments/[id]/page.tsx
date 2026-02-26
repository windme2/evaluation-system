"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function FillScorePage() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = params.id;

  const [resultId, setResultId] = useState("1");
  const [indicatorType, setIndicatorType] = useState("SCORE_1_4");
  const [score, setScore] = useState("");
  const [isYes, setIsYes] = useState("true");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const inp = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(""); setSuccess("");

    if (indicatorType === "SCORE_1_4") {
      const n = parseInt(score);
      if (isNaN(n) || n < 1 || n > 4) {
        setError("กรุณากรอกคะแนนระหว่าง 1 ถึง 4 เท่านั้น");
        setLoading(false);
        return;
      }
    }

    try {
      const res = await fetch(`/api/results/${resultId}/submit`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: indicatorType === "SCORE_1_4" ? parseInt(score) : null,
          is_yes: indicatorType === "YES_NO" ? isYes === "true" : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error === "EVIDENCE_REQUIRED"
            ? "ต้องแนบไฟล์หลักฐานก่อน หากตอบว่า ผ่าน/ใช่"
            : `เกิดข้อผิดพลาด: ${data.error || "ไม่สามารถบันทึกได้"}`
        );
      } else {
        setSuccess("บันทึกคะแนนสำเร็จ กำลังกลับหน้าก่อนหน้า...");
        setTimeout(() => router.push("/evaluator/assignments"), 1800);
      }
    } catch { setError("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์"); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">บันทึกผลการประเมิน</h1>
          <p className="text-sm text-slate-500 mt-0.5">งาน #{assignmentId}</p>
        </div>
        <Link href="/evaluator/assignments"
          className="text-sm text-slate-500 hover:text-slate-700 transition-colors">
          ← กลับ
        </Link>
      </div>

      {error && (
        <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5">{error}</div>
      )}
      {success && (
        <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5">{success}</div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Result ID<span className="text-rose-500">*</span></label>
            <input type="number" value={resultId} min="1"
              onChange={(e) => setResultId(e.target.value)}
              className={inp} required />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">ประเภทตัวชี้วัด</label>
            <div className="relative">
            <select value={indicatorType} onChange={(e) => { setIndicatorType(e.target.value); setError(""); }} className="w-full appearance-none px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-slate-700">
              <option value="SCORE_1_4">แบบให้คะแนน (1–4)</option>
              <option value="YES_NO">แบบผ่าน/ไม่ผ่าน</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
              <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7"/></svg>
            </div>
            </div>
          </div>

          {indicatorType === "SCORE_1_4" ? (
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">คะแนน (1–4)<span className="text-rose-500">*</span></label>
              <input type="number" value={score} min="1" max="4"
                onChange={(e) => setScore(e.target.value)}
                className={`${inp} ${error.includes("1 ถึง 4") ? "border-rose-400 ring-1 ring-rose-400" : ""}`}
                placeholder="1, 2, 3 หรือ 4" disabled={loading} required />
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-600">ผลการประเมิน</label>
              <div className="grid grid-cols-2 gap-2">
                {[{ val: "true", label: "ผ่าน (Yes)" }, { val: "false", label: "ไม่ผ่าน (No)" }].map(({ val, label }) => (
                  <label key={val} className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border cursor-pointer transition-colors text-sm font-medium ${isYes === val ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 hover:bg-slate-50 text-slate-600"}`}>
                    <input type="radio" name="yesno" value={val} checked={isYes === val}
                      onChange={(e) => setIsYes(e.target.value)} className="accent-indigo-600" />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          )}

          <button type="submit"
            disabled={loading || (indicatorType === "SCORE_1_4" && !score)}
            className="w-full py-2.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg transition-colors">
            {loading ? "กำลังบันทึก..." : "บันทึกผลการประเมิน"}
          </button>
        </form>
      </div>
    </div>
  );
}

