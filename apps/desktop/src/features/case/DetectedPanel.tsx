import { Button } from "minerva-ui-lib/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "minerva-ui-lib/components/card";
import { Code } from "minerva-ui-lib/components/code";
import {
  Collapsible,
  CollapsibleArrow,
  CollapsibleContent,
  CollapsibleTrigger,
} from "minerva-ui-lib/components/collapsible";
import { Heading } from "minerva-ui-lib/components/heading";
import { Text } from "minerva-ui-lib/components/text";
import { UntrustedText } from "minerva-ui-lib/security";
import { ToneBadge } from "@/components/ToneBadge";
import { strings } from "@/lib/strings";
import { HeaderValues } from "./HeaderValues";
import type { Detected, DetectedCard } from "./headers-model";

const t = strings.headers;

type DetectedPanelProps = { detected: Detected };

/** Cards for the tracked header groups found in the message; the rest listed below. */
export function DetectedPanel({ detected }: DetectedPanelProps) {
  return (
    <section aria-labelledby="detected-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Heading level={3} size="lead" id="detected-title">
          {t.detectedTitle}
        </Heading>
        <Text size="label">{t.trackedHint}</Text>
      </div>
      {detected.cards.length === 0 ? <Text>{t.nothingDetected}</Text> : null}
      {detected.cards.map((card) => (
        <DetectedItem key={card.id} card={card} />
      ))}
      {detected.notFound.length > 0 ? (
        <Text size="label">
          {t.alsoTracked} {detected.notFound.join(" · ")}
        </Text>
      ) : null}
    </section>
  );
}

function DetectedItem({ card }: { card: DetectedCard }) {
  const titleId = `card-${card.id}`;
  return (
    <Card role="article" aria-labelledby={titleId}>
      <CardHeader>
        <CardTitle render={(props) => <h4 {...props} id={titleId} />}>
          <UntrustedText text={card.title} />
        </CardTitle>
        <CardDescription>{card.kicker}</CardDescription>
        <CardAction>
          <ToneBadge tone={card.tone}>{strings.tone[card.tone]}</ToneBadge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        <Text>
          <UntrustedText text={card.description} maxLength={1200} />
        </Text>
        {card.chips.length > 0 ? (
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-label">
            {card.chips.map((c) => (
              <li key={`${c.name}:${c.text}`} className="min-w-0">
                <Code>
                  <UntrustedText text={c.name} />
                </Code>{" "}
                <UntrustedText text={c.text} />
              </li>
            ))}
          </ul>
        ) : null}
        <Collapsible variant="plain" className="w-full">
          <CollapsibleTrigger render={<Button variant="secondary" />}>
            {t.headersOfCard(card.headers.length)}
            <CollapsibleArrow />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-4">
            <HeaderValues headers={card.headers} />
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
