import { Heading } from "minerva-ui-lib/components/heading";
import { Text } from "minerva-ui-lib/components/text";
import { UntrustedText } from "minerva-ui-lib/security";
import { ToneBadge } from "@/components/ToneBadge";
import { strings } from "@/lib/strings";
import type { LookForItem } from "./headers-model";

type LookForProps = { items: readonly LookForItem[]; title?: string };

/** What a clean message would show, and what this one shows. */
export function LookFor({ items, title = strings.headers.lookFor }: LookForProps) {
  return (
    <section aria-labelledby="look-for-title" className="flex flex-col gap-2.5">
      <Heading level={3} size="lead" id="look-for-title">
        {title}
      </Heading>
      <ul className="flex flex-col border-border border-t">
        {items.map((i) => (
          <li key={i.id} className="flex flex-col gap-1 border-border border-b py-3">
            <Text size="label">{i.expect}</Text>
            <span className="flex flex-wrap items-center gap-2 text-label">
              <strong>
                <UntrustedText text={i.result} />
              </strong>
              {i.tone === "risk" || i.tone === "caution" ? (
                <ToneBadge tone={i.tone}>{strings.tone[i.tone]}</ToneBadge>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
