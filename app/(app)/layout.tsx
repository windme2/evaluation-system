import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session: any = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const role = session.user.role as string;
  const name = session.user.name ?? "User";
  const initials = getInitials(name);
  const roleLabel =
    role === "ADMIN" ? "Administrator" : role === "EVALUATOR" ? "Evaluator" : "Evaluatee";

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar role={role} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar name={name} initials={initials} roleLabel={roleLabel} />
        <div className="flex-1 overflow-y-auto flex flex-col">
          <main className="flex-1 px-8 py-8">{children}</main>
          <footer className="shrink-0 border-t border-slate-100 bg-white px-8 py-3 flex items-center justify-center text-xs text-slate-400">
            <span>ระบบประเมินสมรรถนะบุคลากร &copy; {new Date().getFullYear()}</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
