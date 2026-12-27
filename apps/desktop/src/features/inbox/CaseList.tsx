import { Badge } from "minerva-ui-lib/components/badge";
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateTitle,
} from "minerva-ui-lib/components/empty-state";
import { Link } from "minerva-ui-lib/components/link";
import { Spinner } from "minerva-ui-lib/components/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "minerva-ui-lib/components/table";
import { UntrustedText } from "minerva-ui-lib/security";
import { routerLink } from "@/components/router-link";
import { ToneBadge } from "@/components/ToneBadge";
import { strings } from "@/lib/strings";
import type { CaseRow } from "./cases";

const t = strings.inbox;

type CaseListProps = {
  rows: readonly CaseRow[];
  /** Cases stored before filtering; picks the empty-state text. */
  total: number;
};

/** Recent cases with verdict, labels and date. Subjects and senders are email text. */
export function CaseList({ rows, total }: CaseListProps) {
  if (rows.length === 0) {
    return (
      <EmptyState>
        <EmptyStateHeader>
          <EmptyStateTitle>{total === 0 ? t.empty : t.noMatch}</EmptyStateTitle>
          <EmptyStateDescription>{total === 0 ? t.emptyHint : t.noMatchHint}</EmptyStateDescription>
        </EmptyStateHeader>
      </EmptyState>
    );
  }
  return (
    <Table aria-label={t.recent}>
      <TableHeader>
        <TableRow>
          <TableHead>{t.columns.verdict}</TableHead>
          <TableHead>{t.columns.subject}</TableHead>
          <TableHead>{t.columns.from}</TableHead>
          <TableHead>{t.columns.date}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <Status row={row} />
            </TableCell>
            <TableCell className="min-w-48">
              <Link
                href={`/case/${row.id}/body`}
                render={routerLink({ to: "/case/$id/body", params: { id: row.id } })}
              >
                <UntrustedText text={row.title} />
              </Link>
              {row.labels.length > 0 ? (
                <span className="ml-2.5 inline-flex flex-wrap gap-1 align-middle">
                  {row.labels.map((name) => (
                    <Badge key={name} variant="outline">
                      {name}
                    </Badge>
                  ))}
                </span>
              ) : null}
            </TableCell>
            <TableCell>
              <UntrustedText text={row.from} />
            </TableCell>
            <TableCell className="whitespace-nowrap">{row.dateText}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function Status({ row }: { row: CaseRow }) {
  if (row.status === "analysing") {
    return (
      <span className="flex items-center gap-2 whitespace-nowrap">
        <Spinner aria-hidden="true" />
        {t.analysing}
      </span>
    );
  }
  if (row.status === "failed") return <Badge variant="error">{t.analysisFailed}</Badge>;
  return <ToneBadge tone={row.tone}>{row.verdictLabel}</ToneBadge>;
}
