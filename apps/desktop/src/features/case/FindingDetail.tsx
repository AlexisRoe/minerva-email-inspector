import { Button } from "minerva-ui-lib/components/button";
import { CopyButton } from "minerva-ui-lib/components/copy-button";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "minerva-ui-lib/components/description-list";
import { Heading } from "minerva-ui-lib/components/heading";
import { Text } from "minerva-ui-lib/components/text";
import { ArrowLeftIcon } from "minerva-ui-lib/icons";
import { UntrustedText } from "minerva-ui-lib/security";
import { FindingMarker } from "@/components/custom/FindingMarker";
import { ToneBadge } from "@/components/ToneBadge";
import { strings } from "@/lib/strings";
import type { BodyFinding, CaseSection } from "./body-model";

const t = strings.body;

type FindingDetailProps = {
  finding: BodyFinding;
  onBack: () => void;
  onOpenIn: (section: CaseSection) => void;
};

/** One finding: evidence (defanged indicators), why it matters, where to look next. */
export function FindingDetail({ finding: f, onBack, onOpenIn }: FindingDetailProps) {
  const { openIn, copyText } = f;
  return (
    <section aria-labelledby="finding-title" className="flex flex-col items-start gap-4">
      <Button variant="ghost" className="-ml-4" onClick={onBack}>
        <ArrowLeftIcon size={16} />
        {t.allFindings}
      </Button>
      <span className="flex items-center gap-2.5">
        <FindingMarker n={f.n} severity={f.severity} />
        <ToneBadge tone={f.severity}>{strings.tone[f.severity]}</ToneBadge>
      </span>
      <Heading level={3} size="lead" id="finding-title">
        <UntrustedText text={f.summary} />
      </Heading>
      {f.evidence.length > 0 ? (
        <DescriptionList aria-label={t.evidence} className="w-full">
          {f.evidence.map((row) => (
            <DescriptionItem key={`${row.label}:${row.value}`}>
              <DescriptionTerm>{row.label}</DescriptionTerm>
              <DescriptionDetails className="font-mono">
                <UntrustedText text={row.value} maxLength={2048} />
              </DescriptionDetails>
            </DescriptionItem>
          ))}
        </DescriptionList>
      ) : null}
      <Text size="label">
        <strong>{t.whyItMatters}</strong> {f.why}
      </Text>
      {openIn ? (
        <Button variant="secondary" onClick={() => onOpenIn(openIn)}>
          {t.openIn[openIn]}
        </Button>
      ) : null}
      {copyText ? <CopyButton value={copyText}>{t.copyDefanged}</CopyButton> : null}
    </section>
  );
}
