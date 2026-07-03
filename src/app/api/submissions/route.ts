import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET /api/submissions — list (newest first), for the clinician dashboard.
export async function GET() {
  const submissions = await prisma.submission.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      patientName: true,
      patientPhone: true,
      selectedPlan: true,
      reviewed: true,
      createdAt: true,
    },
  });
  return NextResponse.json(submissions);
}

// POST /api/submissions — create a new patient submission from the tablet.
export async function POST(req: Request) {
  const body = await req.json();
  const created = await prisma.submission.create({
    data: {
      patientName: body.patientName || "Unnamed",
      patientPhone: body.patientPhone || null,
      formVersion: body.formVersion || "1.0",
      answers: JSON.stringify(body.answers ?? {}),
      schemaSnapshot: body.schemaSnapshot
        ? JSON.stringify(body.schemaSnapshot)
        : null,
      photo: body.photo ?? null,
      signature: body.signature ?? null,
      selectedPlan: body.selectedPlan ?? null,
    },
    select: { id: true },
  });
  return NextResponse.json(created, { status: 201 });
}
