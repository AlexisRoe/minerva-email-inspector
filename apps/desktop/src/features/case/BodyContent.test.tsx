import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderUi } from "@/test-utils";
import { TextBody } from "./BodyContent";

test("failed, loading and empty bodies say so", () => {
  const { rerender } = renderUi(<TextBody label="Source" text={null} failed />);
  expect(screen.getByRole("alert")).toBeVisible();
  rerender(<TextBody label="Source" text={null} />);
  expect(screen.getByRole("status")).toBeVisible();
  rerender(<TextBody label="Source" text="" />);
  expect(screen.queryByRole("region", { name: "Source" })).toBeNull();
});

test("markup and links stay text", () => {
  renderUi(<TextBody label="Source" text={'<a href="https://x.test">x</a>\n<script>1</script>'} />);
  const region = screen.getByRole("region", { name: "Source" });
  expect(region).toHaveTextContent('<a href="https://x.test">x</a>');
  expect(region.querySelector("a, script")).toBeNull();
});
