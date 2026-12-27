import { Heading } from "minerva-ui-lib/components/heading";
import { Spinner } from "minerva-ui-lib/components/spinner";
import type { ReactNode } from "react";
import { ErrorAlert } from "@/components/ErrorAlert";

/** Heading of a case section. The page's `h1` is the case number, in `CaseHeader`. */
export function SectionTitle({ children }: { children: string }) {
  return (
    <Heading level={2} size="title">
      {children}
    </Heading>
  );
}

type NotReadyProps = { title: string; failed: boolean; loading: string; loadFailed: string };

/** A section whose data is on its way or could not be loaded. */
export function NotReady({ title, failed, loading, loadFailed }: NotReadyProps) {
  return (
    <section className="flex flex-col gap-6">
      <SectionTitle>{title}</SectionTitle>
      {failed ? (
        <ErrorAlert title={loadFailed} />
      ) : (
        <p role="status" className="flex items-center gap-2.5 text-label">
          <Spinner aria-hidden="true" />
          {loading}
        </p>
      )}
    </section>
  );
}

type SplitProps = { children: ReactNode; aside: ReactNode };

/** The section on the left, its findings on the right; below each other where there is no room. */
export function Split({ children, aside }: SplitProps) {
  return (
    <div className="grid items-start gap-8 pt-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-8">{children}</div>
      <aside className="flex min-w-0 flex-col gap-8">{aside}</aside>
    </div>
  );
}

/** Number of items behind the words of a tab or a filter. */
export function Count({ n }: { n: number }) {
  return <span className="font-mono text-caption">{n}</span>;
}
