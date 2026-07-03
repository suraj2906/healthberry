import { prisma } from "./db";
import { formSchema as defaultSchema } from "./form-schema";
import type { FormSchema } from "./form-types";

// Returns the active form template, seeding it from the built-in default form
// the first time. This is the form patients see and the clinician edits.
export async function getActiveSchema(): Promise<FormSchema> {
  const t = await prisma.formTemplate.findFirst({
    where: { active: true },
    orderBy: { updatedAt: "desc" },
  });
  if (t) return JSON.parse(t.schema) as FormSchema;

  const seeded = await prisma.formTemplate.create({
    data: {
      version: defaultSchema.version,
      schema: JSON.stringify(defaultSchema),
      active: true,
    },
  });
  return JSON.parse(seeded.schema) as FormSchema;
}

// Saving creates a new active template (and deactivates the previous one) so the
// version history is preserved.
export async function saveSchema(schema: FormSchema): Promise<void> {
  await prisma.formTemplate.updateMany({
    where: { active: true },
    data: { active: false },
  });
  await prisma.formTemplate.create({
    data: {
      version: schema.version,
      schema: JSON.stringify(schema),
      active: true,
    },
  });
}
