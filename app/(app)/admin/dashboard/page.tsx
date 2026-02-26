import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const session: any = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") redirect("/login");

  // ── Parallel data fetch ──────────────────────────────────────────────────
  const [
    totalUsers,
    usersByRole,
    periods,
    totalAssignments,
    assignmentsByStatus,
    allResults,
    recentAssignments,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.groupBy({ by: ["role"], _count: { id: true } }),
    prisma.period.findMany({ orderBy: { id: "desc" } }),
    prisma.assignment.count(),
    prisma.assignment.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.evaluationResult.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.assignment.findMany({
      take: 6,
      orderBy: { id: "desc" },
      include: {
        evaluator: { select: { name: true } },
        evaluatee: { select: { name: true } },
        period: { select: { name: true, status: true } },
        results: { select: { status: true } },
      },
    }),
  ]);

  const roleMap = Object.fromEntries(
    usersByRole.map((r) => [r.role, r._count.id]),
  );
  const statusMap = Object.fromEntries(
    assignmentsByStatus.map((s) => [s.status, s._count.id]),
  );
  const resultStatusMap = Object.fromEntries(
    allResults.map((r) => [r.status, r._count.id]),
  );

  const totalResults = Object.values(resultStatusMap).reduce(
    (a, b) => a + b,
    0,
  );
  const submittedResults = resultStatusMap["SUBMITTED"] ?? 0;
  const submittedPct =
    totalResults > 0 ? Math.round((submittedResults / totalResults) * 100) : 0;

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Welcome */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">ยินดีต้อนรับ</p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            {session.user.name}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            สิทธิ์การใช้งาน: ผู้ดูแลระบบ
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 font-semibold">
          ADMIN
        </span>
      </div>

      {/* ── Key stats ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "ผู้ใช้งานทั้งหมด",
            value: totalUsers,
            sub: `${roleMap["EVALUATOR"] ?? 0} Evaluator · ${roleMap["EVALUATEE"] ?? 0} Evaluatee`,
            icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
            color: "text-indigo-600",
            bg: "bg-indigo-50",
            href: "/admin/users",
          },
          {
            label: "Periods",
            value: periods.length,
            sub: `${periods.filter((p) => p.status === "ACTIVE").length} Active · ${periods.filter((p) => p.status === "CLOSED").length} Closed`,
            icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
            color: "text-sky-600",
            bg: "bg-sky-50",
            href: "/admin/periods",
          },
          {
            label: "Assignments",
            value: totalAssignments,
            sub: `${statusMap["ACTIVE"] ?? 0} Active · ${statusMap["INACTIVE"] ?? 0} Inactive`,
            icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
            color: "text-violet-600",
            bg: "bg-violet-50",
            href: "/admin/assignments",
          },
          {
            label: "ผลการประเมิน",
            value: totalResults,
            sub: `${submittedResults} Submitted (${submittedPct}%)`,
            icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            href: "/admin/results",
          },
        ].map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className={`block p-4 min-h-[120px] bg-white border border-slate-200 rounded-xl hover:shadow-md hover:border-slate-300 transition-all group`}
          >
            <div className="flex flex-col h-full justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {s.label}
                  </p>
                  <p className={`text-2xl font-bold mt-1 ${s.color}`}>
                    {s.value}
                  </p>
                </div>
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.bg} ${s.color}`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.75}
                      d={s.icon}
                    />
                  </svg>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-3">{s.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Periods */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-800">
              รอบการประเมิน
            </h2>
            <Link
              href="/admin/periods"
              className="text-xs text-indigo-600 hover:underline"
            >
              ดูทั้งหมด →
            </Link>
          </div>
          <div className="space-y-3">
            {periods.slice(0, 5).map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-100 bg-slate-50"
              >
                <span className="text-sm font-medium text-slate-700">
                  {p.name}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    p.status === "ACTIVE"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {p.status}
                </span>
              </div>
            ))}
            {periods.length === 0 && (
              <p className="text-sm text-slate-400 py-4 text-center">
                ยังไม่มีรอบการประเมิน
              </p>
            )}
          </div>
        </div>

        {/* Evaluation progress */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-800">
              สถานะการประเมิน
            </h2>
            <Link
              href="/admin/results"
              className="text-xs text-indigo-600 hover:underline"
            >
              ดูรายละเอียด →
            </Link>
          </div>
          <div className="mb-5">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
              <span>
                ส่งแล้ว {submittedResults} จาก {totalResults} รายการ
              </span>
              <span className="font-semibold text-slate-700">
                {submittedPct}%
              </span>
            </div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${submittedPct}%` }}
              />
            </div>
          </div>
          <div className="space-y-2.5 mb-5">
            {[
              {
                label: "Submitted",
                count: resultStatusMap["SUBMITTED"] ?? 0,
                dot: "bg-emerald-500",
                text: "text-emerald-700",
                bg: "bg-emerald-50",
              },
              {
                label: "Draft / In Progress",
                count: resultStatusMap["DRAFT"] ?? 0,
                dot: "bg-amber-400",
                text: "text-amber-700",
                bg: "bg-amber-50",
              },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center justify-between px-3 py-2 rounded-lg ${item.bg}`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${item.dot}`} />
                  <span className="text-sm text-slate-700">{item.label}</span>
                </div>
                <span className={`text-sm font-semibold ${item.text}`}>
                  {item.count}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 mb-2.5">
              สัดส่วนผู้ใช้งาน
            </p>
            <div className="flex gap-3">
              {[
                {
                  role: "EVALUATOR",
                  count: roleMap["EVALUATOR"] ?? 0,
                  color: "bg-indigo-500",
                },
                {
                  role: "EVALUATEE",
                  count: roleMap["EVALUATEE"] ?? 0,
                  color: "bg-violet-500",
                },
                {
                  role: "ADMIN",
                  count: roleMap["ADMIN"] ?? 0,
                  color: "bg-rose-400",
                },
              ].map((r) => (
                <div key={r.role} className="flex-1 text-center">
                  <div className="flex justify-center mb-0.5">
                    <div className={`w-2 h-2 rounded-full ${r.color}`} />
                  </div>
                  <p className="text-lg font-bold text-slate-800">{r.count}</p>
                  <p className="text-[10px] text-slate-400">{r.role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Recent Assignments ───────────────────────────────────────────────── */}
      <div className="bg-white border border-slate-200 rounded-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-800">
            Assignments ล่าสุด
          </h2>
          <Link
            href="/admin/assignments"
            className="text-xs text-indigo-600 hover:underline"
          >
            ดูทั้งหมด →
          </Link>
        </div>
        <div className="divide-y divide-slate-50">
          {recentAssignments.map((a) => {
            const submitted = a.results.filter(
              (r) => r.status === "SUBMITTED",
            ).length;
            const total = a.results.length;
            const pct = total > 0 ? Math.round((submitted / total) * 100) : 0;
            return (
              <div
                key={a.id}
                className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                  {a.id}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {a.evaluator.name}
                    <span className="text-slate-400 font-normal mx-1.5">→</span>
                    {a.evaluatee.name}
                  </p>
                  <p className="text-xs text-slate-400">{a.period.name}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${pct === 100 ? "bg-emerald-500" : pct > 0 ? "bg-amber-400" : "bg-slate-300"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-400 w-8">
                      {submitted}/{total}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      a.period.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {a.period.status}
                  </span>
                </div>
              </div>
            );
          })}
          {recentAssignments.length === 0 && (
            <p className="text-sm text-slate-400 py-8 text-center">
              ยังไม่มี assignment
            </p>
          )}
        </div>
      </div>

      {/* ── Quick actions ───────────────────────────────────────────────────── */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">ทางลัด</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            {
              href: "/admin/users",
              label: "จัดการผู้ใช้งาน",
              desc: "เพิ่ม / แก้ไข / ลบ",
              icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
              color: "indigo",
            },
            {
              href: "/admin/assignments",
              label: "มอบหมายงานประเมิน",
              desc: "เชื่อม Evaluator–Evaluatee",
              icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
              color: "violet",
            },
            {
              href: "/admin/reports",
              label: "รายงานสรุป",
              desc: "ดูผลการประเมินและสถิติ",
              icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
              color: "emerald",
            },
            {
              href: "/admin/topics",
              label: "จัดการหัวข้อ",
              desc: "Topics & Indicators",
              icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
              color: "sky",
            },
            {
              href: "/admin/periods",
              label: "รอบการประเมิน",
              desc: "สร้างและปิดรอบ",
              icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
              color: "amber",
            },
          ].map((c) => {
            const colorMap: Record<string, string> = {
              indigo: "bg-indigo-50 border-indigo-100 text-indigo-600",
              violet: "bg-violet-50 border-violet-100 text-violet-600",
              emerald: "bg-emerald-50 border-emerald-100 text-emerald-600",
              sky: "bg-sky-50 border-sky-100 text-sky-600",
              amber: "bg-amber-50 border-amber-100 text-amber-600",
            };
            return (
              <Link
                key={c.href}
                href={c.href}
                className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-sm hover:border-slate-300 transition-all"
              >
                <div
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center mb-3 ${colorMap[c.color]}`}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.75}
                      d={c.icon}
                    />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-slate-800 leading-snug">
                  {c.label}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                  {c.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
