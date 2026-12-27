import { useParams } from "@tanstack/react-router";
import { Heading } from "minerva-ui-lib/components/heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "minerva-ui-lib/components/tabs";
import { Text } from "minerva-ui-lib/components/text";
import { FindingList } from "@/components/custom/FindingList";
import { strings } from "@/lib/strings";
import { Count, NotReady, SectionTitle, Split } from "./CaseView";
import { DetectedPanel } from "./DetectedPanel";
import { FindingDetail } from "./FindingDetail";
import { HeaderFilters } from "./HeaderFilters";
import { HeaderPages, HeaderTable } from "./HeaderTable";
import { LookFor } from "./LookFor";
import { RoutePanel } from "./RoutePanel";
import { useHeadersTab } from "./use-headers-tab";

const t = strings.headers;

export function HeadersPage() {
  // Rendered only under /case/$id, which validates the id.
  const { id = "" } = useParams({ strict: false });
  const h = useHeadersTab(id);
  if (!h.ready) {
    return (
      <NotReady
        title={strings.case.headers}
        failed={h.failed}
        loading={t.loading}
        loadFailed={t.loadFailed}
      />
    );
  }
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{strings.case.headers}</SectionTitle>
      <Tabs value={h.view} onValueChange={(v) => h.setView(String(v))}>
        <TabsList variant="line" aria-label={t.views}>
          <TabsTrigger value="detected">
            {t.detected} <Count n={h.detected.cards.length} />
          </TabsTrigger>
          <TabsTrigger value="route">{t.route}</TabsTrigger>
          <TabsTrigger value="all">
            {t.all} <Count n={h.total} />
          </TabsTrigger>
        </TabsList>
        <Split
          aside={
            <>
              {h.selectedFinding ? (
                <FindingDetail
                  finding={h.selectedFinding}
                  onBack={h.clearSelection}
                  onOpenIn={h.showInTable}
                />
              ) : (
                <FindingList
                  title={t.findingsTitle}
                  description={t.findingsCount(h.findings.length)}
                  findings={h.findings}
                  onSelect={h.select}
                />
              )}
              <LookFor items={h.lookFor} />
            </>
          }
        >
          <TabsContent value="detected">
            <DetectedPanel detected={h.detected} />
          </TabsContent>
          <TabsContent value="route">
            <RoutePanel
              hops={h.hops}
              auth={h.auth}
              checkedAt={h.authCheckedAt}
              authHeaders={h.authHeaders}
            />
          </TabsContent>
          <TabsContent value="all">
            <section aria-labelledby="all-title" className="flex flex-col gap-4">
              <Heading level={3} size="lead" id="all-title">
                {t.allTitle}
              </Heading>
              <HeaderFilters state={h.table} />
              <Text size="label" role="status">
                {t.showing(h.table.matching, h.table.total)}
              </Text>
              <HeaderTable rows={h.table.rows} focused={h.focused} />
              <HeaderPages id={id} page={h.table.page} pages={h.table.pages} />
            </section>
          </TabsContent>
        </Split>
      </Tabs>
    </section>
  );
}
