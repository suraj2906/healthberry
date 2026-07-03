import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/db";
import { ConsentDocument } from "@/lib/consent-pdf";

// Protected by proxy.ts (matcher /api/submissions/:path*) — clinician only.
export const runtime = "nodejs";

// GET /api/submissions/[id]/consent-pdf — download the signed consent as a PDF.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const s = await prisma.submission.findUnique({ where: { id } });
  if (!s) return new Response("Not found", { status: 404 });

  const answers = JSON.parse(s.answers) as Record<string, unknown>;
  const asText = (v: unknown) => (v == null ? "" : String(v));

  const buffer = await renderToBuffer(
    ConsentDocument({
      name: asText(answers.name) || s.patientName || "",
      age: asText(answers.age),
      address: asText(answers.address),
      signature: s.signature ?? (answers.signature as string) ?? null,
      date: new Date(s.createdAt).toLocaleDateString("en-IN"),
    })
  );

  const safeName = (s.patientName || "patient").replace(/[^a-z0-9]+/gi, "-");
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="HealthBerry-Consent-${safeName}.pdf"`,
    },
  });
}
