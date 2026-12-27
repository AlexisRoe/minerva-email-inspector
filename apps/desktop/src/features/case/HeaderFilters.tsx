import { Button } from "minerva-ui-lib/components/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "minerva-ui-lib/components/field";
import { Input } from "minerva-ui-lib/components/input";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "minerva-ui-lib/components/popover";
import { SearchField } from "minerva-ui-lib/components/search-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "minerva-ui-lib/components/select";
import { Toggle } from "minerva-ui-lib/components/toggle";
import { ToggleGroup, ToggleGroupItem } from "minerva-ui-lib/components/toggle-group";
import { PlusIcon, XIcon } from "minerva-ui-lib/icons";
import { useState } from "react";
import { strings } from "@/lib/strings";
import { Count } from "./CaseView";
import { SORT_KEYS } from "./headers-model";
import type { HeaderTableState } from "./use-headers-tab";

const t = strings.headers;
const ALL = "all";
const SORTS = SORT_KEYS.map((value) => ({ value, label: t.sortBy[value] }));
/** Header groups are user text; the prefix keeps them apart from `ALL`. */
const groupValue = (key: string) => `group:${key}`;

type HeaderFiltersProps = { state: HeaderTableState };

/** Search, sort, "flagged only", header groups and custom filters. Controlled. */
export function HeaderFilters({ state: s }: HeaderFiltersProps) {
  const chips = [
    ...s.groups.map((g) => ({ ...g, value: groupValue(g.key) })),
    ...s.customs.map((c) => ({ key: c.id, label: c.label, count: null, value: groupValue(c.id) })),
  ];
  const on = s.selected.length === 0 ? [ALL] : s.selected.map(groupValue);
  const change = (next: readonly string[]) => {
    if (next.includes(ALL) !== on.includes(ALL) && next.includes(ALL)) return s.clearSelection();
    const changed = chips.find((c) => next.includes(c.value) !== on.includes(c.value));
    if (changed) s.toggle(changed.key);
  };
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchField
          aria-label={t.search}
          placeholder={t.search}
          value={s.search}
          onValueChange={s.setSearch}
          className="min-w-56 flex-1"
        />
        <Select items={SORTS} value={s.sort} onValueChange={(v) => s.setSort(String(v))}>
          <SelectTrigger aria-label={t.sort} className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((k) => (
              <SelectItem key={k.value} value={k.value}>
                {k.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Toggle
          variant="outline"
          pressed={s.flaggedOnly}
          onPressedChange={(v) => s.setFlaggedOnly(v)}
        >
          {t.flaggedOnly}
        </Toggle>
      </div>
      <ToggleGroup
        multiple
        variant="outline"
        aria-label={t.groups}
        value={on}
        onValueChange={change}
        className="flex-wrap"
      >
        <ToggleGroupItem value={ALL}>
          {t.allGroups} <Count n={s.total} />
        </ToggleGroupItem>
        {chips.map((c) => (
          <ToggleGroupItem key={c.value} value={c.value}>
            {c.label} {c.count === null ? null : <Count n={c.count} />}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex flex-wrap items-center gap-2.5">
        <CustomFilterButton onAdd={s.addCustom} />
        {s.customs.map((c) => (
          <Button key={c.id} variant="ghost" onClick={() => s.removeCustom(c.id)}>
            <XIcon size={16} />
            {t.customRemove(c.label)}
          </Button>
        ))}
      </div>
    </div>
  );
}

function CustomFilterButton({ onAdd }: { onAdd: (input: string) => boolean }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);
  const submit = () => {
    if (onAdd(draft)) {
      setDraft("");
      setInvalid(false);
      setOpen(false);
    } else {
      setInvalid(true);
    }
  };
  return (
    <Popover open={open} onOpenChange={(o) => setOpen(o)}>
      <PopoverTrigger render={<Button variant="secondary" />}>
        <PlusIcon size={16} />
        {t.customFilter}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <PopoverHeader>
          <PopoverTitle>{t.customFilter}</PopoverTitle>
        </PopoverHeader>
        <form
          className="flex flex-col items-start gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <Field invalid={invalid}>
            <FieldLabel>{t.customLabel}</FieldLabel>
            <Input
              value={draft}
              maxLength={512}
              spellCheck={false}
              onChange={(e) => {
                setDraft(e.target.value);
                setInvalid(false);
              }}
            />
            <FieldDescription>{t.customHint}</FieldDescription>
            <FieldError match={invalid}>{t.customInvalid}</FieldError>
          </Field>
          <Button type="submit">{t.customAdd}</Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
