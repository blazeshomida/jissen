import type { Account } from "@/mocks/accounts";
import { formatMoney, formatTimestamp } from "@/shell/format";
import { ScreenHeader } from "@/shell/ScreenHeader";

import { PnL } from "./accountDisplay";
import { statusLabels } from "./accountStatus";

export function AccountDetail({ account }: { account: Account }) {
  const rows: [string, React.ReactNode][] = [
    ["Provider", account.provider],
    ["Type", account.kind === "prop" ? "Prop firm" : "Broker"],
    ["Status", statusLabels[account.status]],
    ["Balance", formatMoney(account.balance, account.currency)],
    ["Day P&L", <PnL key="pnl" account={account} />],
    ["Updated", formatTimestamp(account.updatedAt)],
  ];
  return (
    <>
      <ScreenHeader title={account.name} up={{ label: "Accounts", to: "/accounts" }} />
      <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 rounded-xl border bg-card p-4">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-subheadline text-muted-foreground">{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function AccountNotFound() {
  return (
    <>
      <ScreenHeader title="Account not found" up={{ label: "Accounts", to: "/accounts" }} />
      <p className="text-muted-foreground">No account matches this link.</p>
    </>
  );
}
