// Migration: bring the live intake form up to date with schema changes made in
// code. The form patients see comes from the active FormTemplate row, not from
// form-schema.ts (which only seeds a brand-new database), so an existing
// install needs this to pick up new field types/flags.
//
// Follows the app's versioning convention: the previous template is kept and
// marked inactive, so every run is reversible. Idempotent — safe to re-run.
//
//   node --env-file=.env scripts/upgrade-form-template.mjs

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const ADDRESS_HELP =
  "Start typing your building or street and pick it from the list. If it isn't listed, just type the address yourself.";

/** Field-level changes, keyed by field id. Each returns true if it changed. */
const UPGRADES = {
  // Address autocomplete: switch the plain text field to the `address` type.
  // The geocoder can only pinpoint a building, so it is now explicitly the
  // building/street line, with flat number captured separately below.
  address(field) {
    let changed = false;
    if (field.type !== "address") {
      field.type = "address";
      changed = true;
    }
    if (field.label !== "Building name & street") {
      field.label = "Building name & street";
      changed = true;
    }
    if (field.help !== ADDRESS_HELP) {
      field.help = ADDRESS_HELP;
      changed = true;
    }
    return changed;
  },
  // Date of birth is now compulsory.
  birthdate(field) {
    if (field.required === true) return false;
    field.required = true;
    return true;
  },
};

/**
 * Fields to add if missing, as [sectionId, anchorFieldId, position, field].
 * Inserted relative to the anchor so they read in normal address order.
 */
const ADDITIONS = [
  [
    "contact",
    "address",
    "before",
    {
      id: "flat_no",
      type: "text",
      label: "Flat / door number",
      placeholder: "e.g. A-1201, 3rd floor",
    },
  ],
  [
    "contact",
    "address",
    "after",
    {
      id: "landmark",
      type: "text",
      label: "Landmark",
      placeholder: "e.g. opposite Kemps Corner flyover",
    },
  ],
];

/** Insert any missing fields. Returns true if the schema changed. */
function applyAdditions(schema) {
  let changed = false;
  for (const [sectionId, anchorId, position, field] of ADDITIONS) {
    const section = schema.sections?.find((s) => s.id === sectionId);
    if (!section) continue;
    if (section.fields.some((f) => f.id === field.id)) continue;
    const at = section.fields.findIndex((f) => f.id === anchorId);
    const index = at === -1 ? section.fields.length : position === "before" ? at : at + 1;
    section.fields.splice(index, 0, { ...field });
    console.log(`Added "${field.label}" (${field.id}) to section "${sectionId}"`);
    changed = true;
  }
  return changed;
}

const active = await prisma.formTemplate.findFirst({
  where: { active: true },
  orderBy: { updatedAt: "desc" },
});

if (!active) {
  console.log("No active template — nothing to do (it will seed from form-schema.ts).");
  await prisma.$disconnect();
  process.exit(0);
}

const schema = JSON.parse(active.schema);

let changed = false;
for (const section of schema.sections ?? []) {
  for (const field of section.fields ?? []) {
    const upgrade = UPGRADES[field.id];
    if (upgrade && upgrade(field)) {
      changed = true;
      console.log(`Updated "${field.label}" (${field.id}) in section "${section.id}"`);
    }
  }
}
if (applyAdditions(schema)) changed = true;

if (!changed) {
  console.log("Active template is already up to date — no change.");
  await prisma.$disconnect();
  process.exit(0);
}

await prisma.formTemplate.updateMany({
  where: { active: true },
  data: { active: false },
});
const created = await prisma.formTemplate.create({
  data: { version: schema.version, schema: JSON.stringify(schema), active: true },
});

console.log(`New active template ${created.id} created (previous ${active.id} kept, inactive).`);
await prisma.$disconnect();
