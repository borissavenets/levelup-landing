import type { Challenge } from "@/domain/challenge";
import { ParentPreview } from "@/components/preview/ParentPreview";
import { en } from "@/messages/en";
import { primaryButton, secondaryButton } from "@/components/ui/styles";

const t = en.builder.review;

export function StepReview({
  challenge,
  error,
  busy,
  onContinue,
  onEdit,
}: {
  challenge: Challenge;
  error: string | null;
  busy: boolean;
  onContinue: () => void;
  onEdit: () => void;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-xl font-extrabold">{t.title}</h1>
        <p className="mt-1 text-sm text-ink/70">{t.subtitle}</p>
      </div>
      <ParentPreview challenge={challenge} />
      {error && <p role="alert" className="text-sm text-warning">{error}</p>}
      <button type="button" className={primaryButton} disabled={busy} onClick={onContinue}>{t.continue}</button>
      <button type="button" className={secondaryButton} onClick={onEdit}>{t.edit}</button>
    </section>
  );
}
