import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "minerva-ui-lib/components/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "minerva-ui-lib/components/field";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "minerva-ui-lib/components/number-field";
import { Separator } from "minerva-ui-lib/components/separator";
import { Text } from "minerva-ui-lib/components/text";
import { Controller, useForm } from "react-hook-form";
import type { RetentionValues } from "@/lib/settings";
import { strings } from "@/lib/strings";
import { RETENTION_FIELDS, retentionSchema } from "./schemas";

const t = strings.settings.privacy;

type PrivacySectionProps = {
  values: RetentionValues;
  exporting: boolean;
  onSave: (values: RetentionValues) => Promise<unknown>;
  onExport: () => void;
};

/** Seven retention classes (incl. auto-lock) and "Export my data". */
export function PrivacySection({ values, exporting, onSave, onExport }: PrivacySectionProps) {
  const form = useForm<RetentionValues>({
    resolver: zodResolver(retentionSchema),
    defaultValues: values,
  });
  return (
    <>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSave)}
        className="flex flex-col items-start gap-6"
      >
        <div className="grid w-full gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {RETENTION_FIELDS.map((f) => {
            const range = `${t.range(f.min, f.max)} ${t.units[f.unit]}`;
            return (
              <Controller
                key={f.key}
                control={form.control}
                name={f.key}
                render={({ field, fieldState }) => (
                  <Field invalid={fieldState.invalid}>
                    <FieldLabel>{t.classes[f.key]}</FieldLabel>
                    {/* No min/max: the field would change a wrong number without a word. */}
                    <NumberField
                      value={field.value}
                      onValueChange={(v) => field.onChange(v)}
                      className="max-w-48"
                    >
                      <NumberFieldGroup>
                        <NumberFieldDecrement disabled={field.value <= f.min} />
                        <NumberFieldInput ref={field.ref} onBlur={field.onBlur} />
                        <NumberFieldIncrement disabled={field.value >= f.max} />
                      </NumberFieldGroup>
                    </NumberField>
                    <FieldDescription>
                      {f.key === "auto_lock_minutes" ? `${range}. ${t.autoLockHint}` : range}
                    </FieldDescription>
                    <FieldError match={fieldState.invalid}>{fieldState.error?.message}</FieldError>
                  </Field>
                )}
              />
            );
          })}
        </div>
        <Button type="submit">{strings.settings.save}</Button>
      </form>
      <Separator />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Text>{t.exportHint}</Text>
        <Button variant="secondary" disabled={exporting} onClick={onExport}>
          {t.export}
        </Button>
      </div>
    </>
  );
}
