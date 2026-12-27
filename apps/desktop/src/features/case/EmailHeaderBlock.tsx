import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "minerva-ui-lib/components/description-list";
import { UntrustedText } from "minerva-ui-lib/security";
import type { ReactNode } from "react";
import { FindingButton } from "@/components/custom/FindingButton";
import { formatSize } from "@/lib/format";
import { strings } from "@/lib/strings";
import type { AttachedFile, BodyFinding, HeaderRow } from "./body-model";
import { MAX_VALUE } from "./HeaderValues";

const t = strings.body;

type EmailHeaderBlockProps = {
  rows: readonly HeaderRow[];
  attachments: readonly AttachedFile[];
  onSelect: (f: BodyFinding) => void;
};

type MarkedProps = {
  children: ReactNode;
  findings: readonly BodyFinding[];
  onSelect: (f: BodyFinding) => void;
};

/** A value and the numbers of the findings about it. */
function Marked({ children, findings, onSelect }: MarkedProps) {
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="min-w-0">{children}</span>
      {findings.map((f) => (
        <FindingButton key={f.n} finding={f} onSelect={() => onSelect(f)} />
      ))}
    </span>
  );
}

/** From, Reply-To, To and attachments as the recipient saw them; values are plain text. */
export function EmailHeaderBlock({ rows, attachments, onSelect }: EmailHeaderBlockProps) {
  return (
    <DescriptionList aria-label={t.emailHeader}>
      {rows.map((row) => (
        <DescriptionItem key={row.name}>
          <DescriptionTerm>{row.name}</DescriptionTerm>
          <DescriptionDetails>
            <Marked findings={row.findings} onSelect={onSelect}>
              <UntrustedText text={row.value} maxLength={MAX_VALUE} />
            </Marked>
          </DescriptionDetails>
        </DescriptionItem>
      ))}
      {attachments.length > 0 ? (
        <DescriptionItem>
          <DescriptionTerm>{t.attached}</DescriptionTerm>
          {attachments.map((a, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: attachments keep their order; names may repeat
            <DescriptionDetails key={i}>
              <Marked findings={a.findings} onSelect={onSelect}>
                <UntrustedText text={a.name} /> · {a.inline ? t.inline : formatSize(a.size)}
              </Marked>
            </DescriptionDetails>
          ))}
        </DescriptionItem>
      ) : null}
    </DescriptionList>
  );
}
