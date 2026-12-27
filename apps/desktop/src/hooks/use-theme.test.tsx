import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { mockMatchMedia } from "@/test-utils";
import { useTheme, useThemeGround } from "./use-theme";
import { useThemeStore } from "./use-theme-store";

const ground = () => document.documentElement.dataset.ground;
const setup = () =>
  renderHook(() => {
    useThemeGround();
    return useTheme();
  });

beforeEach(() => {
  localStorage.clear();
  useThemeStore.setState({ theme: "system" });
});

test("system follows the OS setting, also when it changes", () => {
  const os = mockMatchMedia(true);
  setup();
  expect(ground()).toBe("dark");
  act(() => os.setDark(false));
  expect(ground()).toBe("light");
});

test("explicit choice wins over the OS and is persisted", () => {
  mockMatchMedia(true);
  const { result } = setup();
  act(() => result.current.setTheme("light"));
  expect(ground()).toBe("light");
  expect(localStorage.getItem("ei.theme")).toContain('"theme":"light"');
  act(() => result.current.setTheme("dark"));
  expect(ground()).toBe("dark");
  expect(result.current.theme).toBe("dark");
});

test("still applies the choice when storage is unavailable", () => {
  mockMatchMedia(false);
  const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("denied");
  });
  const { result } = setup();
  act(() => result.current.setTheme("dark"));
  expect(ground()).toBe("dark");
  spy.mockRestore();
});

test.each([
  ["a garbage value", '{"state":{"theme":"neon"},"version":0}'],
  ["no theme", '{"state":{},"version":0}'],
  ["no JSON", "neon"],
])("falls back to system for %s", async (_, stored) => {
  vi.resetModules();
  localStorage.setItem("ei.theme", stored);
  expect((await import("./use-theme-store")).useThemeStore.getState().theme).toBe("system");
});

test("reads a stored choice", async () => {
  vi.resetModules();
  localStorage.setItem("ei.theme", '{"state":{"theme":"dark"},"version":0}');
  expect((await import("./use-theme-store")).useThemeStore.getState().theme).toBe("dark");
});
