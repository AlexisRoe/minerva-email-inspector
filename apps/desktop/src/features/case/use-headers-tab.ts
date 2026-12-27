import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { useHeaders, useReport, useSafeBody } from "@/ipc/queries";
import { formatDateTime } from "@/lib/format";
import { type BodyFinding, buildBodyModel } from "./body-model";
import {
  authChecks,
  authHeaders,
  type CustomFilter,
  detect,
  filterRows,
  groupChips,
  HEADERS_PER_PAGE,
  type HeaderField,
  lookFor,
  pageNumber,
  parsePatterns,
  routeHops,
  SORT_KEYS,
  type SortKey,
  tableRows,
} from "./headers-model";

export type HeadersView = "detected" | "route" | "all";
const VIEWS: readonly string[] = ["detected", "route", "all"];

/** Everything the Headers tab shows and does for one case. */
export function useHeadersTab(id: string) {
  const navigate = useNavigate();
  const query = useSearch({ strict: false });
  const report = useReport(id);
  const headers = useHeaders(id);
  const safeBody = useSafeBody(id);
  const [view, setView] = useState<HeadersView>("detected");
  const [selectedN, setSelectedN] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [customs, setCustoms] = useState<CustomFilter[]>([]);
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("order");

  // Numbering matches the Body tab, which orders by body markers; without the body, by findings.
  const bodyReady = !safeBody.isPending;
  const stored = report.data;
  const rows: HeaderField[] | undefined = headers.data?.map((h) => ({
    name: h.name,
    value: h.value,
    group: h.group ?? null,
    flag: h.flag ?? null,
  }));
  const ready = stored !== undefined && rows !== undefined && bodyReady;
  if (!ready) {
    return {
      ready: false as const,
      failed: report.isError || headers.isError,
    };
  }

  const findings = buildBodyModel(stored.report, safeBody.data ?? "").findings.filter(
    (f) => f.headerIndexes.length > 0,
  );
  const selectedFinding = findings.find((f) => f.n === selectedN) ?? null;
  const detected = detect(rows);
  const table = tableRows(rows, findings);
  const doc = stored.report.document;
  const matching = filterRows(table, { search, selected, customs, flaggedOnly, sort });
  const pages = Math.max(1, Math.ceil(matching.length / HEADERS_PER_PAGE));
  const page = pageNumber(query.page, pages);

  const goToPage = (n: number) =>
    void navigate({
      to: "/case/$id/headers",
      params: { id },
      search: n === 1 ? {} : { page: n },
      replace: true,
    });
  /** Another filter or order is another list: start at its first page. */
  const restart = () => {
    if (query.page !== undefined) goToPage(1);
  };

  return {
    ready: true as const,
    failed: false,
    total: rows.length,
    view,
    setView: (v: string) => {
      if (VIEWS.includes(v)) setView(v as HeadersView);
    },
    detected,
    hops: routeHops(doc.received),
    auth: authChecks(stored.auth),
    authCheckedAt: formatDateTime(stored.auth?.checked_at ?? null),
    authHeaders: authHeaders(rows),
    lookFor: lookFor(rows, doc.received, stored.auth, detected.scanner),
    findings,
    selectedFinding,
    select: (f: BodyFinding) => setSelectedN(f.n),
    clearSelection: () => setSelectedN(null),
    /** "Open in Headers" from the detail card: show the finding's rows in the table. */
    showInTable: () => {
      setSearch("");
      setSelected([]);
      setFlaggedOnly(false);
      setSort("order");
      setView("all");
      // Without filters and in message order, the index of a header is also its place.
      const at = selectedFinding?.headerIndexes[0] ?? 0;
      goToPage(Math.floor(at / HEADERS_PER_PAGE) + 1);
    },
    focused: selectedFinding?.headerIndexes ?? [],
    table: {
      rows: matching.slice((page - 1) * HEADERS_PER_PAGE, page * HEADERS_PER_PAGE),
      matching: matching.length,
      page,
      pages,
      total: table.length,
      groups: groupChips(rows),
      customs,
      search,
      setSearch: (v: string) => {
        setSearch(v);
        restart();
      },
      selected,
      toggle: (key: string) => {
        setSelected((s) => (s.includes(key) ? s.filter((k) => k !== key) : [...s, key]));
        restart();
      },
      clearSelection: () => {
        setSelected([]);
        restart();
      },
      flaggedOnly,
      setFlaggedOnly: (v: boolean) => {
        setFlaggedOnly(v);
        restart();
      },
      sort,
      setSort: (v: string) => {
        const key = SORT_KEYS.find((k) => k === v);
        if (!key) return;
        setSort(key);
        restart();
      },
      /** Adds a custom filter and selects it; false when the input is not a valid pattern list. */
      addCustom: (input: string): boolean => {
        const patterns = parsePatterns(input);
        if (patterns === null) return false;
        const id = `custom:${patterns.join(",")}`;
        if (!customs.some((c) => c.id === id)) {
          setCustoms((cs) => [...cs, { id, label: patterns.join(", "), patterns }]);
        }
        setSelected((s) => (s.includes(id) ? s : [...s, id]));
        restart();
        return true;
      },
      removeCustom: (cid: string) => {
        setCustoms((cs) => cs.filter((c) => c.id !== cid));
        setSelected((s) => s.filter((k) => k !== cid));
        restart();
      },
    },
  };
}

export type HeadersTab = Extract<ReturnType<typeof useHeadersTab>, { ready: true }>;
export type HeaderTableState = HeadersTab["table"];
