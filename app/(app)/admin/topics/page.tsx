"use client";

import { useState, useEffect } from "react";

interface Indicator {
  name: string;
  type: "SCORE_1_4" | "YES_NO";
  weight: number;
}

interface IndicatorRecord extends Indicator {
  id: number;
}

interface TopicRecord {
  id: number;
  name: string;
  weight: number;
  status: string;
  indicators: IndicatorRecord[];
}

const inp = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400";
const sel = "w-full appearance-none px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer text-slate-700";
const Chevron = () => (
  <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
    <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7"/></svg>
  </div>
);

export default function AdminTopicsPage() {
  const [topics, setTopics] = useState<TopicRecord[]>([]);
  const [topicName, setTopicName] = useState("");
  const [topicWeight, setTopicWeight] = useState("");
  const [indicators, setIndicators] = useState<Indicator[]>([
    { name: "", type: "SCORE_1_4", weight: 1 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchTopics = async () => {
    const res = await fetch("/api/topics");
    if (res.ok) { const json = await res.json(); setTopics(json.data); }
  };

  useEffect(() => { fetchTopics(); }, []);

  const addIndicator = () =>
    setIndicators([...indicators, { name: "", type: "SCORE_1_4", weight: 1 }]);

  const removeIndicator = (idx: number) =>
    setIndicators(indicators.filter((_, i) => i !== idx));

  const updateIndicator = (idx: number, field: keyof Indicator, value: string | number) => {
    const updated = [...indicators];
    updated[idx][field] = value as never;
    setIndicators(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(""); setSuccess("");
    const validIndicators = indicators.filter((i) => i.name.trim() !== "");
    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: topicName, weight: Number(topicWeight), indicators: validIndicators }),
      });
      const data = await res.json();
      if (!res.ok) { setError(`เกิดข้อผิดพลาด: ${data.error}`); }
      else {
        setSuccess("สร้างหัวข้อและตัวชี้วัดสำเร็จ");
        setTopicName(""); setTopicWeight("");
        setIndicators([{ name: "", type: "SCORE_1_4", weight: 1 }]);
        fetchTopics();
      }
    } catch { setError("เกิดข้อผิดพลาดในการเชื่อมต่อ"); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">หัวข้อและตัวชี้วัด</h1>
        <p className="text-sm text-slate-500 mt-0.5">สร้างและจัดการ Topic พร้อม Indicator</p>
      </div>

      {/* Create Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h2 className="text-sm font-semibold text-slate-700">สร้างหัวข้อใหม่</h2>
        {error && <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5">{error}</div>}
        {success && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">ชื่อหัวข้อ<span className="text-rose-500">*</span></label>
              <input value={topicName} onChange={(e) => setTopicName(e.target.value)}
                className={inp} placeholder="เช่น สมรรถนะหลัก" required />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">น้ำหนัก (0–1)<span className="text-rose-500">*</span></label>
              <input type="number" step="0.01" min="0" max="1" value={topicWeight}
                onChange={(e) => setTopicWeight(e.target.value)}
                className={inp} placeholder="เช่น 0.5" required />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-slate-600">ตัวชี้วัด (Indicators)</label>
              <button type="button" onClick={addIndicator}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors">
                + เพิ่มตัวชี้วัด
              </button>
            </div>
            {indicators.map((ind, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 bg-slate-50 border border-slate-200 p-3 rounded-lg">
                <div className="col-span-5">
                  <input value={ind.name} onChange={(e) => updateIndicator(idx, "name", e.target.value)}
                    className={inp} placeholder={`ชื่อตัวชี้วัดที่ ${idx + 1}`} />
                </div>
                <div className="col-span-3 relative">
                  <select value={ind.type} onChange={(e) => updateIndicator(idx, "type", e.target.value)} className={sel}>
                    <option value="SCORE_1_4">คะแนน 1-4</option>
                    <option value="YES_NO">ใช่/ไม่ใช่</option>
                  </select>
                  <Chevron />
                </div>
                <div className="col-span-3">
                  <input type="number" step="0.01" min="0" max="1" value={ind.weight}
                    onChange={(e) => updateIndicator(idx, "weight", e.target.value)}
                    className={inp} placeholder="น้ำหนัก" />
                </div>
                <div className="col-span-1 flex items-center justify-center">
                  {indicators.length > 1 && (
                    <button type="button" onClick={() => removeIndicator(idx)}
                      className="text-rose-400 hover:text-rose-600 text-lg font-bold transition-colors">×</button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button type="submit" disabled={loading}
            className="px-5 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg transition-colors">
            {loading ? "กำลังบันทึก..." : "สร้างหัวข้อ"}
          </button>
        </form>
      </div>

      {/* Topics List */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-slate-500">หัวข้อทั้งหมด ({topics.length})</p>
        {topics.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 text-sm">
            ยังไม่มีหัวข้อ
          </div>
        ) : (
          topics.map((t) => (
            <div key={t.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-800 text-sm">{t.name}</span>
                  <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">น้ำหนัก {t.weight}</span>
                </div>
                <span className="text-xs text-slate-400">{t.indicators.length} ตัวชี้วัด</span>
              </div>
              {t.indicators.length > 0 && (
                <table className="w-full text-sm">
                  <thead className="bg-white border-b border-slate-100">
                    <tr>
                      {["ตัวชี้วัด", "ประเภท", "น้ำหนัก"].map((h) => (
                        <th key={h} className="text-left px-5 py-2.5 text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {t.indicators.map((ind: IndicatorRecord) => (
                      <tr key={ind.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3 text-slate-800">{ind.name}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ind.type === "SCORE_1_4" ? "bg-indigo-100 text-indigo-700" : "bg-violet-100 text-violet-700"}`}>
                            {ind.type === "SCORE_1_4" ? "คะแนน 1-4" : "ใช่/ไม่ใช่"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-500">{ind.weight}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
