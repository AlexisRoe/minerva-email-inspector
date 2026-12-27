import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "minerva-ui-lib/components/description-list";
import { Heading } from "minerva-ui-lib/components/heading";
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
      <DescriptionList>
        {items.map((i) => (
          <DescriptionItem key={i.id}>
            <DescriptionTerm>{i.expect}</DescriptionTerm>
            <DescriptionDetails>
              <span className="flex flex-wrap items-center gap-2">
                <UntrustedText text={i.result} />
                {i.tone === "risk" || i.tone === "caution" ? (
                  <ToneBadge tone={i.tone}>{strings.tone[i.tone]}</ToneBadge>
                ) : null}
              </span>
            </DescriptionDetails>
          </DescriptionItem>
        ))}
      </DescriptionList>
    </section>
  );
}
