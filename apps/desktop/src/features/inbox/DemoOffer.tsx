import { Button } from "minerva-ui-lib/components/button";
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateTitle,
} from "minerva-ui-lib/components/empty-state";
import { strings } from "@/lib/strings";

const t = strings.inbox;

type DemoOfferProps = { onStart: () => void };

/** Shown on an empty case list. */
export function DemoOffer({ onStart }: DemoOfferProps) {
  return (
    <EmptyState>
      <EmptyStateHeader>
        <EmptyStateTitle>{t.empty}</EmptyStateTitle>
        <EmptyStateDescription>{t.demoHint}</EmptyStateDescription>
      </EmptyStateHeader>
      <EmptyStateContent>
        <Button variant="secondary" onClick={onStart}>
          {t.tryDemo}
        </Button>
      </EmptyStateContent>
    </EmptyState>
  );
}
