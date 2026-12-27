import { useParams } from "@tanstack/react-router";
import type { Report } from "@/ipc/bindings";
import { useReport } from "@/ipc/queries";
import type { CaseSectionLink } from "@/lib/case-sections";
import { strings } from "@/lib/strings";
import { useMenuCase } from "./use-menu-case";

type Anchored = "header" | "attachment" | "ioc";

/** A risk finding points into this section. */
function riskIn(report: Report, kind: Anchored): boolean {
  return report.findings.some(
    (f) => f.severity === "risk" && f.anchors.some((a) => a.kind === kind),
  );
}

function sectionsOf(report: Report | undefined): readonly CaseSectionLink[] {
  const doc = report?.document;
  const { links, domains, ips, images } = doc?.ioc ?? {};
  return [
    { to: "/case/$id/dashboard", label: strings.tabs.dashboard },
    {
      to: "/case/$id/headers",
      label: strings.tabs.headers,
      count: doc?.headers.length,
      alert: report && riskIn(report, "header"),
    },
    {
      to: "/case/$id/body",
      label: strings.tabs.body,
      alert: report?.findings.some((f) => f.severity === "risk"),
    },
    {
      to: "/case/$id/attachments",
      label: strings.tabs.attachments,
      count: doc?.attachments.length,
      alert: report && riskIn(report, "attachment"),
    },
    {
      to: "/case/$id/iocs",
      label: strings.tabs.iocs,
      // Same sum as the four sub-tabs of the IOCs tab.
      count:
        links && domains && ips && images
          ? links.length + domains.length + ips.length + images.length
          : undefined,
      alert: report && riskIn(report, "ioc"),
    },
  ];
}

/**
 * The case the sidebar shows, with its sections (counts and risk marks once the report is loaded):
 * the open one, or the one Settings and Accounts were reached from. `null` elsewhere.
 */
export function useCaseNav(): { id: string; sections: readonly CaseSectionLink[] } | null {
  const params = useParams({ strict: false });
  const id = useMenuCase(params.id ?? null);
  const report = useReport(id ?? "", id !== null);
  return id ? { id, sections: sectionsOf(report.data?.report) } : null;
}
