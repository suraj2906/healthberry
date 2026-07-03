import { NextResponse } from "next/server";
import { getActiveSchema, saveSchema } from "@/lib/schema-store";
import type { FormSchema } from "@/lib/form-types";

export async function GET() {
  return NextResponse.json(await getActiveSchema());
}

// Save an edited form as the new active template.
export async function PUT(req: Request) {
  const schema = (await req.json()) as FormSchema;
  if (!schema?.sections) {
    return NextResponse.json({ error: "Invalid schema" }, { status: 400 });
  }
  await saveSchema(schema);
  return NextResponse.json({ ok: true });
}
