import { Button } from "minerva-ui-lib/components/button";
import {
  Collapsible,
  CollapsibleArrow,
  CollapsibleContent,
  CollapsibleTrigger,
} from "minerva-ui-lib/components/collapsible";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "minerva-ui-lib/components/description-list";
import { Heading } from "minerva-ui-lib/components/heading";
import { Meter, MeterLabel, MeterValue } from "minerva-ui-lib/components/meter";
import { Text } from "minerva-ui-lib/components/text";
import { UntrustedText } from "minerva-ui-lib/security";
import type { ReactNode } from "react";
import type { CaseMenuData, Verdict } from "@/lib/case-menu";
import { formatSize } from "@/lib/format";
import { strings } from "@/lib/strings";
import type { Tone } from "@/lib/tone";
import { ToneBadge } from "./ToneBadge";

const t = strings.caseMenu;

const VERDICT_TONE: Record<Verdict, Tone> = {
  phishing: "risk",
  malicious: "risk",
  suspicious: "caution",
  clean: "verified",
  unknown: "neutral",
};

type CaseHeaderProps = {
  id: string;
  /** `null` while the report loads. */
  data: CaseMenuData | null;
  /** The facts start open: on the overview, not where they push the work down. */
  detailsOpen: boolean;
  actions: ReactNode;
};

/** Head of every case page: verdict, case number (never the subject), facts, score, actions. */
export function CaseHeader({ id, data, detailsOpen, actions }: CaseHeaderProps) {
  return (
    <header className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col items-start gap-3">
          {data ? (
            <ToneBadge tone={VERDICT_TONE[data.verdict]}>
              {strings.verdictText[data.verdict]}
            </ToneBadge>
          ) : null}
          <Heading level={1} size="h3">
            {t.title(id)}
          </Heading>
        </div>
        <div className="flex flex-wrap gap-2.5">{actions}</div>
      </div>
      {data ? (
        <Facts key={String(detailsOpen)} data={data} open={detailsOpen} />
      ) : (
        <Text role="status">{t.loading}</Text>
      )}
    </header>
  );
}

function Facts({ data, open }: { data: CaseMenuData; open: boolean }) {
  return (
    <div className="grid items-start gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Collapsible variant="plain" defaultOpen={open} className="min-w-0">
        <Text>
          <span className="sr-only">{t.subject}: </span>
          <UntrustedText text={data.subject || t.noSubject} />
        </Text>
        <CollapsibleTrigger render={<Button variant="ghost" className="mt-2 -ml-4" />}>
          {t.details}
          <CollapsibleArrow />
        </CollapsibleTrigger>
        <CollapsibleContent className="grid gap-x-8 pt-2 md:grid-cols-2">
          <DescriptionList>
            <Fact label={t.from} value={data.from} />
            <Fact label={t.to} value={data.to} />
          </DescriptionList>
          <DescriptionList>
            <Fact label={t.date} value={data.date} />
            <Fact label={t.messageId} value={data.messageId} />
            <DescriptionItem>
              <DescriptionTerm>{t.fileSize}</DescriptionTerm>
              <DescriptionDetails>
                {data.size === null ? t.missing : formatSize(data.size)}
              </DescriptionDetails>
            </DescriptionItem>
          </DescriptionList>
        </CollapsibleContent>
      </Collapsible>
      <section aria-label={t.risk} className="flex flex-col gap-3">
        <Meter value={data.score} getAriaValueText={() => t.score(data.score)}>
          <MeterLabel>{t.risk}</MeterLabel>
          <MeterValue>{() => t.score(data.score)}</MeterValue>
        </Meter>
        <Text size="label">
          {t.risks(data.risks)} · {t.cautions(data.cautions)}
        </Text>
      </section>
    </div>
  );
}

/** A value from the email's headers: hostile text. */
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>{label}</DescriptionTerm>
      <DescriptionDetails>{value ? <UntrustedText text={value} /> : t.missing}</DescriptionDetails>
    </DescriptionItem>
  );
}
