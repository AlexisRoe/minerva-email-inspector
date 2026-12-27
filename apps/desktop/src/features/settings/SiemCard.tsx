import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "minerva-ui-lib/components/button";
import { CodeBlock } from "minerva-ui-lib/components/code-block";
import { Field, FieldError, FieldLabel } from "minerva-ui-lib/components/field";
import { Input } from "minerva-ui-lib/components/input";
import { Text } from "minerva-ui-lib/components/text";
import type { ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ChoiceGroup } from "@/components/ChoiceGroup";
import type { SiemSettings } from "@/lib/settings";
import { strings } from "@/lib/strings";
import { SecretField } from "./SecretField";
import { SettingsCard } from "./SettingsCard";
import { SwitchRow } from "./SwitchRow";
import { fromSiemForm, type SiemForm, siemSchema, tokenSchema, toSiemForm } from "./schemas";

const t = strings.settings.siem;

type SiemCardProps = {
  siem: SiemSettings;
  tokenHint: string | null;
  previewText: string | null;
  onSave: (siem: SiemSettings) => Promise<unknown>;
  onSaveToken: (token: string) => Promise<unknown>;
  onTest: () => void;
  onPreview: () => void;
};

/** SIEM target, format, privacy options, token, test and preview. */
export function SiemCard(p: SiemCardProps) {
  const form = useForm<SiemForm>({
    resolver: zodResolver(siemSchema),
    defaultValues: toSiemForm(p.siem),
  });
  const kind = useWatch({ control: form.control, name: "kind" });
  const errors = form.formState.errors;
  return (
    <SettingsCard title={t.title} hint={t.hint}>
      <form
        noValidate
        className="flex flex-col items-stretch gap-6"
        onSubmit={form.handleSubmit((v) => p.onSave(fromSiemForm(v)))}
      >
        <Controller
          control={form.control}
          name="enabled"
          render={({ field }) => (
            <SwitchRow label={t.enabled} checked={field.value} onChange={field.onChange} />
          )}
        />
        <Choice
          label={t.target}
          control={
            <Controller
              control={form.control}
              name="kind"
              render={({ field }) => (
                <ChoiceGroup
                  label={t.target}
                  value={field.value}
                  options={t.targets}
                  onChange={field.onChange}
                />
              )}
            />
          }
        />
        {kind === "file" ? <Text size="label">{t.fileHint}</Text> : null}
        {kind === "syslog" ? (
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <Field invalid={Boolean(errors.host)}>
              <FieldLabel>{t.host}</FieldLabel>
              <Input autoComplete="off" spellCheck={false} {...form.register("host")} />
              <FieldError match={Boolean(errors.host)}>{errors.host?.message}</FieldError>
            </Field>
            <Field invalid={Boolean(errors.port)}>
              <FieldLabel>{t.port}</FieldLabel>
              <Input inputMode="numeric" {...form.register("port", { valueAsNumber: true })} />
              <FieldError match={Boolean(errors.port)}>{errors.port?.message}</FieldError>
            </Field>
          </div>
        ) : null}
        {kind === "https" ? (
          <Field invalid={Boolean(errors.url)}>
            <FieldLabel>{t.url}</FieldLabel>
            <Input type="url" autoComplete="off" spellCheck={false} {...form.register("url")} />
            <FieldError match={Boolean(errors.url)}>{errors.url?.message}</FieldError>
          </Field>
        ) : null}
        <Choice
          label={t.format}
          error={errors.format?.message}
          control={
            <Controller
              control={form.control}
              name="format"
              render={({ field }) => (
                <ChoiceGroup
                  label={t.format}
                  value={field.value}
                  options={t.formats}
                  onChange={field.onChange}
                />
              )}
            />
          }
        />
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2.5 font-bold text-body">{t.fields}</legend>
          <Text size="label">{t.always}</Text>
          <Controller
            control={form.control}
            name="indicators"
            render={({ field }) => (
              <SwitchRow label={t.indicators} checked={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            control={form.control}
            name="senderDomain"
            render={({ field }) => (
              <SwitchRow label={t.senderDomain} checked={field.value} onChange={field.onChange} />
            )}
          />
          <Choice
            label={t.personal}
            control={
              <Controller
                control={form.control}
                name="personal"
                render={({ field }) => (
                  <ChoiceGroup
                    label={t.personal}
                    value={field.value}
                    options={t.personalOptions}
                    onChange={field.onChange}
                  />
                )}
              />
            }
          />
          <Text size="label">{t.never}</Text>
        </fieldset>
        <Controller
          control={form.control}
          name="onReanalysis"
          render={({ field }) => (
            <SwitchRow label={t.onReanalysis} checked={field.value} onChange={field.onChange} />
          )}
        />
        <div>
          <Button type="submit" variant="secondary">
            {strings.settings.save}
          </Button>
        </div>
      </form>
      {kind === "https" ? (
        <div className="flex flex-col gap-4">
          <Text>{p.tokenHint ? t.tokenStored(p.tokenHint) : strings.settings.notSet}</Text>
          <SecretField
            label={t.token}
            hint={t.tokenHint}
            submitLabel={t.saveToken}
            schema={tokenSchema}
            onSubmit={p.onSaveToken}
          />
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2.5">
        <Button variant="ghost" onClick={p.onTest}>
          {t.test}
        </Button>
        <Button variant="ghost" onClick={p.onPreview}>
          {t.preview}
        </Button>
      </div>
      {p.previewText !== null ? (
        <section className="flex flex-col gap-2.5">
          <Text>
            <strong>{t.previewTitle}</strong>
          </Text>
          <CodeBlock aria-label={t.previewTitle} className="max-h-80">
            {p.previewText}
          </CodeBlock>
        </section>
      ) : null}
    </SettingsCard>
  );
}

function Choice(props: { label: string; error?: string | undefined; control: ReactNode }) {
  return (
    <Field invalid={Boolean(props.error)} className="items-start">
      <FieldLabel nativeLabel={false} render={<div />}>
        {props.label}
      </FieldLabel>
      {props.control}
      <FieldError match={Boolean(props.error)}>{props.error}</FieldError>
    </Field>
  );
}
