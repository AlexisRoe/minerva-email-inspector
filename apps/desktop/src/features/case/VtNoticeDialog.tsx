import { Button } from "minerva-ui-lib/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "minerva-ui-lib/components/dialog";
import { VT_WARNING } from "@/lib/notices";
import { strings } from "@/lib/strings";

const t = strings.iocs;

type VtNoticeDialogProps = { open: boolean; onConfirm: () => void; onCancel: () => void };

/** Shown before the first VirusTotal lookup of the session. */
export function VtNoticeDialog({ open, onConfirm, onCancel }: VtNoticeDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.vtTitle}</DialogTitle>
          <DialogDescription>{VT_WARNING}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>{t.vtCancel}</DialogClose>
          <Button onClick={onConfirm}>{t.vtContinue}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
