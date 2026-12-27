import { Field, FieldDescription, FieldLabel } from "minerva-ui-lib/components/field";
import { Switch } from "minerva-ui-lib/components/switch";
import { strings } from "@/lib/strings";

type SwitchRowProps = {
  label: string;
  description?: string | undefined;
  checked: boolean;
  disabled?: boolean;
  onChange: (on: boolean) => void;
};

/** A labelled switch on one row, with its state in words. */
export function SwitchRow({ label, description, checked, disabled, onChange }: SwitchRowProps) {
  return (
    <Field>
      <div className="flex items-center justify-between gap-4">
        <FieldLabel>{label}</FieldLabel>
        <span className="flex shrink-0 items-center gap-2.5 text-label">
          <span aria-hidden="true">{checked ? strings.settings.on : strings.settings.off}</span>
          <Switch checked={checked} disabled={disabled} onCheckedChange={(on) => onChange(on)} />
        </span>
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
    </Field>
  );
}
