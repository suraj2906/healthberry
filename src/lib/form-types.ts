// Declarative form model. The patient wizard and (later) the form editor both
// render from this — it is the single source of truth for the intake form.

export type FieldType =
  | "text"
  | "longtext"
  | "email"
  | "tel"
  | "number"
  | "date"
  | "time"
  | "radio"
  | "multiselect"
  | "photo"
  | "signature"
  | "address" // text input with building/address autocomplete
  | "grid" // matrix: fixed rows x columns
  | "repeater"; // user-added rows of sub-fields

export interface Option {
  value: string;
  label: string;
  /** Optional supporting text, e.g. a price next to a plan. */
  note?: string;
}

/** Show a field/section only when another field's value matches. */
export interface Condition {
  fieldId: string;
  /** Value equals this, OR is one of `in`. */
  equals?: string;
  in?: string[];
}

export interface GridRow {
  id: string;
  label: string;
}

export interface GridColumn {
  id: string;
  label: string;
  type?: FieldType; // defaults to "text"
  options?: Option[];
}

export interface Field {
  id: string;
  type: FieldType;
  label: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
  options?: Option[]; // radio / multiselect
  /** Free-text "Other" box shown alongside radio/multiselect. */
  allowOther?: boolean;
  /**
   * Whether to offer a "Not applicable" toggle for this field. Only applies to
   * optional simple inputs. Defaults to on for eligible fields; set false to
   * hide it (e.g. for a field where a blank answer is already meaningful).
   */
  allowNA?: boolean;
  rows?: GridRow[]; // grid
  columns?: GridColumn[]; // grid
  fields?: Field[]; // repeater sub-fields
  addLabel?: string; // repeater "add row" label
  showIf?: Condition;
}

export interface Section {
  id: string;
  title: string;
  description?: string;
  fields: Field[];
  /** Hidden from patients; only shown on the clinician side. */
  clinicianOnly?: boolean;
  showIf?: Condition;
}

export interface FormSchema {
  id: string;
  title: string;
  version: string;
  sections: Section[];
}

/** Answers are stored as a flat map keyed by field id. */
export type Answers = Record<string, unknown>;

/** Sentinel stored when a patient marks an optional field "Not applicable". */
export const NA_VALUE = "N/A";

/** Simple input types where a "Not applicable" toggle makes sense. */
const NA_ELIGIBLE_TYPES: FieldType[] = [
  "text",
  "longtext",
  "email",
  "tel",
  "number",
  "date",
  "time",
];

/**
 * Whether to show the "Not applicable" toggle for a field. On by default for
 * optional simple inputs; a field can opt out with `allowNA: false`.
 */
export function canMarkNA(field: Field): boolean {
  if (field.allowNA === false) return false;
  if (field.required) return false;
  return NA_ELIGIBLE_TYPES.includes(field.type);
}
