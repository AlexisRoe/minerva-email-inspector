import { Heading } from "minerva-ui-lib/components/heading";
import { Link } from "minerva-ui-lib/components/link";
import { Skeleton } from "minerva-ui-lib/components/skeleton";
import { Text } from "minerva-ui-lib/components/text";
import { DropZone } from "@/components/custom/DropZone";
import { ErrorAlert } from "@/components/ErrorAlert";
import { routerLink } from "@/components/router-link";
import { SAMPLE_CASE_ID } from "@/lib/sample";
import { strings } from "@/lib/strings";
import { CaseFilters } from "./CaseFilters";
import { CaseList } from "./CaseList";
import { DemoOffer } from "./DemoOffer";
import { useInbox } from "./use-inbox";

const t = strings.inbox;

/** Home: open an .eml, recent cases. */
export function InboxPage() {
  const inbox = useInbox();
  return (
    <>
      <header className="flex flex-col gap-3">
        <Heading level={1} size="h3">
          {t.hero}
        </Heading>
        <Text className="max-w-prose">{t.heroText}</Text>
      </header>
      <div className="flex flex-col gap-4">
        <DropZone onChoose={inbox.importFiles} pending={inbox.isImporting} />
        {inbox.importError === null ? null : (
          <ErrorAlert title={t.importFailed} message={inbox.importError} />
        )}
        <Text size="label">
          {t.help} <strong>{t.helpSave}</strong> {t.helpOr} <strong>{t.helpDownload}</strong>
          {t.helpSample}{" "}
          <Link
            href={`/case/${SAMPLE_CASE_ID}/body`}
            render={routerLink({ to: "/case/$id/body", params: { id: SAMPLE_CASE_ID } })}
          >
            {t.sample}
          </Link>
          .
        </Text>
      </div>
      <section aria-labelledby="recent-cases" className="flex flex-col gap-4">
        <Heading level={2} size="title" id="recent-cases">
          {t.recent}
        </Heading>
        {inbox.totalCases > 0 || inbox.filtersActive ? (
          <CaseFilters
            filters={inbox.filters}
            labels={inbox.labels}
            active={inbox.filtersActive}
            onChange={inbox.setFilter}
            onReset={inbox.resetFilters}
          />
        ) : null}
        {inbox.showDemoOffer ? (
          <DemoOffer onStart={inbox.startDemo} />
        ) : inbox.loadError !== null ? (
          <ErrorAlert title={t.loadFailed} message={inbox.loadError} />
        ) : inbox.isLoading ? (
          <div role="status">
            <span className="sr-only">{t.loading}</span>
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <CaseList rows={inbox.rows} total={inbox.totalCases} />
        )}
      </section>
    </>
  );
}
