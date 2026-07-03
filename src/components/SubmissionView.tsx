import type { ReactNode } from "react";
import type { Answers, Field, FormSchema, Section } from "@/lib/form-types";
import TermsAndConditions from "./TermsAndConditions";

/** One label / value row, matching the layout used across the summary. */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 sm:grid-cols-[200px_1fr]">
      <dt className="text-sm font-medium text-stone-500">{label}</dt>
      <dd className="text-stone-800">{children}</dd>
    </div>
  );
}

function textOrDash(value: unknown): ReactNode {
  const s = typeof value === "number" ? String(value) : (value as string);
  return s && s.trim() ? s : <span className="text-stone-400">—</span>;
}

function optionLabel(field: Field, value: string): string {
  return field.options?.find((o) => o.value === value)?.label ?? value;
}

function FieldValue({ field, answers }: { field: Field; answers: Answers }) {
  const value = answers[field.id];
  const other = answers[`${field.id}__other`] as string | undefined;

  switch (field.type) {
    case "radio": {
      if (value === "__other__") return <span>{other || "Other"}</span>;
      return <span>{value ? optionLabel(field, value as string) : "—"}</span>;
    }
    case "multiselect": {
      const vals = (value as string[]) ?? [];
      const labels = vals.map((v) => optionLabel(field, v));
      if (other) labels.push(other);
      return <span>{labels.length ? labels.join(", ") : "—"}</span>;
    }
    case "grid": {
      const grid = (value as Record<string, Record<string, string>>) ?? {};
      const rows = (field.rows ?? []).filter((r) =>
        field.columns?.some((c) => grid[r.id]?.[c.id])
      );
      if (!rows.length) return <span className="text-stone-400">—</span>;
      return (
        <table className="mt-1 w-full border-collapse text-sm">
          <thead>
            <tr className="text-stone-500">
              <th className="border-b p-1.5 text-left"></th>
              {field.columns?.map((c) => (
                <th key={c.id} className="border-b p-1.5 text-left font-medium">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="border-b p-1.5 font-medium">{r.label}</td>
                {field.columns?.map((c) => (
                  <td key={c.id} className="border-b p-1.5">
                    {grid[r.id]?.[c.id] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
    case "repeater": {
      const rows = (value as Record<string, string>[]) ?? [];
      const filled = rows.filter((r) => Object.values(r).some(Boolean));
      if (!filled.length) return <span className="text-stone-400">—</span>;
      return (
        <ul className="mt-1 space-y-1 text-sm">
          {filled.map((r, i) => (
            <li key={i} className="rounded bg-stone-50 px-2 py-1">
              {field.fields
                ?.map((sub) => r[sub.id] && `${sub.label}: ${r[sub.id]}`)
                .filter(Boolean)
                .join("  •  ")}
            </li>
          ))}
        </ul>
      );
    }
    case "signature":
    case "photo":
      return value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value as string}
          alt={field.label}
          className="mt-1 max-h-32 rounded border border-stone-200"
        />
      ) : (
        <span className="text-stone-400">—</span>
      );
    default:
      return <span>{(value as string) || <span className="text-stone-400">—</span>}</span>;
  }
}

export default function SubmissionView({
  answers,
  schema,
  signedAt,
}: {
  answers: Answers;
  schema: FormSchema;
  /** Submission timestamp, shown as the date the Client signed the consent. */
  signedAt?: Date | string;
}) {
  const sections = schema.sections.filter((s) => !s.clinicianOnly);
  return (
    <div className="space-y-6">
      {sections.map((section: Section) => (
        <section key={section.id} className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="mb-3 text-lg font-semibold text-stone-800">
            {section.title}
          </h3>
          {section.id === "consent" ? (
            // Render the full signed-document layout: the terms followed by the
            // Name / Age / Address / Signature / Date block, as on the paper form.
            <div className="space-y-4">
              <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 text-xs leading-relaxed text-stone-600">
                <TermsAndConditions clientName={answers.name as string} />
              </div>
              <dl className="space-y-3">
                <Row label="Name">{textOrDash(answers.name)}</Row>
                <Row label="Age">{textOrDash(answers.age)}</Row>
                <Row label="Address">{textOrDash(answers.address)}</Row>
                <Row label="Signature">
                  {answers.signature ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={answers.signature as string}
                      alt="Signature"
                      className="mt-1 max-h-32 rounded border border-stone-200"
                    />
                  ) : (
                    <span className="text-stone-400">—</span>
                  )}
                </Row>
                <Row label="Date">
                  {textOrDash(
                    signedAt ? new Date(signedAt).toLocaleDateString("en-IN") : undefined
                  )}
                </Row>
              </dl>
            </div>
          ) : (
            <dl className="space-y-3">
              {section.fields.map((f) => (
                <div key={f.id} className="grid grid-cols-1 gap-1 sm:grid-cols-[200px_1fr]">
                  <dt className="text-sm font-medium text-stone-500">{f.label}</dt>
                  <dd className="text-stone-800">
                    <FieldValue field={f} answers={answers} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      ))}
    </div>
  );
}
