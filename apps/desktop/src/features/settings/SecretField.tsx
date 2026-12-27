import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "minerva-ui-lib/components/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "minerva-ui-lib/components/field";
import { Input } from "minerva-ui-lib/components/input";
import { useForm } from "react-hook-form";
import type { z } from "zod";

type SecretForm = { key: string };

type SecretFieldProps = {
  label: string;
  hint: string;
  submitLabel: string;
  schema: z.ZodType<SecretForm, SecretForm>;
  onSubmit: (secret: string) => Promise<unknown>;
};

/**
 * Write-only secret input: masked, no autofill or spellcheck. The value goes straight to
 * `onSubmit` and the field is cleared afterwards, whether or not storing worked.
 */
export function SecretField(props: SecretFieldProps) {
  const form = useForm<SecretForm>({
    resolver: zodResolver(props.schema),
    defaultValues: { key: "" },
  });
  const error = form.formState.errors.key?.message;
  const submit = form.handleSubmit(async ({ key }) => {
    try {
      await props.onSubmit(key);
    } finally {
      form.reset({ key: "" });
    }
  });
  return (
    <form onSubmit={submit} className="flex flex-col items-start gap-4" noValidate>
      <Field invalid={Boolean(error)} className="w-full">
        <FieldLabel>{props.label}</FieldLabel>
        <Input type="password" autoComplete="off" spellCheck={false} {...form.register("key")} />
        <FieldDescription>{props.hint}</FieldDescription>
        <FieldError match={Boolean(error)}>{error}</FieldError>
      </Field>
      <Button type="submit" variant="secondary" disabled={form.formState.isSubmitting}>
        {props.submitLabel}
      </Button>
    </form>
  );
}
