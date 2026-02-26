import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { evaluator_id, evaluatee_id, period_id, department_id } = body;

    if (!evaluator_id || !evaluatee_id || !period_id || !department_id) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const assignment = await prisma.assignment.create({
      data: {
        evaluator_id: Number(evaluator_id),
        evaluatee_id: Number(evaluatee_id),
        period_id: Number(period_id),
        department_id: Number(department_id),
      },
    });

    return NextResponse.json(assignment, { status: 201 });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "DUPLICATE_ASSIGNMENT" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function GET(req: Request) {
  try {
    const session: any = await getServerSession(authOptions);
    if (
      !session ||
      (session.user.role !== "ADMIN" && session.user.role !== "EVALUATOR")
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const sort = searchParams.get("sort") || "desc";

    const skip = (page - 1) * pageSize;

    // Filters: if admin, no filter. if evaluator, only their active assignments.
    const whereClause =
      session.user.role === "ADMIN"
        ? {}
        : { evaluator_id: parseInt(session.user.id) };

    const assignments = await prisma.assignment.findMany({
      where: whereClause,
      skip,
      take: pageSize,
      orderBy: { id: sort === "asc" ? "asc" : "desc" },
      include: {
        evaluator: { select: { name: true, email: true } },
        evaluatee: { select: { name: true, email: true } },
      },
    });

    const total = await prisma.assignment.count({
      where: whereClause,
    });

    return NextResponse.json(
      {
        data: assignments,
        meta: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
