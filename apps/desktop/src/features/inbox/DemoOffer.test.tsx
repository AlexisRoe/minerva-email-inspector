import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderUi } from "@/test-utils";
import { DemoOffer } from "./DemoOffer";

test("starts demo on click", () => {
  const onStart = vi.fn();
  renderUi(<DemoOffer onStart={onStart} />);
  fireEvent.click(screen.getByRole("button", { name: "Try demo data" }));
  expect(onStart).toHaveBeenCalledOnce();
});
