import { useParams } from "@tanstack/react-router";
import { CopyButton } from "minerva-ui-lib/components/copy-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "minerva-ui-lib/components/tabs";
import { Toggle } from "minerva-ui-lib/components/toggle";
import { FindingList } from "@/components/custom/FindingList";
import { strings } from "@/lib/strings";
import { Count, NotReady, SectionTitle, Split } from "./CaseView";
import { FindingDetail } from "./FindingDetail";
import { DomainsTable, ImagesTable, IpsTable, LinksTable } from "./IocTables";
import { LookFor } from "./LookFor";
import { useIocsTab } from "./use-iocs-tab";
import { VtNoticeDialog } from "./VtNoticeDialog";

const t = strings.iocs;

export function IocsPage() {
  // Rendered only under /case/$id, which validates the id.
  const { id = "" } = useParams({ strict: false });
  const i = useIocsTab(id);
  if (!i.ready) {
    return (
      <NotReady
        title={strings.case.iocs}
        failed={i.failed}
        loading={t.loading}
        loadFailed={t.loadFailed}
      />
    );
  }
  const table = { focused: i.focused, flaggedOnly: i.flaggedOnly };
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{strings.case.iocs}</SectionTitle>
      <Tabs value={i.view} onValueChange={(v) => i.setView(String(v))}>
        <TabsList variant="line" aria-label={t.views}>
          <TabsTrigger value="links">
            {t.links} <Count n={i.counts.links} />
          </TabsTrigger>
          <TabsTrigger value="domains">
            {t.domains} <Count n={i.counts.domains} />
          </TabsTrigger>
          <TabsTrigger value="ips">
            {t.ips} <Count n={i.counts.ips} />
          </TabsTrigger>
          <TabsTrigger value="images">
            {t.images} <Count n={i.counts.images} />
          </TabsTrigger>
        </TabsList>
        <Split
          aside={
            <>
              {i.selectedFinding ? (
                <FindingDetail
                  finding={i.selectedFinding}
                  onBack={i.clearSelection}
                  onOpenIn={i.showInTable}
                />
              ) : (
                <FindingList
                  title={t.findingsTitle(i.viewTitle)}
                  description={t.findingsCount(i.findings.length)}
                  findings={i.findings}
                  onSelect={i.select}
                />
              )}
              <LookFor items={i.lookFor} title={t.lookFor} />
            </>
          }
        >
          <div className="flex flex-wrap items-start gap-2.5">
            <Toggle
              variant="outline"
              pressed={i.flaggedOnly}
              onPressedChange={(on) => i.setFlaggedOnly(on)}
            >
              {t.flaggedOnly}
            </Toggle>
            <CopyButton value={i.allText} disabled={i.allText === ""}>
              {t.copyAll}
            </CopyButton>
          </div>
          <TabsContent value="links">
            <LinksTable {...table} rows={i.links} checking={i.checking} onCheck={i.checkUrl} />
          </TabsContent>
          <TabsContent value="domains" className="flex flex-col gap-4">
            <DomainsTable {...table} rows={i.domains} />
          </TabsContent>
          <TabsContent value="ips" className="flex flex-col gap-4">
            <IpsTable {...table} rows={i.ips} />
          </TabsContent>
          <TabsContent value="images">
            <ImagesTable {...table} rows={i.images} />
          </TabsContent>
        </Split>
      </Tabs>
      <VtNoticeDialog
        open={i.vtNotice.open}
        onConfirm={i.vtNotice.confirm}
        onCancel={i.vtNotice.cancel}
      />
    </section>
  );
}
