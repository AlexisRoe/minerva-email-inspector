import { fireEvent, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { FindingList } from "@/components/custom/FindingList";
import { renderUi } from "@/test-utils";
import { DetectedPanel } from "./DetectedPanel";

test("nothing detected and nothing left to track", () => {
  renderUi(
    <DetectedPanel
      detected={{ cards: [], notFound: [], scanner: { present: false, verdict: null } }}
    />,
  );
  expect(screen.getByText(/None of the tracked header groups/)).toBeInTheDocument();
  expect(screen.queryByText(/Also tracked/)).toBeNull();
});

test("a card without chips shows only its headers button", () => {
  renderUi(
    <DetectedPanel
      detected={{
        cards: [
          {
            id: "x",
            tone: "neutral",
            kicker: "K",
            title: "T",
            description: "D",
            chips: [],
            headers: [{ name: "X-A", value: "1", group: null, flag: null }],
          },
        ],
        notFound: [],
        scanner: { present: true, verdict: null },
      }}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "1 header" }));
  expect(screen.getByText("X-A")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "1 header" }));
  expect(screen.queryByText("X-A")).toBeNull();
});

test("no findings: the words only, no list", () => {
  renderUi(
    <FindingList title="F" description="None here" findings={[]} onSelect={() => undefined} />,
  );
  expect(screen.getByText("None here")).toBeInTheDocument();
  expect(screen.queryByRole("list")).toBeNull();
});
