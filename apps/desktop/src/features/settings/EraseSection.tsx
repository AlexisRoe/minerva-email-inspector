import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "minerva-ui-lib/components/button";
import { Field, FieldError, FieldLabel } from "minerva-ui-lib/components/field";
import { Input } from "minerva-ui-lib/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "minerva-ui-lib/components/select";
import { Text } from "minerva-ui-lib/components/text";
import { UntrustedText } from "minerva-ui-lib/security";
import { type ReactNode, useState } from "react";
import { useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { EraseRequest, MessageOption } from "@/lib/settings";
import { strings } from "@/lib/strings";
import { senderSchema } from "./schemas";

const t = strings.settings.erase;
const ROW = "grid items-end gap-2.5 sm:grid-cols-[minmax(0,24rem)_auto] sm:justify-start";

type EraseSectionProps = {
  messages: readonly MessageOption[];
  accounts: readonly { id: string; address: string }[];
  pending: EraseRequest | null;
  onRequest: (request: EraseRequest) => void;
  onCancel: () => void;
  onConfirm: () => void;
};

function describe(r: EraseRequest): string {
  switch (r.scope) {
    case "messages":
      return t.what.message(r.subject);
    case "sender":
      return t.what.sender(r.address);
    case "account":
      return t.what.account(r.address);
    case "all":
      return t.what.all;
  }
}

/** Right to erasure: one message, one sender, one account, or everything. Always confirmed. */
export function EraseSection(p: EraseSectionProps) {
  const [messageId, setMessageId] = useState<string | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const sender = useForm({ resolver: zodResolver(senderSchema), defaultValues: { address: "" } });
  const message = p.messages.find((m) => m.id === messageId);
  const account = p.accounts.find((a) => a.id === accountId);
  const senderError = sender.formState.errors.address?.message;
  return (
    <div className="flex flex-col gap-6">
      <div className={ROW}>
        <Picker
          label={t.message}
          placeholder={t.messagePick}
          value={message?.id ?? null}
          items={p.messages.map((m) => ({
            value: m.id,
            label: <UntrustedText text={m.subject} />,
          }))}
          onChange={setMessageId}
        />
        <EraseButton
          disabled={!message}
          onClick={() =>
            message && p.onRequest({ scope: "messages", id: message.id, subject: message.subject })
          }
        />
      </div>
      <form
        noValidate
        className={ROW}
        onSubmit={sender.handleSubmit(({ address }) => {
          p.onRequest({ scope: "sender", address });
          sender.reset();
        })}
      >
        <Field invalid={Boolean(senderError)}>
          <FieldLabel>{t.sender}</FieldLabel>
          <Input
            type="email"
            autoComplete="off"
            placeholder={t.senderLabel}
            {...sender.register("address")}
          />
          <FieldError match={Boolean(senderError)}>{senderError}</FieldError>
        </Field>
        <EraseButton submit />
      </form>
      <div className={ROW}>
        <Picker
          label={t.account}
          placeholder={p.accounts.length === 0 ? t.noAccounts : t.accountPick}
          value={account?.id ?? null}
          items={p.accounts.map((a) => ({ value: a.id, label: a.address }))}
          onChange={setAccountId}
        />
        <EraseButton
          disabled={!account}
          onClick={() =>
            account && p.onRequest({ scope: "account", id: account.id, address: account.address })
          }
        />
      </div>
      <div className={ROW}>
        <div>
          <Text>
            <strong>{t.all}</strong>
          </Text>
          <Text size="label">{t.allHint}</Text>
        </div>
        <EraseButton onClick={() => p.onRequest({ scope: "all" })} />
      </div>
      <ConfirmDialog
        open={p.pending !== null}
        onOpenChange={(open) => {
          if (!open) p.onCancel();
        }}
        title={t.confirmTitle}
        description={
          <>
            {p.pending ? <UntrustedText text={describe(p.pending)} maxLength={1200} /> : null}{" "}
            {t.hint}
          </>
        }
        keep={t.keep}
        confirm={t.confirm}
        onConfirm={p.onConfirm}
      />
    </div>
  );
}

type PickerProps = {
  label: string;
  placeholder: string;
  value: string | null;
  items: { value: string; label: ReactNode }[];
  onChange: (value: string | null) => void;
};

function Picker(p: PickerProps) {
  return (
    <Field>
      <FieldLabel nativeLabel={false} render={<div />}>
        {p.label}
      </FieldLabel>
      <Select
        items={p.items}
        value={p.value}
        onValueChange={(v) => p.onChange(v)}
        disabled={p.items.length === 0}
      >
        <SelectTrigger>
          <SelectValue placeholder={p.placeholder} />
        </SelectTrigger>
        <SelectContent>
          {p.items.map((i) => (
            <SelectItem key={i.value} value={i.value}>
              {i.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

function EraseButton(props: { disabled?: boolean; submit?: boolean; onClick?: () => void }) {
  return (
    <Button
      type={props.submit ? "submit" : "button"}
      variant="secondary"
      disabled={props.disabled}
      onClick={props.onClick}
    >
      {t.erase}
    </Button>
  );
}
