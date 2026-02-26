import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET() {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const topics = await prisma.topic.findMany({
      include: { indicators: true },
      orderBy: { id: "asc" },
    });

    return NextResponse.json({ data: topics }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { name, weight, indicators } = await req.json();

    if (!name || weight === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const topic = await prisma.topic.create({
      data: {
        name,
        weight: Number(weight),
        status: "ACTIVE",
        indicators:
          indicators && indicators.length > 0
            ? {
                create: indicators.map(
                  (ind: { name: string; type: string; weight: number }) => ({
                    name: ind.name,
                    type: ind.type,
                    weight: Number(ind.weight),
                  }),
                ),
              }
            : undefined,
      },
      include: { indicators: true },
    });

    return NextResponse.json(topic, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
