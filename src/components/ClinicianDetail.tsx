"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formSchema, healthPackages } from "@/lib/form-schema";

const officeSection = formSchema.sections.find((s) => s.id === "office_use")!;

interface Props {
  id: string;
  initialPlan: string | null;
  initialMeasurements: Record<string, string>;
  initialNote: string | null;
  initialReviewed: boolean;
}

export default function ClinicianDetail({
  id,
  initialPlan,
  initialMeasurements,
  initialNote,
  initialReviewed,
}: Props) {
  const router = useRouter();
  const [plan, setPlan] = useState(initialPlan ?? "");
  const [measurements, setMeasurements] = useState<Record<string, string>>(initialMeasurements);
  const [note, setNote] = useState(initialNote ?? "");
  const [reviewed, setReviewed] = useState(initialReviewed);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  async function save() {
    setStatus("saving");
    await fetch(`/api/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        selectedPlan: plan || null,
        measurements,
        clinicianNote: note,
        reviewed,
      }),
    });
    setStatus("saved");
    router.refresh();
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <div className="rounded-2xl border-2 border-[var(--brand)]/30 bg-[var(--brand)]/5 p-5">
      <h3 className="mb-1 text-lg font-semibold text-stone-800">
        Clinician panel
      </h3>
      <p className="mb-4 text-sm text-stone-500">
        Only visible to staff. Patients never see this.
      </p>

      <label className="mb-2 block text-sm font-medium text-stone-600">
        Health package
      </label>
      <select
        value={plan}
        onChange={(e) => setPlan(e.target.value)}
        className="mb-5 w-full rounded-xl border border-stone-300 bg-white px-4 py-3"
      >
        <option value="">— Not set —</option>
        {healthPackages.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label} {p.note}
          </option>
        ))}
      </select>

      <label className="mb-2 block text-sm font-medium text-stone-600">
        Body measurements
      </label>
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {officeSection.fields.map((f) => (
          <div key={f.id}>
            <label className="mb-1 block text-xs text-stone-500">{f.label}</label>
            <input
              type="number"
              value={measurements[f.id] ?? ""}
              onChange={(e) =>
                setMeasurements({ ...measurements, [f.id]: e.target.value })
              }
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
            />
          </div>
        ))}
      </div>

      <label className="mb-2 block text-sm font-medium text-stone-600">Notes</label>
      <textarea
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="mb-4 w-full rounded-xl border border-stone-300 bg-white px-4 py-3"
        placeholder="Private notes about this patient…"
      />

      <label className="mb-4 flex items-center gap-2 text-stone-700">
        <input
          type="checkbox"
          checked={reviewed}
          onChange={(e) => setReviewed(e.target.checked)}
          className="h-5 w-5 accent-[var(--brand)]"
        />
        Mark as reviewed
      </label>

      <button
        onClick={save}
        disabled={status === "saving"}
        className="w-full rounded-xl bg-[var(--brand)] px-6 py-3 font-medium text-white disabled:opacity-60"
      >
        {status === "saving" ? "Saving…" : status === "saved" ? "Saved ✓" : "Save"}
      </button>
    </div>
  );
}
