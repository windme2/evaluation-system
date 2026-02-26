import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET() {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const assignments = await prisma.assignment.findMany({
      include: {
        evaluator: { select: { id: true, name: true, username: true } },
        evaluatee: { select: { id: true, name: true, username: true } },
        period: { select: { id: true, name: true, status: true } },
        results: {
          select: {
            id: true,
            status: true,
            score: true,
            is_yes: true,
            submitted_at: true,
            indicator: { select: { id: true, name: true, type: true, weight: true } },
          },
        },
      },
      orderBy: [{ period_id: "desc" }, { id: "desc" }],
    });

    const data = assignments.map((a) => ({
      id: a.id,
      status: a.status,
      department_id: a.department_id,
      period: a.period,
      evaluator: a.evaluator,
      evaluatee: a.evaluatee,
      results_count: a.results.length,
      submitted_count: a.results.filter((r) => r.status === "SUBMITTED").length,
      results: a.results,
    }));

    return NextResponse.json({ data }, { status: 200 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
