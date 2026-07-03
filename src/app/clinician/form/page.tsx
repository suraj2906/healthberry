import FormEditor from "@/components/FormEditor";
import { getActiveSchema } from "@/lib/schema-store";

export const dynamic = "force-dynamic";

export default async function FormEditorPage() {
  const schema = await getActiveSchema();
  return <FormEditor initialSchema={schema} />;
}
