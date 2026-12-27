import { Badge } from "minerva-ui-lib/components/badge";
import { Button } from "minerva-ui-lib/components/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "minerva-ui-lib/components/popover";
import { strings } from "@/lib/strings";

const t = strings.demo;

type DemoBadgeProps = { onExit?: (() => void) | undefined };

/** Says that demo data is active, on every page; press for details. */
export function DemoBadge({ onExit }: DemoBadgeProps) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" />} aria-label={t.label}>
        <Badge variant="info">{t.badge}</Badge>
      </PopoverTrigger>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>{t.title}</PopoverTitle>
          <PopoverDescription>{t.info}</PopoverDescription>
        </PopoverHeader>
        {onExit ? (
          <Button variant="secondary" onClick={onExit}>
            {t.exit}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
