import { useParams } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "minerva-ui-lib/components/tabs";
import { FindingList } from "@/components/custom/FindingList";
import { strings } from "@/lib/strings";
import { RenderedBody, TextBody } from "./BodyContent";
import { NotReady, SectionTitle, Split } from "./CaseView";
import { EmailHeaderBlock } from "./EmailHeaderBlock";
import { FindingDetail } from "./FindingDetail";
import { HighlightLegend } from "./HighlightLegend";
import { useBody } from "./use-body";

const t = strings.body;

export function BodyPage() {
  // Rendered only under /case/$id, which validates the id.
  const { id = "" } = useParams({ strict: false });
  const b = useBody(id);
  if (b.failed || !b.model) {
    return (
      <NotReady
        title={strings.case.body}
        failed={b.failed}
        loading={t.loading}
        loadFailed={t.loadFailed}
      />
    );
  }
  const { model } = b;
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{strings.case.body}</SectionTitle>
      <Tabs value={b.view} onValueChange={(v) => b.setView(String(v))}>
        <TabsList variant="line" aria-label={t.views}>
          <TabsTrigger value="rendered">{t.rendered}</TabsTrigger>
          <TabsTrigger value="plain">{t.plain}</TabsTrigger>
          <TabsTrigger value="source">{t.source}</TabsTrigger>
        </TabsList>
        <Split
          aside={
            b.selected ? (
              <FindingDetail finding={b.selected} onBack={b.clearSelection} onOpenIn={b.openIn} />
            ) : (
              <FindingList
                title={t.standsOut}
                description={
                  model.findings.length === 0
                    ? t.nothingStandsOut
                    : t.standsOutCount(model.findings.length)
                }
                findings={model.findings}
                onSelect={b.select}
              />
            )
          }
        >
          <EmailHeaderBlock
            rows={model.headerRows}
            attachments={model.attachments}
            onSelect={b.select}
          />
          <TabsContent value="rendered" className="flex flex-col gap-4">
            <HighlightLegend />
            <RenderedBody html={b.frameHtml} />
          </TabsContent>
          <TabsContent value="plain">
            <TextBody label={t.plain} text={b.plain} />
          </TabsContent>
          <TabsContent value="source">
            <TextBody label={t.source} text={b.source} failed={b.sourceFailed} />
          </TabsContent>
          {model.chips.length > 0 ? (
            <FindingList title={t.detectedInHeaders} findings={model.chips} onSelect={b.select} />
          ) : null}
        </Split>
      </Tabs>
    </section>
  );
}
