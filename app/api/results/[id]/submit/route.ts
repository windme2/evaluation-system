import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const resultId = parseInt(id);
    const body = await req.json();
    const { is_yes, score } = body;

    const result = await prisma.evaluationResult.findUnique({
      where: { id: resultId },
      include: { attachments: true, indicator: true, assignment: true },
    });

    if (!result)
      return NextResponse.json({ error: "Result not found" }, { status: 404 });

    if (
      session.user.role !== "ADMIN" &&
      result.assignment.evaluator_id !== parseInt(session.user.id)
    ) {
      return NextResponse.json(
        { error: "Forbidden: You are not the evaluator for this assignment" },
        { status: 403 },
      );
    }

    if (score !== undefined && score !== null) {
      if (score < 1 || score > 4) {
        return NextResponse.json(
          { error: "Score must be between 1 and 4" },
          { status: 400 },
        );
      }
    }

    if (result.indicator.type === "YES_NO" && is_yes === true) {
      if (result.attachments.length === 0) {
        return NextResponse.json(
          { error: "EVIDENCE_REQUIRED" },
          { status: 400 },
        );
      }
    }

    const updatedResult = await prisma.evaluationResult.update({
      where: { id: resultId },
      data: {
        status: "SUBMITTED",
        submitted_at: new Date(),
        is_yes: is_yes,
        score: score,
      },
    });

    return NextResponse.json(updatedResult, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
