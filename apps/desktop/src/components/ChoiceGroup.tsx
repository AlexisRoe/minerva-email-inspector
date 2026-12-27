import { ToggleGroup, ToggleGroupItem } from "minerva-ui-lib/components/toggle-group";

type ChoiceGroupProps<K extends string> = {
  label: string;
  value: K;
  options: Record<K, string>;
  onChange: (value: K) => void;
};

/** One of a few options; one is always chosen. */
export function ChoiceGroup<K extends string>(p: ChoiceGroupProps<K>) {
  const keys = Object.keys(p.options) as K[];
  return (
    <ToggleGroup
      variant="outline"
      aria-label={p.label}
      value={[p.value]}
      onValueChange={([v]) => {
        const next = keys.find((k) => k === v);
        if (next) p.onChange(next);
      }}
    >
      {keys.map((k) => (
        <ToggleGroupItem key={k} value={k}>
          {p.options[k]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
