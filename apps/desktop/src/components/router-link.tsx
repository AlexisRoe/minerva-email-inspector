import { Link } from "@tanstack/react-router";
import type { ComponentProps, ReactElement } from "react";
import type { CaseSectionLink } from "@/lib/case-sections";

type Target =
  | { to: "/" | "/settings" | "/accounts"; hash?: string }
  | { to: CaseSectionLink["to"]; params: { id: string } };

/**
 * For the `render` prop of the library's links: the library checks `href`, TanStack Router
 * navigates. `<SidebarMenuButton href="/settings" render={routerLink({ to: "/settings" })}>`.
 */
export function routerLink(target: Target): (props: ComponentProps<"a">) => ReactElement {
  return ({ href: _href, ...props }) => (
    <Link {...(props as object)} {...target} activeOptions={{ exact: true }} />
  );
}

/** `href` and `render` for one page of the "All headers" table. */
export function headersPageLink(id: string, page: number) {
  return {
    href: `/case/${id}/headers?page=${page}`,
    render: ({ href: _href, ...props }: ComponentProps<"a">) => (
      <Link {...(props as object)} to="/case/$id/headers" params={{ id }} search={{ page }} />
    ),
  };
}
