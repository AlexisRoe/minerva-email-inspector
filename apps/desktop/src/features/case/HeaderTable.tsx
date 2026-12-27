import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "minerva-ui-lib/components/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "minerva-ui-lib/components/table";
import { Text } from "minerva-ui-lib/components/text";
import { UntrustedText } from "minerva-ui-lib/security";
import { headersPageLink } from "@/components/router-link";
import { ToneBadge } from "@/components/ToneBadge";
import { strings } from "@/lib/strings";
import { MAX_VALUE } from "./HeaderValues";
import { pageList, type TableRow as Row } from "./headers-model";

const t = strings.headers;

type HeaderTableProps = {
  rows: readonly Row[];
  /** Header indexes of the selected finding: marked. */
  focused: readonly number[];
};

/** Field with its group / value / check. Names and values are hostile text. */
export function HeaderTable({ rows, focused }: HeaderTableProps) {
  if (rows.length === 0) return <Text>{t.noMatch}</Text>;
  return (
    <Table aria-label={t.allTitle}>
      <TableHeader>
        <TableRow>
          <TableHead>{t.field}</TableHead>
          <TableHead>{t.value}</TableHead>
          <TableHead>{t.check}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.index} data-selected={focused.includes(r.index) ? "" : undefined}>
            <TableCell className="min-w-40 align-top font-mono">
              <UntrustedText text={r.name} className="wrap-anywhere" />
              {r.group ? (
                <Text size="caption">
                  <span className="sr-only">{t.group}: </span>
                  {r.group}
                </Text>
              ) : null}
            </TableCell>
            <TableCell className="min-w-64 align-top font-mono">
              <UntrustedText text={r.value} maxLength={MAX_VALUE} className="wrap-anywhere" />
            </TableCell>
            <TableCell className="align-top">
              {r.flag ? <ToneBadge tone={r.tone ?? "caution"}>{r.flag}</ToneBadge> : null}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

type HeaderPagesProps = { id: string; page: number; pages: number };

/** Links to the pages of a long header table; nothing for a single page. */
export function HeaderPages({ id, page, pages }: HeaderPagesProps) {
  if (pages <= 1) return null;
  const link = (n: number) => headersPageLink(id, n);
  return (
    <Pagination>
      <PaginationContent>
        {page > 1 ? (
          <PaginationItem>
            <PaginationPrevious {...link(page - 1)} />
          </PaginationItem>
        ) : null}
        {pageList(page, pages).map((n, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a gap has no other identity
          <PaginationItem key={i}>
            {n === null ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink {...link(n)} isActive={n === page}>
                {n}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        {page < pages ? (
          <PaginationItem>
            <PaginationNext {...link(page + 1)} />
          </PaginationItem>
        ) : null}
      </PaginationContent>
    </Pagination>
  );
}
