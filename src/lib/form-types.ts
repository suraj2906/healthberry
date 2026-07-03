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
