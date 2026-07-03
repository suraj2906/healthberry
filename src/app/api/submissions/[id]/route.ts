import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET one full submission (clinician detail view).
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const s = await prisma.submission.findUnique({ where: { id } });
  if (!s) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(s);
}

// PATCH — clinician edits: plan, body measurements, notes, reviewed flag.
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const data: Record<string, unknown> = {};
  if (body.selectedPlan !== undefined) data.selectedPlan = body.selectedPlan;
  if (body.clinicianNote !== undefined) data.clinicianNote = body.clinicianNote;
  if (body.reviewed !== undefined) data.reviewed = body.reviewed;
  if (body.measurements !== undefined)
    data.measurements = JSON.stringify(body.measurements);

  const updated = await prisma.submission.update({ where: { id }, data });
  return NextResponse.json({ id: updated.id });
}
