/** One entry of an open case in the sidebar, built by `hooks/use-case-nav.ts`. */
export type CaseSectionLink = {
  to:
    | "/case/$id/dashboard"
    | "/case/$id/headers"
    | "/case/$id/body"
    | "/case/$id/attachments"
    | "/case/$id/iocs";
  label: string;
  /** Number of items; omitted until the report is loaded. */
  count?: number | undefined;
  /** A risk finding points into this section. */
  alert?: boolean | undefined;
};
