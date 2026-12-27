import { Button } from "minerva-ui-lib/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "minerva-ui-lib/components/dropdown-menu";
import { ChevronDownIcon } from "minerva-ui-lib/icons";
import { strings } from "@/lib/strings";

const t = strings.caseMenu;

type CaseActionsProps = {
  /** Off until the report is loaded. */
  disabled: boolean;
  onExport: () => void;
  onCopyIocs: () => void;
  onDownload: () => void;
  onRunAgain: () => void;
  onOpenAnother: () => void;
  onDelete: () => void;
};

/** Everything one can do with an open case. */
export function CaseActions({ disabled, ...on }: CaseActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" />} disabled={disabled}>
        {t.actions}
        <ChevronDownIcon size={16} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={on.onExport}>{t.exportReport}</DropdownMenuItem>
        <DropdownMenuItem onClick={on.onCopyIocs}>{t.copyIocs}</DropdownMenuItem>
        <DropdownMenuItem onClick={on.onDownload}>{t.downloadEml}</DropdownMenuItem>
        <DropdownMenuItem onClick={on.onRunAgain}>{t.runAgain}</DropdownMenuItem>
        <DropdownMenuItem onClick={on.onOpenAnother}>{t.openAnother}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={on.onDelete}>
          {t.deleteCase}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
