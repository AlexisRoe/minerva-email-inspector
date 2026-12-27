import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderAt, renderUi } from "@/test-utils";
import { HeaderPages, HeaderTable } from "./HeaderTable";
import type { TableRow } from "./headers-model";

const row = (index: number, over: Partial<TableRow> = {}): TableRow => ({
  index,
  name: `X-Test-${index}`,
  value: `value ${index}`,
  group: null,
  flag: null,
  tone: null,
  ...over,
});

test("values are text, flags are words, rows of the finding are marked", () => {
  const hostile = '<img src=x onerror="alert(1)">';
  const { container } = renderUi(
    <HeaderTable
      rows={[
        row(0, { name: "Reply-To", value: hostile, flag: "Other domain", tone: "risk" }),
        row(1),
      ]}
      focused={[0]}
    />,
  );
  expect(screen.getAllByRole("row")).toHaveLength(3);
  expect(container.querySelector("img")).toBeNull();
  const flagged = screen.getByRole("row", { name: /Reply-To/ });
  expect(flagged).toHaveTextContent(hostile);
  expect(within(flagged).getByText("Other domain")).toBeVisible();
  expect(flagged).toHaveAttribute("data-selected");
  expect(screen.getByRole("row", { name: /X-Test-1/ })).not.toHaveAttribute("data-selected");
});

test("a long value is shown to its end; hidden characters become visible", () => {
  renderUi(
    <HeaderTable rows={[row(0, { value: `${"a".repeat(5000)}END\u202Etxt` })]} focused={[]} />,
  );
  const cell = screen.getByRole("row", { name: /X-Test-0/ });
  expect(cell).toHaveTextContent(/END/);
  expect(cell.textContent).toMatch(/202E/i);
});

test("empty result", () => {
  renderUi(<HeaderTable rows={[]} focused={[]} />);
  expect(screen.getByText("No header matches these filters.")).toBeInTheDocument();
});

test("pages are links; a single page needs none", async () => {
  await renderAt("/case/abc/headers", <HeaderPages id="abc" page={2} pages={3} />);
  expect(screen.getByRole("link", { name: /next page/i })).toHaveAttribute(
    "href",
    "/case/abc/headers?page=3",
  );
  expect(screen.getByRole("link", { name: /previous page/i })).toHaveAttribute(
    "href",
    "/case/abc/headers?page=1",
  );
  expect(screen.getByRole("link", { current: "page" })).toHaveTextContent("2");
});

test("no pagination for one page", async () => {
  await renderAt("/case/abc/headers", <HeaderPages id="abc" page={1} pages={1} />);
  expect(screen.queryByRole("navigation")).toBeNull();
});
