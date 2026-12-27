import { Button } from "minerva-ui-lib/components/button";
import { Field, FieldDescription, FieldLabel } from "minerva-ui-lib/components/field";
import { IconButton } from "minerva-ui-lib/components/icon-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "minerva-ui-lib/components/tabs";
import { Text } from "minerva-ui-lib/components/text";
import { Textarea } from "minerva-ui-lib/components/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "minerva-ui-lib/components/tooltip";
import { type ComponentType, type KeyboardEvent, useRef, useState } from "react";
import {
  BoldIcon,
  CodeIcon,
  HeadingIcon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
} from "@/components/custom/icons";
import { Markdown } from "@/components/Markdown";
import { applyFormat, type Format } from "@/lib/markdown-edit";
import { strings } from "@/lib/strings";

export const MAX_NOTE_CHARS = 10_000;
const t = strings.notes;

const TOOLS: readonly [Format, ComponentType, string][] = [
  ["bold", BoldIcon, t.bold],
  ["italic", ItalicIcon, t.italic],
  ["code", CodeIcon, t.code],
  ["heading", HeadingIcon, t.heading2],
  ["bullet", ListIcon, t.bullet],
  ["numbered", ListOrderedIcon, t.numbered],
];

type NoteEditorProps = { busy: boolean; onAdd: (text: string) => Promise<boolean> };

/** Markdown editor for a new note: toolbar, Write/Preview, ⌘B/⌘I, ⌘↵ adds. Draft is UI state. */
export function NoteEditor({ busy, onAdd }: NoteEditorProps) {
  const [draft, setDraft] = useState("");
  const [view, setView] = useState("write");
  const area = useRef<HTMLTextAreaElement>(null);
  const length = [...draft].length;
  const canAdd = draft.trim() !== "" && !busy;

  const set = (value: string) => setDraft([...value].slice(0, MAX_NOTE_CHARS).join(""));
  const format = (f: Format) => {
    const el = area.current;
    if (!el) return;
    const edit = applyFormat(draft, el.selectionStart, el.selectionEnd, f);
    set(edit.value);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(edit.start, edit.end);
    });
  };
  const add = async () => {
    if (canAdd && (await onAdd(draft))) {
      setDraft("");
      setView("write");
    }
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (!(e.metaKey || e.ctrlKey)) return;
    const key = e.key.toLowerCase();
    if (key === "enter") void add();
    else if (key === "b") format("bold");
    else if (key === "i") format("italic");
    else return;
    e.preventDefault();
  };

  return (
    <div className="flex flex-col gap-2.5">
      <Tabs value={view} onValueChange={(v) => setView(v ?? "write")}>
        <TabsList aria-label={t.editor}>
          <TabsTrigger value="write">{t.write}</TabsTrigger>
          <TabsTrigger value="preview">{t.preview}</TabsTrigger>
        </TabsList>
        <TabsContent value="write" className="flex flex-col gap-2.5">
          <div role="toolbar" aria-label={t.formatting} className="flex flex-wrap">
            {TOOLS.map(([f, Icon, label]) => (
              <Tooltip key={f}>
                <TooltipTrigger
                  render={<IconButton aria-label={label} onClick={() => format(f)} />}
                >
                  <Icon />
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            ))}
          </div>
          <Field>
            <FieldLabel>{t.newNote}</FieldLabel>
            <Textarea
              ref={area}
              rows={5}
              className="max-h-80"
              value={draft}
              onChange={(e) => set(e.target.value)}
              onKeyDown={onKeyDown}
            />
            <FieldDescription>{t.placeholder}</FieldDescription>
          </Field>
        </TabsContent>
        <TabsContent value="preview">
          {draft.trim() ? (
            <Markdown text={draft} />
          ) : (
            <Text size="label">{t.nothingToPreview}</Text>
          )}
        </TabsContent>
      </Tabs>
      <div className="flex items-center justify-between gap-2.5">
        <Text size="data">{t.count(length, MAX_NOTE_CHARS)}</Text>
        <Button disabled={!canAdd} onClick={() => void add()}>
          {t.add}
        </Button>
      </div>
    </div>
  );
}
