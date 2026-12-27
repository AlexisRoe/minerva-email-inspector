import { Button } from "minerva-ui-lib/components/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "minerva-ui-lib/components/drawer";
import { Heading } from "minerva-ui-lib/components/heading";
import { Text } from "minerva-ui-lib/components/text";
import { NotebookPenIcon } from "minerva-ui-lib/icons";
import { CaseLabels } from "@/components/CaseLabels";
import { NoteEditor } from "@/components/NoteEditor";
import { NoteList } from "@/components/NoteList";
import { UserVerdictToggle } from "@/components/UserVerdictToggle";
import type { Label, Note, UserVerdict } from "@/lib/case-menu";
import { strings } from "@/lib/strings";

const t = strings.notes;

type NotesDrawerProps = {
  userVerdict: UserVerdict | null;
  onUserVerdict: (verdict: UserVerdict | null) => void;
  /** `null` while the report loads. */
  notes: readonly Note[] | null;
  labels: readonly Label[];
  busy: boolean;
  onAdd: (text: string) => Promise<boolean>;
  onDelete: (id: string) => void;
  onLabels: (labels: Label[]) => void;
};

/** Button (with note count) that opens the case's verdict, labels and notes from the right. */
export function NotesDrawer(p: NotesDrawerProps) {
  const count = p.notes?.length ?? 0;
  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button variant="secondary" />}>
        <NotebookPenIcon size={16} />
        {count > 0 ? t.openWithCount(count) : t.open}
      </DrawerTrigger>
      <DrawerContent className="max-w-lg">
        <DrawerHeader>
          <DrawerTitle>{t.title}</DrawerTitle>
          <DrawerDescription>{t.hint}</DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-8">
          <UserVerdictToggle value={p.userVerdict} onChange={p.onUserVerdict} />
          <CaseLabels labels={p.labels} onChange={p.onLabels} />
          <section className="flex flex-col gap-4">
            <Heading level={3} size="lead">
              {t.heading}
            </Heading>
            <NoteEditor busy={p.busy} onAdd={p.onAdd} />
            {p.notes ? (
              <NoteList notes={p.notes} onDelete={p.onDelete} />
            ) : (
              <Text size="label" role="status">
                {t.loading}
              </Text>
            )}
          </section>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
