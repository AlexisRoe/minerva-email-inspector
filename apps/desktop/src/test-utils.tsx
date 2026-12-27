import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { fireEvent, render, screen } from "@testing-library/react";
import { MinervaProviders } from "minerva-ui-lib/app";
import { createI18n } from "minerva-ui-lib/i18n";
import type { ReactNode } from "react";

const i18n = createI18n({ languages: ["en"], fallback: "en" });

/** The library's texts, tooltips and toasts, as in `app/App.tsx`. Errors reach the test. */
export function UiWrapper({ children }: { children: ReactNode }) {
  return (
    <MinervaProviders i18n={i18n} errorBoundary={false}>
      {children}
    </MinervaProviders>
  );
}

/** Renders `ui` inside the library's providers. */
export const renderUi = (ui: ReactNode) => render(ui, { wrapper: UiWrapper });

/** Fresh Query client per test: no retries, no shared cache. */
export function queryWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => (
    <UiWrapper>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </UiWrapper>
  );
}

/** Renders `ui` at `path` inside a memory router with the shell's route paths (empty pages). */
export async function renderAt(path: string, ui: ReactNode) {
  const rootRoute = createRootRoute({
    component: () => (
      <>
        {ui}
        <Outlet />
      </>
    ),
  });
  const paths = [
    "/",
    "/settings",
    "/accounts",
    "/case/$id/dashboard",
    "/case/$id/body",
    "/case/$id/headers",
    "/case/$id/attachments",
    "/case/$id/iocs",
  ];
  const routes = paths.map((p) => createRoute({ getParentRoute: () => rootRoute, path: p }));
  const router = createRouter({
    routeTree: rootRoute.addChildren(routes),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  renderUi(<RouterProvider router={router} />);
  await router.load();
  return router;
}

/** jsdom has no `matchMedia`; `dark` sets the OS preference. The window counts as wide. */
export function mockMatchMedia(dark: boolean) {
  const listeners = new Set<() => void>();
  const state = { dark };
  window.matchMedia = ((query: string) => ({
    get matches() {
      return query.includes("min-width") || (state.dark && query.includes("dark"));
    },
    media: query,
    addEventListener: (_: string, l: () => void) => listeners.add(l),
    removeEventListener: (_: string, l: () => void) => listeners.delete(l),
  })) as unknown as typeof window.matchMedia;
  return {
    setDark(v: boolean) {
      state.dark = v;
      for (const l of listeners) l();
    },
  };
}

/** Opens a library `Select` and takes one option, which has to be highlighted first. */
export async function pickOption(select: string, option: string) {
  fireEvent.click(screen.getByRole("combobox", { name: select }));
  const item = await screen.findByRole("option", { name: option });
  fireEvent.mouseMove(item);
  fireEvent.click(item);
}
