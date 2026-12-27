import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "minerva-ui-lib/components/button";
import { Field, FieldError, FieldLabel } from "minerva-ui-lib/components/field";
import { Input } from "minerva-ui-lib/components/input";
import { useForm } from "react-hook-form";
import { PROVIDERS, type Provider } from "@/lib/settings";
import { strings } from "@/lib/strings";
import { SettingsCard } from "./SettingsCard";
import { clientIdSchema } from "./schemas";

const t = strings.settings.mail;

type MailProvidersCardProps = {
  clientIds: Record<Provider, string | null>;
  onSave: (provider: Provider, clientId: string) => Promise<unknown>;
};

/** OAuth client IDs for Gmail and Microsoft (not secrets). */
export function MailProvidersCard({ clientIds, onSave }: MailProvidersCardProps) {
  return (
    <SettingsCard title={t.title} hint={t.hint}>
      {PROVIDERS.map((p) => (
        <ClientIdForm
          key={`${p}:${clientIds[p] ?? ""}`}
          provider={p}
          value={clientIds[p] ?? ""}
          onSave={(id) => onSave(p, id)}
        />
      ))}
    </SettingsCard>
  );
}

function ClientIdForm(props: {
  provider: Provider;
  value: string;
  onSave: (clientId: string) => Promise<unknown>;
}) {
  const form = useForm({
    resolver: zodResolver(clientIdSchema),
    defaultValues: { clientId: props.value },
  });
  const error = form.formState.errors.clientId?.message;
  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(({ clientId }) => props.onSave(clientId))}
      className="flex flex-col gap-4"
    >
      <Field invalid={Boolean(error)}>
        <FieldLabel>{t[props.provider]}</FieldLabel>
        <Input autoComplete="off" spellCheck={false} {...form.register("clientId")} />
        <FieldError match={Boolean(error)}>{error}</FieldError>
      </Field>
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" variant="secondary">
          {strings.settings.save}
        </Button>
        {props.value ? (
          <Button variant="ghost" onClick={() => props.onSave("")}>
            {t.clear}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
