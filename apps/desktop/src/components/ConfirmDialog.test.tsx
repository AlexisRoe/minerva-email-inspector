import { fireEvent, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderUi } from "@/test-utils";
import { ConfirmDialog } from "./ConfirmDialog";

test("asks before deleting; keeping does not confirm", () => {
  const onConfirm = vi.fn();
  const onOpenChange = vi.fn();
  renderUi(
    <ConfirmDialog
      open
      onOpenChange={onOpenChange}
      title="Delete this case?"
      description="It cannot be undone."
      keep="Keep case"
      confirm="Delete case"
      onConfirm={onConfirm}
    />,
  );
  expect(screen.getByRole("alertdialog", { name: "Delete this case?" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Keep case" }));
  expect(onConfirm).not.toHaveBeenCalled();
  expect(onOpenChange.mock.calls[0]?.[0]).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Delete case" }));
  expect(onConfirm).toHaveBeenCalledOnce();
});
