import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "minerva-ui-lib/components/button";
import { Field, FieldError, FieldLabel } from "minerva-ui-lib/components/field";
import { IconButton } from "minerva-ui-lib/components/icon-button";
import { Input } from "minerva-ui-lib/components/input";
import { Textarea } from "minerva-ui-lib/components/textarea";
import { PlusIcon, TrashIcon } from "minerva-ui-lib/icons";
import { useFieldArray, useForm } from "react-hook-form";
import { ErrorAlert } from "@/components/ErrorAlert";
import type { HeaderGroup } from "@/lib/settings";
import { strings } from "@/lib/strings";
import { fromGroupsForm, type HeaderGroupsForm, headerGroupsSchema, toGroupsForm } from "./schemas";

const t = strings.settings.groups;
const MAX_GROUPS = 32;

type HeaderGroupsSectionProps = {
  groups: readonly HeaderGroup[];
  onSave: (groups: HeaderGroup[]) => Promise<unknown>;
};

/** Editor for the tracked header groups shown in the Headers tab. */
export function HeaderGroupsSection({ groups, onSave }: HeaderGroupsSectionProps) {
  const form = useForm<HeaderGroupsForm>({
    resolver: zodResolver(headerGroupsSchema),
    defaultValues: toGroupsForm(groups),
  });
  const list = useFieldArray({ control: form.control, name: "groups" });
  const errors = form.formState.errors.groups;
  const listError = errors?.root?.message ?? errors?.message;
  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((v) => onSave(fromGroupsForm(v)))}
      className="flex flex-col gap-6"
    >
      <ul className="flex flex-col border-border border-t">
        {list.fields.map((field, i) => {
          const name = form.getValues(`groups.${i}.name`) || t.newGroup;
          const nameError = errors?.[i]?.name?.message;
          const headersError = errors?.[i]?.headers?.message;
          return (
            <li
              key={field.id}
              className="grid items-start gap-4 border-border border-b py-4 sm:grid-cols-[14rem_1fr_auto]"
            >
              <Field invalid={Boolean(nameError)}>
                <FieldLabel>{t.name}</FieldLabel>
                <Input {...form.register(`groups.${i}.name`)} />
                <FieldError match={Boolean(nameError)}>{nameError}</FieldError>
              </Field>
              <Field invalid={Boolean(headersError)}>
                <FieldLabel>{t.headers}</FieldLabel>
                <Textarea rows={3} spellCheck={false} {...form.register(`groups.${i}.headers`)} />
                <FieldError match={Boolean(headersError)}>{headersError}</FieldError>
              </Field>
              <IconButton aria-label={t.remove(name)} onClick={() => list.remove(i)}>
                <TrashIcon size={16} />
              </IconButton>
            </li>
          );
        })}
      </ul>
      {listError ? <ErrorAlert title={listError} /> : null}
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit">{strings.settings.save}</Button>
        <Button
          variant="secondary"
          disabled={list.fields.length >= MAX_GROUPS}
          onClick={() => list.append({ name: "", headers: "" })}
        >
          <PlusIcon size={16} />
          {t.add}
        </Button>
      </div>
    </form>
  );
}
