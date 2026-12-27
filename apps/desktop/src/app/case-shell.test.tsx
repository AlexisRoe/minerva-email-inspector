import { RouterProvider } from "@tanstack/react-router";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { toast } from "minerva-ui-lib/components/toast";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { legitCase, phishingCase } from "@/demo";
import { createDemoBackend } from "@/demo/backend";
import { mockCommands } from "@/ipc/bindings";
import { strings } from "@/lib/strings";
import { mockMatchMedia, queryWrapper } from "@/test-utils";
import { router } from "./router";

const demo = () => createDemoBackend({ storage: localStorage, analysisMs: 1 });
type Backend = Partial<ReturnType<typeof demo>>;

async function setup(path: string, over: Backend = {}) {
  mockCommands({ ...demo(), ...over });
  const Wrapper = queryWrapper();
  render(
    <Wrapper>
      <RouterProvider router={router} />
    </Wrapper>,
  );
  await act(() => router.navigate({ to: path }));
  await screen.findByRole("heading", { level: 1 });
}

const caseAt = (section: string, id = phishingCase.id) => `/case/${id}/${section}`;
const nav = () => within(screen.getByRole("navigation", { name: "Main" }));

async function choose(item: string) {
  fireEvent.click(await screen.findByRole("button", { name: "Actions" }));
  fireEvent.click(await screen.findByRole("menuitem", { name: item }));
}

beforeEach(() => mockMatchMedia(false));
afterEach(() => {
  vi.restoreAllMocks();
});

test("sidebar: sections of the open case with counts, risks in words, current page", async () => {
  await setup(caseAt("headers"));
  expect(await nav().findByRole("link", { name: /^Headers\s*31\s*Risk/ })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(nav().getByRole("link", { name: /^IOCs\s*16\s*Risk/ })).not.toHaveAttribute(
    "aria-current",
  );
  fireEvent.click(nav().getByRole("link", { name: "Settings" }));
  expect(await screen.findByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
  // The case stays reachable from Settings.
  expect(nav().getByText(/^Case dec0de01/)).toBeVisible();
});

test("a clean case has no risk mark; its verdict is words", async () => {
  await setup(caseAt("body", legitCase.id));
  expect(await screen.findByText(strings.verdictText.clean)).toBeVisible();
  expect(nav().queryByText("Risk")).toBeNull();
});

test("header: number as title, facts open on the Dashboard only", async () => {
  await setup(caseAt("dashboard"));
  const h1 = screen.getByRole("heading", { level: 1 });
  expect(h1).toHaveTextContent(/^Case dec0de01$/);
  const details = await screen.findByRole("button", { name: "Message details" });
  expect(details).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Message-ID")).toBeVisible();
  expect(screen.getByRole("meter", { name: "Estimated risk" })).toHaveAttribute(
    "aria-valuetext",
    "Score 82 of 100",
  );
  await act(() => router.navigate({ to: caseAt("body") }));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Message details" })).toHaveAttribute(
      "aria-expanded",
      "false",
    ),
  );
});

test("a direction override in the subject is shown, not applied", async () => {
  const base = demo();
  await setup(caseAt("dashboard"), {
    getHeaders: async (args) =>
      (await base.getHeaders(args)).map((h) =>
        h.name === "Subject" ? { ...h, value: "Invoice \u202Efdp.exe" } : h,
      ),
  });
  const marker = await screen.findAllByTitle(/right-to-left override/i);
  expect(marker[0]).toBeVisible();
});

test("missing headers are named as missing", async () => {
  await setup(caseAt("dashboard"), { getHeaders: () => [], listMessages: () => [] });
  expect(await screen.findByText("(no subject)")).toBeVisible();
  expect(screen.getAllByText("—").length).toBeGreaterThan(3);
});

test("delete asks first; keeping leaves the case open, deleting leads to all cases", async () => {
  await setup(caseAt("body"));
  await choose("Delete case…");
  const dialog = await screen.findByRole("alertdialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "Keep case" }));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  await choose("Delete case…");
  const again = await screen.findByRole("alertdialog");
  fireEvent.click(within(again).getByRole("button", { name: "Delete case" }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/"));
});

test("a failing action says so and changes nothing", async () => {
  const add = vi.spyOn(toast, "add");
  const fail = () => {
    throw { kind: "internal" };
  };
  await setup(caseAt("body"), {
    exportReport: fail,
    importMessages: fail,
    deleteMessages: fail,
  });
  const failed = expect.objectContaining({ title: "Action failed", priority: "high" });
  await choose("Export report");
  await waitFor(() => expect(add).toHaveBeenCalledTimes(1));
  await choose("Open another .eml…");
  await waitFor(() => expect(add).toHaveBeenCalledTimes(2));
  await choose("Delete case…");
  fireEvent.click(
    within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Delete case" }),
  );
  await waitFor(() => expect(add).toHaveBeenCalledTimes(3));
  for (const [arg] of add.mock.calls) expect(arg).toEqual(failed);
  expect(router.state.location.pathname).toBe(caseAt("body"));
});

test("export, run again and open another report what happened", async () => {
  const add = vi.spyOn(toast, "add");
  await setup(caseAt("body"));
  await choose("Export report");
  await waitFor(() =>
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ title: "Report exported" })),
  );
  await choose("Run analysis again");
  await waitFor(() =>
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ title: "Analysis started" })),
  );
  await choose("Open another .eml…");
  await waitFor(() => expect(router.state.location.pathname).not.toContain(phishingCase.id));
  expect(router.state.location.pathname).toMatch(/^\/case\/[0-9a-f]{64}\/body$/);
});
