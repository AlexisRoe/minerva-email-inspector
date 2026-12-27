import { Logo } from "minerva-ui-lib/brand";
import { Badge } from "minerva-ui-lib/components/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuGroup,
  SidebarMenuItem,
  SidebarMenuSubButton,
  SidebarSeparator,
  SidebarTopBar,
  SidebarTrigger,
  useSidebar,
} from "minerva-ui-lib/components/sidebar";
import { InboxIcon, MailIcon, SettingsIcon, UsersIcon } from "minerva-ui-lib/icons";
import type { CaseSectionLink } from "@/lib/case-sections";
import { strings } from "@/lib/strings";
import { routerLink } from "./router-link";

const t = strings.nav;

type AppSidebarProps = {
  /** Path of the current page. */
  pathname: string;
  /** The open case, or the one Settings and Accounts were reached from. */
  openCase: { id: string; sections: readonly CaseSectionLink[] } | null;
};

function Brand() {
  const { rail } = useSidebar();
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Logo size={24} variant="mark" title="Minerva" />
      {rail ? null : <span className="font-bold">{strings.app.name}</span>}
    </span>
  );
}

/** Main navigation: all cases, the open case with its sections, accounts and settings. */
export function AppSidebar({ pathname, openCase }: AppSidebarProps) {
  return (
    <>
      <SidebarTopBar>
        <Brand />
        <SidebarTrigger />
      </SidebarTopBar>
      <Sidebar>
        <SidebarHeader>
          <Brand />
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent aria-label={t.main}>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                href="/"
                icon={<InboxIcon size={20} />}
                active={pathname === "/"}
                render={routerLink({ to: "/" })}
              >
                {t.allCases}
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          {openCase ? (
            <>
              <SidebarSeparator />
              <CaseMenu key={openCase.id} pathname={pathname} {...openCase} />
            </>
          ) : null}
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  href="/accounts"
                  icon={<UsersIcon size={20} />}
                  active={pathname === "/accounts"}
                  render={routerLink({ to: "/accounts" })}
                >
                  {t.accounts}
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  href="/settings"
                  icon={<SettingsIcon size={20} />}
                  active={pathname === "/settings"}
                  render={routerLink({ to: "/settings" })}
                >
                  {t.settings}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </SidebarContent>
      </Sidebar>
    </>
  );
}

type CaseMenuProps = { pathname: string; id: string; sections: readonly CaseSectionLink[] };

function CaseMenu({ pathname, id, sections }: CaseMenuProps) {
  const path = (to: CaseSectionLink["to"]) => to.replace("$id", id);
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuGroup
          icon={<MailIcon size={20} />}
          label={strings.caseMenu.title(id)}
          active={sections.some((s) => path(s.to) === pathname)}
        >
          {sections.map(({ to, label, count, alert }) => (
            <SidebarMenuSubButton
              key={to}
              href={path(to)}
              active={path(to) === pathname}
              render={routerLink({ to, params: { id } })}
            >
              {/* Gap: the library's entries have no place for a count or a state. */}
              <span className="flex w-full items-center gap-2">
                {label}
                {count === undefined ? null : (
                  <span className="font-mono text-caption">{count}</span>
                )}
                {alert ? (
                  <span className="ml-auto">
                    <Badge variant="suspicious">{strings.tabs.risk}</Badge>
                  </span>
                ) : null}
              </span>
            </SidebarMenuSubButton>
          ))}
        </SidebarMenuGroup>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
