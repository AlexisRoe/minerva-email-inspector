import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderUi } from "@/test-utils";
import { Markdown } from "./Markdown";

test("renders the subset as elements", () => {
  const { container } = renderUi(
    <Markdown
      text={"# Title\n**bold** and *it* `c`\n\n- one\n- two\n\n1. first\n> q\n```\nx\n```"}
    />,
  );
  expect(screen.getByText("Title").tagName).toBe("STRONG");
  expect(screen.getByText("bold").tagName).toBe("STRONG");
  expect(container.querySelector("em")).toHaveTextContent("it");
  expect(container.querySelector("code")).toHaveTextContent("c");
  expect(container.querySelectorAll("ul li")).toHaveLength(2);
  expect(container.querySelectorAll("ol li")).toHaveLength(1);
  expect(container.querySelector("blockquote")).toHaveTextContent("q");
  expect(container.querySelector("pre")).toHaveTextContent("x");
});

test("HTML in a note is shown as text, never parsed", () => {
  const { container } = renderUi(
    <Markdown text={'<img src=x onerror="alert(1)"> <a href="y">z</a>'} />,
  );
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("a")).toBeNull();
  expect(container).toHaveTextContent('<img src=x onerror="alert(1)"> <a href="y">z</a>');
});
