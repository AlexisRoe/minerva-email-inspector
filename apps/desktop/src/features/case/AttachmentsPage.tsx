import { useParams } from "@tanstack/react-router";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "minerva-ui-lib/components/select";
import { Text } from "minerva-ui-lib/components/text";
import { UntrustedText } from "minerva-ui-lib/security";
import { FindingList } from "@/components/custom/FindingList";
import { strings } from "@/lib/strings";
import { AttachmentItem } from "./AttachmentItem";
import { NotReady, SectionTitle, Split } from "./CaseView";
import { FindingDetail } from "./FindingDetail";
import { HexDialog } from "./HexDialog";
import { LookFor } from "./LookFor";
import { type AttachmentsTab, useAttachmentsTab } from "./use-attachments-tab";

const t = strings.attachments;

export function AttachmentsPage() {
  // Rendered only under /case/$id, which validates the id.
  const { id = "" } = useParams({ strict: false });
  const a = useAttachmentsTab(id);
  if (!a.ready) {
    return (
      <NotReady
        title={strings.case.attachments}
        failed={a.failed}
        loading={t.loading}
        loadFailed={t.loadFailed}
      />
    );
  }
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{strings.case.attachments}</SectionTitle>
      <Split
        aside={
          <>
            {a.selectedFinding ? (
              <FindingDetail
                finding={a.selectedFinding}
                onBack={a.clearSelection}
                onOpenIn={a.showAttachment}
              />
            ) : (
              <FindingList
                title={t.findingsTitle}
                description={t.findingsCount(a.findings.length)}
                findings={a.findings}
                onSelect={a.select}
              />
            )}
            {a.lookFor.length > 0 ? <LookFor items={a.lookFor} title={t.lookFor} /> : null}
          </>
        }
      >
        {a.files.length > 1 ? <FileFilter tab={a} /> : null}
        {a.files.length === 0 ? <Text>{t.noAttachments}</Text> : null}
        {a.cards.map((c) => (
          <AttachmentItem
            key={c.id}
            card={c}
            focused={a.focused.includes(c.index)}
            saving={a.saving === c.id}
            onInspect={() => a.inspect(c)}
            onSave={() => a.saveZip(c)}
          />
        ))}
      </Split>
      <HexDialog {...a.hex} />
    </section>
  );
}

function FileFilter({ tab: a }: { tab: AttachmentsTab }) {
  const items = [
    { value: "all", label: t.allFiles(a.files.length) },
    ...a.files.map((f) => ({ value: f.id, label: <UntrustedText text={f.name} /> })),
  ];
  return (
    <Select items={items} value={a.filter} onValueChange={(v) => a.setFilter(String(v))}>
      <SelectTrigger aria-label={t.filter} className="max-w-md">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
