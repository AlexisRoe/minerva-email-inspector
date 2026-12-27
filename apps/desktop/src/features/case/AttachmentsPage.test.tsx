import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { toast } from "minerva-ui-lib/components/toast";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { legitCase, phishingCase } from "@/demo";
import { createDemoBackend } from "@/demo/backend";
import { mockCommands } from "@/ipc/bindings";
import { pickOption, renderAt } from "@/test-utils";
import { AttachmentsPage } from "./AttachmentsPage";

const ATT = phishingCase.report.report.document.attachments[0];
const NAME = "Payslip_Nov2026.pdf.html";
let writeText: ReturnType<typeof vi.fn>;

async function setup(id = phishingCase.id) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await renderAt(
    `/case/${id}/attachments`,
    <QueryClientProvider client={client}>
      <AttachmentsPage />
    </QueryClientProvider>,
  );
  await screen.findByRole("heading", { name: "Findings in Attachments" });
}

const card = () => screen.getByRole("article", { name: NAME });

beforeEach(() => {
  mockCommands(createDemoBackend({ storage: localStorage, analysisMs: 1 }));
  writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("card: claimed vs actual type, disguised flag, size, hash, reputation placeholder", async () => {
  await setup();
  const c = within(card());
  expect(c.getByText("Disguised file type")).toBeVisible();
  expect(c.getByText("application/pdf")).toBeVisible();
  expect(c.getByText("text/html")).toBeVisible();
  expect(c.getByText("attachment")).toBeVisible();
  expect(c.getByText(ATT?.sha256 as string)).toBeVisible();
  expect(c.getByText("Not checked")).toBeVisible();
  const look = screen.getByRole("region", { name: "What to look for" });
  expect(look).toHaveTextContent(/matches the name\.\s*PDF is HTML/);
  expect(look).toHaveTextContent(/No double extensions\.\s*\.pdf\.html/);
});

test("one attachment needs no filter; several can be shown one by one", async () => {
  await setup();
  expect(screen.queryByRole("combobox", { name: "Show attachments" })).toBeNull();
  cleanup();

  const base = createDemoBackend({ storage: localStorage, analysisMs: 1 });
  mockCommands({
    ...base,
    getReport: async (args: { id: string }) => {
      const stored = structuredClone(await base.getReport(args));
      const { attachments } = stored.report.document;
      const [first] = attachments;
      if (first) attachments.push({ ...first, id: "second", filename: "second.txt" });
      return stored;
    },
  });
  await setup();
  expect(screen.getAllByRole("article")).toHaveLength(2);
  await pickOption("Show attachments", "second.txt");
  await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(1));
  expect(screen.getByRole("article", { name: "second.txt" })).toBeVisible();
});

test("finding opens its detail and marks the attachment", async () => {
  await setup();
  fireEvent.click(screen.getByRole("button", { name: /looks like a PDF but is a web page/ }));
  expect(screen.getByRole("heading", { name: /looks like a PDF/ })).toBeVisible();
  expect(within(card()).getByText("Selected finding")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Open in Attachments" }));
  expect(card()).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "All findings" }));
  expect(screen.getByRole("heading", { name: "Findings in Attachments" })).toBeVisible();
});

test("Copy hash copies the SHA-256", async () => {
  await setup();
  fireEvent.click(within(card()).getByRole("button", { name: "Copy hash" }));
  await waitFor(() => expect(writeText).toHaveBeenCalledWith(ATT?.sha256));
});

test("Save in password-protected .zip reports the password", async () => {
  const add = vi.spyOn(toast, "add");
  await setup();
  fireEvent.click(within(card()).getByRole("button", { name: "Save in password-protected .zip" }));
  await waitFor(() =>
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Saved as a password-protected .zip",
        description: expect.stringContaining("Password: infected"),
      }),
    ),
  );
});

test("Save failure from the core shows a toast", async () => {
  const add = vi.spyOn(toast, "add");
  mockCommands({
    ...createDemoBackend({ storage: localStorage, analysisMs: 1 }),
    saveAttachmentZip: () => {
      throw { kind: "not_implemented", detail: "save_attachment_zip" };
    },
  });
  await setup();
  fireEvent.click(within(card()).getByRole("button", { name: "Save in password-protected .zip" }));
  await waitFor(() =>
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Saving attachments is not available yet" }),
    ),
  );
});

test("hex dialog: bytes page by page, and where the signature is", async () => {
  await setup();
  fireEvent.click(within(card()).getByRole("button", { name: "Inspect contents" }));
  const dialog = await screen.findByRole("dialog", { name: "File contents" });
  const d = within(dialog);
  expect(await d.findByRole("region", { name: new RegExp(NAME) })).toBeVisible();
  expect(await d.findByText("00000000")).toBeVisible();
  expect(await d.findByText(/^Bytes \d+ to \d+ are the file signature/)).toBeVisible();
  fireEvent.click(d.getByRole("button", { name: "Go to next page" }));
  expect(await d.findByText("00000100")).toBeVisible();
  expect(d.queryByText("00000000")).toBeNull();

  fireEvent.keyDown(dialog, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("hex dialog says when the bytes cannot be loaded", async () => {
  mockCommands({
    ...createDemoBackend({ storage: localStorage, analysisMs: 1 }),
    getHex: () => {
      throw { kind: "not_implemented", detail: "get_hex" };
    },
  });
  await setup();
  fireEvent.click(within(card()).getByRole("button", { name: "Inspect contents" }));
  const d = within(await screen.findByRole("dialog"));
  expect((await d.findAllByText("These bytes could not be loaded."))[0]).toBeVisible();
  expect(d.getByRole("button", { name: "Try again" })).toBeVisible();
});

test("an email without attachments says so", async () => {
  await setup(legitCase.id);
  expect(screen.getByText("This email has no attachments.")).toBeVisible();
  expect(screen.queryByRole("combobox", { name: "Show attachments" })).toBeNull();
  expect(screen.queryByRole("region", { name: "What to look for" })).toBeNull();
});
