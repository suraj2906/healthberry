import Link from "next/link";
import { prisma } from "@/lib/db";
import { planLabel } from "@/lib/form-schema";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

export default async function ClinicianList() {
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

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-stone-800">Submissions</h1>
          <p className="text-stone-500">HealthBerry patient intake</p>
        </div>
        <div className="flex items-center gap-5">
          <Link
            href="/clinician/form"
            className="text-sm font-medium text-[var(--brand)] hover:underline"
          >
            Edit form
          </Link>
          <Link href="/" className="text-sm text-stone-400 hover:text-stone-600">
            Kiosk
          </Link>
          <LogoutButton />
        </div>
      </div>

      {submissions.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 p-10 text-center text-stone-500">
          No submissions yet. They'll appear here as patients fill the form.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-left">
            <thead className="bg-stone-50 text-sm text-stone-500">
              <tr>
                <th className="p-4">Patient</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Plan</th>
                <th className="p-4">Date</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.id} className="border-t border-stone-100 hover:bg-stone-50">
                  <td className="p-4 font-medium text-stone-800">
                    {s.patientName}
                    {!s.reviewed && (
                      <span className="ml-2 rounded-full bg-[var(--brand)]/10 px-2 py-0.5 text-xs text-[var(--brand)]">
                        New
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-stone-600">{s.patientPhone ?? "—"}</td>
                  <td className="p-4 text-stone-600">{planLabel(s.selectedPlan)}</td>
                  <td className="p-4 text-stone-600">
                    {new Date(s.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="p-4">
                    <Link
                      href={`/clinician/${s.id}`}
                      className="text-[var(--brand)] hover:underline"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
