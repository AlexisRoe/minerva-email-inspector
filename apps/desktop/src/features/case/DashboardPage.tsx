import { Text } from "minerva-ui-lib/components/text";
import { strings } from "@/lib/strings";
import { SectionTitle } from "./CaseView";

/** Case overview. Placeholder: content follows in a later task. */
export function DashboardPage() {
  return (
    <section className="flex flex-col gap-4">
      <SectionTitle>{strings.case.dashboard}</SectionTitle>
      <Text>{strings.case.dashboardSoon}</Text>
    </section>
  );
}
