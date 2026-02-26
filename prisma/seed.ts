// seed.ts — expanded mock data
import * as dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import { PrismaClient, ActiveStatus, Status } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  console.log("🌱 Seeding database (expanded)...");

  // ─── Users ────────────────────────────────────────────────────────────────
  const adminPass = await bcrypt.hash("admin123", 10);
  const evalPass = await bcrypt.hash("eval123", 10);

  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      email: "admin@eval.com",
      password: adminPass,
      name: "ผู้ดูแลระบบ",
      role: "ADMIN",
    },
  });

  const evaluator1 = await prisma.user.upsert({
    where: { username: "evaluator1" },
    update: {},
    create: {
      username: "evaluator1",
      email: "evaluator1@eval.com",
      password: evalPass,
      name: "สมชาย มีความรู้",
      role: "EVALUATOR",
      department_id: 1,
    },
  });

  const evaluator2 = await prisma.user.upsert({
    where: { username: "evaluator2" },
    update: {},
    create: {
      username: "evaluator2",
      email: "evaluator2@eval.com",
      password: evalPass,
      name: "สมหญิง ใจดี",
      role: "EVALUATOR",
      department_id: 2,
    },
  });

  const evaluatee1 = await prisma.user.upsert({
    where: { username: "evaluatee1" },
    update: {},
    create: {
      username: "evaluatee1",
      email: "evaluatee1@eval.com",
      password: evalPass,
      name: "วิชัย เก่งมาก",
      role: "EVALUATEE",
      department_id: 1,
    },
  });

  const evaluatee2 = await prisma.user.upsert({
    where: { username: "evaluatee2" },
    update: {},
    create: {
      username: "evaluatee2",
      email: "evaluatee2@eval.com",
      password: evalPass,
      name: "มณี สวยงาม",
      role: "EVALUATEE",
      department_id: 1,
    },
  });

  const evaluatee3 = await prisma.user.upsert({
    where: { username: "evaluatee3" },
    update: {},
    create: {
      username: "evaluatee3",
      email: "evaluatee3@eval.com",
      password: evalPass,
      name: "ประเสริฐ ดีเยี่ยม",
      role: "EVALUATEE",
      department_id: 2,
    },
  });

  const evaluator3 = await prisma.user.upsert({
    where: { username: "evaluator3" },
    update: {},
    create: {
      username: "evaluator3",
      email: "evaluator3@eval.com",
      password: evalPass,
      name: "อนุวัฒน์ รักงาน",
      role: "EVALUATOR",
      department_id: 3,
    },
  });

  const evaluatee4 = await prisma.user.upsert({
    where: { username: "evaluatee4" },
    update: {},
    create: {
      username: "evaluatee4",
      email: "evaluatee4@eval.com",
      password: evalPass,
      name: "รัชนีกร ขยันเรียน",
      role: "EVALUATEE",
      department_id: 3,
    },
  });

  const evaluatee5 = await prisma.user.upsert({
    where: { username: "evaluatee5" },
    update: {},
    create: {
      username: "evaluatee5",
      email: "evaluatee5@eval.com",
      password: evalPass,
      name: "ธนวัฒน์ พัฒนาดี",
      role: "EVALUATEE",
      department_id: 3,
    },
  });

  console.log(
    "✅ Users created:",
    [
      admin,
      evaluator1,
      evaluator2,
      evaluator3,
      evaluatee1,
      evaluatee2,
      evaluatee3,
      evaluatee4,
      evaluatee5,
    ]
      .map((u) => u.username)
      .join(", "),
  );

  // ─── Topics & Indicators ──────────────────────────────────────────────────
  const topic1 = await prisma.topic.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "ความรู้และทักษะวิชาชีพ",
      weight: 40,
      indicators: {
        create: [
          { name: "มีความรู้ในเนื้อหาวิชา", type: "SCORE_1_4", weight: 10 },
          {
            name: "ออกแบบการเรียนรู้ได้อย่างเหมาะสม",
            type: "SCORE_1_4",
            weight: 10,
          },
          {
            name: "ใช้สื่อและเทคโนโลยีในการสอน",
            type: "SCORE_1_4",
            weight: 10,
          },
          {
            name: "วัดและประเมินผลได้อย่างถูกต้อง",
            type: "SCORE_1_4",
            weight: 10,
          },
        ],
      },
    },
  });

  const topic2 = await prisma.topic.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: "คุณลักษณะและจรรยาบรรณ",
      weight: 30,
      indicators: {
        create: [
          { name: "มีวินัยและตรงต่อเวลา", type: "YES_NO", weight: 10 },
          { name: "แสดงออกซึ่งความซื่อสัตย์", type: "YES_NO", weight: 10 },
          {
            name: "ให้ความความร่วมมือในการพัฒนาองค์กร",
            type: "YES_NO",
            weight: 10,
          },
        ],
      },
    },
  });

  const topic3 = await prisma.topic.upsert({
    where: { id: 3 },
    update: {},
    create: {
      name: "สมรรถนะการบริหารและนวัตกรรม",
      weight: 30,
      indicators: {
        create: [
          { name: "ริเริ่มสร้างสรรค์สิ่งใหม่", type: "SCORE_1_4", weight: 10 },
          {
            name: "บริหารจัดการเวลาได้อย่างมีประสิทธิภาพ",
            type: "SCORE_1_4",
            weight: 10,
          },
          { name: "ทำงานร่วมกับผู้อื่นได้ดี", type: "YES_NO", weight: 5 },
          { name: "มีภาวะผู้นำในการแก้ปัญหา", type: "YES_NO", weight: 5 },
        ],
      },
    },
  });

  console.log(
    "✅ Topics created:",
    topic1.name,
    "|",
    topic2.name,
    "|",
    topic3.name,
  );

  // ─── Periods ──────────────────────────────────────────────────────────────
  const period0 = await prisma.period.upsert({
    where: { id: 4 },
    update: {},
    create: {
      name: "Q4/2567",
      start_date: new Date("2024-10-01"),
      end_date: new Date("2024-12-31"),
      status: "CLOSED",
    },
  });

  const period1 = await prisma.period.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "Q1/2568",
      start_date: new Date("2025-01-01"),
      end_date: new Date("2025-03-31"),
      status: "ACTIVE",
    },
  });

  const period2 = await prisma.period.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: "Q2/2568",
      start_date: new Date("2025-04-01"),
      end_date: new Date("2025-06-30"),
      status: "ACTIVE",
    },
  });

  const period3 = await prisma.period.upsert({
    where: { id: 3 },
    update: {},
    create: {
      name: "Q3/2568",
      start_date: new Date("2025-07-01"),
      end_date: new Date("2025-09-30"),
      status: "ACTIVE",
    },
  });

  console.log(
    "✅ Periods created:",
    [period0, period1, period2, period3].map((p) => p.name).join(", "),
  );

  // ─── Assignments ──────────────────────────────────────────────────────────
  const upsertAssignment = (
    evaluator_id: number,
    evaluatee_id: number,
    period_id: number,
    department_id: number,
    status: ActiveStatus = ActiveStatus.ACTIVE,
  ) =>
    prisma.assignment.upsert({
      where: {
        evaluator_id_evaluatee_id_period_id: {
          evaluator_id,
          evaluatee_id,
          period_id,
        },
      },
      update: {},
      create: {
        evaluator_id,
        evaluatee_id,
        period_id,
        department_id,
        status,
      },
    });

  // Q4/2567 (closed)
  const a12 = await upsertAssignment(
    evaluator1.id,
    evaluatee3.id,
    period0.id,
    2,
    ActiveStatus.INACTIVE,
  );
  const a13 = await upsertAssignment(
    evaluator2.id,
    evaluatee2.id,
    period0.id,
    1,
    ActiveStatus.INACTIVE,
  );

  // Q1/2568
  const a1 = await upsertAssignment(
    evaluator1.id,
    evaluatee1.id,
    period1.id,
    1,
  );
  const a2 = await upsertAssignment(
    evaluator1.id,
    evaluatee2.id,
    period1.id,
    1,
  );
  const a3 = await upsertAssignment(
    evaluator2.id,
    evaluatee3.id,
    period1.id,
    2,
  );
  const a4 = await upsertAssignment(
    evaluator3.id,
    evaluatee4.id,
    period1.id,
    3,
  );
  const a5 = await upsertAssignment(
    evaluator3.id,
    evaluatee5.id,
    period1.id,
    3,
  );

  // Q2/2568
  const a6 = await upsertAssignment(
    evaluator1.id,
    evaluatee1.id,
    period2.id,
    1,
  );
  const a7 = await upsertAssignment(
    evaluator1.id,
    evaluatee2.id,
    period2.id,
    1,
  );
  const a8 = await upsertAssignment(
    evaluator2.id,
    evaluatee3.id,
    period2.id,
    2,
  );
  const a9 = await upsertAssignment(
    evaluator3.id,
    evaluatee4.id,
    period2.id,
    3,
  );

  // Q3/2568
  const a10 = await upsertAssignment(
    evaluator2.id,
    evaluatee1.id,
    period3.id,
    1,
  );
  const a11 = await upsertAssignment(
    evaluator3.id,
    evaluatee5.id,
    period3.id,
    3,
    ActiveStatus.INACTIVE,
  );

  console.log("✅ Assignments created: 13 total across 4 periods");

  // ─── Evaluation Results ──────────────────────────────────────────────────
  const allIndicators = await prisma.indicator.findMany();

  const addResults = async (
    assignmentId: number,
    status: Status = Status.SUBMITTED,
  ) => {
    for (const ind of allIndicators) {
      const existing = await prisma.evaluationResult.findFirst({
        where: { assignment_id: assignmentId, indicator_id: ind.id },
      });
      if (!existing) {
        const data =
          ind.type === "SCORE_1_4"
            ? { score: Math.floor(Math.random() * 4) + 1, is_yes: null }
            : { score: null, is_yes: Math.random() > 0.3 };
        await prisma.evaluationResult.create({
          data: {
            assignment_id: assignmentId,
            indicator_id: ind.id,
            ...data,
            status,
            submitted_at: status === Status.SUBMITTED ? new Date() : null,
          },
        });
      }
    }
  };

  // Fully submitted
  await addResults(a1.id);
  await addResults(a2.id);
  await addResults(a3.id);
  await addResults(a4.id);
  await addResults(a6.id);
  await addResults(a7.id);
  await addResults(a9.id);
  await addResults(a12.id);
  await addResults(a13.id);

  // Draft / in-progress
  await addResults(a5.id, Status.DRAFT);
  await addResults(a8.id, Status.DRAFT);

  console.log("✅ Evaluation results seeded for 11 assignments");

  console.log("\n🎉 Seed complete!\n");
  console.log("Accounts (username / password):");
  console.log("  admin        / admin123      (ADMIN)");
  console.log("  evaluator1   / eval123       (EVALUATOR, dept 1)");
  console.log("  evaluator2   / eval123       (EVALUATOR, dept 2)");
  console.log("  evaluator3   / eval123       (EVALUATOR, dept 3)  ← NEW");
  console.log("  evaluatee1   / eval123       (EVALUATEE, dept 1)");
  console.log("  evaluatee2   / eval123       (EVALUATEE, dept 1)");
  console.log("  evaluatee3   / eval123       (EVALUATEE, dept 2)");
  console.log("  evaluatee4   / eval123       (EVALUATEE, dept 3)  ← NEW");
  console.log("  evaluatee5   / eval123       (EVALUATEE, dept 3)  ← NEW");

  await prisma.$disconnect();
  await pool.end();
}

main().catch((e) => {
  console.error("❌ Seed error:", e);
  process.exit(1);
});
