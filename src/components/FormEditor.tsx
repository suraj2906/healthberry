"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Field, FieldType, FormSchema, Option, Section } from "@/lib/form-types";

// Field types the simple editor can create/switch between. Complex types
// (grid, repeater, photo, signature) are preserved but not restructured here.
const EDITABLE_TYPES: { value: FieldType; label: string }[] = [
  { value: "text", label: "Short text" },
  { value: "longtext", label: "Long text" },
  { value: "address", label: "Address (autocomplete)" },
  { value: "email", label: "Email" },
  { value: "tel", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "time", label: "Time (clock)" },
  { value: "radio", label: "Single choice" },
  { value: "multiselect", label: "Multiple choice" },
];
const COMPLEX = new Set(["grid", "repeater", "photo", "signature"]);

const rid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 8)}`;

function bumpVersion(v: string): string {
  const m = v.match(/^(\d+)\.(\d+)$/);
  if (m) return `${m[1]}.${Number(m[2]) + 1}`;
  return `${v}.1`;
}

export default function FormEditor({ initialSchema }: { initialSchema: FormSchema }) {
  const router = useRouter();
  const [schema, setSchema] = useState<FormSchema>(initialSchema);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  // Apply an immutable update to a deep clone of the schema.
  function edit(fn: (draft: FormSchema) => void) {
    setSchema((prev) => {
      const draft: FormSchema = structuredClone(prev);
      fn(draft);
      return draft;
    });
  }

  function moveItem<T>(arr: T[], i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  async function save() {
    setStatus("saving");
    const toSave = { ...schema, version: bumpVersion(schema.version) };
    const res = await fetch("/api/form-template", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toSave),
    });
    if (res.ok) {
      setSchema(toSave);
      setStatus("saved");
      router.refresh();
      setTimeout(() => setStatus("idle"), 2500);
    } else {
      setStatus("idle");
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 pb-28">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link
            href="/clinician"
            className="text-sm text-stone-400 hover:text-stone-600"
          >
            ← Dashboard
          </Link>
          <h1 className="mt-1 text-2xl font-semibold text-stone-800">Edit form</h1>
          <p className="text-sm text-stone-500">
            Changes apply to new submissions. Past records keep the questions as
            they were answered.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {schema.sections.map((section, si) => (
          <SectionCard
            key={section.id}
            section={section}
            isFirst={si === 0}
            isLast={si === schema.sections.length - 1}
            onChange={(patch) =>
              edit((d) => Object.assign(d.sections[si], patch))
            }
            onMove={(dir) => edit((d) => moveItem(d.sections, si, dir))}
            onDelete={() => edit((d) => d.sections.splice(si, 1))}
            onFieldChange={(fi, patch) =>
              edit((d) => Object.assign(d.sections[si].fields[fi], patch))
            }
            onFieldMove={(fi, dir) =>
              edit((d) => moveItem(d.sections[si].fields, fi, dir))
            }
            onFieldDelete={(fi) =>
              edit((d) => d.sections[si].fields.splice(fi, 1))
            }
            onAddField={() =>
              edit((d) =>
                d.sections[si].fields.push({
                  id: rid("f"),
                  type: "text",
                  label: "New question",
                })
              )
            }
          />
        ))}
      </div>

      <button
        onClick={() =>
          edit((d) =>
            d.sections.push({ id: rid("sec"), title: "New section", fields: [] })
          )
        }
        className="mt-5 w-full rounded-xl border-2 border-dashed border-stone-300 py-3 text-stone-500 hover:border-[var(--brand)] hover:text-[var(--brand)]"
      >
        + Add section
      </button>

      <div className="fixed inset-x-0 bottom-0 border-t border-stone-200 bg-white/95 px-4 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <span className="text-sm text-stone-500">
            Version {schema.version}
          </span>
          <button
            onClick={save}
            disabled={status === "saving"}
            className="rounded-xl bg-[var(--brand)] px-8 py-3 font-medium text-white disabled:opacity-60"
          >
            {status === "saving"
              ? "Saving…"
              : status === "saved"
                ? "Saved ✓"
                : "Save changes"}
          </button>
        </div>
      </div>
    </main>
  );
}

function SectionCard({
  section,
  isFirst,
  isLast,
  onChange,
  onMove,
  onDelete,
  onFieldChange,
  onFieldMove,
  onFieldDelete,
  onAddField,
}: {
  section: Section;
  isFirst: boolean;
  isLast: boolean;
  onChange: (patch: Partial<Section>) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
  onFieldChange: (fi: number, patch: Partial<Field>) => void;
  onFieldMove: (fi: number, dir: -1 | 1) => void;
  onFieldDelete: (fi: number) => void;
  onAddField: () => void;
}) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-4">
      <div className="mb-3 flex items-start gap-2">
        <div className="flex-1">
          <input
            value={section.title}
            onChange={(e) => onChange({ title: e.target.value })}
            className="w-full rounded-lg border border-transparent px-2 py-1 text-lg font-semibold text-stone-800 hover:border-stone-200 focus:border-[var(--brand)] focus:outline-none"
          />
          {section.clinicianOnly && (
            <span className="ml-2 text-xs text-stone-400">(staff only)</span>
          )}
        </div>
        <MoveButtons isFirst={isFirst} isLast={isLast} onMove={onMove} />
        <button
          onClick={onDelete}
          className="rounded px-2 py-1 text-sm text-red-500 hover:bg-red-50"
        >
          Delete
        </button>
      </div>

      <div className="space-y-3">
        {section.fields.map((field, fi) => (
          <FieldRow
            key={field.id}
            field={field}
            isFirst={fi === 0}
            isLast={fi === section.fields.length - 1}
            onChange={(patch) => onFieldChange(fi, patch)}
            onMove={(dir) => onFieldMove(fi, dir)}
            onDelete={() => onFieldDelete(fi)}
          />
        ))}
      </div>

      <button
        onClick={onAddField}
        className="mt-3 rounded-lg border border-[var(--brand)] px-3 py-1.5 text-sm text-[var(--brand)] hover:bg-[var(--brand)]/5"
      >
        + Add question
      </button>
    </section>
  );
}

function FieldRow({
  field,
  isFirst,
  isLast,
  onChange,
  onMove,
  onDelete,
}: {
  field: Field;
  isFirst: boolean;
  isLast: boolean;
  onChange: (patch: Partial<Field>) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  const isComplex = COMPLEX.has(field.type);
  const hasOptions = field.type === "radio" || field.type === "multiselect";

  function setOption(i: number, patch: Partial<Option>) {
    const options = (field.options ?? []).map((o, idx) =>
      idx === i ? { ...o, ...patch } : o
    );
    onChange({ options });
  }
  function addOption() {
    const options = [...(field.options ?? []), { value: rid("o"), label: "New option" }];
    onChange({ options });
  }
  function removeOption(i: number) {
    onChange({ options: (field.options ?? []).filter((_, idx) => idx !== i) });
  }

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
      <div className="flex items-center gap-2">
        <input
          value={field.label}
          onChange={(e) => onChange({ label: e.target.value })}
          className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2"
        />
        {isComplex ? (
          <span className="rounded-lg bg-stone-200 px-3 py-2 text-sm text-stone-500">
            {field.type}
          </span>
        ) : (
          <select
            value={field.type}
            onChange={(e) => onChange({ type: e.target.value as FieldType })}
            className="rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm"
          >
            {EDITABLE_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        )}
        <MoveButtons isFirst={isFirst} isLast={isLast} onMove={onMove} />
        <button
          onClick={onDelete}
          className="rounded px-2 py-1 text-sm text-red-500 hover:bg-red-50"
        >
          ✕
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input
          value={field.help ?? ""}
          onChange={(e) => onChange({ help: e.target.value })}
          placeholder="Help text (optional)"
          className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm"
        />
        <label className="flex items-center gap-1.5 text-sm text-stone-600">
          <input
            type="checkbox"
            checked={!!field.required}
            onChange={(e) => onChange({ required: e.target.checked })}
            className="h-4 w-4 accent-[var(--brand)]"
          />
          Required
        </label>
      </div>

      {hasOptions && (
        <div className="mt-3 space-y-2 border-t border-stone-200 pt-3">
          {(field.options ?? []).map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                value={opt.label}
                onChange={(e) => setOption(i, { label: e.target.value })}
                className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
              />
              <button
                onClick={() => removeOption(i)}
                className="text-sm text-red-500 hover:underline"
              >
                remove
              </button>
            </div>
          ))}
          <button
            onClick={addOption}
            className="text-sm text-[var(--brand)] hover:underline"
          >
            + Add option
          </button>
        </div>
      )}
    </div>
  );
}

function MoveButtons({
  isFirst,
  isLast,
  onMove,
}: {
  isFirst: boolean;
  isLast: boolean;
  onMove: (dir: -1 | 1) => void;
}) {
  return (
    <div className="flex flex-col">
      <button
        onClick={() => onMove(-1)}
        disabled={isFirst}
        className="px-1 text-stone-400 hover:text-stone-700 disabled:opacity-30"
        aria-label="Move up"
      >
        ▲
      </button>
      <button
        onClick={() => onMove(1)}
        disabled={isLast}
        className="px-1 text-stone-400 hover:text-stone-700 disabled:opacity-30"
        aria-label="Move down"
      >
        ▼
      </button>
    </div>
  );
}
