import { Badge } from "minerva-ui-lib/components/badge";
import { Button } from "minerva-ui-lib/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "minerva-ui-lib/components/card";
import { CopyButton } from "minerva-ui-lib/components/copy-button";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "minerva-ui-lib/components/description-list";
import { UntrustedText } from "minerva-ui-lib/security";
import { ToneBadge } from "@/components/ToneBadge";
import { strings } from "@/lib/strings";
import type { Tone } from "@/lib/tone";
import type { AttachmentCard, ReputationBadge, TypeCheck } from "./attachments-model";

const t = strings.attachments;

const CHECK_TONE: Record<TypeCheck, Tone> = {
  disguised: "risk",
  verified: "verified",
  unchecked: "neutral",
};
const CHECK_TEXT: Record<TypeCheck, string> = {
  disguised: t.disguised,
  verified: t.verified,
  unchecked: t.unchecked,
};

type AttachmentItemProps = {
  card: AttachmentCard;
  /** The selected finding points at it. */
  focused: boolean;
  saving: boolean;
  onInspect: () => void;
  onSave: () => void;
};

/** One attachment: declared vs. sniffed type, hash, actions. Name and types are hostile text. */
export function AttachmentItem({
  card: c,
  focused,
  saving,
  onInspect,
  onSave,
}: AttachmentItemProps) {
  const titleId = `attachment-${c.index}`;
  const rows = [
    [t.claims, c.claimed],
    [t.actually, c.actual],
    [t.shownAs, c.shownAs],
    [t.size, c.sizeText],
    [t.sha256, c.sha256],
  ] as const;
  return (
    <Card role="article" aria-labelledby={titleId}>
      <CardHeader>
        <CardTitle render={(props) => <h3 {...props} id={titleId} />} className="wrap-anywhere">
          <UntrustedText text={c.name} />
        </CardTitle>
        <CardAction className="flex flex-wrap justify-end gap-2">
          {focused ? <Badge>{t.selected}</Badge> : null}
          <ToneBadge tone={CHECK_TONE[c.check]}>{CHECK_TEXT[c.check]}</ToneBadge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <DescriptionList>
          {rows.map(([label, value]) => (
            <DescriptionItem key={label}>
              <DescriptionTerm>{label}</DescriptionTerm>
              <DescriptionDetails>
                <UntrustedText text={value} />
              </DescriptionDetails>
            </DescriptionItem>
          ))}
          <DescriptionItem>
            <DescriptionTerm>{t.reputation}</DescriptionTerm>
            <DescriptionDetails>
              <Reputation badge={c.reputation} />
            </DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2.5">
        <Button variant="secondary" onClick={onInspect}>
          {t.inspect}
        </Button>
        <Button variant="secondary" onClick={onSave} disabled={saving}>
          {t.saveZip}
        </Button>
        <CopyButton value={c.sha256}>{t.copyHash}</CopyButton>
      </CardFooter>
    </Card>
  );
}

/** A stored VirusTotal result, else "Not checked". */
function Reputation({ badge }: { badge: ReputationBadge }) {
  if (badge.state === "unchecked") return t.repUnchecked;
  if (badge.state === "clean") return t.repClean;
  return <ToneBadge tone="risk">{t.repFlagged(badge.malicious, badge.suspicious)}</ToneBadge>;
}
