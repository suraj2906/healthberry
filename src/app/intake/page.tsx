import IntakeWizard from "@/components/IntakeWizard";
import { getActiveSchema } from "@/lib/schema-store";

export const dynamic = "force-dynamic";

export default async function IntakePage() {
  const schema = await getActiveSchema();
  return (
    <main className="min-h-screen">
      <IntakeWizard schema={schema} />
    </main>
  );
}
