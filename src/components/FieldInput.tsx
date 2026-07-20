"use client";

import type { Answers, Field } from "@/lib/form-types";
import SignaturePad from "./SignaturePad";
import PhotoCapture from "./PhotoCapture";
import AddressInput from "./AddressInput";

interface Props {
  field: Field;
  answers: Answers;
  setAnswer: (id: string, value: unknown) => void;
}

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-lg outline-none focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20";

export default function FieldInput({ field, answers, setAnswer }: Props) {
  const value = answers[field.id];
  const otherKey = `${field.id}__other`;

  switch (field.type) {
    case "text":
    case "email":
    case "tel":
    case "number":
    case "date":
    case "time":
      return (
        <input
          type={field.type === "text" ? "text" : field.type}
          inputMode={field.type === "tel" ? "tel" : field.type === "number" ? "numeric" : undefined}
          className={inputClass}
          placeholder={field.placeholder}
          value={(value as string) ?? ""}
          onChange={(e) => setAnswer(field.id, e.target.value)}
        />
      );

    case "address":
      return (
        <AddressInput
          value={(value as string) ?? ""}
          placeholder={field.placeholder}
          onChange={(v) => setAnswer(field.id, v)}
        />
      );

    case "longtext":
      return (
        <textarea
          rows={3}
          className={inputClass}
          placeholder={field.placeholder}
          value={(value as string) ?? ""}
          onChange={(e) => setAnswer(field.id, e.target.value)}
        />
      );

    case "radio":
      return (
        <div className="space-y-2">
          {field.options?.map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-lg ${
                value === opt.value
                  ? "border-[var(--brand)] bg-[var(--brand)]/5"
                  : "border-stone-300 bg-white"
              }`}
            >
              <input
                type="radio"
                name={field.id}
                checked={value === opt.value}
                onChange={() => setAnswer(field.id, opt.value)}
                className="h-5 w-5 accent-[var(--brand)]"
              />
              <span className="flex-1">{opt.label}</span>
              {opt.note && <span className="text-stone-500">{opt.note}</span>}
            </label>
          ))}
          {field.allowOther && (
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-lg ${
                value === "__other__"
                  ? "border-[var(--brand)] bg-[var(--brand)]/5"
                  : "border-stone-300 bg-white"
              }`}
            >
              <input
                type="radio"
                name={field.id}
                checked={value === "__other__"}
                onChange={() => setAnswer(field.id, "__other__")}
                className="h-5 w-5 accent-[var(--brand)]"
              />
              <span>Other</span>
            </label>
          )}
          {field.allowOther && value === "__other__" && (
            <input
              className={inputClass}
              placeholder="Please specify"
              value={(answers[otherKey] as string) ?? ""}
              onChange={(e) => setAnswer(otherKey, e.target.value)}
            />
          )}
        </div>
      );

    case "multiselect": {
      const selected = (value as string[]) ?? [];
      const toggle = (v: string) =>
        setAnswer(
          field.id,
          selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]
        );
      return (
        <div>
          <div className="grid gap-2 sm:grid-cols-2">
            {field.options?.map((opt) => (
              <label
                key={opt.value}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 ${
                  selected.includes(opt.value)
                    ? "border-[var(--brand)] bg-[var(--brand)]/5"
                    : "border-stone-300 bg-white"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(opt.value)}
                  onChange={() => toggle(opt.value)}
                  className="h-5 w-5 accent-[var(--brand)]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
          {field.allowOther && (
            <input
              className={`${inputClass} mt-3`}
              placeholder="Other (please specify)"
              value={(answers[otherKey] as string) ?? ""}
              onChange={(e) => setAnswer(otherKey, e.target.value)}
            />
          )}
        </div>
      );
    }

    case "grid": {
      const grid = (value as Record<string, Record<string, string>>) ?? {};
      const update = (rowId: string, colId: string, v: string) =>
        setAnswer(field.id, {
          ...grid,
          [rowId]: { ...(grid[rowId] ?? {}), [colId]: v },
        });
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="text-sm text-stone-500">
                <th className="p-2"></th>
                {field.columns?.map((c) => (
                  <th key={c.id} className="p-2 font-medium">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {field.rows?.map((row) => (
                <tr key={row.id} className="border-t border-stone-200">
                  <td className="p-2 font-medium">{row.label}</td>
                  {field.columns?.map((c) => (
                    <td key={c.id} className="p-2">
                      {c.options ? (
                        <select
                          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
                          value={grid[row.id]?.[c.id] ?? ""}
                          onChange={(e) => update(row.id, c.id, e.target.value)}
                        >
                          <option value="">—</option>
                          {c.options.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={
                            c.type === "number"
                              ? "number"
                              : c.type === "time"
                                ? "time"
                                : "text"
                          }
                          inputMode={c.type === "number" ? "numeric" : undefined}
                          className="w-full rounded-lg border border-stone-300 px-3 py-2"
                          value={grid[row.id]?.[c.id] ?? ""}
                          onChange={(e) => update(row.id, c.id, e.target.value)}
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case "repeater": {
      const rows = (value as Record<string, string>[]) ?? [];
      const update = (i: number, subId: string, v: string) => {
        const next = rows.map((r, idx) => (idx === i ? { ...r, [subId]: v } : r));
        setAnswer(field.id, next);
      };
      const add = () => setAnswer(field.id, [...rows, {}]);
      const remove = (i: number) =>
        setAnswer(field.id, rows.filter((_, idx) => idx !== i));
      return (
        <div className="space-y-3">
          {rows.map((row, i) => (
            <div key={i} className="rounded-xl border border-stone-200 bg-stone-50 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                {field.fields?.map((sub) => (
                  <div key={sub.id}>
                    <label className="mb-1 block text-sm text-stone-500">
                      {sub.label}
                    </label>
                    <input
                      className="w-full rounded-lg border border-stone-300 px-3 py-2"
                      value={row[sub.id] ?? ""}
                      onChange={(e) => update(i, sub.id, e.target.value)}
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => remove(i)}
                className="mt-2 text-sm text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={add}
            className="rounded-xl border border-[var(--brand)] px-4 py-2 text-[var(--brand)] hover:bg-[var(--brand)]/5"
          >
            + {field.addLabel ?? "Add row"}
          </button>
        </div>
      );
    }

    case "photo":
      return (
        <PhotoCapture
          value={value as string | undefined}
          onChange={(v) => setAnswer(field.id, v)}
        />
      );

    case "signature":
      return (
        <SignaturePad
          value={value as string | undefined}
          onChange={(v) => setAnswer(field.id, v)}
        />
      );

    default:
      return null;
  }
}
