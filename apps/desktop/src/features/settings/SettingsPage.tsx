import { useLocation } from "@tanstack/react-router";
import { Heading } from "minerva-ui-lib/components/heading";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "minerva-ui-lib/components/tabs";
import { Text } from "minerva-ui-lib/components/text";
import { ChoiceGroup } from "@/components/ChoiceGroup";
import { ErrorAlert } from "@/components/ErrorAlert";
import { useDemoMode } from "@/hooks/use-demo-mode";
import { useTheme } from "@/hooks/use-theme";
import { strings } from "@/lib/strings";
import { AboutSection } from "./AboutSection";
import { EraseSection } from "./EraseSection";
import { HeaderGroupsSection } from "./HeaderGroupsSection";
import { MailProvidersCard } from "./MailProvidersCard";
import { PrivacySection } from "./PrivacySection";
import { SettingsSection } from "./SettingsSection";
import { SiemCard } from "./SiemCard";
import { SwitchRow } from "./SwitchRow";
import { useAbout } from "./use-about";
import { useMailProviders, useSiem, useVirusTotal } from "./use-integrations";
import { useErase, useHeaderGroups, usePrivacy } from "./use-privacy";
import { VirusTotalCard } from "./VirusTotalCard";

const t = strings.settings;

const THEME = {
  light: strings.theme.light,
  dark: strings.theme.dark,
  system: strings.theme.system,
};

const SECTIONS = [
  ["appearance", t.appearance],
  ["integrations", t.integrations],
  ["privacy", t.privacy.title],
  ["erase", t.erase.title],
  ["header-groups", t.groups.title],
  ["demo", t.demoTitle],
  ["about", t.about.title],
] as const;

/** All settings, one tab per section. `#integrations` in the address opens that one. */
export function SettingsPage() {
  const hash = useLocation({ select: (l) => l.hash });
  const first = SECTIONS.find(([id]) => id === hash) ?? SECTIONS[0];
  const { theme, setTheme } = useTheme();
  const vt = useVirusTotal();
  const mail = useMailProviders();
  const siem = useSiem();
  const privacy = usePrivacy();
  const erase = useErase();
  const groups = useHeaderGroups();
  const about = useAbout();
  const demo = useDemoMode();
  return (
    <>
      <Heading level={1} size="h3">
        {t.title}
      </Heading>
      <Tabs defaultValue={first[0]}>
        <TabsList variant="line" aria-label={t.sections}>
          {SECTIONS.map(([id, label]) => (
            <TabsTrigger key={id} value={id}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="appearance">
          <SettingsSection id="appearance" title={t.appearance} hint={t.appearanceHint}>
            <ChoiceGroup
              label={strings.theme.label}
              value={theme}
              options={THEME}
              onChange={setTheme}
            />
          </SettingsSection>
        </TabsContent>
        <TabsContent value="integrations">
          <SettingsSection id="integrations" title={t.integrations}>
            <div className="grid items-start gap-6 xl:grid-cols-2">
              <VirusTotalCard
                keyHint={vt.keyHint}
                autoHash={vt.autoHash}
                autoDomain={vt.autoDomain}
                ready={vt.ready}
                onSaveKey={vt.saveKey}
                onRemoveKey={vt.removeKey}
                onAuto={vt.setAuto}
              />
              <MailProvidersCard clientIds={mail.clientIds} onSave={mail.save} />
              {siem.siem ? (
                <SiemCard
                  key={JSON.stringify(siem.siem)}
                  siem={siem.siem}
                  tokenHint={siem.tokenHint}
                  previewText={siem.previewText}
                  onSave={siem.save}
                  onSaveToken={siem.saveToken}
                  onTest={siem.test}
                  onPreview={siem.preview}
                />
              ) : null}
            </div>
          </SettingsSection>
        </TabsContent>
        <TabsContent value="privacy">
          <SettingsSection id="privacy" title={t.privacy.title} hint={t.privacy.hint}>
            {privacy.loadFailed ? (
              <ErrorAlert title={t.loadFailed} />
            ) : privacy.values ? (
              <PrivacySection
                key={JSON.stringify(privacy.values)}
                values={privacy.values}
                exporting={privacy.exporting}
                onSave={privacy.save}
                onExport={privacy.exportData}
              />
            ) : (
              <Text role="status">{t.loading}</Text>
            )}
          </SettingsSection>
        </TabsContent>
        <TabsContent value="erase">
          <SettingsSection id="erase" title={t.erase.title} hint={t.erase.hint}>
            <EraseSection
              messages={erase.messages}
              accounts={erase.accounts}
              pending={erase.pending}
              onRequest={erase.request}
              onCancel={erase.cancel}
              onConfirm={erase.confirm}
            />
          </SettingsSection>
        </TabsContent>
        <TabsContent value="header-groups">
          <SettingsSection id="header-groups" title={t.groups.title} hint={t.groups.hint}>
            {groups.groups ? (
              <HeaderGroupsSection
                key={JSON.stringify(groups.groups)}
                groups={groups.groups}
                onSave={groups.save}
              />
            ) : null}
          </SettingsSection>
        </TabsContent>
        <TabsContent value="demo">
          <SettingsSection id="demo" title={t.demoTitle}>
            <div className="max-w-xl">
              <SwitchRow
                label={t.demoLabel}
                description={
                  demo.locked ? `${t.demoDescription} ${t.demoLocked}` : t.demoDescription
                }
                checked={demo.enabled}
                disabled={demo.locked}
                onChange={demo.setEnabled}
              />
            </div>
          </SettingsSection>
        </TabsContent>
        <TabsContent value="about">
          <SettingsSection id="about" title={t.about.title} hint={t.about.local}>
            <AboutSection info={about} />
          </SettingsSection>
        </TabsContent>
      </Tabs>
    </>
  );
}
