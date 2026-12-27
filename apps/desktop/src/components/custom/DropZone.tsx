import { Button } from "minerva-ui-lib/components/button";
import { Heading } from "minerva-ui-lib/components/heading";
import { Spinner } from "minerva-ui-lib/components/spinner";
import { Text } from "minerva-ui-lib/components/text";
import { type DragEvent, useState } from "react";
import { MAX_IMPORT_MB } from "@/lib/sample";
import { strings } from "@/lib/strings";

const t = strings.inbox;

type DropZoneProps = { onChoose: () => void; pending: boolean };

/**
 * Gap: the library's `FileInput` reads the file in the browser; ours must not. The core receives
 * the drop (Tauri `DragDrop`) and the picker is the core's dialog. Here the drop is only swallowed
 * so the webview does not navigate to the file.
 */
export function DropZone({ onChoose, pending }: DropZoneProps) {
  const [over, setOver] = useState(false);
  return (
    <section
      aria-label={t.dropTitle}
      aria-busy={pending}
      onDragOver={(e: DragEvent) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e: DragEvent) => {
        e.preventDefault();
        setOver(false);
      }}
      className={`flex flex-wrap items-center justify-between gap-6 border border-input border-dashed p-6 ${over ? "bg-accent text-accent-foreground" : ""}`}
    >
      <div className="flex flex-col gap-2">
        <Heading level={2} size="title">
          {t.dropTitle}
        </Heading>
        <Text size="label">
          {t.dropHint} {MAX_IMPORT_MB} MB. {t.offline}
        </Text>
      </div>
      <Button onClick={onChoose} disabled={pending} focusableWhenDisabled>
        {pending ? (
          <>
            <Spinner aria-hidden="true" /> {t.importing}
          </>
        ) : (
          t.chooseFile
        )}
      </Button>
    </section>
  );
}
