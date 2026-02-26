"use client";

import { useState, useEffect } from "react";

interface UserRecord {
  id: number;
  username: string;
  email: string;
  name: string;
  role: string;
  department_id: number | null;
  created_at: string;
}

const roleBadge: Record<string, string> = {
  ADMIN: "bg-rose-100 text-rose-700",
  EVALUATOR: "bg-indigo-100 text-indigo-700",
  EVALUATEE: "bg-emerald-100 text-emerald-700",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("EVALUATEE");
  const [departmentId, setDepartmentId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchUsers = async () => {
    const res = await fetch("/api/users");
    if (res.ok) {
      const json = await res.json();
      setUsers(json.data);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const url = editingId ? `/api/users/${editingId}` : "/api/users";
      const method = editingId ? "PATCH" : "POST";
      const payload: any = {
        username,
        name,
        email,
        role,
        department_id: departmentId ? Number(departmentId) : null,
      };
      if (password) payload.password = password;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          res.status === 409
            ? "Username หรืออีเมลนี้มีในระบบแล้ว"
            : `เกิดข้อผิดพลาด: ${data.error}`,
        );
      } else {
        setSuccess(
          editingId ? "แก้ไขผู้ใช้งานสำเร็จ!" : "เพิ่มผู้ใช้งานสำเร็จ!",
        );
        setEditingId(null);
        setUsername("");
        setName("");
        setEmail("");
        setPassword("");
        setRole("EVALUATEE");
        setDepartmentId("");
        fetchUsers();
      }
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (u: UserRecord) => {
    setEditingId(u.id);
    setUsername(u.username);
    setName(u.name);
    setEmail(u.email);
    setPassword("");
    setRole(u.role);
    setDepartmentId(u.department_id ? String(u.department_id) : "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setUsername("");
    setName("");
    setEmail("");
    setPassword("");
    setRole("EVALUATEE");
    setDepartmentId("");
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: number) => {
    if (!confirm("คุณต้องการลบผู้ใช้งานนี้ใช่หรือไม่?")) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccess("ลบผู้ใช้งานสำเร็จ");
        fetchUsers();
      } else {
        const data = await res.json();
        setError(`เกิดข้อผิดพลาดในการลบ: ${data.error}`);
      }
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">จัดการผู้ใช้งาน</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          เพิ่ม แก้ไข และจัดการบัญชีผู้ใช้งานในระบบ
        </p>
      </div>

      {/* Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-slate-800">
            {editingId ? "แก้ไขผู้ใช้งาน" : "เพิ่มผู้ใช้งานใหม่"}
          </h2>
          {editingId && (
            <button
              onClick={handleCancelEdit}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              ยกเลิกการแก้ไข
            </button>
          )}
        </div>
        {error && (
          <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5 mb-4">
            {error}
          </div>
        )}
        {success && (
          <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 mb-4">
            {success}
          </div>
        )}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {[
            {
              label: "ชื่อผู้ใช้ (Username) *",
              type: "text",
              value: username,
              setter: setUsername,
              required: true,
            },
            {
              label: "ชื่อ-นามสกุล *",
              type: "text",
              value: name,
              setter: setName,
              required: true,
            },
            {
              label: "อีเมล *",
              type: "email",
              value: email,
              setter: setEmail,
              required: true,
            },
            {
              label: editingId
                ? "รหัสผ่าน (เปลี่ยนใหม่พิมพ์ที่นี่)"
                : "รหัสผ่าน *",
              type: "password",
              value: password,
              setter: setPassword,
              required: !editingId,
            },
          ].map((f) => (
            <div key={f.label} className="space-y-1">
              <label className="text-sm font-medium text-slate-700">
                {f.label}
              </label>
              <input
                type={f.type}
                value={f.value}
                onChange={(e) => f.setter(e.target.value)}
                required={f.required}
                disabled={loading}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          ))}
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">บทบาท</label>
            <div className="relative">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full appearance-none px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-slate-700"
              ></select>
              <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
                <svg
                  className="w-4 h-4 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              รหัสแผนก
            </label>
            <input
              type="number"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              placeholder="เช่น 1, 2, 3"
              disabled={loading}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-slate-400"
            />
          </div>
          <div className="col-span-full flex justify-end pt-2">
            <button
              type="submit"
              disabled={
                loading ||
                !username ||
                !name ||
                !email ||
                (!editingId && !password)
              }
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {loading
                ? "กำลังบันทึก..."
                : editingId
                  ? "บันทึกการแก้ไข"
                  : "บันทึกผู้ใช้งาน"}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">
            ผู้ใช้งานทั้งหมด{" "}
            <span className="text-slate-400 font-normal">
              ({users.length} คน)
            </span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                {[
                  "ID",
                  "Username",
                  "ชื่อ",
                  "อีเมล",
                  "บทบาท",
                  "แผนก",
                  "สร้างเมื่อ",
                  "จัดการ",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-slate-400 py-10">
                    ยังไม่มีผู้ใช้งาน
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">
                      {u.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {u.username}
                    </td>
                    <td className="px-4 py-3 text-slate-900">{u.name}</td>
                    <td className="px-4 py-3 text-slate-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleBadge[u.role] ?? "bg-slate-100 text-slate-600"}`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {u.department_id ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      {new Date(u.created_at).toLocaleDateString("th-TH")}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditClick(u)}
                          className="text-indigo-600 hover:text-indigo-900 text-xs font-medium px-2 py-1 bg-indigo-50 rounded"
                        >
                          แก้ไข
                        </button>
                        <button
                          onClick={() => handleDelete(u.id)}
                          className="text-rose-600 hover:text-rose-900 text-xs font-medium px-2 py-1 bg-rose-50 rounded"
                        >
                          ลบ
                        </button>
                      </div>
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
