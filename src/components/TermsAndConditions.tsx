import {
  TERMS_HEADING,
  TERMS_SUBHEADING,
  TERMS_INTRO,
  TERMS_CLAUSES,
  TERMS_CLOSING,
} from "@/lib/form-schema";

/**
 * Renders the full HealthBerry terms & conditions as a numbered list.
 * Used by both the patient consent step and the clinician / print view, so
 * patients sign the same text the clinician later reads. When `clientName` is
 * given it fills the "I, ____ (the "Client")" blank in the intro line.
 */
export default function TermsAndConditions({
  className = "",
  clientName,
}: {
  className?: string;
  clientName?: string;
}) {
  const [introBefore, introAfter] = TERMS_INTRO.split(/_{3,}/);
  const name = clientName?.trim();
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="text-center">
        <p className="font-bold tracking-wide text-stone-800">{TERMS_HEADING}</p>
        <p className="font-semibold text-stone-700">{TERMS_SUBHEADING}</p>
      </div>

      <p>
        {introBefore}
        <span className="font-medium text-stone-800 underline underline-offset-2">
          {name || "________"}
        </span>
        {introAfter}
      </p>

      <ol className="list-decimal space-y-2 pl-5">
        {TERMS_CLAUSES.map((clause, i) => (
          <li key={i} className={clause.bold ? "font-bold text-stone-800" : undefined}>
            {clause.text}
          </li>
        ))}
      </ol>

      <p className="font-medium text-stone-800">{TERMS_CLOSING}</p>
    </div>
  );
}
