import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import { createDemoBackend } from "@/demo/backend";
import { mockCommands } from "@/ipc/bindings";
import { mockMatchMedia, queryWrapper, renderAt } from "@/test-utils";
import { SettingsPage } from "./SettingsPage";

beforeEach(() => {
  localStorage.clear();
  mockMatchMedia(false);
  mockCommands(createDemoBackend({ storage: localStorage }));
});

test("one tab per section; each tab shows its section", async () => {
  const Wrapper = queryWrapper();
  await renderAt(
    "/settings",
    <Wrapper>
      <SettingsPage />
    </Wrapper>,
  );
  const tabs = screen.getByRole("tablist", { name: "Settings sections" });
  for (const name of [
    "Appearance",
    "Integrations",
    "Privacy & retention",
    "Erase data",
    "Tracked header groups",
    "Demo mode",
    "About",
  ]) {
    fireEvent.click(within(tabs).getByRole("tab", { name }));
    expect(screen.getByRole("region", { name })).toBeInTheDocument();
    expect(document.querySelectorAll("section[aria-labelledby]")).toHaveLength(1);
    if (name === "Integrations") {
      expect(screen.getByText(/Lookups go to VirusTotal/)).toBeVisible();
    }
    if (name === "Privacy & retention") {
      expect(await screen.findByLabelText("Raw email (.eml)")).toHaveValue("30");
    }
    if (name === "Tracked header groups") {
      expect(await screen.findByDisplayValue(/Authentication-Results/)).toBeInTheDocument();
    }
  }
});

test("the address opens a section", async () => {
  const Wrapper = queryWrapper();
  await renderAt(
    "/settings#integrations",
    <Wrapper>
      <SettingsPage />
    </Wrapper>,
  );
  expect(await screen.findByRole("region", { name: "Integrations" })).toBeInTheDocument();
});
