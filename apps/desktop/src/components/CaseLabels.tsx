import { Badge } from "minerva-ui-lib/components/badge";
import { Button } from "minerva-ui-lib/components/button";
import { Field, FieldLabel } from "minerva-ui-lib/components/field";
import { Heading } from "minerva-ui-lib/components/heading";
import { IconButton } from "minerva-ui-lib/components/icon-button";
import { Input } from "minerva-ui-lib/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "minerva-ui-lib/components/select";
import { XIcon } from "minerva-ui-lib/icons";
import { useState } from "react";
import type { Label, LabelColor } from "@/lib/case-menu";
import { strings } from "@/lib/strings";

export const MAX_LABELS = 10;
export const MAX_LABEL_CHARS = 64;
const t = strings.caseMenu;

const COLORS = (
  ["red", "orange", "yellow", "green", "blue", "purple", "gray"] as const satisfies LabelColor[]
).map((value) => ({ value, label: strings.labelColors[value] }));

type CaseLabelsProps = { labels: readonly Label[]; onChange: (labels: Label[]) => void };

/** Labels with remove buttons, and a form for a new one. The colour is a word: gap 5, ADR 0017. */
export function CaseLabels({ labels, onChange }: CaseLabelsProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<LabelColor>("blue");
  const trimmed = name.trim();
  const taken = labels.some((l) => l.name.toLowerCase() === trimmed.toLowerCase());
  const canAdd = trimmed !== "" && !taken && labels.length < MAX_LABELS;
  const add = () => {
    if (!canAdd) return;
    onChange([...labels, { name: trimmed, color }]);
    setName("");
  };
  return (
    <section className="flex flex-col gap-2.5">
      <Heading level={3} size="lead">
        {t.labels}
      </Heading>
      {labels.length > 0 ? (
        <ul className="flex flex-col">
          {labels.map((l) => (
            <li key={l.name} className="flex items-center justify-between gap-2.5">
              <span className="flex min-w-0 flex-wrap items-center gap-2.5 text-label">
                <span className="min-w-0 break-words">{l.name}</span>
                <Badge variant="outline">{strings.labelColors[l.color]}</Badge>
              </span>
              <IconButton
                aria-label={t.removeLabel(l.name)}
                onClick={() => onChange(labels.filter((x) => x.name !== l.name))}
              >
                <XIcon size={16} />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : null}
      <form
        className="grid items-end gap-2.5 sm:grid-cols-[1fr_8rem_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <Field>
          <FieldLabel>{t.labelName}</FieldLabel>
          <Input
            maxLength={MAX_LABEL_CHARS}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel nativeLabel={false} render={<div />}>
            {t.labelColor}
          </FieldLabel>
          <Select
            items={COLORS}
            value={color}
            onValueChange={(v) => {
              if (v) setColor(v);
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {COLORS.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Button type="submit" variant="secondary" disabled={!canAdd}>
          {t.addLabel}
        </Button>
      </form>
    </section>
  );
}
