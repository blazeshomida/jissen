import { Link, Outlet } from "@tanstack/react-router";

import { accounts } from "@/mocks/accounts";
import { formatMoney } from "@/shell/format";
import { ScreenHeader } from "@/shell/ScreenHeader";

import { PnL } from "./accountDisplay";
import { statusLabels } from "./accountStatus";

export function AccountsLayout() {
  return (
    <main className="mx-auto grid w-full max-w-3xl gap-6 p-4 sm:p-8">
      <Outlet />
    </main>
  );
}

export function AccountsList() {
  return (
    <>
      <ScreenHeader title="Accounts" up={{ label: "Home", to: "/" }}>
        <p className="text-subheadline text-muted-foreground">
          Mock data. Day P&amp;L as of the last update.
        </p>
      </ScreenHeader>
      <ul className="divide-y rounded-xl border bg-card">
        {accounts.map((account) => (
          <li key={account.id}>
            <Link
              to="/accounts/$accountId"
              params={{ accountId: account.id }}
              className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0.5 px-4 py-3 outline-none hover:bg-muted focus-visible:bg-muted"
            >
              <span className="text-headline">{account.name}</span>
              <span className="text-right tabular-nums">
                {formatMoney(account.balance, account.currency)}
              </span>
              <span className="text-subheadline text-muted-foreground">
                {account.provider} · {statusLabels[account.status]}
              </span>
              <span className="text-right text-subheadline tabular-nums">
                <PnL account={account} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
