import { Heading } from "minerva-ui-lib/components/heading";
import { Text } from "minerva-ui-lib/components/text";
import { UntrustedText } from "minerva-ui-lib/security";
import { useId } from "react";
import { strings } from "@/lib/strings";
import type { FindingSeverity } from "@/lib/tone";
import { FindingMarker } from "./FindingMarker";

type Item = { n: number; severity: FindingSeverity; summary: string; area: string };

type FindingListProps<F extends Item> = {
  title: string;
  /** What the list holds, such as "5 linked to this view". */
  description?: string;
  findings: readonly F[];
  onSelect: (finding: F) => void;
};

/** Gap: numbered findings with their severity in words; each one opens. */
export function FindingList<F extends Item>(p: FindingListProps<F>) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2.5">
      <Heading level={3} size="lead" id={titleId}>
        {p.title}
      </Heading>
      {p.description ? <Text size="label">{p.description}</Text> : null}
      {p.findings.length > 0 ? (
        <ol className="flex flex-col border-border border-t">
          {p.findings.map((f) => (
            <li key={f.n} className="border-border border-b">
              <button
                type="button"
                onClick={() => p.onSelect(f)}
                className="flex min-h-11 w-full cursor-pointer items-start gap-3 py-3 text-left hover:bg-accent hover:text-accent-foreground"
              >
                <FindingMarker n={f.n} severity={f.severity} />
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-label">
                    <UntrustedText text={f.summary} />
                  </span>
                  <span className="text-caption text-muted-foreground">
                    {strings.tone[f.severity]} · {f.area}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
