import { Text } from "minerva-ui-lib/components/text";
import { CodeEditorView } from "minerva-ui-lib/security";
import { ErrorAlert } from "@/components/ErrorAlert";
import { strings } from "@/lib/strings";
import { SafeEmailFrame } from "@/sandbox/SafeEmailFrame";

const t = strings.body;

/** Rendered view: sanitised HTML in the sandboxed frame, highlights included. */
export function RenderedBody({ html }: { html: string }) {
  return (
    <div className="h-[40rem] border border-border bg-white">
      <SafeEmailFrame html={html} title={t.frameTitle} />
    </div>
  );
}

type TextBodyProps = { label: string; text: string | null; failed?: boolean };

/** Plain text or source: always rendered as text, never as HTML or links. */
export function TextBody({ label, text, failed = false }: TextBodyProps) {
  if (failed) return <ErrorAlert title={t.loadFailed} />;
  if (text === null) return <Text role="status">{t.loading}</Text>;
  if (text === "") return <Text>{t.noBody}</Text>;
  return <CodeEditorView level={3} title={label} text={text} maxLines={40} />;
}
