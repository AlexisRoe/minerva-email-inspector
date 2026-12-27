import { Text } from "minerva-ui-lib/components/text";
import { ToneBadge } from "@/components/ToneBadge";
import { strings } from "@/lib/strings";

const SEVERITIES = ["risk", "caution", "verified"] as const;

/** Highlight colours and how to inspect a highlight. */
export function HighlightLegend() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <ul aria-label={strings.body.legend} className="flex flex-wrap gap-2.5">
        {SEVERITIES.map((s) => (
          <li key={s} className="flex">
            <ToneBadge tone={s}>{strings.tone[s]}</ToneBadge>
          </li>
        ))}
      </ul>
      <Text size="label">{strings.body.legendHint}</Text>
    </div>
  );
}
