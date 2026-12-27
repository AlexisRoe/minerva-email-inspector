import { Code } from "minerva-ui-lib/components/code";
import { CodeBlock } from "minerva-ui-lib/components/code-block";
import { Text } from "minerva-ui-lib/components/text";
import { UntrustedText } from "minerva-ui-lib/security";
import { Fragment } from "react";
import { type Block, type Inline, parseMarkdown } from "@/lib/markdown";
import { strings } from "@/lib/strings";

/** A note holds at most 10 000 characters; its code is never cut. */
const MAX_CODE = 10_000;

type MarkdownProps = { text: string };

/** Renders a note's Markdown subset as React elements (JSX text only, never HTML). */
export function Markdown({ text }: MarkdownProps) {
  return (
    <div className="flex flex-col gap-2.5 break-words text-label">
      {parseMarkdown(text).map((block, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: derived from the text, never reordered
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "heading":
      return (
        <Text size={block.level === 3 ? "label" : "body"}>
          <strong>
            <Inlines nodes={block.children} />
          </strong>
        </Text>
      );
    case "paragraph":
      return (
        <p>
          <Lines rows={block.lines} />
        </p>
      );
    case "quote":
      return (
        <blockquote className="border-border border-l pl-4">
          <Lines rows={block.lines} />
        </blockquote>
      );
    case "code":
      return (
        <CodeBlock aria-label={strings.notes.code} wrap>
          <UntrustedText text={block.text} maxLength={MAX_CODE} />
        </CodeBlock>
      );
    case "list": {
      const items = block.items.map((item, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: derived from the text, never reordered
        <li key={i}>
          <Inlines nodes={item} />
        </li>
      ));
      return block.ordered ? (
        <ol className="list-decimal pl-5">{items}</ol>
      ) : (
        <ul className="list-disc pl-5">{items}</ul>
      );
    }
  }
}

function Lines({ rows }: { rows: Inline[][] }) {
  return rows.map((row, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: derived from the text, never reordered
    <Fragment key={i}>
      {i > 0 ? <br /> : null}
      <Inlines nodes={row} />
    </Fragment>
  ));
}

function Inlines({ nodes }: { nodes: Inline[] }) {
  return nodes.map((node, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: derived from the text, never reordered
    <InlineView key={i} node={node} />
  ));
}

function InlineView({ node }: { node: Inline }) {
  switch (node.kind) {
    case "text":
      return node.text;
    case "code":
      return <Code>{node.text}</Code>;
    case "strong":
      return (
        <strong>
          <Inlines nodes={node.children} />
        </strong>
      );
    case "em":
      return (
        <em>
          <Inlines nodes={node.children} />
        </em>
      );
  }
}
