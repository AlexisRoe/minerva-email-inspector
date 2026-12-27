import { Heading } from "minerva-ui-lib/components/heading";
import { ToggleGroup, ToggleGroupItem } from "minerva-ui-lib/components/toggle-group";
import type { UserVerdict } from "@/lib/case-menu";
import { strings } from "@/lib/strings";

const t = strings.caseMenu;
const VERDICTS = ["phishing", "spam", "legitimate"] as const;

type UserVerdictToggleProps = {
  value: UserVerdict | null;
  onChange: (verdict: UserVerdict | null) => void;
};

/** The analyst's own verdict; pressing the active one clears it. */
export function UserVerdictToggle({ value, onChange }: UserVerdictToggleProps) {
  return (
    <section className="flex flex-col items-start gap-2.5">
      <Heading level={3} size="lead">
        {t.yourVerdict}
      </Heading>
      <ToggleGroup
        variant="outline"
        aria-label={t.yourVerdict}
        value={value ? [value] : []}
        onValueChange={([v]) => onChange(VERDICTS.find((x) => x === v) ?? null)}
      >
        {VERDICTS.map((v) => (
          <ToggleGroupItem key={v} value={v}>
            {t.verdict[v]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </section>
  );
}
