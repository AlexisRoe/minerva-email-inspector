import { Outlet, useLocation } from "@tanstack/react-router";
import { SidebarInset, SidebarProvider } from "minerva-ui-lib/components/sidebar";
import { SkipLink } from "minerva-ui-lib/components/skip-link";
import { AppSidebar } from "@/components/AppSidebar";
import { DemoBadge } from "@/components/DemoBadge";
import { useCaseNav } from "@/hooks/use-case-nav";
import { useDemoMode } from "@/hooks/use-demo-mode";
import { useThemeGround } from "@/hooks/use-theme";

export function Layout() {
  useThemeGround();
  const pathname = useLocation({ select: (l) => l.pathname });
  const openCase = useCaseNav();
  const demo = useDemoMode();
  return (
    <SidebarProvider>
      <SkipLink />
      <AppSidebar pathname={pathname} openCase={openCase} />
      <SidebarInset>
        <div className="mx-auto flex max-w-7xl flex-col gap-8 p-4 pt-8 md:p-8">
          {demo.enabled ? (
            <div className="-mb-4 -ml-4">
              <DemoBadge onExit={demo.locked ? undefined : () => demo.setEnabled(false)} />
            </div>
          ) : null}
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
