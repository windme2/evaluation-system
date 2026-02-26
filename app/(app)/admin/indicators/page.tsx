"use client";

import { useState, useEffect } from "react";

interface Indicator {
  id: number;
  name: string;
  type: "SCORE_1_4" | "YES_NO";
  weight: number;
}

interface Topic {
  id: number;
  name: string;
  weight: number;
  status: string;
  indicators: Indicator[];
}

const typeBadge = {
  SCORE_1_4: "bg-indigo-100 text-indigo-700",
  YES_NO: "bg-emerald-100 text-emerald-700",
};

const typeLabel = {
  SCORE_1_4: "คะแนน 1–4",
  YES_NO: "Yes / No",
};

export default function IndicatorsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  useEffect(() => {
    fetch("/api/topics")
      .then((r) => r.json())
      .then((j) => { setTopics(j.data ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const allIndicators = topics.flatMap((t) =>
    t.indicators.map((ind) => ({ ...ind, topicName: t.name, topicWeight: t.weight })),
  );

  const filtered = allIndicators.filter((ind) => {
    const matchSearch =
      ind.name.toLowerCase().includes(search.toLowerCase()) ||
      ind.topicName.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "ALL" || ind.type === filterType;
    return matchSearch && matchType;
  });

  const totalWeight = allIndicators.reduce((s, i) => s + i.weight, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">ตัวชี้วัด</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {allIndicators.length} ตัวชี้วัด ใน {topics.length} หมวด · น้ำหนักรวม {totalWeight}%
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "หมวดหมู่", value: topics.length, color: "bg-slate-50 border-slate-200" },
          { label: "ตัวชี้วัดทั้งหมด", value: allIndicators.length, color: "bg-slate-50 border-slate-200" },
          { label: "ประเภท SCORE 1–4", value: allIndicators.filter((i) => i.type === "SCORE_1_4").length, color: "bg-indigo-50 border-indigo-200" },
          { label: "ประเภท Yes/No", value: allIndicators.filter((i) => i.type === "YES_NO").length, color: "bg-emerald-50 border-emerald-200" },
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
          placeholder="ค้นหาตัวชี้วัดหรือหมวด..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        />
        <div className="relative">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="appearance-none pl-3.5 pr-8 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer text-slate-700"
          >
            <option value="ALL">ทุกประเภท</option>
            <option value="SCORE_1_4">SCORE 1–4</option>
            <option value="YES_NO">Yes / No</option>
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
        <div className="text-center py-16 text-slate-400 text-sm">ไม่พบตัวชี้วัด</div>
      ) : (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide w-10">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ตัวชี้วัด</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">หมวดหมู่</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ประเภท</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">น้ำหนัก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((ind) => (
                <tr key={ind.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-400 text-xs">{ind.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{ind.name}</td>
                  <td className="px-4 py-3 text-slate-500">{ind.topicName}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${typeBadge[ind.type]}`}>
                      {typeLabel[ind.type]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-slate-700 font-medium">{ind.weight}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Per-topic breakdown */}
      {!loading && topics.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">สรุปรายหมวด</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => (
              <div key={topic.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800">{topic.name}</p>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full flex-shrink-0">
                    {topic.weight}%
                  </span>
                </div>
                <div className="space-y-1.5">
                  {topic.indicators.map((ind) => (
                    <div key={ind.id} className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 truncate">{ind.name}</span>
                      <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${typeBadge[ind.type]}`}>
                          {ind.type === "SCORE_1_4" ? "1–4" : "Y/N"}
                        </span>
                        <span className="text-slate-400">{ind.weight}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-400 pt-1 border-t border-slate-100">
                  {topic.indicators.length} ตัวชี้วัด
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
