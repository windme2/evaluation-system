import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(req: Request) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const period_id = searchParams.get("period_id");
    const evaluatee_id = searchParams.get("evaluatee_id");

    if (!period_id || !evaluatee_id) {
      return NextResponse.json(
        { error: "period_id and evaluatee_id are required" },
        { status: 400 },
      );
    }

    const assignment = await prisma.assignment.findFirst({
      where: {
        period_id: parseInt(period_id),
        evaluatee_id: parseInt(evaluatee_id),
      },
      include: {
        results: {
          include: {
            indicator: {
              include: { topic: true },
            },
          },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json(
        { message: "No assignment found" },
        { status: 404 },
      );
    }

    let totalScore = 0;
    const detailedResults = assignment.results.map((res) => {
      let r = 0;
      let calculatedScore = 0;
      const weight = res.indicator.weight;
      const topicWeight = res.indicator.topic.weight;

      if (res.indicator.type === "SCORE_1_4" && res.score) {
        r = (res.score - 1) / 3;
      } else if (res.indicator.type === "YES_NO") {
        r = res.is_yes ? 1 : 0;
      }

      calculatedScore = r * weight;
      totalScore += calculatedScore;

      return {
        indicator_id: res.indicator_id,
        indicator_name: res.indicator.name,
        raw_score: res.score,
        is_yes: res.is_yes,
        r_value: r,
        calculated_score: Number(calculatedScore.toFixed(2)),
      };
    });

    return NextResponse.json(
      {
        assignment_id: assignment.id,
        evaluatee_id: assignment.evaluatee_id,
        details: detailedResults,
        total_normalized_score: Number(totalScore.toFixed(2)),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
