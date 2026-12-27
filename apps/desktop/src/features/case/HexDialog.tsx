import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "minerva-ui-lib/components/dialog";
import { Text } from "minerva-ui-lib/components/text";
import { HexView } from "minerva-ui-lib/security";
import { strings } from "@/lib/strings";
import type { HexState } from "./use-attachments-tab";

const t = strings.attachments;

/** Read-only byte view of one attachment. */
export function HexDialog({ file, signature, close }: HexState) {
  return (
    <Dialog
      open={file !== null}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t.hexTitle}</DialogTitle>
          <DialogDescription>{t.hexHint}</DialogDescription>
        </DialogHeader>
        {/* Gap: `HexView` cannot mark a range of bytes. */}
        {signature ? (
          <Text size="label">{t.signature(signature.first, signature.last)}</Text>
        ) : null}
        {file ? <HexView level={3} fileName={file.name} source={file.source} /> : null}
      </DialogContent>
    </Dialog>
  );
}
