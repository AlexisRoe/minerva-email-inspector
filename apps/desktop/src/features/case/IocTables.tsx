import { Button } from "minerva-ui-lib/components/button";
import { Code } from "minerva-ui-lib/components/code";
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
import type { ReactNode } from "react";
import { ToneBadge } from "@/components/ToneBadge";
import { strings } from "@/lib/strings";
import type { Check, DomainRow, ImageRow, IpRow, LinkRow, Reputation } from "./iocs-model";

const t = strings.iocs;

type IocTableProps<R> = {
  rows: readonly R[];
  /** Indexes the selected finding points at: marked. */
  focused: readonly number[];
  flaggedOnly: boolean;
};

/** Defanged indicator: monospace text, never a link. */
function Indicator({ value }: { value: string }) {
  return (
    <Code className="wrap-anywhere">
      <UntrustedText text={value} maxLength={2048} />
    </Code>
  );
}

/** Short check labels plus the numbers of the findings that point here. */
function Checks({ checks, findings }: { checks: readonly Check[]; findings: readonly number[] }) {
  return (
    <span className="flex flex-col items-start gap-1">
      {checks.map((c) => (
        <ToneBadge key={c.label} tone={c.tone}>
          {c.label}
        </ToneBadge>
      ))}
      {findings.length > 0 ? (
        <Text size="data" render={<span />}>
          <span className="sr-only">{t.findingNumbers}: </span>
          {findings.map((n) => `#${n}`).join(" ")}
        </Text>
      ) : null}
    </span>
  );
}

type FrameProps<R> = IocTableProps<R> & {
  label: string;
  columns: readonly string[];
  children: (row: R) => ReactNode;
};

function Frame<R extends { index: number }>(p: FrameProps<R>) {
  if (p.rows.length === 0) return <Text>{p.flaggedOnly ? t.nothingFlagged : t.nothing}</Text>;
  return (
    <Table aria-label={p.label}>
      <TableHeader>
        <TableRow>
          {p.columns.map((c) => (
            <TableHead key={c}>{c}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {p.rows.map((row) => (
          <TableRow key={row.index} data-selected={p.focused.includes(row.index) ? "" : undefined}>
            {p.children(row)}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function VtResult({ reputation: r }: { reputation: Reputation }) {
  if (r.state === "unchecked") return null;
  if (r.state === "clean") return <Text size="label">{t.vtClean}</Text>;
  return <ToneBadge tone="risk">{t.vtResult(r.malicious, r.suspicious)}</ToneBadge>;
}

type LinksTableProps = IocTableProps<LinkRow> & {
  checking: number | null;
  onCheck: (row: LinkRow) => void;
};

/** Reader sees / click goes to / check. Targets are defanged text, never clickable. */
export function LinksTable({ checking, onCheck, ...p }: LinksTableProps) {
  return (
    <Frame {...p} label={t.links} columns={[t.readerSees, t.goesTo, t.check, t.actions]}>
      {(l) => (
        <>
          <TableCell className="min-w-32 align-top">
            <span className="wrap-anywhere">
              <UntrustedText text={l.text} />
            </span>
            <Text size="caption">{l.kind}</Text>
          </TableCell>
          <TableCell className="min-w-48 align-top">
            <Indicator value={l.target} />
          </TableCell>
          <TableCell className="align-top">
            <Checks checks={l.checks} findings={l.findings} />
            <VtResult reputation={l.reputation} />
          </TableCell>
          <TableCell className="align-top">
            {l.checkable ? (
              <Button
                variant="secondary"
                aria-label={t.checkUrlOf(l.target)}
                disabled={checking === l.index}
                onClick={() => onCheck(l)}
              >
                {checking === l.index ? t.checking : t.checkUrl}
              </Button>
            ) : null}
          </TableCell>
        </>
      )}
    </Frame>
  );
}

export function DomainsTable(p: IocTableProps<DomainRow>) {
  return (
    <>
      <Frame {...p} label={t.domains} columns={[t.domain, t.appearsIn, t.check, t.actions]}>
        {(d) => (
          <>
            <TableCell className="min-w-40 align-top">
              <Indicator value={d.domain} />
            </TableCell>
            <TableCell className="align-top">{d.appearsIn}</TableCell>
            <TableCell className="align-top">
              <Checks checks={d.checks} findings={d.findings} />
            </TableCell>
            <TableCell className="align-top">
              {/* Off until the core has WHOIS and DNS; the reason stands below the table. */}
              <Button variant="secondary" disabled aria-label={t.whoisOf(d.domain)}>
                {t.whoisDns}
              </Button>
            </TableCell>
          </>
        )}
      </Frame>
      {p.rows.length > 0 ? <Text size="label">{t.whoisSoon}</Text> : null}
    </>
  );
}

export function IpsTable(p: IocTableProps<IpRow>) {
  return (
    <>
      <Frame {...p} label={t.ips} columns={[t.address, t.appearsIn, t.reverseDns, t.check]}>
        {(ip) => (
          <>
            <TableCell className="min-w-40 align-top">
              <Indicator value={ip.address} />
              <Text size="caption">{ip.scope}</Text>
            </TableCell>
            <TableCell className="align-top">{ip.appearsIn}</TableCell>
            <TableCell className="wrap-anywhere min-w-40 align-top font-mono">
              {ip.rdns ? <UntrustedText text={ip.rdns} /> : t.nowhere}
            </TableCell>
            <TableCell className="align-top">
              <Checks checks={ip.checks} findings={ip.findings} />
            </TableCell>
          </>
        )}
      </Frame>
      {p.rows.length > 0 ? <Text size="label">{t.reverseDnsHint}</Text> : null}
    </>
  );
}

/** Nothing is rendered or fetched: every image is a name and a source. */
export function ImagesTable(p: IocTableProps<ImageRow>) {
  return (
    <Frame {...p} label={t.images} columns={[t.image, t.source, t.preview, t.check]}>
      {(img) => (
        <>
          <TableCell className="wrap-anywhere min-w-32 align-top">
            <UntrustedText text={img.name} />
            <Text size="caption">
              <UntrustedText text={img.meta} />
            </Text>
          </TableCell>
          <TableCell className="min-w-48 align-top">
            <Indicator value={img.source} />
          </TableCell>
          <TableCell className="align-top">{img.remote ? t.notLoaded : t.notShown}</TableCell>
          <TableCell className="align-top">
            <Checks checks={img.checks} findings={img.findings} />
          </TableCell>
        </>
      )}
    </Frame>
  );
}
