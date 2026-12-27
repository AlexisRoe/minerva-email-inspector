import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { MinervaProviders } from "minerva-ui-lib/app";
import { createI18n } from "minerva-ui-lib/i18n";
import { router } from "./router";

/** The library's own words ("Close", "Copied."); ours are in `lib/strings.ts`. */
const i18n = createI18n({ languages: ["en"], fallback: "en" });

const queryClient = new QueryClient({
  defaultOptions: {
    // Data comes from the local core, not a network: no refetch on focus, no retries on errors
    // that are deterministic (invalid input, not implemented).
    queries: { refetchOnWindowFocus: false, retry: false },
  },
});

export function App() {
  return (
    <MinervaProviders i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </MinervaProviders>
  );
}
