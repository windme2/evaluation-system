import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const spec = {
  openapi: "3.0.3",
  info: {
    title: "Competency Evaluation System API",
    version: "1.0.0",
    description:
      "REST API for the Competency Evaluation System. Authentication uses NextAuth session cookies. Login via `/api/auth/callback/credentials` first.",
  },
  servers: [{ url: "/", description: "Current origin" }],
  tags: [
    { name: "Auth", description: "Authentication & registration" },
    { name: "Users", description: "User management (ADMIN only)" },
    { name: "Periods", description: "Evaluation periods" },
    { name: "Topics", description: "Competency topics & indicators" },
    { name: "Assignments", description: "Evaluator–evaluatee assignments" },
    {
      name: "Evaluation Results",
      description: "Submit and query evaluation scores",
    },
    { name: "Evidence", description: "File evidence upload" },
    { name: "Reports", description: "Progress and normalized score reports" },
    { name: "System", description: "Health & diagnostics" },
  ],
  components: {
    securitySchemes: {
      sessionCookie: {
        type: "apiKey",
        in: "cookie",
        name: "next-auth.session-token",
        description: "NextAuth session cookie. Login first to obtain.",
      },
    },
    schemas: {
      Error: {
        type: "object",
        properties: { error: { type: "string" } },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer" },
          username: { type: "string" },
          email: { type: "string" },
          name: { type: "string" },
          role: { type: "string", enum: ["ADMIN", "EVALUATOR", "EVALUATEE"] },
          department_id: { type: "integer", nullable: true },
          created_at: { type: "string", format: "date-time" },
        },
      },
      Period: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          start_date: { type: "string", format: "date" },
          end_date: { type: "string", format: "date" },
          status: { type: "string", enum: ["ACTIVE", "CLOSED"] },
        },
      },
      Indicator: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          type: { type: "string", enum: ["SCORE_1_4", "YES_NO"] },
          weight: { type: "number" },
        },
      },
      Topic: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          weight: { type: "number" },
          status: { type: "string" },
          indicators: {
            type: "array",
            items: { $ref: "#/components/schemas/Indicator" },
          },
        },
      },
      Assignment: {
        type: "object",
        properties: {
          id: { type: "integer" },
          evaluator_id: { type: "integer" },
          evaluatee_id: { type: "integer" },
          period_id: { type: "integer" },
          department_id: { type: "integer", nullable: true },
          status: { type: "string" },
        },
      },
      EvaluationResult: {
        type: "object",
        properties: {
          id: { type: "integer" },
          assignment_id: { type: "integer" },
          indicator_id: { type: "integer" },
          score: { type: "integer", nullable: true, minimum: 1, maximum: 4 },
          is_yes: { type: "boolean", nullable: true },
          status: { type: "string", enum: ["DRAFT", "SUBMITTED"] },
          submitted_at: { type: "string", format: "date-time", nullable: true },
        },
      },
    },
  },
  security: [{ sessionCookie: [] }],
  paths: {
    "/api/auth/callback/credentials": {
      post: {
        tags: ["Auth"],
        summary: "Login (NextAuth credentials)",
        description:
          "Sign in with username/password. Returns a session cookie.",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["username", "password"],
                properties: {
                  username: { type: "string", example: "admin" },
                  password: { type: "string", example: "admin123" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Login successful, session cookie set" },
          "401": { description: "Invalid credentials" },
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register new user",
        security: [],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "username", "password", "role"],
                properties: {
                  name: { type: "string", example: "New User" },
                  username: { type: "string", example: "newuser1" },
                  email: { type: "string", example: "new@eval.com" },
                  password: { type: "string", example: "pass123" },
                  role: {
                    type: "string",
                    enum: ["ADMIN", "EVALUATOR", "EVALUATEE"],
                  },
                  department_id: { type: "integer" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "User created" },
          "409": { description: "Username/email already exists" },
        },
      },
    },
    "/api/users": {
      get: {
        tags: ["Users"],
        summary: "Get all users",
        description: "ADMIN only.",
        responses: {
          "200": {
            description: "List of users",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/User" },
                    },
                  },
                },
              },
            },
          },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden" },
        },
      },
      post: {
        tags: ["Users"],
        summary: "Create user",
        description: "ADMIN only.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "username", "password", "role"],
                properties: {
                  name: { type: "string" },
                  username: { type: "string" },
                  email: { type: "string" },
                  password: { type: "string" },
                  role: {
                    type: "string",
                    enum: ["ADMIN", "EVALUATOR", "EVALUATEE"],
                  },
                  department_id: { type: "integer" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created" },
          "409": { description: "Duplicate username/email" },
        },
      },
    },
    "/api/periods": {
      get: {
        tags: ["Periods"],
        summary: "Get all periods",
        responses: {
          "200": {
            description: "List of periods",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Period" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Periods"],
        summary: "Create period",
        description: "ADMIN only.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "start_date", "end_date"],
                properties: {
                  name: { type: "string", example: "Q3/2568" },
                  start_date: {
                    type: "string",
                    format: "date",
                    example: "2025-07-01",
                  },
                  end_date: {
                    type: "string",
                    format: "date",
                    example: "2025-09-30",
                  },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Created" } },
      },
      patch: {
        tags: ["Periods"],
        summary: "Update period status",
        description: "ADMIN only. Use to CLOSE a period.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["id", "status"],
                properties: {
                  id: { type: "integer" },
                  status: { type: "string", enum: ["ACTIVE", "CLOSED"] },
                },
              },
            },
          },
        },
        responses: { "200": { description: "Updated" } },
      },
    },
    "/api/topics": {
      get: {
        tags: ["Topics"],
        summary: "Get all topics with indicators",
        responses: {
          "200": {
            description: "List of topics",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Topic" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Topics"],
        summary: "Create topic with indicators",
        description: "ADMIN only.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "weight"],
                properties: {
                  name: { type: "string", example: "ทักษะการวิจัยและพัฒนา" },
                  weight: { type: "number", example: 30 },
                  indicators: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string" },
                        type: { type: "string", enum: ["SCORE_1_4", "YES_NO"] },
                        weight: { type: "number" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Created" } },
      },
    },
    "/api/assignments": {
      get: {
        tags: ["Assignments"],
        summary: "Get assignments",
        parameters: [
          {
            name: "sort",
            in: "query",
            schema: { type: "string", enum: ["asc", "desc"] },
            description: "Sort order",
          },
          {
            name: "page",
            in: "query",
            schema: { type: "integer" },
            description: "Page number",
          },
          {
            name: "pageSize",
            in: "query",
            schema: { type: "integer" },
            description: "Items per page",
          },
          { name: "status", in: "query", schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Paginated assignments",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Assignment" },
                    },
                    meta: {
                      type: "object",
                      properties: {
                        total: { type: "integer" },
                        page: { type: "integer" },
                        pageSize: { type: "integer" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Assignments"],
        summary: "Create assignment",
        description: "ADMIN only.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["evaluator_id", "evaluatee_id", "period_id"],
                properties: {
                  evaluator_id: { type: "integer", example: 2 },
                  evaluatee_id: { type: "integer", example: 4 },
                  period_id: { type: "integer", example: 1 },
                  department_id: { type: "integer" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created" },
          "409": { description: "Duplicate assignment" },
        },
      },
    },
    "/api/evaluation-results": {
      get: {
        tags: ["Evaluation Results"],
        summary: "Get results for assignment",
        description:
          "IDOR-protected. Returns 403 if you are not the evaluator/evaluatee/admin for this assignment.",
        parameters: [
          {
            name: "assignment_id",
            in: "query",
            required: true,
            schema: { type: "integer" },
          },
          {
            name: "user_id",
            in: "query",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": {
            description: "Results array",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/EvaluationResult" },
                    },
                  },
                },
              },
            },
          },
          "403": { description: "Forbidden (IDOR protection)" },
          "404": { description: "Assignment not found" },
        },
      },
    },
    "/api/results/{assignment_id}/submit": {
      patch: {
        tags: ["Evaluation Results"],
        summary: "Submit evaluation scores",
        description:
          "EVALUATOR only. Submit or update scores for an assignment.",
        parameters: [
          {
            name: "assignment_id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["scores"],
                properties: {
                  scores: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        indicator_id: { type: "integer" },
                        score: {
                          type: "integer",
                          minimum: 1,
                          maximum: 4,
                          nullable: true,
                        },
                        is_yes: { type: "boolean", nullable: true },
                      },
                    },
                    example: [
                      { indicator_id: 1, score: 3 },
                      { indicator_id: 5, is_yes: true },
                    ],
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Submitted successfully" },
          "400": { description: "Score out of range or validation error" },
          "404": { description: "Assignment not found" },
        },
      },
    },
    "/api/evidence": {
      post: {
        tags: ["Evidence"],
        summary: "Upload evidence file",
        description:
          "Multipart form upload. Attach a file to a specific result.",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["result_id", "file"],
                properties: {
                  result_id: { type: "integer", example: 1 },
                  file: { type: "string", format: "binary" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Uploaded" },
          "400": { description: "Missing file or invalid request" },
        },
      },
    },
    "/api/reports/progress": {
      get: {
        tags: ["Reports"],
        summary: "Progress report by period",
        description: "Shows submission progress per evaluatee.",
        parameters: [
          {
            name: "period_id",
            in: "query",
            required: true,
            schema: { type: "integer" },
            description: "Period ID",
          },
        ],
        responses: {
          "200": {
            description: "Array of progress rows",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      evaluatee_id: { type: "integer" },
                      evaluatee_name: { type: "string" },
                      department_id: { type: "integer" },
                      total: { type: "integer" },
                      submitted: { type: "integer" },
                      pct: { type: "number" },
                    },
                  },
                },
              },
            },
          },
          "400": { description: "Missing period_id" },
        },
      },
    },
    "/api/reports/normalized": {
      get: {
        tags: ["Reports"],
        summary: "Normalized score report (/60)",
        description:
          "Calculates normalized score out of 60 for a specific evaluatee in a period.",
        parameters: [
          {
            name: "period_id",
            in: "query",
            required: true,
            schema: { type: "integer" },
          },
          {
            name: "evaluatee_id",
            in: "query",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": {
            description: "Normalized score result",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    evaluatee: { $ref: "#/components/schemas/User" },
                    results: { type: "array" },
                    normalized_score: { type: "number" },
                  },
                },
              },
            },
          },
          "400": { description: "Missing params" },
        },
      },
    },
    "/api/system/health": {
      get: {
        tags: ["System"],
        summary: "Health check",
        security: [],
        responses: {
          "200": {
            description: "System is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    db: { type: "string", example: "ok" },
                    timestamp: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/admin/results": {
      get: {
        tags: ["Evaluation Results"],
        summary: "Admin: all assignments with results",
        description:
          "ADMIN only. Returns all assignments with result counts and detail.",
        responses: {
          "200": { description: "Assignments with results" },
          "403": { description: "Forbidden" },
        },
      },
    },
  },
};

export async function GET() {
  const session: any = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(spec, {
    headers: { "Access-Control-Allow-Origin": "*" },
  });
}
