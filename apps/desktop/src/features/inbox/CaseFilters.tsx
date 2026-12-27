import { Button } from "minerva-ui-lib/components/button";
import { SearchField } from "minerva-ui-lib/components/search-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "minerva-ui-lib/components/select";
import { ToggleGroup, ToggleGroupItem } from "minerva-ui-lib/components/toggle-group";
import { strings } from "@/lib/strings";
import { ANY_LABEL, type DateFilter, type Filters, type VerdictFilter } from "./cases";

type CaseFiltersProps = {
  filters: Filters;
  labels: readonly string[];
  active: boolean;
  onChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  onReset: () => void;
};

const f = strings.inbox.filters;
const VERDICTS: readonly { value: VerdictFilter; label: string }[] = [
  { value: "all", label: f.all },
  { value: "risk", label: strings.inbox.legendRisk },
  { value: "caution", label: strings.inbox.legendCaution },
  { value: "verified", label: strings.inbox.legendVerified },
];
const DATES: readonly { value: DateFilter; label: string }[] = [
  { value: "any", label: f.dateAny },
  { value: "today", label: f.dateToday },
  { value: "7d", label: f.date7 },
  { value: "30d", label: f.date30 },
];

type ChoiceProps<V extends string> = {
  label: string;
  value: V;
  items: readonly { value: V; label: string }[];
  onChange: (value: V) => void;
};

function Choice<V extends string>({ label, value, items, onChange }: ChoiceProps<V>) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(v) => {
        const next = items.find((i) => i.value === v);
        if (next) onChange(next.value);
      }}
    >
      <SelectTrigger aria-label={label} className="w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Search plus verdict, label and date filters. Controlled. */
export function CaseFilters({ filters, labels, active, onChange, onReset }: CaseFiltersProps) {
  return (
    <search aria-label={f.label} className="flex flex-wrap items-center gap-2.5">
      <SearchField
        aria-label={f.search}
        placeholder={f.searchPlaceholder}
        value={filters.search}
        onValueChange={(v) => onChange("search", v)}
        className="min-w-56 flex-1"
      />
      <ToggleGroup
        variant="outline"
        aria-label={f.verdict}
        value={[filters.verdict]}
        onValueChange={([v]) => {
          const next = VERDICTS.find((x) => x.value === v);
          if (next) onChange("verdict", next.value);
        }}
      >
        {VERDICTS.map(({ value, label }) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Choice
        label={f.labelField}
        value={filters.label}
        items={[
          { value: ANY_LABEL, label: f.labelAny },
          ...labels.map((name) => ({ value: name, label: name })),
        ]}
        onChange={(v) => onChange("label", v)}
      />
      <Choice
        label={f.date}
        value={filters.date}
        items={DATES}
        onChange={(v) => onChange("date", v)}
      />
      {active ? (
        <Button variant="ghost" onClick={onReset}>
          {f.reset}
        </Button>
      ) : null}
    </search>
  );
}
