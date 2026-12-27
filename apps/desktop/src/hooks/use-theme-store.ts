import { createAppStore } from "minerva-ui-lib/store";
import { isTheme, type Theme } from "@/lib/theme";

type ThemeState = { theme: Theme; setTheme: (theme: Theme) => void };

/** Reads `theme` from stored data of unknown shape; anything else starts as `system`. */
function validate(stored: unknown): { theme: Theme } | undefined {
  if (typeof stored !== "object" || stored === null || !("theme" in stored)) return undefined;
  return isTheme(stored.theme) ? { theme: stored.theme } : undefined;
}

/** Theme choice, persisted in localStorage (UI preference only, no data). */
export const useThemeStore = createAppStore<ThemeState>(
  "ei.theme",
  (set) => ({ theme: "system", setTheme: (theme) => set({ theme }) }),
  { persist: { keys: ["theme"], validate } },
);
