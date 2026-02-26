import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET(req: Request) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const assignment_id = parseInt(searchParams.get("assignment_id") || "0");
    const user_id = parseInt(searchParams.get("user_id") || "0");

    const assignment = await prisma.assignment.findUnique({
      where: { id: assignment_id },
      include: { results: true },
    });

    if (!assignment)
      return NextResponse.json({ error: "Not found" }, { status: 404 });

    const isOwner = parseInt(session.user.id) === user_id;
    const isAdmin = session.user.role === "ADMIN";
    const isEvaluatorOfThisTask =
      session.user.role === "EVALUATOR" &&
      assignment.evaluator_id === parseInt(session.user.id);
    const isEvaluateeOfThisTask =
      session.user.role === "EVALUATEE" &&
      assignment.evaluatee_id === parseInt(session.user.id);

    if (!isAdmin && !isEvaluatorOfThisTask && !isEvaluateeOfThisTask) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    return NextResponse.json({ data: assignment.results }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
