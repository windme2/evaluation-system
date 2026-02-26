"use client";

import { useState } from "react";

export default function EvaluateeEvidencePage() {
  const [file, setFile] = useState<File | null>(null);
  const [resultId, setResultId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const inp = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(""); setSuccess("");
    const f = e.target.files?.[0];
    if (!f) return;
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf", ".docx"];
    const fileExt = f.name.substring(f.name.lastIndexOf(".")).toLowerCase();
    
    if (!allowedExtensions.includes(fileExt)) {
      setError("ชนิดไฟล์ต้องห้าม: อนุญาตเฉพาะ ภาพ, PDF, หรือ DOCX เท่านั้น");
      e.target.value = ""; return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError("ขนาดไฟล์เกินกำหนด: ไม่เกิน 10 MB");
      e.target.value = ""; return;
    }
    setFile(f);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !resultId) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("result_id", resultId);
    try {
      const res = await fetch("/api/evidence", { method: "POST", body: formData });
      if (res.ok) {
        setSuccess("อัปโหลดไฟล์หลักฐานสำเร็จ!");
        setFile(null); setResultId("");
      } else {
        const data = await res.json();
        setError(`ข้อผิดพลาด: ${data.error}`);
      }
    } catch { setError("เกิดข้อผิดพลาดในการอัปโหลด"); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">อัปโหลดหลักฐาน</h1>
        <p className="text-sm text-slate-500 mt-0.5">แนบไฟล์ประกอบการประเมิน (ภาพ, PDF, DOCX ≤ 10 MB)</p>
      </div>

      {error && (
        <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5">{error}</div>
      )}
      {success && (
        <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5">{success}</div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">Result ID<span className="text-rose-500">*</span></label>
            <input type="number" value={resultId} min="1"
              onChange={(e) => setResultId(e.target.value)}
              className={inp} placeholder="รหัสผลการประเมิน" required />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">เลือกไฟล์<span className="text-rose-500">*</span></label>
            <label className={`flex items-center gap-3 px-3 py-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${file ? "border-indigo-400 bg-indigo-50" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"}`}>
              <input type="file" onChange={handleFileChange} className="hidden" required />
              <div className="text-center w-full">
                {file ? (
                  <>
                    <p className="text-sm font-medium text-indigo-700">{file.name}</p>
                    <p className="text-xs text-indigo-500 mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-slate-500">คลิกเพื่อเลือกไฟล์</p>
                    <p className="text-xs text-slate-400 mt-0.5">.jpg .png .pdf .docx ไม่เกิน 10 MB</p>
                  </>
                )}
              </div>
            </label>
          </div>

          <button type="submit" disabled={loading || !file || !resultId}
            className="w-full py-2.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg transition-colors">
            {loading ? "กำลังอัปโหลด..." : "อัปโหลดหลักฐาน"}
          </button>
        </form>
      </div>
    </div>
  );
}

