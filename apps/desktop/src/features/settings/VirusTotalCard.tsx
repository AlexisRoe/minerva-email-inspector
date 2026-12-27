import { Alert, AlertDescription, AlertTitle } from "minerva-ui-lib/components/alert";
import { Button } from "minerva-ui-lib/components/button";
import { Text } from "minerva-ui-lib/components/text";
import { VT_WARNING } from "@/lib/notices";
import { strings } from "@/lib/strings";
import { SecretField } from "./SecretField";
import { SettingsCard } from "./SettingsCard";
import { SwitchRow } from "./SwitchRow";
import { vtKeySchema } from "./schemas";

const t = strings.settings.vt;

type VirusTotalCardProps = {
  keyHint: string | null;
  autoHash: boolean;
  autoDomain: boolean;
  ready: boolean;
  onSaveKey: (key: string) => Promise<unknown>;
  onRemoveKey: () => void;
  onAuto: (field: "reputation_auto_hash" | "reputation_auto_domain", on: boolean) => void;
};

/** VirusTotal: warning, write-only key, automatic lookup toggles. */
export function VirusTotalCard(p: VirusTotalCardProps) {
  return (
    <SettingsCard title={t.title}>
      <Alert variant="warning" role="note">
        <AlertTitle>{t.warningTitle}</AlertTitle>
        <AlertDescription>{VT_WARNING}</AlertDescription>
      </Alert>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Text>{p.keyHint ? t.keyStored(p.keyHint) : t.noKey}</Text>
        {p.keyHint ? (
          <Button variant="ghost" onClick={p.onRemoveKey}>
            {t.removeKey}
          </Button>
        ) : null}
      </div>
      <SecretField
        label={t.keyLabel}
        hint={t.keyHint}
        submitLabel={t.saveKey}
        schema={vtKeySchema}
        onSubmit={p.onSaveKey}
      />
      <div className="flex flex-col gap-4">
        <SwitchRow
          label={t.autoHash}
          checked={p.autoHash}
          disabled={!p.ready}
          onChange={(on) => p.onAuto("reputation_auto_hash", on)}
        />
        <SwitchRow
          label={t.autoDomain}
          checked={p.autoDomain}
          disabled={!p.ready}
          onChange={(on) => p.onAuto("reputation_auto_domain", on)}
        />
        <Text size="label">{t.autoHint}</Text>
      </div>
    </SettingsCard>
  );
}
