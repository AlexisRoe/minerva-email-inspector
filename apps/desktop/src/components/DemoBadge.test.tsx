import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderUi } from "@/test-utils";
import { DemoBadge } from "./DemoBadge";

test("explains demo data and leaves it", async () => {
  const onExit = vi.fn();
  renderUi(<DemoBadge onExit={onExit} />);
  fireEvent.click(screen.getByRole("button", { name: "Demo data: show details" }));
  expect(await screen.findByText(/Made-up emails kept in memory only/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Exit demo" }));
  expect(onExit).toHaveBeenCalledOnce();
});

test("no exit where demo data is all there is", async () => {
  renderUi(<DemoBadge />);
  fireEvent.click(screen.getByRole("button", { name: "Demo data: show details" }));
  expect(await screen.findByText(/Made-up emails/)).toBeVisible();
  expect(screen.queryByRole("button", { name: "Exit demo" })).toBeNull();
});
