import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { Account } from "@/mocks/accounts";
import { formatMoney, formatTimestamp } from "@/shell/format";
import { ScreenHeader } from "@/shell/ScreenHeader";

import { PnL, StatusBadge } from "./accountDisplay";

export function AccountDetail({ account }: { account: Account }) {
  const rows: [string, React.ReactNode][] = [
    ["Provider", account.provider],
    ["Type", account.kind === "prop" ? "Prop firm" : "Broker"],
    ["Status", <StatusBadge key="status" status={account.status} />],
    ["Balance", formatMoney(account.balance, account.currency)],
    ["Day P&L", <PnL key="pnl" account={account} />],
    ["Updated", formatTimestamp(account.updatedAt)],
  ];
  return (
    <>
      <ScreenHeader title={account.name} up={{ label: "Accounts", to: "/accounts" }} />
      <Card>
        <CardContent>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-8 gap-y-3">
            {rows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </>
  );
}

export function AccountNotFound() {
  return (
    <>
      <ScreenHeader title="Account not found" up={{ label: "Accounts", to: "/accounts" }} />
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>No account matches this link</EmptyTitle>
          <EmptyDescription>Check the address, or pick an account from the list.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </>
  );
}
