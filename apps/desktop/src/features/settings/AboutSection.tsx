import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "minerva-ui-lib/components/description-list";
import { strings } from "@/lib/strings";

const t = strings.settings.about;

type AboutSectionProps = {
  info: { app_version: string; engine_version: string; rules_version: number } | null;
};

export function AboutSection({ info }: AboutSectionProps) {
  const rows = [
    [t.app, info?.app_version],
    [t.engine, info?.engine_version],
    [t.rules, info?.rules_version],
  ] as const;
  return (
    <DescriptionList className="max-w-xl">
      {rows.map(([label, value]) => (
        <DescriptionItem key={label}>
          <DescriptionTerm>{label}</DescriptionTerm>
          <DescriptionDetails>{value ?? "…"}</DescriptionDetails>
        </DescriptionItem>
      ))}
    </DescriptionList>
  );
}
