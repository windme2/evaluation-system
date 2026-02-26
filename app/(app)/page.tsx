import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Link from "next/link";

const adminMenus = [
  {
    href: "/admin/users",
    label: "จัดการผู้ใช้งาน",
    desc: "เพิ่ม / แก้ไข / ลบ บัญชีผู้ใช้",
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  },
  {
    href: "/admin/assignments",
    label: "มอบหมายงานประเมิน",
    desc: "กำหนดผู้ประเมินและผู้ถูกประเมิน",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
  },
  {
    href: "/admin/reports",
    label: "รายงานสรุป",
    desc: "ดูผลการประเมินและสถิติ",
    icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  },
];

const evaluatorMenus = [
  {
    href: "/evaluator/assignments",
    label: "งานที่ต้องประเมิน",
    desc: "ดูและบันทึกผลการประเมิน",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
  },
];

const evaluateeMenus = [
  {
    href: "/evaluatee/evidence",
    label: "อัปโหลดหลักฐาน",
    desc: "แนบไฟล์หลักฐานประกอบการประเมิน",
    icon: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12",
  },
];

export default async function HomePage() {
  const session: any = await getServerSession(authOptions);
  if (!session) return null;

  const role = session.user.role;
  const menus =
    role === "ADMIN"
      ? adminMenus
      : role === "EVALUATOR"
        ? evaluatorMenus
        : evaluateeMenus;
  const roleTh =
    role === "ADMIN"
      ? "ผู้ดูแลระบ"
      : role === "EVALUATOR"
        ? "กรรมการประเมิน"
        : "ผู้ถูกประเมิน";

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="mb-8">
        <p className="text-sm text-slate-500 mb-1">ยินดีต้อนรับ</p>
        <h1 className="text-2xl font-bold text-slate-900">{session.user.name}</h1>
        <p className="text-sm text-slate-500 mt-1">
          สิทธิ์การใช้งาน:{" "}
          <span className="font-medium text-slate-700">{roleTh}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {menus.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-md transition-all duration-150"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 group-hover:bg-indigo-100 flex items-center justify-center mb-4 transition-colors">
              <svg
                className="w-5 h-5 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.75}
                  d={m.icon}
                />
              </svg>
            </div>
            <h3 className="font-semibold text-slate-900 text-sm mb-1">
              {m.label}
            </h3>
            <p className="text-xs text-slate-500">{m.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
