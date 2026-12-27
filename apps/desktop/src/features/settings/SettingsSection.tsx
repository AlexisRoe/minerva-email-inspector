import { Heading } from "minerva-ui-lib/components/heading";
import { Text } from "minerva-ui-lib/components/text";
import type { ReactNode } from "react";

type SettingsSectionProps = { id: string; title: string; hint?: string; children: ReactNode };

/** Content of one Settings tab. */
export function SettingsSection({ id, title, hint, children }: SettingsSectionProps) {
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-6 pt-4">
      <header className="flex flex-col gap-2">
        <Heading level={2} size="title" id={`${id}-title`}>
          {title}
        </Heading>
        {hint ? <Text className="max-w-prose">{hint}</Text> : null}
      </header>
      {children}
    </section>
  );
}
