import { Heading } from "minerva-ui-lib/components/heading";
import { Text } from "minerva-ui-lib/components/text";
import { ErrorAlert } from "@/components/ErrorAlert";
import { useDemoMode } from "@/hooks/use-demo-mode";
import { strings } from "@/lib/strings";
import { AccountCard } from "./AccountCard";
import { useAccountsPage } from "./use-accounts-page";

const t = strings.accounts;

export function AccountsPage() {
  const page = useAccountsPage();
  const demo = useDemoMode();
  return (
    <>
      <header className="flex flex-col gap-3">
        <Heading level={1} size="h3">
          {t.title}
        </Heading>
        <Text className="max-w-prose">
          {t.hint} {demo.enabled ? t.demoHint : null}
        </Text>
      </header>
      {page.loadFailed ? <ErrorAlert title={t.loadFailed} /> : null}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {page.cards.map((card) => (
          <AccountCard
            key={card.provider}
            data={card}
            busy={page.busy}
            onConnect={() => page.connect(card.provider)}
            onDisconnect={page.disconnect}
          />
        ))}
      </div>
    </>
  );
}
