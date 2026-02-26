import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import type { EvaluationResult, Assignment } from "@prisma/client";

type AssignmentWithResults = Assignment & { results: EvaluationResult[] };

export async function GET(req: Request) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const period_id = parseInt(searchParams.get("period_id") || "0");

    if (!period_id) {
      return NextResponse.json({ error: "Missing period_id" }, { status: 400 });
    }

    const assignments = await prisma.assignment.findMany({
      where: { period_id },
      include: { results: true },
    });

    const reportMap: Record<number, { submitted: number; total: number }> = {};

    assignments.forEach((assignment: AssignmentWithResults) => {
      const dept = assignment.department_id;
      if (!reportMap[dept]) reportMap[dept] = { submitted: 0, total: 0 };

      reportMap[dept].total += 1;

      const isSubmitted = assignment.results.every(
        (r: EvaluationResult) => r.status === "SUBMITTED",
      );
      if (isSubmitted && assignment.results.length > 0) {
        reportMap[dept].submitted += 1;
      }
    });

    const reportData = Object.keys(reportMap).map((dept) => ({
      department: dept,
      submitted: reportMap[parseInt(dept)].submitted,
      total: reportMap[parseInt(dept)].total,
      percent:
        reportMap[parseInt(dept)].total > 0
          ? (
              (reportMap[parseInt(dept)].submitted /
                reportMap[parseInt(dept)].total) *
              100
            ).toFixed(2)
          : "0.00",
    }));

    return NextResponse.json(reportData);
  } catch {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
