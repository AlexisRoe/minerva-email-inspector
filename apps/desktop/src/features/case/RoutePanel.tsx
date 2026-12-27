import { Badge } from "minerva-ui-lib/components/badge";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "minerva-ui-lib/components/description-list";
import { Heading } from "minerva-ui-lib/components/heading";
import { Text } from "minerva-ui-lib/components/text";
import { ArrowRightIcon, MailIcon } from "minerva-ui-lib/icons";
import {
  WorkflowStep,
  WorkflowStepContent,
  WorkflowStepHeader,
  WorkflowSteps,
  WorkflowStepTitle,
} from "minerva-ui-lib/minerva/workflow-steps";
import { UntrustedText } from "minerva-ui-lib/security";
import { ToneBadge } from "@/components/ToneBadge";
import { strings } from "@/lib/strings";
import { HeaderValues } from "./HeaderValues";
import type { AuthCheck, HeaderField, Hop } from "./headers-model";

const t = strings.headers;

type RoutePanelProps = {
  hops: readonly Hop[];
  auth: readonly AuthCheck[] | null;
  checkedAt: string | null;
  authHeaders: readonly HeaderField[];
};

/** SPF/DKIM/DMARC/ARC with the servers' own reports, then the Received hops in order. */
export function RoutePanel({ hops, auth, checkedAt, authHeaders }: RoutePanelProps) {
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="auth-title" className="flex flex-col gap-4">
        <Heading level={3} size="lead" id="auth-title">
          {t.auth}
        </Heading>
        {auth === null ? (
          <Text>{t.authNotChecked}</Text>
        ) : (
          <>
            {checkedAt ? <Text size="label">{t.authChecked(checkedAt)}</Text> : null}
            <DescriptionList>
              {auth.map((c) => (
                <DescriptionItem key={c.key}>
                  <DescriptionTerm>{c.label}</DescriptionTerm>
                  <DescriptionDetails>
                    <ToneBadge tone={c.tone}>{t.authStatus[c.status]}</ToneBadge>
                  </DescriptionDetails>
                </DescriptionItem>
              ))}
            </DescriptionList>
          </>
        )}
        {authHeaders.length > 0 ? (
          <>
            <Heading level={4} size="lead">
              {t.authReported}
            </Heading>
            <HeaderValues headers={authHeaders} />
          </>
        ) : null}
      </section>
      <section aria-labelledby="hops-title" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Heading level={3} size="lead" id="hops-title">
            {t.hops}
          </Heading>
          <Text size="label">{hops.length === 0 ? t.noHops : t.hopsHint}</Text>
        </div>
        {hops.length === 0 ? null : (
          <WorkflowSteps>
            {hops.map((h) => (
              <HopStep key={h.step} hop={h} />
            ))}
          </WorkflowSteps>
        )}
      </section>
    </div>
  );
}

function HopStep({ hop: h }: { hop: Hop }) {
  const rows = [
    [t.hopFrom, h.from],
    [t.hopBy, h.by],
    [t.hopWith, h.with],
    [t.hopDate, h.date],
  ] as const;
  return (
    <WorkflowStep>
      <WorkflowStepHeader icon={h.step === 1 ? <MailIcon /> : <ArrowRightIcon />}>
        <WorkflowStepTitle render={(props) => <h4 {...props} />}>{t.hop(h.step)}</WorkflowStepTitle>
        {h.step === 1 ? <Badge variant="outline">{t.origin}</Badge> : null}
        {h.delay ? <Text size="label">{t.delay(h.delay)}</Text> : null}
      </WorkflowStepHeader>
      <WorkflowStepContent>
        <DescriptionList>
          {rows.map(([label, value]) =>
            value ? (
              <DescriptionItem key={label}>
                <DescriptionTerm>{label}</DescriptionTerm>
                <DescriptionDetails>
                  <UntrustedText text={value} />
                </DescriptionDetails>
              </DescriptionItem>
            ) : null,
          )}
        </DescriptionList>
      </WorkflowStepContent>
    </WorkflowStep>
  );
}
