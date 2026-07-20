"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Answers, Condition, Field, FormSchema, Section } from "@/lib/form-types";
import { canMarkNA, NA_VALUE } from "@/lib/form-types";
import TermsAndConditions from "./TermsAndConditions";
import FieldInput from "./FieldInput";

function matches(cond: Condition | undefined, answers: Answers): boolean {
  if (!cond) return true;
  const v = answers[cond.fieldId];
  if (cond.equals !== undefined) return v === cond.equals;
  if (cond.in) return cond.in.includes(v as string);
  return true;
}

function isEmpty(value: unknown): boolean {
  if (value == null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

function ageFromBirthdate(iso: string): string {
  const dob = new Date(iso);
  if (isNaN(dob.getTime())) return "";
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age >= 0 ? String(age) : "";
}

export default function IntakeWizard({ schema }: { schema: FormSchema }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  // Patient-facing sections whose conditions are met (e.g. women's health).
  const sections = useMemo(
    () =>
      schema.sections.filter(
        (s) => !s.clinicianOnly && matches(s.showIf, answers)
      ),
    [schema, answers]
  );
  const section: Section | undefined = sections[step];

  function setAnswer(id: string, value: unknown) {
    setAnswers((prev) => {
      const next = { ...prev, [id]: value };
      if (id === "birthdate") next.age = ageFromBirthdate(value as string);
      return next;
    });
  }

  const visibleFields = (section?.fields ?? []).filter((f) => matches(f.showIf, answers));

  function validate(): boolean {
    for (const f of visibleFields) {
      if (f.required && isEmpty(answers[f.id])) {
        setError(`Please fill in "${f.label}".`);
        return false;
      }
    }
    setError(null);
    return true;
  }

  function next() {
    if (!validate()) return;
    if (step < sections.length - 1) setStep((s) => s + 1);
    else submit();
  }

  function back() {
    setError(null);
    setStep((s) => Math.max(0, s - 1));
  }

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName: (answers.name as string) ?? "",
          patientPhone: (answers.mobile as string) ?? "",
          formVersion: schema.version,
          schemaSnapshot: schema,
          answers,
          photo: answers.photo ?? null,
          signature: answers.signature ?? null,
          selectedPlan: answers.plan ?? null,
        }),
      });
      if (!res.ok) throw new Error("Submit failed");
      setDone(true);
      setTimeout(() => router.push("/"), 6000);
    } catch {
      setError("Something went wrong saving the form. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl">
          ✓
        </div>
        <h1 className="text-3xl font-semibold text-stone-800">Thank you!</h1>
        <p className="mt-3 text-lg text-stone-600">
          Your form has been submitted. Please hand the tablet back to the front desk.
        </p>
      </div>
    );
  }

  if (!section) return null;
  const progress = Math.round(((step + 1) / sections.length) * 100);

  return (
    <div className="mx-auto max-w-2xl px-4 pb-32 pt-6">
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-sm text-stone-500">
          <span>
            Step {step + 1} of {sections.length}
          </span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-stone-200">
          <div
            className="h-full bg-[var(--brand)] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <h2 className="text-2xl font-semibold text-stone-800">{section.title}</h2>
      {section.description && (
        <p className="mt-2 text-stone-600">{section.description}</p>
      )}

      {section.id === "consent" && (
        <>
          <div className="mt-6 max-h-72 overflow-y-auto rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm leading-relaxed text-stone-700">
            <TermsAndConditions clientName={answers.name as string} />
          </div>
          <p className="mt-3 text-sm text-stone-500">
            Date:{" "}
            <span className="font-medium text-stone-700">
              {new Date().toLocaleDateString("en-IN")}
            </span>
          </p>
        </>
      )}

      <div className="mt-6 space-y-6">
        {visibleFields.map((f: Field) => {
          const naAllowed = canMarkNA(f);
          const isNA = naAllowed && answers[f.id] === NA_VALUE;
          return (
            <div key={f.id}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="block text-lg font-medium text-stone-700">
                  {f.label}
                  {f.required && <span className="text-red-500"> *</span>}
                </label>
                {naAllowed && (
                  <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-stone-500">
                    <input
                      type="checkbox"
                      checked={isNA}
                      onChange={(e) =>
                        setAnswer(f.id, e.target.checked ? NA_VALUE : "")
                      }
                      className="h-4 w-4 accent-[var(--brand)]"
                    />
                    Not applicable
                  </label>
                )}
              </div>
              {f.help && !isNA && (
                <p className="mb-2 text-sm text-stone-500">{f.help}</p>
              )}
              {isNA ? (
                <p className="rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-stone-400">
                  Marked as not applicable
                </p>
              ) : (
                <FieldInput field={f} answers={answers} setAnswer={setAnswer} />
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-red-700">{error}</p>
      )}

      <div className="fixed inset-x-0 bottom-0 border-t border-stone-200 bg-white/95 px-4 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-2xl gap-3">
          <button
            onClick={back}
            disabled={step === 0 || submitting}
            className="rounded-xl border border-stone-300 px-6 py-3 text-lg text-stone-600 disabled:opacity-40"
          >
            Back
          </button>
          <button
            onClick={next}
            disabled={submitting}
            className="flex-1 rounded-xl bg-[var(--brand)] px-6 py-3 text-lg font-medium text-white disabled:opacity-60"
          >
            {submitting
              ? "Saving…"
              : step === sections.length - 1
                ? "Submit"
                : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
