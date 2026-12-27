import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "minerva-ui-lib/components/card";
import type { ReactNode } from "react";

type SettingsCardProps = { title: string; hint?: string; children: ReactNode };

/** One integration: its title, what it does, its controls. */
export function SettingsCard({ title, hint, children }: SettingsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle render={(props) => <h3 {...props} />}>{title}</CardTitle>
        {hint ? <CardDescription>{hint}</CardDescription> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-6">{children}</CardContent>
    </Card>
  );
}
