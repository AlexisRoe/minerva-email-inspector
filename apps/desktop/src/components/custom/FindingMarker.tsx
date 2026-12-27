import type { FindingSeverity } from "@/lib/tone";

/** As the library's `Badge`: a state colour with its own text colour. `verified` has none. */
const LOOK: Record<FindingSeverity, string> = {
  risk: "bg-suspicious text-suspicious-foreground",
  caution: "bg-warning text-warning-foreground",
  verified: "border border-border",
};

type FindingMarkerProps = { n: number; severity: FindingSeverity };

/** Gap: the number of a finding, the same in a list, beside a value and inside the email. */
export function FindingMarker({ n, severity }: FindingMarkerProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-6 shrink-0 items-center justify-center font-mono text-caption ${LOOK[severity]}`}
    >
      {n}
    </span>
  );
}
