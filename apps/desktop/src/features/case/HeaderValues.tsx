import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "minerva-ui-lib/components/description-list";
import { UntrustedText } from "minerva-ui-lib/security";
import type { HeaderField } from "./headers-model";

/** Header values are never cut: the end of a value can be the evidence. */
export const MAX_VALUE = 100_000;

/** Email headers as the message has them: names and values are hostile text. */
export function HeaderValues({ headers }: { headers: readonly HeaderField[] }) {
  return (
    <DescriptionList>
      {headers.map((h, i) => (
        // Duplicate names are legal; position keeps keys unique.
        // biome-ignore lint/suspicious/noArrayIndexKey: headers keep their message order
        <DescriptionItem key={i}>
          <DescriptionTerm>
            <UntrustedText text={h.name} />
          </DescriptionTerm>
          <DescriptionDetails className="font-mono">
            <UntrustedText text={h.value} maxLength={MAX_VALUE} />
          </DescriptionDetails>
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}
