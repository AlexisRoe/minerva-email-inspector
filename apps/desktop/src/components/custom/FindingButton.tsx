import { IconButton } from "minerva-ui-lib/components/icon-button";
import { strings } from "@/lib/strings";
import type { FindingSeverity } from "@/lib/tone";
import { FindingMarker } from "./FindingMarker";

type FindingButtonProps = {
  finding: { n: number; severity: FindingSeverity; summary: string };
  onSelect: () => void;
};

/** Gap: the marker of a finding beside the value it is about; opens the finding. */
export function FindingButton({ finding: f, onSelect }: FindingButtonProps) {
  return (
    <IconButton aria-label={strings.body.finding(f.n, f.summary)} onClick={onSelect}>
      <FindingMarker n={f.n} severity={f.severity} />
    </IconButton>
  );
}
