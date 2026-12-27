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
import type { ReactNode } from "react";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** What goes, and that it cannot be undone. */
  description: ReactNode;
  /** The harmless answer; has the focus first. */
  keep: string;
  confirm: string;
  onConfirm: () => void;
};

/** Asks before something that cannot be undone. */
export function ConfirmDialog(p: ConfirmDialogProps) {
  return (
    <Dialog variant="alert" open={p.open} onOpenChange={p.onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{p.title}</DialogTitle>
          <DialogDescription>{p.description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>{p.keep}</DialogClose>
          <Button variant="destructive" onClick={p.onConfirm}>
            {p.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
