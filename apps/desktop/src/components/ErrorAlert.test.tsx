import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderUi } from "@/test-utils";
import { ErrorAlert } from "./ErrorAlert";

test("shows the message as plain text in an alert", () => {
  renderUi(<ErrorAlert title="Import failed" message="<b>bad</b>" />);
  const alert = screen.getByRole("alert");
  expect(alert).toHaveTextContent("Import failed");
  expect(alert).toHaveTextContent("<b>bad</b>");
});
