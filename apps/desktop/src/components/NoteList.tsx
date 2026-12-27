import { Button } from "minerva-ui-lib/components/button";
import { Text } from "minerva-ui-lib/components/text";
import { useState } from "react";
import { Markdown } from "@/components/Markdown";
import type { Note } from "@/lib/case-menu";
import { formatDateTime } from "@/lib/format";
import { strings } from "@/lib/strings";
import { ConfirmDialog } from "./ConfirmDialog";

const t = strings.notes;

type NoteListProps = { notes: readonly Note[]; onDelete: (id: string) => void };

/** Saved notes, newest first. Deleting asks once. */
export function NoteList({ notes, onDelete }: NoteListProps) {
  const [deleting, setDeleting] = useState<string | null>(null);
  if (notes.length === 0) return <Text size="label">{t.none}</Text>;
  return (
    <>
      <ol aria-label={t.saved} className="flex flex-col border-border border-t">
        {notes.map((note) => (
          <li key={note.id} className="flex flex-col gap-2.5 border-border border-b py-4">
            <div className="flex items-center justify-between gap-2.5">
              <Text size="data" render={<time dateTime={note.created} />}>
                {formatDateTime(note.created) ?? note.created}
              </Text>
              <Button variant="ghost" onClick={() => setDeleting(note.id)}>
                {t.delete}
              </Button>
            </div>
            <Markdown text={note.text} />
          </li>
        ))}
      </ol>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title={t.deleteTitle}
        description={t.deleteBody}
        keep={t.keep}
        confirm={t.confirmDelete}
        onConfirm={() => {
          if (deleting !== null) onDelete(deleting);
          setDeleting(null);
        }}
      />
    </>
  );
}
