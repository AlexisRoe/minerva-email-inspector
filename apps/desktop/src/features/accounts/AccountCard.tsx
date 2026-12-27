import { Alert, AlertTitle } from "minerva-ui-lib/components/alert";
import { Badge } from "minerva-ui-lib/components/badge";
import { Button } from "minerva-ui-lib/components/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "minerva-ui-lib/components/card";
import { Link } from "minerva-ui-lib/components/link";
import { Text } from "minerva-ui-lib/components/text";
import { routerLink } from "@/components/router-link";
import type { Provider } from "@/lib/settings";
import { strings } from "@/lib/strings";

const t = strings.accounts;

export type AccountCardData = {
  provider: Provider;
  hasClientId: boolean;
  account: { id: string; address: string; since: string; needsReauth: boolean } | null;
};

type AccountCardProps = {
  data: AccountCardData;
  busy: boolean;
  onConnect: () => void;
  onDisconnect: (id: string) => void;
};

/** Connect/disconnect card for one mail provider. */
export function AccountCard({ data, busy, onConnect, onDisconnect }: AccountCardProps) {
  const { provider, account } = data;
  const titleId = `account-${provider}`;
  const connect = (
    <Button variant="secondary" disabled={busy} onClick={onConnect}>
      {t.connect}
    </Button>
  );
  return (
    <Card role="region" aria-labelledby={titleId}>
      <CardHeader>
        <CardTitle render={(props) => <h2 {...props} id={titleId} />}>
          {t.providers[provider]}
        </CardTitle>
        <CardDescription>{t.readOnly(t.scopes[provider])}</CardDescription>
        {account && !account.needsReauth ? (
          <CardAction>
            <Badge variant="success">{t.connected}</Badge>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        {account ? (
          <>
            <Text>
              {t.connectedAs(account.address)}
              {account.since ? ` · ${t.since(account.since)}` : null}
            </Text>
            {account.needsReauth ? (
              <Alert variant="warning">
                <AlertTitle>{t.needsReauth}</AlertTitle>
              </Alert>
            ) : null}
            <div className="flex flex-wrap gap-2.5">
              {account.needsReauth ? connect : null}
              <Button variant="secondary" disabled={busy} onClick={() => onDisconnect(account.id)}>
                {t.disconnect}
              </Button>
            </div>
          </>
        ) : data.hasClientId ? (
          connect
        ) : (
          <Text>
            {t.noClientId}{" "}
            <Link
              href="/settings#integrations"
              render={routerLink({ to: "/settings", hash: "integrations" })}
            >
              {t.openSettings}
            </Link>
          </Text>
        )}
      </CardContent>
    </Card>
  );
}
