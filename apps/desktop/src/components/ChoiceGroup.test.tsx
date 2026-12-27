import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderUi } from "@/test-utils";
import { ChoiceGroup } from "./ChoiceGroup";

const OPTIONS = { light: "Light", dark: "Dark" };

test("marks the current option and reports a change", () => {
  const onChange = vi.fn();
  renderUi(<ChoiceGroup label="Theme" value="light" options={OPTIONS} onChange={onChange} />);
  expect(screen.getByRole("button", { name: "Light" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "Dark" }));
  expect(onChange).toHaveBeenCalledWith("dark");
});

test("ignores switching off the current option", () => {
  const onChange = vi.fn();
  renderUi(<ChoiceGroup label="Theme" value="light" options={OPTIONS} onChange={onChange} />);
  fireEvent.click(screen.getByRole("button", { name: "Light" }));
  expect(onChange).not.toHaveBeenCalled();
});
