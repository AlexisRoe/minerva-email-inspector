import { Outlet, useLocation, useParams } from "@tanstack/react-router";
import { CaseActions } from "@/components/CaseActions";
import { CaseHeader } from "@/components/CaseHeader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { NotesDrawer } from "@/components/NotesDrawer";
import { useCaseMenu } from "@/hooks/use-case-menu";
import { useCaseNotes } from "@/hooks/use-case-notes";
import { strings } from "@/lib/strings";

const t = strings.caseMenu;

/** Frame of all pages of one case: its header with the actions and notes, then the section. */
export function CaseLayout() {
  // Rendered only under /case/$id, which validates the id.
  const { id = "" } = useParams({ strict: false });
  const pathname = useLocation({ select: (l) => l.pathname });
  const m = useCaseMenu(id);
  const n = useCaseNotes(id);
  return (
    <>
      <CaseHeader
        id={id}
        data={m.data}
        detailsOpen={pathname.endsWith("/dashboard")}
        actions={
          <>
            <NotesDrawer
              key={id}
              userVerdict={n.userVerdict}
              onUserVerdict={n.setUserVerdict}
              notes={n.notes}
              labels={n.labels}
              busy={n.busy}
              onAdd={n.add}
              onDelete={n.remove}
              onLabels={n.setLabels}
            />
            <CaseActions
              disabled={m.data === null}
              onExport={m.exportReport}
              onCopyIocs={m.copyIocs}
              onDownload={m.downloadOriginal}
              onRunAgain={m.runAgain}
              onOpenAnother={m.openAnother}
              onDelete={() => m.setConfirmingDelete(true)}
            />
          </>
        }
      />
      <Outlet />
      <ConfirmDialog
        open={m.confirmingDelete}
        onOpenChange={m.setConfirmingDelete}
        title={t.deleteTitle}
        description={t.deleteBody}
        keep={t.keepCase}
        confirm={t.deleteConfirm}
        onConfirm={m.deleteCase}
      />
    </>
  );
}
