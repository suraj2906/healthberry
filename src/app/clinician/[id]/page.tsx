import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import type { Answers, FormSchema } from "@/lib/form-types";
import SubmissionView from "@/components/SubmissionView";
import ClinicianDetail from "@/components/ClinicianDetail";
import PrintButton from "@/components/PrintButton";
import { getActiveSchema } from "@/lib/schema-store";

export const dynamic = "force-dynamic";

export default async function SubmissionDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const s = await prisma.submission.findUnique({ where: { id } });
  if (!s) notFound();

  const answers: Answers = JSON.parse(s.answers);
  const measurements: Record<string, string> = s.measurements
    ? JSON.parse(s.measurements)
    : {};
  // Render against the form as it was when submitted; fall back to current form.
  const schema: FormSchema = s.schemaSnapshot
    ? JSON.parse(s.schemaSnapshot)
    : await getActiveSchema();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 print:max-w-none">
      <div className="no-print flex items-center justify-between">
        <Link href="/clinician" className="text-sm text-stone-400 hover:text-stone-600">
          ← All submissions
        </Link>
        <div className="flex items-center gap-2">
          <a
            href={`/api/submissions/${s.id}/consent-pdf`}
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm text-stone-600 hover:bg-stone-100"
          >
            Download signed consent
          </a>
          <PrintButton />
        </div>
      </div>

      <div className="mb-6 mt-3 flex items-center gap-4">
        {s.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={s.photo}
            alt={s.patientName}
            className="h-16 w-16 rounded-full object-cover"
          />
        )}
        <div>
          <h1 className="text-2xl font-semibold text-stone-800">{s.patientName}</h1>
          <p className="text-stone-500">
            {s.patientPhone ?? "No phone"} ·{" "}
            {new Date(s.createdAt).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="no-print mb-6">
        <ClinicianDetail
          id={s.id}
          initialPlan={s.selectedPlan}
          initialMeasurements={measurements}
          initialNote={s.clinicianNote}
          initialReviewed={s.reviewed}
        />
      </div>

      <SubmissionView answers={answers} schema={schema} signedAt={s.createdAt} />
    </main>
  );
}
