import { PreviewPanel } from "@/components/preview/PreviewPanel";
import { getTemplate } from "@/domain/templates";

export default function Home() {
  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <PreviewPanel challenge={getTemplate("daily-reading", "2027-01-04")} childName="" own={false} />
    </main>
  );
}
