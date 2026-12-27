import { useGround } from "minerva-ui-lib/app";
import { useMediaQuery } from "minerva-ui-lib/hooks/use-media-query";
import type { Theme } from "@/lib/theme";
import { useThemeStore } from "./use-theme-store";

/** Current theme + setter. */
export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void } {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  return { theme, setTheme };
}

/** Sets the light or dark ground on <html>; `system` follows the OS. Call once, in the shell. */
export function useThemeGround(): void {
  const theme = useThemeStore((s) => s.theme);
  const systemIsDark = useMediaQuery("(prefers-color-scheme: dark)", false);
  useGround(theme === "dark" || (theme === "system" && systemIsDark) ? "dark" : "light");
}
