import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";

export default async function ApiDocsLayout({ children }: { children: React.ReactNode }) {
  const session: any = await getServerSession(authOptions);
  
  if (!session) {
    redirect("/");
  }

  return <>{children}</>;
}
