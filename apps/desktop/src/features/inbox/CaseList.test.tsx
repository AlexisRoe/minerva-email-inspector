import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderAt } from "@/test-utils";
import { CaseList } from "./CaseList";
import type { CaseRow } from "./cases";

const row = (over: Partial<CaseRow>): CaseRow => ({
  id: "abc",
  title: "Payslip",
  from: "hr@example.invalid",
  tone: "risk",
  verdictLabel: "Likely phishing",
  status: "done",
  dateText: "Today 14:02",
  labels: ["hr"],
  ...over,
});

test("renders a linked row with verdict, sender, label and date", async () => {
  await renderAt("/", <CaseList rows={[row({})]} total={1} />);
  const link = await screen.findByRole("link", { name: "Payslip" });
  expect(link).toHaveAttribute("href", "/case/abc/body");
  const cells = screen.getByRole("row", { name: /Payslip/ });
  expect(cells).toHaveTextContent("Likely phishing");
  expect(cells).toHaveTextContent("hr@example.invalid");
  expect(cells).toHaveTextContent("Today 14:02");
});

test("marks characters that turn text around", async () => {
  await renderAt("/", <CaseList rows={[row({ title: "invoice\u202Efdp.exe" })]} total={1} />);
  const link = await screen.findByRole("link");
  expect(link.textContent).not.toContain("\u202E");
  expect(link.textContent).toMatch(/invoice.+fdp\.exe/);
});

test("renders hostile subject as text, not markup", async () => {
  await renderAt(
    "/",
    <CaseList rows={[row({ title: "<img src=x onerror=alert(1)>" })]} total={1} />,
  );
  expect(await screen.findByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
  expect(document.querySelector("img")).toBeNull();
});

test("shows analysing and failed states", async () => {
  await renderAt(
    "/",
    <CaseList
      rows={[row({ id: "a", status: "analysing" }), row({ id: "b", status: "failed" })]}
      total={2}
    />,
  );
  expect(await screen.findByText("Analysing…")).toBeInTheDocument();
  expect(screen.getByText("Analysis failed")).toBeInTheDocument();
});

test("distinguishes empty store from no filter match", async () => {
  await renderAt("/", <CaseList rows={[]} total={0} />);
  expect(await screen.findByText(/No cases yet/)).toBeInTheDocument();
});

test("no match message when filters hide everything", async () => {
  await renderAt("/", <CaseList rows={[]} total={3} />);
  expect(await screen.findByText("No case matches these filters.")).toBeInTheDocument();
});
